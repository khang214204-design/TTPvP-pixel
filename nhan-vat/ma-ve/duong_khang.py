"""Đương Khang: lợn rừng nanh dài lông bạc, gãy một nanh, vẽ theo ảnh mẫu Khang gửi (mau/cot-truyen-2). Ba hướng xuong, len, ngang (quay phải).
Bản to: khung 320x288, chân 160,240. Bản nhỏ đi theo người chơi: khung 160x144, chân 80,120; đầu to hơn so với thân.
python3 duong_khang.py <thư mục>  ->  duong-khang/*.png (dải khung) và duong-khang.json"""
import json
import math
import random
import sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from gau import VAN, xu
from pix import Sprite, dilate, erode, ramp, sheet

W, H, CX, CY = 320, 288, 160, 240
OUT = '#2a2624'
LONG = ramp('#7b807d', '#a0a5a1', '#c3c7c2', '#dee0db', '#f5f5f1')
BOM = ramp('#8d928e', '#b4b8b3', '#d4d7d1', '#ecede8', '#fdfdfa')  # bờm, trán
TOI = ramp('#565957', '#737774', '#8f938f', '#aaada8')  # chân xa, bụng
CHAN = ramp('#5f5752', '#7f766f', '#a0978f', '#bcb4ab')  # cẳng chân
MONG = ramp('#221d1b', '#3a3330', '#574e49', '#756a63')
MUI = ramp('#5e4240', '#84605c', '#a57d77', '#c39b93')
MOM = ramp('#6e6562', '#8f8581', '#aea5a0', '#cac2bc')
NGA = ramp('#8a7448', '#b89f6c', '#dcc896', '#f4e9c8', '#fffaea')
TAI = ramp('#4a3230', '#6b4a47', '#8b6460')
TO, NHO = dict(k=1., dau=1., than=1.), dict(k=.37, dau=1.5, than=.94)


class Lon(Sprite):
    """Toạ độ vẽ theo bản to; co mọi điểm, bề rộng nét và bán kính theo k. Đầu co thêm quanh tâm đầu."""
    k = 1.
    dau = None  # (tâm x, tâm y, hệ số) khi đang vẽ đầu

    def _he(self):
        return self.k * (self.dau[2] if self.dau else 1)

    def tp(self, x, y):
        if self.dau:
            a, b, h = self.dau
            x, y = a + (x - a) * h, b + (y - b) * h
        return x * self.k + self.ox, y * self.k + self.oy

    def ell(self, cx, cy, rx, ry):
        h = self._he()
        return super().ell(cx, cy, max(.8, rx * h), max(.8, ry * h))

    def stroke(self, pts, w=1.2, w2=None, closed=False):
        h = self._he()
        w2 = w if w2 is None else w2
        return super().stroke(pts, max(.9, w * h), max(.7, w2 * h), closed)


def bo(s, pts, buoc=8, cao=5, vuot=(0, 0), hat=1):
    """Đường bao lông xù; bản nhỏ thì chỏm lông thưa hơn để không vụn."""
    h = s._he()
    return s.poly(xu(pts, buoc / h ** .55, cao / h ** .45, vuot, hat))


def long(s, m, rp, hat=1, day=1., xuoi=(-1, 2), vien=True, **k):
    """Tô mảng lông: khối tròn, vân dọc, rồi các sợi lông sáng tối chạy theo xuoi."""
    if not m.any():
        return
    ys, xs = np.nonzero(m)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    doc = ((np.arange(H) - y0) / max(1, y1 - y0))[:, None]
    k = dict(base=.62, vol=1.9, round_=5 if s.k == 1 else 2.6) | k
    s.part(m, rp, OUT if vien else None, tex=np.roll(VAN, (int(y0), int(x0)), (0, 1)) * (1 if s.k == 1 else .5) + (.12 - .3 * np.clip(doc, 0, 1)), **k)
    r = random.Random(hat)
    trong = erode(erode(m))
    dai = (4, 5, 6, 7) if s.k == 1 else (2, 3)
    ln = math.hypot(*xuoi)
    for _ in range(int((x1 - x0) * (y1 - y0) / (62 if s.k == 1 else 34) * day)):
        x, y = x0 + r.random() * (x1 - x0), y0 + r.random() * (y1 - y0)
        c = rp[-1] if r.random() < .6 - .45 * (y - y0) / max(1, y1 - y0) else rp[1 if r.random() < .7 else 0]
        n, cong = r.choice(dai), r.uniform(-.25, .25)
        for j in range(n):
            a, b = int(x + xuoi[0] / ln * j + cong * j * j / 4), int(y + xuoi[1] / ln * j)
            if 0 <= a < W and 0 <= b < H and trong[b, a]:
                s.px[b, a, :3] = c


