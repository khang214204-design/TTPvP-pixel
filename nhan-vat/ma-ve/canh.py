"""Cảnh di tích: vách đá, nền, cột, tường, cửa, bệ đá khắc quẻ, rương, đồ lặt vặt."""
import math
import numpy as np
from pix import Sprite, ramp, noise, erode, dilate, shift, blur

ROCK = ramp('#3a2a26', '#4f3a30', '#664b3a', '#7d5e46', '#957253')
EARTH = ramp('#573a28', '#6b4830', '#7f573a', '#936746', '#a87a55', '#bb8d64')
STONE = ramp('#4a4340', '#635a52', '#7d7164', '#988a77', '#b1a28a', '#c9ba9e')
SIDE = ramp('#363136', '#474046', '#595055', '#6b6062', '#7d7170')
PLASTER = ramp('#6d6353', '#837762', '#978a72', '#a99c82', '#b9ad93')
RED = ramp('#4c1f19', '#6b2c20', '#8c3d2a', '#ac5437', '#c97049', '#de9063')
WOOD = ramp('#2f1a14', '#46271b', '#5f3724', '#7b4b30', '#96623f')
GOLD = ramp('#6b4a1c', '#977028', '#c49a3c', '#e6c462', '#fbeaa0')
LINE = '#2a1d1a'


def speck(w, h, seed, amt=.12, sx=7, sy=4):
    return (noise(w, h, sx, sy, seed, 3) - .5) * amt * 2


def vach_da(w=480, h=176):
    """Vách hang nhiều lớp đá lượn sóng, ghép nối ngang được."""
    s = Sprite(w, h)
    x = np.arange(w) / w * math.tau
    y = np.arange(h)[:, None]
    warp = 9 * np.sin(x * 1 + .7) + 6 * np.sin(x * 2 + 2.1) + 3 * np.sin(x * 5 + .4) + 1.6 * np.sin(x * 11)
    q = (y + warp[None] * (.4 + y / h)) / 21
    jag = np.round(1.2 * np.sin(x * 37) + .9 * np.sin(x * 61 + 1))[None] / 21
    q = q + jag
    k = np.floor(q).astype(int)
    f = q - k
    tone = np.array([.52, .34, .6, .42, .7, .38, .55, .3, .62, .45, .5, .36, .5])[np.clip(k + 1, 0, 12)]
    n = noise(w, h, 40, 5, 3, 3)
    blend = np.linspace(0, 1, 40)[None]  # nối mép trái-phải
    n[:, -40:] = n[:, -40:] * (1 - blend) + n[:, :1] * blend
    v = tone + (n - .5) * .5 + (.5 - f) * .16
    i = np.clip((v * 5).astype(int), 0, 4)
    s.px[..., :3] = ROCK[i]
    s.px[..., 3] = 255
    edge = (k != np.roll(k, 1, 0))
    edge[0] = False
    gap = noise(w, h, 26, 4, 9, 2) > .42
    s.px[edge & gap, :3] = (44, 31, 29)
    hi = shift(edge, 0, 1) & gap
    s.px[hi, :3] = ROCK[4]
    return s


def nen_dat(w=480, h=126):
    """Nền đất nứt, phối cảnh nhẹ (gần thì vân to)."""
    s = Sprite(w, h)
    n = noise(w, h, 46, 9, 21, 4) * .75 + noise(w, h, 9, 3, 22, 2) * .25
    v = .1 + n * .85
    i = np.clip((v * 6).astype(int), 0, 5)
    s.px[..., :3] = EARTH[i]
    s.px[..., 3] = 255
    r = np.random.default_rng(5)
    for _ in range(15):  # vết nứt gãy khúc
        x, y = r.uniform(0, w), r.uniform(8, h - 4)
        pts = [(x, y, 1)]
        d = r.choice([-1, 1])
        for _ in range(r.integers(3, 7)):
            x += d * r.uniform(5, 13)
            y += r.uniform(-2.6, 3.2)
            pts.append((x, y, 1))
        m = s.stroke(pts, 1.4, .8)
        s.fill(shift(m, 0, 1), EARTH[5])
        s.fill(m, EARTH[0])
        if len(pts) > 4:
            a = pts[2]
            m = s.stroke([a, (a[0] + d * 3, a[1] + 4, 1), (a[0] + d * 9, a[1] + 6, 1)], 1, .8)
            s.fill(m, EARTH[0])
    for _ in range(60):
        x, y = int(r.integers(2, w - 3)), int(r.integers(4, h - 2))
        s.dots([(x, y), (x + 1, y)], '#c79a70')
        s.dots([(x, y + 1), (x + 1, y + 1)], '#573a28')
    return s


