"""Place one continuous reading per shot and time the captions to the pauses."""
from argparse import ArgumentParser
from pathlib import Path
import json
import subprocess
import numpy as np

from cues import ROOT, FILM, NARRATOR, dump, read, request
from mix import FLOAT, HZ, MIX, clip, fit, samples, save

WINDOW = .09
SEARCH = .85
CAPTION_GAP = .045


def timeline():
    js = """import {shots, duration, record} from './scripts/documentary/shots.js'
            console.log(JSON.stringify({shots, duration, record}))"""
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js], cwd=ROOT))


def boundary(wave, expected):
    # Prefer a natural pause near the estimated caption break, even inside a long sentence.
    edge = samples(WINDOW / 2)
    centre = round(expected * len(wave))
    indices = np.arange(max(edge, centre-samples(SEARCH)), min(len(wave)-edge, centre+samples(SEARCH)))
    energy = np.cumsum(np.square(wave, dtype=np.float64))
    power = (energy[indices+edge] - energy[indices-edge]) / (2*edge)
    distance = (indices-centre) / samples(SEARCH)
    cost = 10*np.log10(power + 1e-7) + 18*distance**2
    return indices[cost.argmin()] / HZ


def render(cache):
    sheet = timeline()
    narration = read(FILM / 'narration.json')
    record = sheet['record']
    master = np.zeros(samples(sheet['duration']), dtype=FLOAT)
    captions = []
    for shot in sheet['shots']:
        name = shot['id']
        phrases = narration[name]
        whole = ''.join(phrases)
        key, _ = request(NARRATOR, whole, film=True)
        take = clip(cache / (key+'.mp3'), record['loudness'])
        wave = fit(take, shot['length'] - 2*MIX['guard'], whole)
        duration = len(wave) / HZ
        start = shot['start'] + (shot['length'] - duration) / 2
        pos = samples(start)
        master[pos:pos+len(wave)] = wave
        breaks = [start]
        for i in range(1, len(phrases)):
            ratio = len(''.join(phrases[:i])) / len(whole)
            breaks.append(start + boundary(wave, ratio))
        breaks.append(start + duration)
        for i, text in enumerate(phrases):
            t0, t1 = breaks[i], breaks[i+1] - CAPTION_GAP
            if t0 >= t1:
                raise ValueError(f'Check subtitle splits in {name}')
            captions.append(dict(id=name, start=round(float(t0), 3), end=round(float(t1), 3), text=text))
        print(name, round(duration, 2), 's')
    save(FILM / 'narration.flac', master, ['-c:a','flac','-sample_fmt','s16','-ar',str(record['audioRate'])])
    dump(FILM / 'captions.json', captions)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path)
    render(parser.parse_args().cache)