def vien_duoi(s, m, y):
    """Chỉ viền phần nằm thấp hơn y, phía trên liền với mảng kề."""
    e = m & ~erode(m)
    e[:int(s.tp(0, y)[1])] = False
    s.fill(e, OUT)


def mong(s, x, y, rp=MONG, k=1., nghieng=0):
    """Móng chẻ đôi, chạm đất ở (x, y)."""
    for g in (-1, 1):
        s.part(s.poly([(x + g * .4 + nghieng, y - 9 * k, 1), (x + g * 8 * k + nghieng, y - 9 * k, 1), (x + g * 9.6 * k + nghieng * 2, y - 1, 1), (x + g * 5 * k + nghieng * 2, y + 1.6), (x + g * .8 + nghieng * 1.6, y + .4, 1)]), rp, OUT, base=.6, round_=2)


def chan(s, hong, goi, dat, w0, w1, rp, hat, cang=CHAN, k=1., nghieng=0, lien=False):
    """Chân từ hông qua gối xuống móng: đùi lông xù, cẳng xám nâu."""
    x, y = dat
    c = s.poly([(goi[0] - w1 * 1.15, goi[1] - 4), (goi[0] + w1 * 1.15, goi[1] - 4), (x + w1 * .9, y - 13), (x + w1 * 1.05, y - 6), (x - w1 * 1.05, y - 6), (x - w1 * .9, y - 13)])
    s.part(c, cang, OUT, base=.56, round_=3 if s.k == 1 else 1.6)
    mong(s, x, y, k=k, nghieng=nghieng)
    d = bo(s, [(hong[0] - w0, hong[1]), (hong[0], hong[1] - w0 * .9), (hong[0] + w0, hong[1]), ((hong[0] + goi[0]) / 2 + (w0 + w1) * .55, (hong[1] + goi[1]) / 2), (goi[0] + w1 * 1.25, goi[1]), (goi[0], goi[1] + 7), (goi[0] - w1 * 1.25, goi[1]), ((hong[0] + goi[0]) / 2 - (w0 + w1) * .55, (hong[1] + goi[1]) / 2)], 8, 4, (0, 3), hat)
    long(s, d, rp, hat, xuoi=(0, 1), vien=not lien)
    if lien:  # đùi liền với thân
        vien_duoi(s, d, hong[1] + w0 * .55)


def nga(s, P, w0, w1, gay=False):
    """Nanh cong theo P; gãy thì cụt và nham nhở ở đầu."""
    e = 1 if s.k == 1 else .8
    m = s.stroke(P, w0 * e, w1 * e)
    s.fill(dilate(m), OUT)
    s.part(m, NGA, None, base=.62, vol=1.6, round_=2 if s.k == 1 else 1.2)
    if gay:
        x, y = P[-1]
        s.part(s.ell(x, y - w1 * .2, w1 * .52, w1 * .4), ramp('#7a5f3a', '#a88c5e', '#d9c79c'), OUT if s.k == 1 else None, base=.45, round_=1)
    elif s.k == 1:
        s.fill(s.stroke([(a - 1.4, b - 1) for a, b in P[:-1]], 1), tuple(int(v) for v in NGA[4]))


