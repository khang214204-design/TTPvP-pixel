"""Hiệu ứng: lửa, vòng phép, kiếm quang, đốm sáng. Cạnh pixel cứng, vẽ chồng kiểu cộng sáng."""
import math
import numpy as np
from pix import Sprite, ramp, noise, dilate

ROCK = ramp('#3a2a26', '#4f3a30', '#664b3a', '#7d5e46', '#957253')

LUA = ['#a8321a', '#e2601f', '#f99a2c', '#ffd257', '#fff6c2']


def lua(i, n=8, w=24, h=36):
    """Ngọn lửa đuốc, gốc ở (12, 32)."""
    s = Sprite(w, h)
    t = i / n * math.tau
    y, x = np.mgrid[:h, :w] + .5
    u = (32 - y) / 27                       # 0 ở gốc, 1 ở ngọn
    sway = np.sin(t - u * 4) * 2.6 * np.clip(u, 0, 1) + np.sin(2 * t - u * 7) * 1.1 * np.clip(u, 0, 1)
    wd = 7.4 * np.sqrt(np.clip(1 - u, 0, 1)) * np.clip((u + .16) * 3.4, 0, 1)
    d = 1 - np.abs(x - 12 - sway) / np.maximum(wd, .01)
    side = np.abs(x - (12 + 5.4 * math.cos(t + 1)))  # lưỡi lửa phụ
    d2 = (1 - side / 2.6) * (u > 0) * (u < .5 + .16 * math.sin(2 * t)) * .5
    v = np.maximum(d * (1.15 - u * .75), d2) + .12 * np.sin(x * 1.7 + y * .9 - 2 * t)
    for k, c in zip((.02, .22, .42, .62, .82), LUA):
        s.fill((v > k) & (u > -.1) & (np.maximum(d, d2) > 0), c)
    for j in range(3):  # tàn lửa bay lên
        p = (i / n + j / 3) % 1
        s.dots([(12 + math.sin(j * 2.4 + p * 5) * 6, 14 - p * 13)], LUA[3 if p < .5 else 1])
    return s


def kiem_quang(i, n=6, w=80, h=20):
    """Kiếm khí bay ngang sang phải; xoay theo hướng bay trong game."""
    s = Sprite(w, h)
    t = i / n * math.tau
    cy = h / 2
    s.fill(s.poly([(4, cy), (50, cy - 5.4), (70, cy - 3.6), (78, cy), (70, cy + 3.6), (50, cy + 5.4)], False), '#5b6fb0')
    s.fill(s.poly([(12, cy), (52, cy - 3.8), (69, cy - 2.6), (76, cy), (69, cy + 2.6), (52, cy + 3.8)], False), '#a9c8ee')
    s.fill(s.poly([(26, cy), (54, cy - 2.2), (68, cy - 1.7), (74, cy), (68, cy + 1.7), (54, cy + 2.2)], False), '#ffffff')
    for j in range(5):
        p = (i / n + j * .37) % 1
        x, y = 56 - p * 50, cy + math.sin(j * 2.1 + t) * (3 + 4 * p)
        s.fill(s.stroke([(x, y), (x + 8 * (1 - p) + 2, y)], 1), '#d9e6ff' if p < .5 else '#8a86d6')
    return s


MAU = {  # viền, thân, lõi
    'ngoc': ('#2f7a63', '#8fe6c0', '#f2fff8'),
    'lua': ('#a8321a', '#f99a2c', '#fff1b0'),
    'hoa': ('#7a2a6a', '#f07ab8', '#fff0fa'),
    'da': ('#5a3f2e', '#d8a868', '#fff0d0'),
    'loi': ('#5a3fb8', '#c9a8ff', '#fffbe0'),
    'kiem': ('#5b6fb0', '#a9c8ee', '#ffffff'),
    'ma': ('#3c1a70', '#a45cf0', '#f6e8ff'),
}


