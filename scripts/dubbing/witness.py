"""Prepare or assemble a continuous voice track for the testimony gallery."""
from argparse import ArgumentParser
from pathlib import Path
import numpy as np
from cues import ROOT, CAST, NARRATOR, dump, read, request
from mix import HZ, FLOAT, MIX, samples, save, clip

SOURCE = ROOT / 'src/witness'
CHAPTERS = read(SOURCE / 'chapters.json')
LEAD, SPACE, END = .48, .74, 1.65


def take(text):
    return request(NARRATOR, text, film=True)


def render(cache):
    parts, timeline = [], []
    cursor = 0

    def add(wave):
        nonlocal cursor
        parts.append(wave)
        cursor += len(wave)

    def gap(seconds):
        add(np.zeros(samples(seconds), dtype=FLOAT))

    for scene in CHAPTERS:
        timings = []
        start = cursor / HZ
        gap(LEAD)
        for line in scene['lines']:
            key, _ = take(line)
            audio = clip(cache / (key + '.mp3'), CAST[NARRATOR]['level'])
            timings.append(round(cursor / HZ, 3))
            add(audio)
            gap(SPACE)
        gap(END - SPACE)
        timeline.append(dict(id=scene['id'], start=round(start, 3), end=round(cursor/HZ, 3), cues=timings))
    save(ROOT / 'public/walk/witness-voice.mp3', np.concatenate(parts),
         ['-c:a','libmp3lame','-b:a',MIX['mp3Rate']])
    dump(SOURCE / 'timing.json', timeline)
    print(len(timeline), 'chapters,', cursor/HZ, 'seconds')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path)
    parser.add_argument('--prepare', action='store_true')
    args = parser.parse_args()
    if args.prepare:
        args.cache.mkdir(exist_ok=True, parents=True)
        dump(args.cache / 'lines.json', dict(take(t) for c in CHAPTERS for t in c['lines']))
    else:
        render(args.cache)