def mang_da(w, h, seed):
    s = Sprite(w, h)
    r = np.random.default_rng(seed)
    L = [(w * .04, h - 2, 1)]
    R = []
    for i in range(1, 5):
        t = i / 5
        L.append((w * (.04 + .4 * t) + r.uniform(-2, 1), h * (1 - t**.8) + 2, 1))
        R.append((w * (.96 - .4 * t) + r.uniform(-1, 2), h * (1 - t**.8) + 2, 1))
    m = s.poly(L + [(w * .5, 2, 1)] + R[::-1] + [(w * .96, h - 2, 1)])
    ridge = s.poly([(w * .5, 2, 1), (w * .56, h * .3, 1), (w * .5, h * .55, 1), (w * .6, h, 1), (w, h, 1), (w, 0, 1)], False)
    f = [(ridge, .26, 0)] + [(s.stroke([(w * (.3 + .1 * i), h * (.45 + .12 * i)), (w * (.24 + .12 * i), h * (.8 + .05 * i))], 1.2), -.25, .5) for i in range(3)]
    s.part(m, ROCK, LINE, base=.42, vol=1, folds=f, tex=speck(w, h, seed, .2, 8, 9))
    return s


def cot(h=150, vo=False):
    """Cột gỗ sơn đỏ có đế đá; vo=True là cột gãy lộ lõi cháy."""
    w = 40
    s = Sprite(w, h)
    x = (np.arange(w) - 10) / 20
    cyl = np.clip(1 - np.abs(x - .62) * 1.5, 0, 1)[None] * np.ones((h, 1))
    grain = noise(w, h, 3, 40, 7, 2) - .5
    top = [(10, 0), (30, 0)] if not vo else [(10, 44), (12, 34), (14, 39), (16, 25), (18, 33), (21, 29), (22, 14), (25, 27), (27, 22), (30, 38)]
    m = s.poly(top + [(30, h - 14), (10, h - 14)], False)
    s.part(m, RED, LINE, base=.16, vol=0, tex=cyl * .66 + grain * .42)
    s.fill(s.stroke([(15, 60), (14.6, 78), (15.4, 96)], .9) & m, RED[0])
    s.fill(s.stroke([(23, 70), (23.6, h - 26)], .9) & m, RED[1])
    if vo:
        core = s.poly([(12, 40), (15, 34), (16, 27), (19, 36), (22, 22), (25, 33), (28, 30), (28, 46), (24, 54), (22, 47), (18, 58), (15, 48), (12, 50)], False) & erode(m)
        s.part(core, WOOD, None, base=.2, vol=0, tex=grain * .9)
    else:
        bite = s.poly([(9, 52), (14, 55), (13, 61), (18, 66), (14, 72), (17, 78), (9, 84)], False) & m
        s.part(bite, WOOD, LINE, base=.3, vol=0, tex=grain * .8)
    for y0, x0, hh in ((h - 16, 7, 6), (h - 11, 4, 9)):
        b = s.poly([(x0, y0), (40 - x0, y0), (40 - x0 + 1, y0 + hh), (x0 - 1, y0 + hh)], False)
        s.part(b, STONE, LINE, base=.3, vol=.6, tex=cyl * .45 + speck(w, h, 4, .14))
    s.dots([(9, h - 5), (10, h - 6), (11, h - 5), (27, h - 8), (28, h - 7)], '#4a4340')
    return s