def dan_ngoc(i, n=6, w=80, h=32):
    """Cầu linh lực xanh ngọc bay sang phải, tâm (60, 16)."""
    s = Sprite(w, h)
    t = i / n * math.tau
    A, B, C = MAU['ngoc']
    for k in range(3):  # ba dải khí xoắn phía sau
        ph = t + k * math.tau / 3
        pts = [(56 - j * 9, 16 + math.sin(ph + j * .9) * (8 - j * .8)) for j in range(6)]
        s.fill(s.stroke(pts, 4.4, .8), A)
        s.fill(s.stroke(pts[:5], 2, .8), B)
    s.fill(s.ell(60, 16, 12, 12), A)
    s.fill(s.ell(60, 16, 10.4, 10.4), B)
    s.fill(s.ell(61.5, 15, 6.4 + math.sin(t) * .8, 6.4 + math.sin(t) * .8), C)
    s.fill(s.stroke([(60 + math.cos(t + q) * 9, 16 + math.sin(t + q) * 9) for q in (0, .7, 1.4)], 1.6, .8), C)
    return s


def dan_lua(i, n=6, w=80, h=32, mau=LUA):
    """Cầu lửa bay sang phải, tâm (60, 16)."""
    s = Sprite(w, h)
    t = i / n * math.tau
    y, x = np.mgrid[:h, :w] + .5
    u = np.clip((62 - x) / 56, 0, 1)
    cy = 16 + np.sin(u * 9 + t) * 3 * u
    wd = 12 * (1 - u) ** .8 + 1.6 * np.sin(u * 16 + 2 * t) * u * (1 - u) * 3
    v = np.where(x < 62, 1 - np.abs(y - cy) / np.maximum(wd, .01), 1 - np.hypot(x - 62, y - 16) / 12) - u * .25
    for k, c in zip((0, .2, .4, .6, .78), mau):
        s.fill(v > k, c)
    for j in range(4):
        p = (i / n + j / 4) % 1
        s.dots([(40 - p * 34, 16 + math.sin(j * 2.3 + p * 3) * 11)], mau[3 if p < .5 else 1])
    return s


def no(mau, i, n=8, w=96):
    """Nổ khi đạn hoặc đòn nặng chạm đích, tâm (48, 48)."""
    s = Sprite(w, w)
    A, B, C = MAU[mau]
    c, p = w / 2, (i + 1) / n
    r = 42 * (1 - (1 - p) ** 2.4)
    th = 11 * (1 - p) + .8
    s.fill(s.ell(c, c, r, r) & ~s.ell(c, c, r - th - 2, r - th - 2), A)
    s.fill(s.ell(c, c, r - 1, r - 1) & ~s.ell(c, c, r - th, r - th), B)
    for k in range(14):
        a = k / 14 * math.tau + (k % 2) * .2
        r0, r1 = r * .4, min(46, r * (1.1 if k % 2 else .82) + 3)
        if p < .9:
            s.fill(s.stroke([(c + math.cos(a) * r0, c + math.sin(a) * r0), (c + math.cos(a) * r1, c + math.sin(a) * r1)], 3.4 * (1 - p) + .7, .8), C if k % 3 else B)
    if p < .6:
        for q, col in ((22, B), (16, C)):
            s.fill(s.ell(c, c, q * (1 - p * 1.6), q * (1 - p * 1.6)), col)
    return s


