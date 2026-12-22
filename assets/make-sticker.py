"""Cut the hedgehog out of its white background, as a sticker with a white edge.

Usage: make-sticker.py IN.png OUT.png
"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
im=Image.open(sys.argv[1]).convert('RGB'); PAD=40
big=Image.new('RGB',(im.width+2*PAD,im.height+2*PAD),'white'); big.paste(im,(PAD,PAD))
f=big.copy(); K=(255,0,255); ImageDraw.floodfill(f,(0,0),K,thresh=40)
a=np.array(f); outside=(a==np.array(K)).all(-1)
sil=Image.fromarray(((~outside)*255).astype('uint8'))
# drop JPEG-ish specks, then a white sticker edge so dark spikes survive on a dark page
sil=sil.filter(ImageFilter.MedianFilter(5))
edge=sil.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(3)).point(lambda v:max(0,min(255,(v-96)*4)))
out=big.convert('RGBA'); out.putalpha(edge)
out=out.crop(out.getbbox()); s=max(out.size); sq=Image.new('RGBA',(s,s),(255,255,255,0)); sq.paste(out,((s-out.width)//2,(s-out.height)//2)); sq.save(sys.argv[2])