def tuong(w=180, h=150):
    """Mảng tường vữa bong tróc, chân tường ốp đá."""
    s = Sprite(w, h)
    m = np.ones((h, w), bool)
    s.part(m, PLASTER, None, base=.52, vol=0, tex=(noise(w, h, 34, 26, 31, 4) - .5) * 1.1)
    for pts in ([(14, 0), (20, 18), (15, 30), (24, 44), (21, 60)], [(24, 44), (34, 52)], [(66, 110), (74, 96), (70, 84), (80, 74)], [(170, 20), (160, 36), (166, 52), (156, 70)]):
        k = s.stroke([(*p, 1) for p in pts], 1.3, .8)
        s.fill(shift(k, 1, 0), PLASTER[4])
        s.fill(k, '#544a3e')
    for cx, cy, r in ((44, 100, 13), (150, 96, 10)):  # mảng vữa bong lộ gạch
        a = np.linspace(0, math.tau, 11)[:-1]
        rr = np.random.default_rng(cx).uniform(.6, 1.15, 10) * r
        b = s.poly([(cx + math.cos(t) * q * 1.5, cy + math.sin(t) * q, 1) for t, q in zip(a, rr)], False)
        yy, xx = np.mgrid[:h, :w]
        row = yy // 6
        joint = (yy % 6 == 0) | ((xx + row % 2 * 7) % 14 == 0)
        s.part(b, ramp('#6e4a38', '#865c45', '#9b7056'), '#544a3e', base=.5, vol=0, tex=speck(w, h, 8, .4))
        s.fill(b & joint, '#4e362c')
    for i, x0 in enumerate(range(-10, w, 34)):
        q = s.poly([(x0, h - 16), (x0 + 33, h - 16), (x0 + 33, h), (x0, h)], False)
        s.part(q, STONE, LINE, base=.42 + (i % 3) * .05, vol=.5, tex=speck(w, h, 40 + i, .16))
    s.fill(np.arange(h)[:, None] * np.ones((1, w)) == h - 17, STONE[4])
    return s


def cua_so():
    s = Sprite(66, 76)
    s.part(s.poly([(4, 2), (62, 2), (62, 64), (4, 64)], False), RED, LINE, base=.5, vol=1, tex=speck(66, 76, 3, .16, 3, 14))
    s.fill(s.poly([(9, 7), (57, 7), (57, 60), (9, 60)], False), '#1c1416')
    bars = np.zeros((76, 66), bool)
    for x in (15, 24, 41, 50):
        bars |= s.poly([(x, 7), (x + 2, 7), (x + 2, 60), (x, 60)], False)
    for y in (13, 24, 41, 52):
        bars |= s.poly([(9, y), (57, y), (57, y + 2), (9, y + 2)], False)
    c = s.poly([(33, 17), (46, 33.5), (33, 50), (20, 33.5)], False)
    ci = s.poly([(33, 21), (42.6, 33.5), (33, 46), (23.4, 33.5)], False)
    bars = (bars & ~c) | (c & ~ci) | s.ell(33, 33.5, 4.4, 4.4) & ~s.ell(33, 33.5, 2.2, 2.2)
    bars |= s.poly([(32, 21), (34, 21), (34, 29), (32, 29)], False) | s.poly([(32, 38), (34, 38), (34, 46), (32, 46)], False)
    gone = s.poly([(44, 38, 1), (57, 36, 1), (57, 52, 1), (49, 50, 1), (46, 45, 1)], False)
    bars &= ~gone
    s.fill(dilate(bars) & s.poly([(9, 7), (57, 7), (57, 60), (9, 60)], False), '#2e1712')
    s.part(bars, RED, None, base=.45, vol=.4)
    s.part(s.poly([(1, 63), (65, 63), (65, 71), (1, 71)], False), RED, LINE, base=.55, vol=1.2, round_=2)
    return s


