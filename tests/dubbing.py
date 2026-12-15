"""Decode each final MP3 and check playback alignment, cue gaps and signal levels."""
from pathlib import Path
import subprocess
import sys
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts/dubbing'))
from cues import ROOT, CAST, DIRECTION, read, scenes, requests
from mix import HZ, MIX, gain, samples

THRESHOLD = gain(MIX['activeDb'])
HEADROOM = gain(-1)
GAP_SLOP = .025


def decoded(file):
    data = subprocess.check_output(['ffmpeg', '-v', 'error', '-xerror', '-i', str(file),
                                    '-ar', str(HZ), '-ac', '2', '-f', 'f32le', '-'])
    return np.frombuffer(data, '<f4').reshape(-1, 2)


def check(folder, clock, key, blocks):
    wave = decoded(ROOT/'public'/folder/(key+'-voice.mp3'))
    assert np.all(np.isfinite(wave)), key
    peak = np.max(np.abs(wave))
    assert THRESHOLD < peak < HEADROOM, (key, peak)
    times = read(clock)[key]
    assert len(times) == sum(len(b['lines']) for b in blocks)
    cursor, index, last = 0, 0, 0
    for block in blocks:
        for t, role, words, *_ in block['lines']:
            assert role in CAST, role
            start = cursor + t
            stop = start + times[index]
            assert start >= last and stop <= cursor + block['duration'], words
            frame = wave[samples(start):samples(stop)]
            active = np.flatnonzero(np.max(np.abs(frame), axis=1) > THRESHOLD)
            assert len(active), words
            assert active[0] < samples(MIX['lead'] + GAP_SLOP), words
            assert len(frame) - active[-1] < samples(MIX['tail'] + GAP_SLOP), words
            pause = wave[samples(last+GAP_SLOP):samples(start-GAP_SLOP)]
            assert not np.any(np.abs(pause) > THRESHOLD), words
            index += 1
            last = stop
        cursor += block['duration']
    assert len(wave) == samples(cursor), (key, len(wave))
    print(key, len(times), 'cues, peak', round(float(20*np.log10(peak)), 2), 'dBFS')
    return len(times)


if __name__ == '__main__':
    lines = list(requests()) + list(requests(film=True))
    unused = set(DIRECTION) - {req['text'] for _, req in lines}
    assert not unused, unused
    print(sum(check(*scene) for scene in scenes()), 'web cues verified')