def toe(loai, i, n=6, w=64):
    """Tia chớp khi trúng đòn ('trung') hoặc đỡ được ('do'), tâm (32, 32)."""
    s = Sprite(w, w)
    A, B, C = ('#b8481f', '#ffc14a', '#ffffff') if loai == 'trung' else ('#3b6fb8', '#9fe0ff', '#ffffff')
    c, p = w / 2, i / n
    if loai == 'do':  # vành khiên loé lên
        r = 14 + 14 * p
        s.fill(s.ell(c, c, r * .5, r) & ~s.ell(c - 2 - 3 * (1 - p), c, r * .5, r - .6), B if p > .4 else C)
    for k in range(8):
        a = k / 8 * math.tau + .35
        L = (28 if k % 2 else 18) * min(1, .55 + p)
        r0 = L * max(0, p * 1.15 - .1)
        if r0 >= L:
            continue
        for wd, col in ((5.4, A), (3.2, B), (1.6, C)):
            s.fill(s.stroke([(c + math.cos(a) * r0, c + math.sin(a) * r0), (c + math.cos(a) * L, c + math.sin(a) * L)], wd * (1 - p) + .5, .7), col)
    if p < .5:
        s.fill(s.ell(c, c, 9 * (1 - p * 1.8), 9 * (1 - p * 1.8)), C)
    return s


LUA_MA = ['#2a1250', '#5a2a9a', '#8f46e0', '#c48cff', '#f6e8ff']
LUA_HO = ['#5a2a78', '#a83a9a', '#f07ab8', '#ffb8dc', '#fff0fa']


def dan_loi(i, n=6, w=80, h=32):
    """Cầu sét, tâm (60, 16), tia chớp giật phía sau."""
    s = Sprite(w, h)
    r = np.random.default_rng(i)
    A, B, C = MAU['loi']
    for k in range(3):
        pts = [(58 - j * 10, 16 + r.uniform(-8, 8) * (j > 0), 1) for j in range(6)]
        s.fill(s.stroke(pts, 3.4, 1), A)
        s.fill(s.stroke(pts, 1.4, .8), C if k else B)
    s.fill(s.ell(60, 16, 11, 11), A)
    s.fill(s.ell(60, 16, 9, 9), B)
    s.fill(s.ell(61, 15, 5.4 + i % 2, 5.4 + i % 2), C)
    for k in range(4):
        a = r.uniform(0, math.tau)
        s.fill(s.stroke([(60 + math.cos(a) * 6, 16 + math.sin(a) * 6), (60 + math.cos(a + .5) * 10, 16 + math.sin(a + .5) * 10, 1), (60 + math.cos(a) * 14, 16 + math.sin(a) * 14)], 1.2), C)
    return s


def dan_da(i, n=6, w=80, h=40):
    """Tảng đá xoay bay sang phải, tâm (56, 20)."""
    s = Sprite(w, h)
    t = i / n * math.tau
    rr = (15, 13, 16, 12.6, 15, 13.4, 16, 13)
    P = lambda a, k: (56 + math.cos(a + t) * k, 20 + math.sin(a + t) * k)
    m = s.poly([(*P(j / 8 * math.tau, r), 1) for j, r in enumerate(rr)], False)
    cr = [(s.stroke([P(.4, 3), P(.9, 9), P(.6, 14)], 1.3), -.4, .5), (s.stroke([P(3, 2), P(3.6, 8), P(3.2, 14)], 1.3), -.4, .5)]
    s.part(m, ROCK, '#2a1d1a', base=.5, vol=1.6, folds=cr)
    for j in range(7):
        p = (i / n + j * .29) % 1
        x, y, r = 40 - p * 36, 20 + math.sin(j * 2.2) * 12, 3.4 * (1 - p) + .6
        s.fill(s.ell(x, y, r, r), '#b99570' if j % 2 else '#8d6b4c')
    return s