def cua():
    """Cửa đôi, một cánh hé mở."""
    s = Sprite(96, 142)
    wood = speck(96, 142, 6, .3, 3, 30)
    s.part(s.poly([(2, 0), (94, 0), (94, 134), (2, 134)], False), RED[:5], LINE, base=.4, vol=1, tex=wood)
    s.fill(s.poly([(11, 8), (85, 8), (85, 134), (11, 134)], False), '#120c0e')
    for a, b, d in ((12, 45, 0), (62, 84, 5)):
        p = s.poly([(a, 9 + d), (b, 9), (b, 133), (a, 133 + (0 if not d else -3))], False)
        s.part(p, RED[:4], LINE, base=.45 if not d else .3, vol=.6, tex=wood)
        for y0, y1 in ((16, 60), (68, 78), (86, 126)):
            q = s.poly([(a + 5, y0), (b - 5, y0), (b - 5, y1), (a + 5, y1)], False)
            s.part(q, RED[:4], LINE, base=.28 if not d else .2, vol=.5, tex=wood)
            s.fill(shift(q & ~erode(q), 0, 1) & erode(q) & (np.arange(142)[:, None] > y1 - 3), RED[3])
        for y in range(20, 58, 6):
            s.fill(s.stroke([(a + 6, y), (b - 6, y)], .9), RED[0])
    s.part(s.ell(41, 73, 3.4, 3.4), GOLD, LINE, round_=1.2)
    s.fill(s.ell(41, 78, 2.6, 3.6) & ~s.ell(41, 78, 1.4, 2.4), GOLD[2])
    s.part(s.poly([(0, 132), (96, 132), (96, 141), (0, 141)], False), RED[:5], LINE, base=.5, vol=1.2, round_=2, tex=wood)
    return s


QUE = ['111', '011', '101', '001', '110', '010', '100', '000']  # tám quẻ bát quái


def be_da(w=270, h=112):
    """Bệ đá lớn nhìn chếch, mặt trước khắc tám quẻ."""
    s = Sprite(w, h)
    A, B, C, D, E = (6, 26), (90, 4), (264, 22), (190, 62), (6, 30)
    top = s.poly([A, B, C, D], False)
    H = 38
    front = s.poly([A, D, (D[0], D[1] + H), (A[0], A[1] + H - 8)], False)
    right = s.poly([D, C, (C[0], C[1] + H - 8), (D[0], D[1] + H)], False)
    s.part(front, SIDE, LINE, base=.62, vol=0, tex=speck(w, h, 11, .34, 14, 6))
    s.part(right, SIDE, LINE, base=.24, vol=0, tex=speck(w, h, 12, .3, 14, 6))
    s.part(top, STONE, LINE, base=.6, vol=0, tex=speck(w, h, 13, .42, 22, 6))
    # viền mép sáng, mẻ cạnh
    rim = s.stroke([(*A, 1), (*D, 1), (*C, 1)], 2.2)
    s.fill(rim, STONE[5])
    r = np.random.default_rng(2)
    for _ in range(16):
        t = r.random()
        P, Q = ((A, D) if r.random() < .6 else (D, C))
        x, y = P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t
        s.fill(s.poly([(x - 3, y - 1.4), (x + 3, y - 1), (x + 1.6, y + 2.6), (x - 1.4, y + 2)], False) & (front | right | top), SIDE[2])
    # đường ghép đá trên mặt + vòng tròn trận
    for a, b, c, d in ((A, B, D, C),):
        for t in (.34, .67):
            p = (a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t)
            q = (b[0] + (d[0] - b[0]) * t, b[1] + (d[1] - b[1]) * t)
            m = s.stroke([p, q], 1) & erode(top)
            s.fill(m, STONE[1])
            s.fill(shift(m, 0, 1) & erode(top), STONE[5])
    ring = (s.ell(138, 29, 62, 14.5) & ~s.ell(138, 29, 60, 13.4)) | (s.ell(138, 29, 48, 10.8) & ~s.ell(138, 29, 46.4, 9.9))
    s.fill(ring & erode(top), STONE[1])
    # quẻ khắc chìm trên mặt trước, nghiêng theo cạnh
    k = (D[1] - A[1]) / (D[0] - A[0])
    for i, g in enumerate(QUE):
        x0 = 18 + i * 21
        for j, bit in enumerate(g):
            for a, b in (((0, 12),) if bit == '1' else ((0, 5), (7, 12))):
                y = A[1] + (x0 - A[0]) * k + 11 + j * 5
                m = s.poly([(x0 + a, y + a * k), (x0 + b, y + b * k), (x0 + b, y + b * k + 2.2), (x0 + a, y + a * k + 2.2)], False) & front
                s.fill(shift(m, 0, 1) & front, SIDE[4])
                s.fill(m, '#2b262b')
    for pts in ([(120, 62), (126, 70), (122, 80), (130, 88)], [(226, 46), (220, 58), (226, 68)], [(60, 20), (74, 24), (82, 21), (96, 27)]):
        s.fill(s.stroke([(*p, 1) for p in pts], 1.1, .8) & (front | right | top), LINE)
    moss = ((noise(w, h, 9, 4, 77, 3) > .56) & erode(front | right) & (blur(~(front | right | top), 5) > .16) & (np.arange(h)[:, None] > 46))
    s.part(moss, ramp('#3f4a30', '#55613b', '#6e7a48'), None, base=.5, vol=0, tex=speck(w, h, 5, .6))
    return s