def mat(s, x, y, g, nham, ngang=False):
    """Mắt nâu buồn, viền hồng, mí sụp ra ngoài."""
    if s.k < 1:  # bản nhỏ: mắt đen tròn có đốm sáng
        a, c = (int(v) for v in s.tp(x, y))
        s.px[c - 2:c + 3, a - 2:a + 3, :3] = (0xb0, 0x92, 0x8b)
        if nham:
            s.px[c + 1, a - 1:a + 3, :3] = (0x2a, 0x26, 0x24)
        else:
            s.px[c - 1:c + 2, a - 1:a + 2, :3] = (0x2a, 0x1c, 0x18)
            s.px[c - 1, a - 1, :3] = 255
        s.px[c - 3, a - 2:a + 3, :3] = 252
        return
    s.fill(s.ell(x, y + .6, 6.4, 5), '#9a7f7a')
    if nham:
        s.fill(s.stroke([(x - 4, y + .4), (x, y + 2), (x + 4, y + .4)], 1.6), OUT)
    else:
        s.fill(s.poly([(x - g * 4.4, y - .4, 1), (x, y - 3), (x + g * 4.6, y + 1, 1), (x, y + 3.6)]), '#efe6dc')
        s.fill(s.ell(x, y + .3, 2.5, 2.8), '#5b3d2a')
        s.fill(s.ell(x, y + .5, 1.3, 1.6), '#1a1412')
        s.fill(s.stroke([(x - g * 5, y - 1.4), (x, y - 3.4), (x + g * 5.4, y + 1)], 1.7), OUT)
        if s.k == 1:
            s.dots([(x - 1, y - 1)], '#ffffff')
    s.fill(s.stroke([(x - g * 6, y - 8), (x, y - 8.6), (x + g * 8, y - 4)], 4, 2), tuple(int(v) for v in BOM[4]))  # mày trắng rủ


def tai(s, x, y, g, vay, xa=False):
    """Tai nhọn chĩa ra ngoài; vay là độ cụp."""
    q = lambda *P: [(x + g * a, y + b, *c) for a, b, *c in P]
    m = s.poly(q((-6, 5), (-3, -7), (9, -17 + vay), (19, -21 + vay * 2, 1), (18, -8 + vay), (12, 5), (4, 9)))
    s.part(m, TOI if xa else LONG, OUT, base=.6, round_=3)
    s.part(s.poly(q((0, 2), (3, -6), (15, -16 + vay * 1.8, 1), (13.4, -5 + vay), (7, 4))), TAI, None, base=.62, round_=2)


def dau_thang(s, x, y, vay=0, nham=False):
    """Đầu nhìn thẳng; (x, y) là giữa hai mắt."""
    for g in (-1, 1):
        tai(s, x + g * 20, y - 21, g, vay if g > 0 else vay * .4)
    dr = 80 if s.k == 1 else 58
    rau = bo(s, [(x - 22, y + 34), (x - 10, y + 50), (x - 2, y + dr), (x + 3, y + dr), (x + 11, y + 50), (x + 22, y + 34), (x, y + 26)], 7, 5, (0, 5), 12)
    long(s, rau, LONG, 12, xuoi=(0, 1), base=.52)
    m = bo(s, [(x - 14, y - 36), (x, y - 42), (x + 14, y - 36), (x + 27, y - 14), (x + 32, y + 4), (x + 39, y + 22), (x + 27, y + 38), (x + 14, y + 40), (x - 14, y + 40), (x - 27, y + 38), (x - 39, y + 22), (x - 32, y + 4), (x - 27, y - 14)], 8, 5, (0, 4), 13)
    long(s, m, BOM, 13, xuoi=(0, 1), base=.6, folds=[(s.stroke([(x + g * 27, y + 8), (x + g * 22, y + 26), (x + g * 14, y + 38)], 5), -.16, 2) for g in (-1, 1)])
    mm = s.poly([(x - 9, y + 3), (x, y), (x + 9, y + 3), (x + 15, y + 20), (x + 17, y + 34), (x + 9, y + 42), (x - 9, y + 42), (x - 17, y + 34), (x - 15, y + 20)])
    long(s, mm, MOM, 17, .5, (0, 1), False, base=.68, round_=5 if s.k == 1 else 2, folds=[(s.stroke([(x - 10, b), (x, b - 2.4), (x + 10, b)], 1.2), -.16, .5) for b in ((y + 14, y + 20) if s.k == 1 else ())])
    for g in (-1, 1):
        mat(s, x + g * (15 if s.k == 1 else 13), y, g, nham)
    s.fill(s.stroke([(x - 14, y + 44), (x, y + 47), (x + 14, y + 44)], 2.4), OUT)
    nga(s, [(x - 13, y + 36), (x - 25, y + 34), (x - 37, y + 25), (x - 42, y + 15)], 9, 7.4, True)
    nga(s, [(x + 13, y + 36), (x + 26, y + 33), (x + 38, y + 21), (x + 42, y + 5), (x + 38, y - 11)], 9, 1.4)
    s.part(s.poly([(x - 13, y + 32), (x - 9, y + 25), (x, y + 23.4), (x + 9, y + 25), (x + 13, y + 32), (x + 10, y + 40), (x, y + 42), (x - 10, y + 40)]), MUI, OUT, base=.64, round_=3 if s.k == 1 else 1.4)
    for g in (-1, 1):
        s.fill(s.ell(x + g * 5, y + 33, 2.6, 3.4), '#33201f')


