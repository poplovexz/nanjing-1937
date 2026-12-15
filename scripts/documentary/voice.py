"""Rebuild optional Mandarin voice stems. The published stems can be used as-is."""
from pathlib import Path
from argparse import ArgumentParser
import hashlib
import json
import numpy as np
import sherpa_onnx as so
import soundfile as sf

here = Path(__file__).resolve().parent
root = here.parents[1]
args = ArgumentParser()
args.add_argument("--only",nargs="+")
args.add_argument("model", type=Path)
args.add_argument("cache", type=Path)
opts = args.parse_args()
opts.cache.mkdir(exist_ok=True, parents=True)
lines = json.loads((here / "narration.json").read_text())
speakers = json.loads((root / "src/tour/voicebook.json").read_text())["speakers"]
speaker, speed = speakers["旁白"]
def model(name):
    return str(opts.model / name)

engine = so.OfflineTtsKokoroModelConfig(model=model("model.int8.onnx"),
    voices=model("voices.bin"), tokens=model("tokens.txt"),
    data_dir=model("espeak-ng-data"), lexicon=model("lexicon-zh.txt"), lang="zh")
synth = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=engine,num_threads=4)))
hz = synth.sample_rate
for shot, phrases in lines.items():
    if opts.only and shot not in opts.only:
        continue
    seconds = 0
    for i, text in enumerate(phrases):
        key = hashlib.sha256(f"{speaker}-{text}-{speed}".encode()).hexdigest()[:16]
        file = opts.cache / (key+".wav")
        if not file.exists():
            audio = synth.generate(text,sid=speaker,speed=speed)
            sf.write(file,np.asarray(audio.samples),hz)
        samples, rate = sf.read(file,dtype="float32")
        loud = np.flatnonzero(np.abs(samples)>.006)
        if rate != hz or len(loud)==0:
            raise ValueError(text)
        clipped = samples[max(0,loud[0]-round(hz*.055)):loud[-1]+round(hz*.095)]
        seconds += len(clipped)/hz
        sf.write(opts.cache / f"{shot}-{i}-{key}.wav",clipped,rate)
    print(shot,round(seconds,2),flush=True)