def bac_thap(w=120, h=34):
    """Bệ thấp / bậc đá xếp khối."""
    s = Sprite(w, h)
    top = s.poly([(8, 2), (w - 2, 2), (w - 8, 13), (2, 13)], False)
    s.part(top, STONE, LINE, base=.68, vol=0, tex=speck(w, h, 15, .34, 14, 4))
    xs = [2, 30, 53, 86, w - 8]
    for i, (a, b) in enumerate(zip(xs, xs[1:])):
        q = s.poly([(a, 13), (b + .5, 13), (b + .5, h - 2 - (i % 2)), (a, h - 2 - (i % 2))], False)
        s.part(q, STONE, LINE, base=.4 + .06 * (i % 2), vol=.8, tex=speck(w, h, 16 + i, .24))
    s.fill(s.stroke([(3, 13), (w - 9, 13)], 1), STONE[5])
    return s


def vung_nuoc(w=150, h=38):
    s = Sprite(w, h)
    m = s.poly([(2, 20), (18, 10), (44, 8), (62, 3), (96, 5), (118, 11), (148, 18), (126, 27), (98, 29), (74, 35), (38, 31), (16, 30)])
    y = np.arange(h)[:, None] / h
    s.part(m, ramp('#2a3042', '#364056', '#45536c', '#5a6b84', '#8798a6'), '#3a2a22', base=.36, vol=0, tex=(noise(w, h, 40, 3, 6, 3) - .5) * .6 + (.5 - y) * .3)
    s.fill(shift(m, 0, 1) & ~m & (np.arange(h)[:, None] > 14), EARTH[5])
    for x, yy, l in ((50, 13, 14), (92, 19, 20), (34, 22, 10), (70, 27, 9)):
        s.fill(s.stroke([(x, yy), (x + l, yy)], .9), '#a9bac0')
    return s


def soi(seed, w=16, h=11):
    s = Sprite(w, h)
    r = np.random.default_rng(seed)
    a = np.linspace(0, math.tau, 8)[:-1]
    q = r.uniform(.7, 1, 7)
    m = s.poly([(w / 2 + math.cos(t) * k * (w / 2 - 1.5), h / 2 + math.sin(t) * k * (h / 2 - 1.5), 1) for t, k in zip(a, q)], False)
    s.part(m, ROCK if seed % 2 else STONE, LINE, base=.5, vol=1.4, round_=1.6)
    return s


def vai_rach(i=0, n=6, w=56, h=62):
    """Rèm vải rách treo trên cao, khung thứ i/n đung đưa."""
    s = Sprite(w, h)
    t = i / n * math.tau
    d = lambda y, p: math.sin(t + p) * 2.4 * (y / h) ** 1.4
    pts = [(2, 0), (54, 0), (51, 14), (52, 26), (47, 40), (45, 24), (41, 32), (38, 54), (33, 34), (29, 28), (24, 44), (20, 60), (16, 38), (12, 26), (8, 34), (5, 18)]
    m = s.poly([(x + d(y, x * .05), y, 1) for x, y in pts], False)
    f = [(s.stroke([(x, 0), (x + d(30, x * .05), 30), (x - 1 + d(56, x * .05), 56)], 1.6), a, .8) for x, a in ((10, -.24), (22, -.26), (35, -.24), (46, -.2), (16, .16), (29, .16), (41, .16))]
    s.part(m, ramp('#6b2418', '#8f3a1f', '#b35628', '#d27a38', '#eba355'), LINE, base=.6, vol=.4, folds=f, tex=-np.arange(h)[:, None] / h * .14)
    return s