def bom(s, P, w=11, hat=7, vien=True, xuoi=(-1.6, 1)):
    """Bờm: những chỏm lông mọc chồng lên nhau, liền một mảng. P: (gốc x, y, ngả dx, dy)."""
    r = random.Random(hat)
    m = np.zeros((H, W), bool)
    for x, y, dx, dy in P:
        e = r.uniform(.8, 1.2)
        a, b = x + dx * e, y + dy * e
        m |= s.poly([(x - w, y + 8, 1), (x - w * .5 + dx * .35, y + dy * .4), (a, b, 1), (x + w * .75 + dx * .3, y + dy * .3), (x + w, y + 8, 1)])
    long(s, m, BOM, hat, 1.2, xuoi, vien, base=.62)


def ve(huong='xuong', c=TO, bob=0., dau=(0, 0), vay=0., duoi=0., nham=False, chan4=((0, 0),) * 4, doi=(0, 0)):
    """dau: (ngang, dọc); vay: tai cụp; duoi: đuôi lắc; chan4: (tới trước, nhấc) của trước gần/trái, trước xa/phải, sau gần/trái, sau xa/phải; doi: dời cả con (điểm ảnh)."""
    s = Lon(W, H, CX + doi[0], CY + doi[1])
    s.k = c['k']
    {'xuong': _xuong, 'len': _len, 'ngang': _ngang}[huong](s, c, bob, dau, vay, duoi, nham, chan4)
    s.dau = None
    s.outline(OUT)
    return s


def _duoi(s, P, hat):
    m = s.stroke(P, 6, 4)
    s.fill(dilate(m), OUT)
    s.part(m, LONG, None, base=.5, round_=2)
    (a, b), (x, y) = P[-2], P[-1]
    long(s, bo(s, [(x - 5, y - 6), (x + 5, y - 6), (x + 7, y + 8), (x + (x - a) * .4, y + 24), (x - 7, y + 8)], 6, 4, (0, 5), hat), LONG, hat, xuoi=(0, 1), base=.6)


