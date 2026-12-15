"""Create content-addressed speech requests from the same lines the viewer displays."""
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WALK = ROOT / 'src/walk'
TOUR = ROOT / 'src/tour'


def read(file):
    return json.loads(file.read_text(encoding='utf-8'))


def dump(file, data):
    file.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


CAST = read(HERE / 'cast.json')
FILM = HERE.parent / 'documentary'
DIRECTION = read(HERE / 'direction.json')
BRANCH_SECONDS = 12
FILM_PACE = .94
NARRATOR = '旁白'


def scenes():
    yield 'walk', WALK / 'lengths.json', 'walk', read(WALK / 'story.json')
    for key, lines in read(WALK / 'side.json').items():
        yield 'walk', WALK / 'timing.json', key, [dict(id=key, duration=BRANCH_SECONDS, lines=lines)]
    for key, block in read(TOUR / 'voicebook.json')['sites'].items():
        yield 'audio', TOUR / 'lengths.json', key, [dict(id=key, **block)]


def request(role, text, film=False):
    profile = CAST[role]
    args = {k: profile[k] for k in ('voice_id', 'speed', 'emotion')}
    args.update(text=text, pitch=0, volume=1)
    if film:
        args['speed'] = FILM_PACE
    args.update(DIRECTION.get(text, {}))
    key = hashlib.sha256(json.dumps(args, sort_keys=True).encode()).hexdigest()[:20]
    return key, args


def requests(film=False):
    if film:
        for lines in read(FILM / 'narration.json').values():
            yield request(NARRATOR, ''.join(lines), film=True)
        return
    for _, _, _, blocks in scenes():
        for block in blocks:
            for _, role, text, *_ in block['lines']:
                yield request(role, text)


if __name__ == '__main__':
    from argparse import ArgumentParser
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('--film', action='store_true', help='Include documentary narration')
    args = parser.parse_args()
    manifest = dict(requests())
    if args.film:
        manifest.update(requests(film=True))
    dump(args.manifest, manifest)
    print(f'{len(manifest)} unique recordings')