def ruong(mo=0.):
    """Rương gỗ viền vàng; mo: 0 đóng, 1 mở hẳn. Khung 64x60, đáy ở y=56."""
    s = Sprite(64, 60)
    wood = speck(64, 60, 9, .26, 16, 2)
    if mo > .3:  # lòng rương và nắp ngửa ra sau
        k = (mo - .3) / .7
        y0 = 30 - 17 * k
        lid = s.poly([(7, 32, 1), (6, y0 + 6), (12, y0), (52, y0), (58, y0 + 6), (57, 32, 1)])
        s.part(lid, WOOD, LINE, base=.28, vol=.4, tex=wood)
        for y in np.arange(y0 + 7, 31, 6):
            s.fill(s.stroke([(9, y), (55, y)], .9), WOOD[0])
        s.part(lid & ~erode(erode(erode(erode(lid)))), GOLD, LINE, base=.45, vol=.8, round_=1.5)
        s.fill(s.poly([(8, 28), (56, 28), (56, 35), (8, 35)], False), '#1c0f0c')
        s.part(s.poly([(12, 34), (16, 30), (24, 31.4), (31, 28.6), (40, 31), (47, 29.6), (53, 34)]), GOLD, None, base=.7, vol=1, round_=1.2, tex=speck(64, 60, 5, .5, 2, 2))
    body = s.poly([(7, 33), (57, 33), (55.6, 56), (8.4, 56)], False)
    s.part(body, WOOD, LINE, base=.52, vol=0, tex=wood)
    for y in (40, 46.6):
        m = s.stroke([(8, y), (56, y)], .9)
        s.fill(m, WOOD[0])
        s.fill(shift(m, 0, 1), WOOD[4])
    if mo <= .3:
        d = -3 * mo
        lid = s.poly([(6, 35 + d, 1), (6.6, 25 + d), (13, 18.6 + d), (32, 17 + d), (51, 18.6 + d), (57.4, 25 + d), (58, 35 + d, 1)])
        s.part(lid, WOOD, LINE, base=.5, vol=1, round_=4, tex=wood)
        for y in (23.6, 29):
            s.fill(s.stroke([(8, y + d), (32, y - 1.4 + d), (56, y + d)], .9), WOOD[0])
        s.part(lid & s.poly([(4, 31 + d), (60, 31 + d), (60, 36 + d), (4, 36 + d)], False), GOLD, LINE, base=.6, vol=1, round_=1.4)
        for x in (6, 50):
            s.part(lid & s.poly([(x, 10), (x + 8, 10), (x + 8, 36), (x, 36)], False), GOLD, LINE, base=.55, vol=1, round_=2)
    for x in (7, 50):
        s.part(body & s.poly([(x, 32), (x + 7, 32), (x + 7, 57), (x, 57)], False), GOLD, LINE, base=.5, vol=1, round_=2)
        s.dots([(x + 3, 38), (x + 3, 51)], '#fbeaa0')
    s.part(body & s.poly([(7, 52), (57, 52), (57, 57), (7, 57)], False), GOLD, LINE, base=.5, vol=1, round_=1.4)
    s.part(body & s.poly([(7, 33), (57, 33), (57, 37), (7, 37)], False), GOLD, LINE, base=.6, vol=1, round_=1.4)
    # khoá ngọc hình thoi
    s.part(s.poly([(32, 33.6), (38, 40.4), (32, 47.4), (26, 40.4)], False), GOLD, LINE, base=.7, vol=1.4, round_=1.6)
    s.part(s.ell(32, 40.5, 2.6, 2.6), ramp('#24564c', '#4fa28a', '#8fdcbc', '#d8fbe6'), '#24564c', round_=1)
    return s