def _xuong(s, c, b, dau, vay, duoi, nham, ch):
    KY = .62
    t = c['than']
    for g, (f, u) in ((-1, ch[2]), (1, ch[3])):  # chân sau ở xa
        chan(s, (g * 34, -62 + b), (g * 35, -36 + f * .3 - u * .7), (g * 35, -13 + f * KY - u), 15, 8, TOI, 31 + g, TOI, .82)
    P = [(-24, -46 + b), (-46, -64 + b), (-55, -98 + b), (-50, -132 + b), (-32, -154 + b), (0, -164 + b), (32, -154 + b), (50, -132 + b), (55, -98 + b), (46, -64 + b), (24, -46 + b), (0, -40 + b)]
    if duoi:
        _duoi(s, [(48, -112 + b), (59, -98 + b), (62 + duoi * 3, -74 + b)], 9)
    bom(s, [(x, -146 - 9 * math.cos(x / 24) + b, x * .3 + 3, -24 + abs(x) * .3) for x in (-38, 38, -29, 29, -20, 20, -11, 11, -4, 4)], xuoi=(0, 1))
    than = bo(s, [(x * t, y) for x, y in P], 9, 6, (0, 4), 4)
    long(s, than, LONG, 4, xuoi=(0, 1), vien=False, folds=[(s.stroke([(g * 30, -140 + b), (g * 38, -100 + b), (g * 30, -58 + b)], 6), -.1, 3) for g in (-1, 1)])
    vien_duoi(s, than, -124 + b)
    ds = sorted(((-1, ch[0]), (1, ch[1])), key=lambda q: q[1][0])
    for g, (f, u) in ds:
        chan(s, (g * 28, -72 + b), (g * 26, -31 + f * .35 - u * .8), (g * 25, f * KY - u), 20, 10, LONG, 21 + g, lien=True)
    x, y = dau[0], -116 + dau[1] + b
    s.dau = (x, y + 14, c['dau'])
    dau_thang(s, x, y, vay, nham)
    s.dau = None


def _len(s, c, b, dau, vay, duoi, nham, ch):
    KY, t = .62, c['than']
    s.dau = (dau[0], -128 + b, c['dau'])
    for g in (-1, 1):  # đầu ở xa: thấy gáy, tai, đầu nanh lành
        tai(s, dau[0] + g * 20, -150 + dau[1] + b, g, vay if g > 0 else vay * .4)
    nga(s, [(dau[0] - 30, -112 + b), (dau[0] - 45, -120 + b), (dau[0] - 45, -138 + dau[1] + b)], 6, 1.4)
    long(s, bo(s, [(dau[0] + x, y + dau[1] + b) for x, y in ((-28, -124), (-22, -150), (0, -162), (22, -150), (28, -124), (0, -100))], 8, 5, (0, -2), 13), BOM, 13, xuoi=(0, 1))
    s.dau = None
    for g, (f, u) in ((-1, ch[0]), (1, ch[1])):  # chân trước ở xa
        chan(s, (g * 36, -64 + b), (g * 37, -40 - f * .3 - u * .7), (g * 37, -15 - f * KY - u), 15, 8, TOI, 21 + g, TOI, .82)
    P = [(-26, -44 + b), (-46, -58 + b), (-54, -92 + b), (-48, -128 + b), (-30, -148 + b), (0, -156 + b), (30, -148 + b), (48, -128 + b), (54, -92 + b), (46, -58 + b), (26, -44 + b), (0, -38 + b)]
    long(s, bo(s, [(x * t, y) for x, y in P], 9, 6, (0, 4), 5), LONG, 5, xuoi=(0, 1), folds=[(s.stroke([(g * 18, -100 + b), (g * 24, -70 + b), (g * 10, -46 + b)], 5), -.12, 2.4) for g in (-1, 1)])
    bom(s, [(math.sin(i * 2.4) * 7, y + b, math.sin(i * 1.9) * 8, 20 - i) for i, y in enumerate((-152, -145, -138, -131, -124, -118))], 12, vien=False, xuoi=(0, 1))
    ds = sorted(((-1, ch[2]), (1, ch[3])), key=lambda q: -q[1][0])
    for g, (f, u) in ds:
        chan(s, (g * 27, -64 + b), (g * 26, -30 - f * .35 - u * .8), (g * 25, -f * KY - u), 21, 10, LONG, 31 + g, lien=True)
    _duoi(s, [(0, -108 + b), (duoi * 2, -92 + b), (duoi * 5, -66 + b)], 9)


