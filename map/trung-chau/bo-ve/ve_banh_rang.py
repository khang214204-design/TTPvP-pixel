"""Vẽ hình bánh răng 24x24 cho nút Cài đặt ngoài map: choi/icon/cai-dat.webp. Chạy: python3 ve_banh_rang.py"""
import math
from PIL import Image
im = Image.new('RGBA', (24, 24)); p = im.load(); VIEN = (26, 18, 34, 255)
for y in range(24):
    for x in range(24):
        a, b = x - 11.5, y - 11.5; r = math.hypot(a, b); g = math.atan2(b, a); rang = math.cos(g * 8) > .1
        if 3.4 <= r <= (9.7 if rang else 7.4): s = (-a - b) / (r + .01); p[x, y] = (255, 233, 168, 255) if s > .75 else (217, 165, 68, 255) if s > -.5 else (150, 100, 36, 255)
q = im.copy(); o = q.load()
for y in range(24):
    for x in range(24):
        if p[x, y][3] == 0 and any(0 <= x+i < 24 and 0 <= y+j < 24 and p[x+i, y+j][3] for i, j in ((1,0),(-1,0),(0,1),(0,-1))): o[x, y] = VIEN
q.save('../choi/icon/cai-dat.webp', lossless=True)
