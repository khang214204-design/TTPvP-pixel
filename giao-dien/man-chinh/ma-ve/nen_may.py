"""Mây che lúc máy quay bay qua: ba cụm một dải, may-ngay.png và may-dem.png (3 ô 260x130). python3 nen_may.py <thư mục ra>"""
import sys
RA = sys.argv[1] + '/'
import numpy as np
from PIL import Image
from pix import noise
W, H = 260, 130
yy, xx = np.mgrid[:H, :W].astype(float); bay = np.tile(np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16, (H // 4 + 1, W // 4 + 1))[:H, :W]
MAU = {'ngay': [(214, 196, 200), (232, 214, 206), (246, 232, 214), (255, 246, 230)], 'dem': [(34, 42, 86), (48, 60, 112), (70, 86, 142), (104, 124, 176)]}
for ten, mau in MAU.items():
    ra = np.zeros((H, W * 3, 4), 'uint8')
    for k in range(3):
        r = np.random.default_rng(40 + k); s = np.zeros((H, W)); a = np.zeros((H, W)); n = noise(W, H, 9, 7, 50 + k)
        q = sorted([(r.uniform(40, 220), 0) for _ in range(26)]); ds = []
        for x, _ in q: t = 1 - abs(x - 130) / 105; ds.append((74 - 22 * t * r.random() + r.uniform(-4, 18), x, 13 + 25 * max(.12, t) * r.uniform(.6, 1)))
        for y, x, R in sorted(ds):
            d = np.hypot(xx - x, (yy - y) * 1.15) / R; m = d < 1 - (n - .5) * .16
            s[m] = (.52 + .42 * ((xx - x) / R * .45 - (yy - y) / R * .9) + (n - .5) * .3)[m]; a[m] = np.maximum(a[m], np.clip((1 - d) * 3.2 + .25, 0, 1)[m])
        a *= np.clip((118 - yy) / 34, 0, 1); i = np.clip((s * 3.4 + (bay - .5) * .9).astype(int), 0, 3); o = np.s_[:, k * W:(k + 1) * W]
        ra[o][..., :3] = np.array(mau)[i]; ra[o][..., 3] = (a > bay * .9 + .04) * 255
    ra[ra[..., 3] == 0] = 0; Image.fromarray(ra).save(RA + f'may-{ten}.png')
