"""Ghép nền màn chính: san.png (Sinh Tử Đài, từ hình của trận 1v1), co.png (bờ cỏ phía trước). python3 nen_san.py <thư mục game/hinh/map> <thư mục ra>"""
import sys
import numpy as np
from PIL import Image
from pix import Sprite, ramp, noise

V, RA = sys.argv[1] + '/', sys.argv[2] + '/'
mo = lambda t: Image.open(V + t + '.png').convert('RGBA')
X0, Y0, W, H = 780, 262, 640, 340
nen = Image.new('RGBA', (W, H), '#0d0b18')
nen.alpha_composite(mo('vuc').crop((X0, Y0, X0 + W, Y0 + H)))
nen.alpha_composite(mo('dai').crop((X0, Y0, X0 + W, Y0 + H)))
def dat(im, x, y):  # x, y: chân giữa
    nen.alpha_composite(im, (round(x - im.width / 2), round(y - im.height)))
cong = mo('cong')
dat(cong, 320, 214)
co1, co2 = mo('co-sinh').crop((0, 0, 46, 130)), mo('co-tu').crop((0, 0, 46, 130))
for x in (150, 74): dat(co1, x, 226 + (150 - x) // 6)
for x in (490, 566): dat(co2, x, 226 + (x - 490) // 6)
tr = mo('trong'); dat(tr, 196, 226); dat(tr.transpose(0), 444, 226)
di = mo('dinh')
for x in (232, 408): dat(di, x, 240)
a = np.array(nen.convert('RGB')).astype(float)
yy, xx = np.mgrid[:H, :W]
for x, y, r in ((232, 196, 120), (408, 196, 120), (320, 190, 90)):  # ánh lửa hắt lên sàn
    d = np.hypot(xx - x, (yy - y) * 1.3) / r
    k = np.clip(1 - d, 0, 1)[..., None]
    k = np.floor(k * 5 + ((xx + yy) % 2)[..., None] * .5) / 5
    a = a * (1 + k * .5) + k * np.array([70, 30, 6])
a = np.clip(a, 0, 255).astype('uint8')
Image.fromarray(a).quantize(160, dither=0).save(RA + 'san.png')

s = Sprite(640, 120)
yy, xx = np.mgrid[:120, :640]
CO = (ramp('#3c7a4a', '#4f9150', '#69a85a'), ramp('#2f6844', '#3d7c4a', '#549350'), ramp('#22523a', '#2d6542', '#3f7a4a'))
dinh = 26 + (xx - 320) ** 2 * .00018 + (noise(640, 4, 40, 4, 9)[1][None] - .5) * 8
co = ramp('#4c8a4e', '#62a055', '#7db45c', '#9bc766')
i = np.clip(((.8 - (yy - 26) / 60 + (noise(640, 120, 30, 5, 3) - .5) * .8) * 4).astype(int), 0, 3)
m = yy > dinh
s.px[m, :3] = co[i][m]; s.px[m, 3] = 255
s.fill(m & (yy < dinh + 1.2), '#c9e08a')
for (y0, cao, sd), c in zip(((66, 14, 1), (82, 20, 2), (100, 26, 3)), CO):
    q = np.random.default_rng(sd)
    m = yy > y0 - cao * .3 + (noise(640, 4, 6, 4, 120 + sd)[1][None] - .5) * cao * .7
    s.px[m, :3] = c[0]; s.px[m, 3] = 255
    for x in range(-6, 646, 5):
        h, d = cao * q.uniform(.55, 1.25), q.uniform(-7, 7)
        s.fill(s.poly([(x - 3.4, y0 + 60, 1), (x + d * .4 - 1, y0 - h * .55), (x + d, y0 - h, 1), (x + d * .4 + 2.2, y0 - h * .5), (x + 3.4, y0 + 60, 1)]), tuple(int(v) for v in c[q.integers(0, 3)]))
Image.fromarray(s.px).save(RA + 'co.png')