def _ngang(s, c, b, dau, vay, duoi, nham, ch):
    t = c['than']
    X = lambda x: x * t
    def bon(i, hx, hy, gx, dx, dy, w0, w1, rp, hat, cang, k):
        f, u = ch[i]
        chan(s, (X(hx), hy + b), (X(gx) + f * .55 + u * .5, -33 + dy - u * .8), (X(dx) + f, dy - u), w0, w1, rp, hat, cang, k, 1.6, rp is LONG)
    bon(3, -34, -66, -38, -34, -11, 15, 8, TOI, 34, TOI, .85)
    bon(1, 34, -66, 33, 33, -7, 16, 8.6, TOI, 24, TOI, .9)
    _duoi(s, [(X(-82), -122 + b), (X(-90), -100 + b), (X(-90) - duoi * 5, -72 + b)], 9)
    bom(s, [(X(-66 + 9.5 * n), -132 - 34 * math.sin((n / 13) ** 1.1 * 2.2) + b, -13 + n * .4, -9 - 9 * math.sin(n / 13 * 2.6)) for n in range(14)])
    P = [(-84, -112), (-74, -134), (-46, -142), (-10, -158), (26, -166), (54, -150), (66, -118), (58, -82), (36, -58), (4, -54), (-30, -60), (-56, -58), (-78, -78)]
    than = bo(s, [(X(x), y + b) for x, y in P], 9, 5.4, (-2, 4), 4)
    long(s, than, LONG, 4, xuoi=(-1.4, 2), vien=False, folds=[(s.stroke([(X(8), -140 + b), (X(-6), -104 + b), (X(0), -66 + b)], 7), -.13, 3), (s.stroke([(X(-54), -120 + b), (X(-44), -92 + b), (X(-52), -66 + b)], 6), -.1, 3)])
    vien_duoi(s, than, -112 + b)
    s.part(s.ell(X(-50), -121 + b, 6, 5) & than, TOI, None, base=.62, round_=2)  # vết xám trên lưng
    bon(2, -62, -78, -72, -68, 0, 22, 9.4, LONG, 32, CHAN, 1)
    bon(0, 14, -78, 8, 8, 2, 21, 10.4, LONG, 22, CHAN, 1)
    x, y = X(56) + dau[0], -122 + dau[1] + b
    s.dau = (x - 6, y + 10, c['dau'])
    dau_ngang(s, x, y, vay, nham)
    s.dau = None


def dau_ngang(s, x, y, vay, nham):
    """Đầu quay phải, hơi chếch về phía người xem; (x, y) là mắt gần."""
    tai(s, x + 14, y - 22, 1, vay * .4, True)
    nga(s, [(x + 34, y + 31), (x + 47, y + 26), (x + 54, y + 12), (x + 53, y - 2), (x + 48, y - 12)], 8, 1.4)  # nanh lành phía xa
    rau = bo(s, [(x - 22, y + 24), (x - 4, y + 42), (x + 10, y + (54 if s.k == 1 else 49)), (x + 15, y + (68 if s.k == 1 else 55)), (x + 21, y + (52 if s.k == 1 else 48)), (x + 28, y + 40), (x + 10, y + 26)], 7, 5, (-1, 5), 12)
    long(s, rau, LONG, 12, xuoi=(0, 1), base=.54)
    m = bo(s, [(x - 32, y - 18), (x - 16, y - 34), (x + 6, y - 32), (x + 20, y - 14), (x + 28, y + 6), (x + 34, y + 20), (x + 28, y + 36), (x + 8, y + 38), (x - 14, y + 40), (x - 34, y + 26), (x - 38, y + 4)], 8, 5, (-3, 4), 13)
    long(s, m, BOM, 13, xuoi=(-1.6, 2), base=.6)
    mm = s.poly([(x + 14, y - 1), (x + 26, y + 5), (x + 38, y + 19), (x + 41, y + 33), (x + 30, y + 41), (x + 14, y + 38), (x + 7, y + 27), (x + 9, y + 11)])
    long(s, mm, MOM, 17, .5, (1, 1), False, base=.66, round_=5 if s.k == 1 else 2)
    s.fill(s.stroke([(x + 6, y + 36), (x + 18, y + 42), (x + 32, y + 42)], 2), OUT)
    tai(s, x - 20, y - 19, -1, vay)
    mat(s, x, y, 1, nham)
    if not nham:
        s.fill(s.stroke([(x + 20, y - 1), (x + 22, y + 3)], 2.4), '#4a302a')
    s.part(s.poly([(x + 27, y + 32), (x + 29, y + 24), (x + 36, y + 21), (x + 43, y + 25), (x + 45, y + 33), (x + 40, y + 40), (x + 31, y + 40)]), MUI, OUT, base=.62, round_=3 if s.k == 1 else 1.4)
    for a in (33.4, 40):
        s.fill(s.ell(x + a, y + 31, 2.3, 3.2), '#33201f')
    nga(s, [(x + 18, y + 33), (x + 8, y + 32), (x + 3, y + 22), (x + 5, y + 14)], 9.4, 7.6, True)


