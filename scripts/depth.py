"""Infer relative scene depth. This does not modify any image or assign metric distances."""
import argparse
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort

ROOT = Path(__file__).resolve().parents[1]
PATCH = 14
MEAN = np.float32([0.485, 0.456, 0.406])
STD = np.float32([0.229, 0.224, 0.225])
INTENSITY = np.iinfo(np.uint8).max
MAX_DEPTH = np.iinfo(np.uint16).max


def reconstruct(session, path, short_edge):
    frame = cv2.imread(str(path), cv2.IMREAD_COLOR)
    height, width = frame.shape[:2]
    ratio = short_edge / min(height, width)
    resolution = tuple(PATCH * round(i * ratio / PATCH) for i in (width, height))
    pixels = cv2.resize(frame, resolution, interpolation=cv2.INTER_AREA)[:, :, ::-1]
    values = (pixels.astype(np.float32) / INTENSITY - MEAN) / STD
    tensor = np.ascontiguousarray(values.transpose(2, 0, 1)[None])
    depth = session.run(None, {session.get_inputs()[0].name: tensor})[0].squeeze()
    depth -= depth.min()
    depth /= depth.max()
    # A compact little-endian grid with width and height in the first two words.
    with (ROOT / 'public' / 'scene' / f'{path.stem}.depth').open('wb') as handle:
        np.asarray(resolution, dtype='<u2').tofile(handle)
        np.rint(depth * MAX_DEPTH).astype('<u2').tofile(handle)
    print(path.name, resolution, flush=True)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('model', type=Path)
    cli.add_argument('names', nargs='*')
    cli.add_argument('--size', type=int, default=630)
    cli.add_argument('--threads', type=int, default=8)
    args = cli.parse_args()
    options = ort.SessionOptions()
    options.intra_op_num_threads = args.threads
    engine = ort.InferenceSession(str(args.model), options, providers=['CPUExecutionProvider'])
    for source in sorted((ROOT / 'study' / 'source').glob('*.png')):
        if not args.names or source.stem in args.names:
            reconstruct(engine, source, args.size)
