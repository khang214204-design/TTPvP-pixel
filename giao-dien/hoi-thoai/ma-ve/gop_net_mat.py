"""Gộp các hình chụp từ chan_dung_nguoi_choi.js thành một chân dung và một tấm nét mặt."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops

R, D = Path(sys.argv[1]), Path(__file__).resolve().parent / '../trang'
net, mieng = json.loads((R / 'ds.json').read_text())
nen = Image.open(R / 'nen.png').convert('RGBA')
x0, y0, x1, _ = nen.getbbox()
khung = (x0, y0, x1, y0 + round((x1 - x0) * 1.17))
co = (round((x1 - x0) * 860 / (khung[3] - y0)), 860)
mo = lambda t: Image.open(R / f'{t}.png').convert('RGBA').crop(khung).resize(co, Image.LANCZOS)
nen = mo('nen')


def cho(ten):  # khung chung của mọi chỗ khác hình nền
    hop = [ImageChops.difference(mo(t).convert('RGB'), nen.convert('RGB')).convert('L').point(lambda v: 255 * (v > 6)).getbbox() for t in ten]
    hop = [h for h in hop if h]
    return [min(h[0] for h in hop) - 2, min(h[1] for h in hop) - 2, max(h[2] for h in hop) + 2, max(h[3] for h in hop) + 2]


A, B = cho([f'{k}-{n}' for k in 'mn' for n in net]), cho(['g-' + m for m in mieng])
(aw, ah), (bw, bh) = ((h[2] - h[0], h[3] - h[1]) for h in (A, B))
tam = Image.new('RGBA', (max(aw * len(net), bw * len(mieng)), ah * 2 + bh))
for i, n in enumerate(net):
    for j, k in enumerate('mn'):
        tam.paste(mo(f'{k}-{n}').crop(A), (i * aw, j * ah))
for i, m in enumerate(mieng):
    tam.paste(mo('g-' + m).crop(B), (i * bw, 2 * ah))
nen.save(D / 'cd-nguoi-choi.webp', quality=90, method=6)
tam.save(D / 'cd-nguoi-choi-net.webp', quality=92, method=6)
(D / 'cd-nguoi-choi.json').write_text(json.dumps(dict(net=net, mieng=mieng, mat=[A[0], A[1], aw, ah], cho_mieng=[B[0], B[1], bw, bh])))
print(co, A, B, tam.size)
