import sys, numpy as np, torch
from transformers import pipeline
from PIL import Image
pipe = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf", device=-1)
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGB'); d = pipe(im)['depth']
    d = d.resize(im.size, Image.BILINEAR); d.save(f.replace('.png', '_d.png')); print('depth', f)
