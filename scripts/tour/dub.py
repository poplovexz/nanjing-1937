"""Synthesize the museum tour locally with the Sherpa-ONNX Kokoro Mandarin voices."""
from pathlib import Path
import argparse
import json
import math
import subprocess
import hashlib
import numpy as np
import soundfile as sf
import sherpa_onnx as so

root = Path(__file__).resolve().parents[2]
book = json.loads((root/'src/tour/voicebook.json').read_text())
out = root / 'public/audio'
out.mkdir(exist_ok=True,parents=True)
parser=argparse.ArgumentParser()
parser.add_argument('--walk',action='store_true')
parser.add_argument('--branches',action='store_true')
parser.add_argument('model',type=Path)
parser.add_argument('cache',type=Path)
args=parser.parse_args()
args.cache.mkdir(parents=True,exist_ok=True)
model=args.model
times_file=root/'src/tour/lengths.json'
if args.walk:
    out=root/'public/walk'
    out.mkdir(exist_ok=True,parents=True)
    times_file=root/'src/walk/lengths.json'
    blocks=json.loads((root/'src/walk/story.json').read_text())
    duration=0
    lines=[]
    for block in blocks:
        lines.extend([[t+duration,*words] for t,*words in block['lines']])
        duration+=block['duration']
    book['sites']={'walk':dict(duration=duration,lines=lines)}
if args.branches:
    out=root/'public/walk'
    out.mkdir(exist_ok=True,parents=True)
    times_file=root/'src/walk/timing.json'
    segments=json.loads((root/'src/walk/side.json').read_text())
    book['sites']={name:dict(duration=12,lines=lines) for name,lines in segments.items()}

def asset(name):
    return str(model/name)

kokoro=so.OfflineTtsKokoroModelConfig(model=asset('model.int8.onnx'),
    voices=asset('voices.bin'),tokens=asset('tokens.txt'),
    data_dir=asset('espeak-ng-data'),lexicon=asset('lexicon-zh.txt'),lang='zh')
config=so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=kokoro,num_threads=4))
tts=so.OfflineTts(config)
hz=tts.sample_rate
print('model',tts.num_speakers,hz,flush=True)
def generate(name,text):
    sid,rate=book['speakers'][name]
    key=hashlib.sha256(f'{sid}-{text}-{rate}'.encode()).hexdigest()[:16]
    path=args.cache/(key+'.wav')
    if not path.exists():
        audio=tts.generate(text,sid=sid,speed=rate)
        sf.write(path,np.asarray(audio.samples),hz)
    wave,sr=sf.read(path,dtype='float32')
    assert sr==hz
    active=np.flatnonzero(np.abs(wave)>.006)
    if not len(active):
        raise ValueError(text)
    return wave[max(0,active[0]-round(hz*.06)):active[-1]+round(hz*.15)]

def compress(samples,tempo):
    chain=['ffmpeg','-loglevel','error','-f','f32le','-ar',str(hz),'-ac','1','-i','pipe:0',
           '-af',f'atempo={tempo:.6f},highpass=f=70,loudnorm=I=-18:TP=-2:LRA=8',
           '-f','f32le','-ar',str(hz),'-ac','1','pipe:1']
    return np.frombuffer(subprocess.check_output(chain,input=samples.tobytes()),dtype='<f4')

times={}
for site,scene in book['sites'].items():
    clips=scene['lines']
    master=np.zeros(hz*scene['duration'],dtype=np.float32)
    times[site]=[]
    for i,(when,name,text,*rest) in enumerate(clips):
        wave=generate(name,text)
        end=clips[i+1][0] if i+1<len(clips) else scene['duration']
        slot=end-when-.24
        speed=max(1,len(wave)/(hz*slot))
        segment=compress(wave,speed)
        start=round(when*hz)
        assert (len(segment)/hz)<(end-when)
        master[start:start+len(segment)]=segment
        times[site].append(round(len(segment)/hz,3))
        print(site,name,round(len(segment)/hz,2),'tempo',round(speed,2),text,flush=True)
    args_enc=['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(hz),'-ac','1',
              '-i','pipe:0','-c:a','libmp3lame','-b:a','96k',str(out/(site+'-voice.mp3'))]
    subprocess.run(args_enc,input=master.tobytes(),check=True)
times_file.write_text(json.dumps(times,indent=2)+'\n')
