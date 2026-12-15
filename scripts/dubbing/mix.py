"""Mix web and documentary takes. Keep edits reproducible without any network calls."""
from argparse import ArgumentParser
from functools import lru_cache
from pathlib import Path
import math
import re
import subprocess
import tempfile
import numpy as np

from cues import CAST, HERE, NARRATOR, ROOT, read, dump, scenes, request

MIX = read(HERE / 'mix.json')
HZ = MIX['sampleRate']
FFMPEG = ['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-y']
FORMAT = ['-f', 'f32le', '-ar', str(HZ), '-ac', '1']
FLOAT = '<f4'


def samples(seconds):
    return round(HZ * seconds)


def gain(db):
    return 10 ** (db / 20)


def process(wave, filters):
    cmd = [*FFMPEG, '-v', 'error', *FORMAT, '-i', '-', '-af', filters, *FORMAT, '-']
    return np.frombuffer(subprocess.check_output(cmd, input=wave.tobytes()), dtype=FLOAT)


@lru_cache(None)
def clip(path, level):
    # One fixed gain per take leaves individual words, breaths and pauses intact.
    filters = f"highpass=f={MIX['highpass']},ebur128=peak=true:framelog=verbose"
    cmd = [*FFMPEG, '-i', str(path), '-af', filters, *FORMAT, '-']
    source = subprocess.run(cmd, capture_output=True, check=True)
    wave = np.frombuffer(source.stdout, dtype=FLOAT)
    active = np.flatnonzero(np.abs(wave) >= gain(MIX['activeDb']))
    if not len(active) or not np.isfinite(wave).all():
        raise ValueError(f'Unusable take {path.stem}')
    loudness = re.search(rb'I:\s+(-?[\d.]+) LUFS', source.stderr)
    if not loudness:
        raise ValueError(f'Unmeasurable take {path.stem}')
    start = max(0, active[0] - samples(MIX['lead']))
    end = active[-1] + samples(MIX['tail'])
    audio = wave[start:end] * gain(level - float(loudness[1]))
    taper = np.linspace(0, 1, samples(MIX['fade']), dtype=FLOAT)
    audio[:len(taper)] *= taper
    audio[-len(taper):] *= taper[::-1]
    return audio


def fit(wave, available, text):
    factor = len(wave) / (available * HZ)
    if factor <= 1:
        return wave
    if factor > MIX['maxTempo']:
        raise ValueError(f'Retake needed ({factor:.3f}): {text}')
    print(f'Tempo {factor:.3f}: {text}')
    return process(wave, f'atempo={factor:.6f}')


def spatialize(wave, role, stage):
    # Keep narration in the centre. Quiet early reflections belong only to scene voices.
    pan = MIX['pan'].get(role, 0)
    dry = np.sqrt(np.array([1-pan, 1+pan], dtype=FLOAT) / 2)
    stereo = wave[:, None] * dry
    if role != NARRATOR:
        for delay, left, right in MIX['rooms'].get(stage, []):
            offset = samples(delay)
            stereo[offset:] += wave[:-offset, None] * np.array([left, right], dtype=FLOAT)
    return stereo


def save(path, master, codec):
    limit = gain(MIX['peakDb'])
    limiter = f'alimiter=limit={limit}:level=0:latency=1'
    channels = master.shape[1] if master.ndim > 1 else 1
    command = [*FFMPEG, '-v', 'error', '-f', 'f32le', '-ar', str(HZ), '-ac', str(channels),
               '-i', '-', '-af', limiter, *codec, '-metadata', 'comment=AI 合成语音 · MiniMax / mcode',
               str(path)]
    subprocess.run(command, input=master.astype(FLOAT).tobytes(), check=True)


def mix_web(cache, out):
    tracks, timing = {}, {}
    for folder, clock, key, blocks in scenes():
        path = Path('public', folder, key + '-voice.mp3')
        filename = out / path
        filename.parent.mkdir(parents=True, exist_ok=True)
        total = sum(b['duration'] for b in blocks)
        master = np.zeros((samples(total), 2), dtype=FLOAT)
        times = timing.setdefault(clock.relative_to(ROOT), {})[key] = []
        origin = 0
        for block in blocks:
            lines = block['lines']
            for i, (when, role, text, *_) in enumerate(lines):
                end = lines[i+1][0] if i+1 < len(lines) else block['duration']
                take, _ = request(role, text)
                wave = clip(cache / (take+'.mp3'), CAST[role]['level'])
                wave = fit(wave, end - when - MIX['guard'], text)
                start = samples(origin + when)
                if start + len(wave) >= samples(origin + end):
                    raise ValueError(f'Speech overlaps next cue: {text}')
                master[start:start+len(wave)] = spatialize(wave, role, block['id'])
                times.append(round(len(wave) / HZ, 3))
            origin += block['duration']
        save(filename, master, ['-c:a', 'libmp3lame', '-b:a', MIX['mp3Rate']])
        tracks[path] = filename
        print(key, len(times), 'cues', total, 'seconds', flush=True)
    for path, data in timing.items():
        file = out / path
        file.parent.mkdir(parents=True, exist_ok=True)
        dump(file, data)
        tracks[path] = file
    return tracks


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path)
    args = parser.parse_args()
    # Render everything before replacing any track or caption length.
    with tempfile.TemporaryDirectory(dir=ROOT) as folder:
        files = mix_web(args.cache, Path(folder))
        for rel, rendered in files.items():
            rendered.replace(ROOT / rel)
