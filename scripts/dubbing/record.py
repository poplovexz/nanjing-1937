"""Run inside the authenticated mcode host. Cache successful takes and resume interrupted downloads."""
from argparse import ArgumentParser
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import subprocess
import urllib.request
import shutil

TOOL = 'connector__matrix__synthesize_speech'
CLI = 'mcode-tools'


def invoke(*argv):
    output = subprocess.check_output([CLI, *argv], stderr=subprocess.PIPE)
    return json.loads(output)


def record(job):
    key, args = job
    if not re.fullmatch('[0-9a-f]{20}', key):
        raise ValueError('Invalid cache key')
    dest, receipt = Path(key+'.mp3'), Path(key+'.node')
    if dest.exists():
        return
    try:
        if not receipt.exists():
            result = invoke('connector', 'call', TOOL, '--args', json.dumps(args, ensure_ascii=False))
            if result.get('code') != 0 or not result.get('node_id'):
                print('generation error', key, result.get('code'), flush=True)
                return
            receipt.write_text(result['node_id'])
        asset = invoke('get_asset_url', receipt.read_text().strip())
        url = asset['download_url']
        if not url.startswith('https://'):
            raise ValueError('Expected an HTTPS media URL')
        partial = dest.with_suffix('.part')
        with urllib.request.urlopen(url, timeout=90) as src, partial.open('wb') as out:
            shutil.copyfileobj(src, out)
        duration = subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration',
                                            '-of','csv=p=0',str(partial)], text=True).strip()
        if float(duration) <= 0:
            raise ValueError('Empty clip')
        partial.replace(dest)
        print('saved', key, duration, flush=True)
    except subprocess.CalledProcessError as err:
        print('command error', key, err.returncode, flush=True)
    except (ValueError, KeyError, OSError) as err:
        print('media error', key, type(err).__name__, flush=True)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('--jobs', type=int, default=2)
    options = parser.parse_args()
    entries = json.loads(options.manifest.read_text())
    with ThreadPoolExecutor(max_workers=options.jobs) as pool:
        list(pool.map(record, entries.items()))
    missing = [k for k in entries if not Path(k+'.mp3').exists()]
    print('missing', len(missing), 'of', len(entries))
    if missing:
        raise SystemExit(1)