def tu_the(viec, i, c):
    """Tham số khung thứ i của động tác."""
    n, l = SO[viec], c is NHO
    a = i / n * math.tau
    if viec == 'dung':
        return dict(bob=round(1.1 - 1.1 * math.cos(a), 1) * (2.2 if l else 1), dau=(0, 1.4 * math.sin(a - .7) * (1.6 if l else 1)), vay=(0, 0, 3, 7, 3, 0)[i], duoi=math.sin(a) * .8 + 1e-6, nham=i == 4)
    buoc, nhac = (17, 11) if not l else (20, 16)
    def q(p):
        p = (i / n + p) % 1
        if p < .5:
            return buoc * (1 - 4 * p), 0
        return buoc * (4 * (p - .5) - 1), nhac * math.sin((p - .5) * math.tau)
    return dict(bob=-abs(math.sin(a)) * (3 if not l else 7) + 1, dau=(0, 2.4 * math.sin(2 * a + .6)), vay=2 + 2 * math.sin(2 * a), duoi=math.sin(a) * 1.4 + 1e-6, chan4=(q(0), q(.5), q(.55), q(.05)))


SO = dict(dung=6, di=8)
FPS = dict(dung=5, di=9)
BAN = {'to': (TO, (0, 0, W, H), (CX, CY)), 'nho': (NHO, (80, 120, 240, 264), (80, 120))}
HUONG = ('xuong', 'len', 'ngang')


def anh(a):
    ban, viec, h, i = a
    c, cat, _ = BAN[ban]
    im = ve(h, c, **tu_the(viec, i, c)).image()
    b = im.getbbox()
    assert b[0] > cat[0] and b[1] > cat[1] and b[2] < cat[2] and b[3] < cat[3], ('chạm mép', a, b)
    return im.crop(cat)


if __name__ == '__main__':
    R = Path(sys.argv[1]) / 'duong-khang'
    R.mkdir(parents=True, exist_ok=True)
    viec = [(b, v, h, i) for b in BAN for v in SO for h in HUONG for i in range(SO[v])]
    with Pool(4) as p:
        D = dict(zip(viec, p.map(anh, viec, chunksize=4)))
    J = dict(ten='Đương Khang', huong_ngang='quay phải, quay trái thì lật gương', tranh='tranh.webp', ban={})
    for b, (_, cat, tam) in BAN.items():
        J['ban'][b] = dict(khung=[cat[2] - cat[0], cat[3] - cat[1]], chan=list(tam), dong_tac={v: dict(so_khung=SO[v], fps=FPS[v], lap=True, huong={h: f'{b}-{v}-{h}.png' for h in HUONG}) for v in SO})
        for v in SO:
            for h in HUONG:
                sheet([D[b, v, h, i] for i in range(SO[v])]).save(R / f'{b}-{v}-{h}.png')
    (R / 'duong-khang.json').write_text(json.dumps(J, ensure_ascii=False, indent=1))
