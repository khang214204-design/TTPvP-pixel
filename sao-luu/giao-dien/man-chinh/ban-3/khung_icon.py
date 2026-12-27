"""khung.png (khung cổ trang chín mảnh), icon.png, hac.png (hạc bay 4 khung). python3 khung_icon.py <thư mục ra>"""
import sys
import numpy as np
from PIL import Image
from pix import Sprite, ramp
RA = sys.argv[1] + '/'
v = np.zeros((30, 30, 4), 'uint8')
VG, VT, TO, DO = (214, 170, 92, 255), (250, 222, 150, 255), (38, 26, 24, 255), (150, 112, 60, 200)
def o(x0, y0, x1, y1, c):  # vẽ đối xứng bốn góc
    for a, b, d, e in ((x0, y0, x1, y1), (29 - x1, y0, 29 - x0, y1), (x0, 29 - y1, x1, 29 - y0), (29 - x1, 29 - y1, 29 - x0, 29 - y0)): v[b:e + 1, a:d + 1] = c
o(1, 0, 14, 0, TO); o(0, 1, 0, 14, TO); o(1, 1, 14, 1, VG); o(1, 1, 1, 14, VG); o(2, 2, 14, 2, TO); o(2, 2, 2, 14, TO); o(4, 4, 14, 4, DO); o(4, 4, 4, 14, DO)
o(1, 1, 3, 3, VT); o(4, 4, 8, 4, VT); o(4, 4, 4, 8, VT); o(8, 4, 8, 6, VT); o(4, 8, 6, 8, VT); o(6, 6, 6, 6, VT)
Image.fromarray(v).save(RA + 'khung.png')
th = Sprite(24, 24); Y, X = np.mgrid[:24, :24].astype(float)
m = (X > 2) & (X < 21) & (Y > 5) & (Y < 19)
th.part(m, ramp('#b99c66', '#dcc692', '#f4e6bc'), '#1a1418', base=.6)
th.fill(m & (np.abs((Y - 6) - np.minimum(X - 2, 21 - X) * .78) < .8), '#8a6a3c')
th.fill((X > 9) & (X < 14) & (Y > 10) & (Y < 15), '#c4382c'); th.fill((X > 9) & (X < 12) & (Y == 11), '#f07a58')
I = '/mnt/project-files/giao-dien/icon/'
ds = [Image.open(I + n + '.png').convert('RGBA') for n in ('nguoi', 'sach', 'dan', 'mon', 'bando', 'danh', 'tuyet', 'cup', 'rang', 'den', 'ngoc', 'boi')] + [th.image()]
ic = Image.new('RGBA', (24 * len(ds), 24))
for i, im in enumerate(ds): ic.paste(im, (i * 24, 0))
ic.save(RA + 'icon.png')
h = Image.new('RGBA', (4 * 30, 24))
for i, c in enumerate((-9, -3, 6, -1)):
    s = Sprite(30, 24)
    for q, mau in (((13, 12), '#cdd6de'), ((16, 12), '#ffffff')):
        s.fill(s.stroke([(q[0], 12), (q[0] - 3, 12 + c * .5), (q[0] - 8, 12 + c)], 3, 1), mau); s.fill(s.stroke([(q[0] - 6, 12 + c * .85), (q[0] - 9, 12 + c)], 1.4), '#2a2c3a')
    s.fill(s.stroke([(7, 13), (15, 12), (20, 12)], 2.6, 2), '#ffffff'); s.fill(s.stroke([(20, 12), (24, 10), (26, 11)], 1.2), '#ffffff'); s.fill(s.stroke([(26, 11), (29, 12)], 1), '#d99a3c'); s.fill(s.stroke([(7, 13), (1, 14)], 1), '#2a2c3a')
    s.dots([(25, 9), (26, 9)], '#d8382c'); h.paste(s.image(), (i * 30, 0))
h.save(RA + 'hac.png')
