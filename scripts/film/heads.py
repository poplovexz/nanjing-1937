"""Rebuild two CC0 adult head meshes, using only the facial part of HM08."""
from collections import defaultdict
from pathlib import Path
import argparse
import json
import numpy as np
from urllib.request import urlretrieve

ROOT = Path(__file__).resolve().parents[2]
REVISION = "a8bc2d54ff0ac92e78ff71431b1023eda42bf482"
BASE = f"https://raw.githubusercontent.com/makehumancommunity/makehuman/{REVISION}/makehuman/data/"
DECIMETRE = .1

def load(path):
    local = args.cache / Path(path).name
    if not local.exists():
        urlretrieve(BASE + path, local)
    return local.read_text().splitlines()

def template():
    points, groups = [], defaultdict(list)
    for line in load("3dobjs/base.obj"):
        if line.startswith("v "):
            points.append([float(v) for v in line.split()[1:]])
        if line.startswith("g "):
            group = line.split()[1]
        if line.startswith("f "):
            groups[group].append([int(index.split("/")[0])-1 for index in line.split()[1:]])
    return np.array(points), groups

def mesh(age,gender="male"):
    v = neutral.copy()
    for line in load(f"targets/macrodetails/asian-{gender}-{age}.target"):
        if line.startswith("#") or not line.strip():
            continue
        index, *offsets = line.split()
        v[int(index)] += np.array(offsets, dtype=float)
    eye = v[np.unique(groups['joint-l-eye'])].mean(axis=0)
    origin = np.array([0, eye[1], eye[2]-.77])
    v = (v-origin)*DECIMETRE
    faces = []
    for poly in groups["body"]:
        if np.min(v[poly,1]) < -.144 or np.max(np.abs(v[poly,0])) > .101:
            continue
        for i in range(1,len(poly)-1):
            faces.append([poly[0],poly[i],poly[i+1]])
    used, indices = np.unique(faces,return_inverse=True)
    return dict(position=np.round(v[used].flatten(),6).tolist(),
                indices=indices.flatten().tolist(), eye=float(eye[0]*DECIMETRE))

if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache',type=Path)
    parser.add_argument("--female",action="store_true")
    args=parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    neutral,groups=template()
    if args.female:
        models={key:mesh(key,"female") for key in ["young","old"]}
        (ROOT/"src/film/women.json").write_text(json.dumps(models,separators=(',',':')))
        raise SystemExit
    models={key:mesh(key) for key in ["young","old"]}
    (ROOT/"src/film/heads.json").write_text(json.dumps(models,separators=(',',':')))