def loi_giang(i, n=6, w=64, h=236):
    """Cột sét giáng từ trời, chạm đất ở (32, 224)."""
    s = Sprite(w, h)
    r = np.random.default_rng(i * 7 + 1)
    A, B, C = MAU['loi']
    f = (.5, 1, 1.25, 1, .6, .25)[i]
    pts = [(32 + r.uniform(-11, 11) * (0 < j < 9), 224 * j / 9, 1) for j in range(10)]
    if i == 0:
        pts = pts[:7]
    for wd, c in ((13, A), (8, B), (3.6, C)):
        s.fill(s.stroke(pts, wd * f + .4), c)
    for k in range(4 if i < 5 else 2):
        x, y = pts[int(r.integers(2, len(pts) - 1))][:2]
        d = r.choice([-1, 1])
        q = [(x, y), (x + d * 8, y + 7, 1), (x + d * 6, y + 14, 1), (x + d * 16, y + 24, 1)]
        s.fill(s.stroke(q, 3 * f + .4, .9), A)
        s.fill(s.stroke(q, 1.2, .8), C)
    if i:
        s.fill(s.ell(32, 224, 28 * min(1, .5 + i * .12), 7) & ~s.ell(32, 224, 28 * min(1, .5 + i * .12) - 2.4, 5.4), B)
        s.fill(s.ell(32, 224, 15 * f, 4.6 * f), C)
    return s


def chan_dat(i, n=6, w=144, h=56):
    """Mặt đất nứt và đá văng khi giáng chùy, tâm mặt đất (72, 44)."""
    s = Sprite(w, h)
    p = (i + 1) / n
    R = 66 * (1 - (1 - p) ** 2)
    s.fill(s.ell(72, 44, R, R * .16) & ~s.ell(72, 44, R - 5 * (1 - p) - 1.4, max(.5, R * .16 - 1.8 * (1 - p) - 1)), '#d8a868')
    r = np.random.default_rng(4)
    for k in range(9):
        a = r.uniform(0, math.tau)
        c, d = math.cos(a), math.sin(a) * .16
        L = min(R, 54)
        s.fill(s.stroke([(72 + c * 6, 44 + d * 6, 1), (72 + c * L * .5 + 3, 44 + d * L * .5 + 1, 1), (72 + c * L, 44 + d * L, 1)], 2.4 * (1.2 - p), .8), '#2f1d16')
    for k in range(13):
        x = 72 + (k - 6) * 9 * (.5 + p * .6)
        v = r.uniform(26, 58)
        y = 42 - v * p + 54 * p * p * r.uniform(.8, 1.2)
        z = r.uniform(2, 4.6) * (1.15 - p * .6)
        if 3 < y < 46:
            m = s.poly([(x - z, y, 1), (x, y - z, 1), (x + z, y - z * .3, 1), (x + z * .4, y + z, 1)], False)
            s.fill(dilate(m), '#2a1d1a')
            s.part(m, ROCK, None, base=.6, round_=1)
    return s


def ma_tran(i, n=8, w=176, h=88):
    """Ma khí bùng lên từ mặt đất (tuyệt kỹ ma tu), tâm mặt đất (88, 64)."""
    s = Sprite(w, h)
    A, B, C = MAU['ma']
    p = (i + 1) / n
    q, R = 1 - p, 82 * (1 - (1 - p) ** 2.2)
    s.fill(s.ell(88, 64, R, R * .26) & ~s.ell(88, 64, max(1, R - 9 * q - 2), max(.5, R * .26 - 4 * q - 1)), A)
    s.fill(s.ell(88, 64, R - 1.4, R * .26 - .8) & ~s.ell(88, 64, max(1, R - 5 * q - 2), max(.5, R * .26 - 3 * q - 1)), B)
    if p < .7:
        s.fill(s.ell(88, 64, 34 * (1 - p), 10 * (1 - p)), '#1b1024')
    for k in range(11):
        a = k / 11 * math.tau
        x, y = 88 + math.cos(a) * R * .62, 64 + math.sin(a) * R * .17
        z = (44 + (k * 7) % 15) * math.sin(math.pi * min(1, p * 1.05)) * (.7 + .3 * math.sin(k * 2.1))
        if z > 3:
            d = math.sin(k + i) * 4
            for wd, c, f in ((9, A, 1), (5.4, B, .8), (2.4, C, .55)):
                s.fill(s.stroke([(x, y), (x + d, y - z * .5 * f), (x + d * .3, y - z * f)], wd * (q + .25), .8), c)
    return s
