"""Trùm Hắc Ngao: gấu đen khổng lồ bốc lửa đỏ, góc nhìn từ trên xuống, ba hướng xuong, len, ngang (quay phải).
Khung 320x288, tâm chân (160, 240). Trong hàm vẽ, gốc toạ độ là tâm chân, y âm là lên cao."""
import math
import random
import numpy as np
from pix import Sprite, ramp, curve, erode, dilate, noise

W, H, CX, CY = 320, 288, 160, 240
OUT = '#0d0b10'
LONG = ramp('#17151b', '#25222b', '#36323d', '#4b4653', '#666070')
TOI = ramp('#121015', '#1c1a21', '#29262f', '#383440')
VUOT = ramp('#6d6660', '#aaa298', '#e6dfd2')
LUA = ('#5a0f16', '#a31a1f', '#e23a2a', '#ff8a4a')
KY = .7
KHONG = (0, 0, 0, 0, 0)
_n = noise(W, H, 5, 13, 11, 3)
VAN = (_n - _n.mean()) * .75  # vân lông dọc, tối sáng xen nhau


def long_thu(s, m, rp, hat=1, day=1., **k):
    """Tô một mảng lông: khối tròn, vân lông, sáng ở lưng tối dưới bụng, rồi điểm chỏm lông."""
    ys, xs = np.nonzero(m)
    if not len(ys):
        return
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    doc = ((np.arange(H) - y0) / max(1, y1 - y0))[:, None]
    s.part(m, rp, OUT, tex=np.roll(VAN, (int(y0), int(x0)), (0, 1)) + (.14 - .3 * np.clip(doc, 0, 1)), **k)
    r = random.Random(hat)
    trong = erode(erode(erode(m)))
    for _ in range(int((x1 - x0) * (y1 - y0) / 95 * day)):
        x, y = x0 + round(r.random() * (x1 - x0)), y0 + round(r.random() * (y1 - y0))  # theo khung bao để lông không nhấp nháy khi cử động
        if not trong[y, x]:
            continue
        sang = r.random() < .62 - .5 * (y - y0) / max(1, y1 - y0)
        g = r.choice((-1, 1))
        for j, (a, b) in enumerate(((0, 0), (g, 1), (g, 2), (2 * g, 3))):
            if y + b < H and 0 <= x + a < W and trong[y + b, x + a]:
                s.px[y + b, x + a, :3] = rp[-1 if sang and j < 2 else -2 if sang else 0]


def xu(pts, buoc=7, cao=5, vuot=(0, 0), hat=1):
    """Biến đường bao trơn thành đường bao lông xù: cứ mỗi buoc px mọc một chỏm cao px, ngả theo vuot."""
    q = curve(pts, True)
    L = [0.]
    for a, b in zip(q, q[1:] + q[:1]):
        L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    n = max(6, int(L[-1] / buoc))
    dt = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(q, q[1:] + q[:1]))
    r, out = random.Random(hat), []

    def tai(d):
        d %= L[-1]
        i = next(k for k in range(len(q)) if L[k + 1] >= d)
        a, b = q[i], q[(i + 1) % len(q)]
        k = (d - L[i]) / max(1e-6, L[i + 1] - L[i])
        ex, ey = b[0] - a[0], b[1] - a[1]
        m = math.hypot(ex, ey) or 1
        g = 1 if dt > 0 else -1
        return a[0] + ex * k, a[1] + ey * k, ey / m * g, -ex / m * g
    for i in range(n):
        d = i * L[-1] / n
        x, y, _, _ = tai(d)
        out.append((x, y, 1))
        x, y, nx, ny = tai(d + L[-1] / n * .62)
        h = cao * r.uniform(.6, 1.25)
        out.append((x + nx * h + vuot[0] * h / 5, y + ny * h + vuot[1] * h / 5, 1))
    return out


def luoi_lua(s, x, y, h, pha, w=9):
    """Một lưỡi lửa đỏ bốc lên từ (x, y)."""
    d = lambda t: math.sin(pha + t * 4) * 5 * t
    h *= .86 + .2 * math.sin(pha * 2.3)
    for k, c in enumerate(LUA):
        f = 1 - k * .23
        q = [(x, y), (x + d(.4), y - h * .4 * f), (x + d(.75), y - h * .75 * f), (x + d(1.), y - h * f)]
        s.fill(s.stroke(q, w * f, .9), c)


def tan(s, t, n, vung):
    """Tàn lửa và mảnh khói đen bay lên quanh thân; vung là (x0, x1, y0, y1)."""
    r = random.Random(5)
    for j in range(n):
        x, v, p0 = r.uniform(vung[0], vung[1]), r.uniform(.8, 1.2), r.random()
        p = (p0 + t * v) % 1
        y = vung[3] + (vung[2] - vung[3]) * p
        z = 2.6 * (1 - p) + .6
        s.fill(s.ell(x + math.sin(p * 7 + j) * 5, y, z, z * 1.3), LUA[1 + j % 3] if j % 4 else '#17121a')


def nut(s, pts, mask, w=1.6):
    """Khe nứt rực đỏ trên da."""
    s.fill(s.stroke(pts, w + 1.6, 1) & mask, LUA[1] if s.chay else '#1c0c10')
    s.fill(s.stroke(pts, w, .8) & mask, LUA[2] if s.chay else LUA[0])


def ban_chan(s, x, y, rp, k=1., truoc=True, sang=True):
    """Bàn chân nhìn từ trước (hoặc từ sau), chạm đất ở (x, y)."""
    m = s.poly([(x - 14 * k, y - 11 * k), (x, y - 15 * k), (x + 14 * k, y - 11 * k), (x + 16 * k, y - 2 * k), (x + 11 * k, y + 2 * k), (x - 11 * k, y + 2 * k), (x - 16 * k, y - 2 * k)])
    s.part(m, rp, OUT, base=.55, round_=3)
    if truoc:
        for i in range(-2, 3):
            a = x + i * 5.8 * k
            v = s.poly([(a - 2.4 * k, y - 2 * k, 1), (a + 2.4 * k, y - 2 * k, 1), (a + i * .8, y + 6.5 * k, 1)], False)
            s.part(v, VUOT, OUT, base=.75, round_=1)
        if sang:
            for i in (-1.5, -.5, .5, 1.5):
                s.fill(s.stroke([(x + i * 5.8 * k, y - 9 * k), (x + i * 5.8 * k, y - 4 * k)], 1.2), LUA[1])


def dau_truoc(s, x, y, ham, nham=False):
    """Đầu nhìn thẳng, tâm (x, y); ham 0..1 là há miệng."""
    for g in (-1, 1):
        s.part(s.poly(xu([(x + g * 15, y - 17), (x + g * 18, y - 32), (x + g * 27, y - 32), (x + g * 30, y - 20), (x + g * 25, y - 10)], 6, 2.4, hat=3 + g)), LONG, OUT, base=.45)
        s.part(s.ell(x + g * 23, y - 23, 4.4, 5), ramp('#3a1a1e', '#5a2226'), None, base=.5)
    ha = ham * 15
    # hàm dưới
    if ham > .1:
        s.part(s.poly([(x - 15, y + 8), (x + 15, y + 8), (x + 12, y + 20 + ha), (x, y + 25 + ha), (x - 12, y + 20 + ha)]), TOI, OUT, base=.6)
        s.fill(s.poly([(x - 11, y + 8), (x + 11, y + 8), (x + 9, y + 17 + ha), (x, y + 21 + ha), (x - 9, y + 17 + ha)]), '#4a0f16')
        s.fill(s.ell(x, y + 15 + ha * .75, 5.4, 3 + ham * 3), '#b8434a')
        for g in (-1, 1):
            s.part(s.poly([(x + g * 5.4, y + 19 + ha, 1), (x + g * 9.4, y + 17 + ha, 1), (x + g * 7.8, y + 10 + ha * .6, 1)], False), VUOT, None, base=.85)
    m = s.poly(xu([(x - 27, y - 8), (x - 19, y - 24), (x, y - 29), (x + 19, y - 24), (x + 27, y - 8), (x + 25, y + 9), (x + 15, y + 15), (x - 15, y + 15), (x - 25, y + 9)], 7.5, 4, (0, 3), 2))
    long_thu(s, m, LONG, base=.56, vol=1.9, round_=4, folds=[(s.stroke([(x, y - 27), (x, y - 8)], 2.4), -.16, 1), (s.stroke([(x - 14, y - 20), (x - 6, y - 14)], 2), .16, .8), (s.stroke([(x + 14, y - 20), (x + 6, y - 14)], 2), .16, .8)])
    # mõm
    mz = s.poly([(x - 10, y - 2), (x, y - 6), (x + 10, y - 2), (x + 14, y + 8), (x + 9, y + 14), (x, y + 12), (x - 9, y + 14), (x - 14, y + 8)])
    s.part(mz, ramp('#2c2830', '#443e48', '#5e5762', '#7a7280'), OUT, base=.6, round_=2.6)
    s.part(s.poly([(x - 6, y - 3), (x + 6, y - 3), (x + 3.6, y + 3), (x, y + 4.4), (x - 3.6, y + 3)]), ramp('#0f0d12', '#25222b', '#4b4653'), OUT, base=.5, round_=1.2)
    s.fill(s.stroke([(x, y + 4), (x, y + 11)], 1.2), OUT)
    if ham > .1:
        for d, L in ((-8, 9), (-3, 4), (3, 4), (8, 9)):
            s.part(s.poly([(x + d - 2.2, y + 11, 1), (x + d + 2.2, y + 11, 1), (x + d * .92, y + 12 + L, 1)], False), VUOT, OUT if L > 5 else None, base=.85)
    for g in (-1, 1):
        if nham:
            s.fill(s.stroke([(x + g * 8, y - 8), (x + g * 16, y - 9)], 2), OUT)
        else:
            s.fill(s.poly([(x + g * 6, y - 5, 1), (x + g * 10, y - 11, 1), (x + g * 18, y - 13, 1), (x + g * 15, y - 5, 1)], False), LUA[0])
            s.fill(s.poly([(x + g * 7.4, y - 6, 1), (x + g * 11, y - 9.6, 1), (x + g * 16, y - 11.4, 1), (x + g * 13.6, y - 6, 1)], False), LUA[2])
            s.fill(s.ell(x + g * 11.6, y - 8, 1.7, 1.5), '#ffe0a0')
        s.fill(s.stroke([(x + g * 4, y - 9), (x + g * 11, y - 14), (x + g * 20, y - 16)], 2.6, 1.4), OUT)


def chan_dung(s, vai, mat, w0, w1, rp, hat, do=True):
    """Chân thẳng từ vai xuống cổ chân, lông xù; chân trước nứt đỏ."""
    a, c = vai, (mat[0], mat[1] - 8)
    m = s.poly(xu([(a[0] - w0, a[1]), (a[0], a[1] - w0 * .8), (a[0] + w0, a[1]), ((a[0] + c[0]) / 2 + (w0 + w1) * .52, (a[1] + c[1]) / 2), (c[0] + w1, c[1]), (c[0], c[1] + 3), (c[0] - w1, c[1]), ((a[0] + c[0]) / 2 - (w0 + w1) * .52, (a[1] + c[1]) / 2)], 8, 3.6, (0, 3), hat))
    long_thu(s, m, rp, base=.52, vol=1.8, round_=4)
    if do:
        q = lambda t, d: (a[0] + (c[0] - a[0]) * t + d, a[1] + (c[1] - a[1]) * t)
        nut(s, [q(.42, -4), q(.6, 2), q(.72, -2), q(.98, 3)], m, 2)
        nut(s, [q(.6, 2), q(.74, 7)], m, 1.2)
        nut(s, [q(.78, -3), q(.94, -8)], m, 1.2)


def ve(huong='xuong', t=0., bob=0., cat=0., dau=(0, 0), ham=.25, chan=None, xf=KHONG, nham=False, lua=1., dx=0.):
    """t: pha lửa 0..1; cat: 0..1 chồm đứng hai chân sau; dau: (vươn trước, nâng cao); chan: {tp, tt, sp, st: (tới trước, nhấc lên)}, p là bên phải của gấu."""
    s = Sprite(W, H, CX, CY)
    s.xf, s.chay = xf, lua > 0  # lửa tắt thì khe nứt cũng nguội
    c = dict(tp=(0, 0), tt=(0, 0), sp=(0, 0), st=(0, 0)) | (chan or {})
    if huong == 'ngang':
        _ngang(s, t, bob, cat, dau, ham, c, xf, nham, lua)
    elif huong == 'xuong':
        _xuong(s, t, bob, cat, dau, ham, c, nham, lua, dx)
    else:
        _len(s, t, bob, cat, dau, ham, c, nham, lua, dx)
    s.outline(OUT)
    return s


def _xuong(s, t, b, cat, dau, ham, c, nham, lua, dx):
    P = t * math.tau
    up = cat * 46
    if lua:
        tan(s, t, 14, (-72, 72, -176 - up, -40))
        for j, x in enumerate((-56, -47, -38, -28, -18, -8, 3, 13, 23, 33, 43, 52, 57)):
            luoi_lua(s, x + dx, -88 - up * (1 - abs(x) / 160) - 30 * math.cos(x / 42) + b, (36 + (j * 7) % 17) * lua, P + j * 1.7, 15)
    for k, g in (('sp', -1), ('st', 1)):  # chân sau, ở xa nên nằm cao hơn
        f, u = c[k]
        x, y = g * (30 if cat < .3 else 34), -16 + cat * 12 + f * KY - u
        chan_dung(s, (g * 32 + dx * .5, -44 + b), (x, y), 17, 12, TOI, 11 + g, False)
        ban_chan(s, x, y, TOI, .86, True, False)
    than = s.poly(xu([(-44, -34 + b), (-56 + dx, -66 - up * .6 + b), (-50 + dx, -100 - up + b), (-26 + dx, -122 - up + b), (dx, -128 - up + b), (26 + dx, -122 - up + b), (50 + dx, -100 - up + b), (56 + dx, -66 - up * .6 + b), (44, -34 + b), (20, -24 + b), (-20, -24 + b)], 9, 6, (0, -3), 4))
    long_thu(s, than, LONG, base=.46, vol=2.2, round_=6, folds=[(s.stroke([(-30 + dx, -110 - up + b), (-16 + dx, -92 - up + b)], 3), .2, 1.4), (s.stroke([(30 + dx, -110 - up + b), (16 + dx, -92 - up + b)], 3), .2, 1.4), (s.stroke([(-16, -30 + b), (0, -26 + b), (16, -30 + b)], 5), -.24, 2)])
    for g in (-1, 1):
        nut(s, [(g * 20 + dx, -118 - up + b), (g * 27 + dx, -108 - up + b), (g * 24 + dx, -100 - up + b), (g * 33 + dx, -92 - up + b)], than, 2)
    if cat > .3:  # lộ bụng
        s.part(s.poly([(-26, -34 + b), (-30 + dx, -70 + b), (-20 + dx, -62 - up + b), (20 + dx, -62 - up + b), (30 + dx, -70 + b), (26, -34 + b), (0, -28 + b)]) & than, LONG, None, base=.62, round_=5)
    hx, hy = dx * 1.3, -70 - up * 1.05 + dau[0] * KY - dau[1] + b
    ds = [('tp', -1), ('tt', 1)]
    ds.sort(key=lambda q: c[q[0]][0] * KY - c[q[0]][1])
    truoc = [q for q in ds if c[q[0]][1] + up > 30]
    for k, g in ds:
        if (k, g) not in truoc:
            _tay_xuong(s, c[k], g, dx, up, b)
    dau_truoc(s, hx, hy, ham, nham)
    for k, g in truoc:
        _tay_xuong(s, c[k], g, dx, up, b)


def _tay_xuong(s, q, g, dx, up, b):
    f, u = q[:2]
    ra = q[2] if len(q) > 2 else 0
    x, y = g * (42 + ra) + dx * .6, 8 + f * KY - u - up * .75
    chan_dung(s, (g * 40 + dx, -72 - up + b), (x, y), 20, 14.5, LONG, 21 + g)
    ban_chan(s, x, y, LONG, 1.12)


def _len(s, t, b, cat, dau, ham, c, nham, lua, dx):
    P = t * math.tau
    up = cat * 46
    if lua:
        tan(s, t, 14, (-72, 72, -180 - up, -40))
        for j, x in enumerate((-54, -45, -36, -26, -14, 0, 14, 26, 36, 45, 54)):
            luoi_lua(s, x + dx, -76 - up * (1 - abs(x) / 160) - 30 * math.cos(x / 42) + b, (40 + (j * 7) % 17) * lua, P + j * 1.9, 15)
    # đầu ở xa, chỉ thấy gáy và tai
    hx, hy = dx * 1.3, -108 - up * 1.1 - dau[0] * KY - dau[1] + b
    for g in (-1, 1):
        s.part(s.poly(xu([(hx + g * 13, hy - 12), (hx + g * 15, hy - 27), (hx + g * 24, hy - 28), (hx + g * 27, hy - 16), (hx + g * 22, hy - 6)], 6, 2.4, hat=3 + g)), LONG, OUT, base=.42)
    long_thu(s, s.poly(xu([(hx - 25, hy), (hx - 17, hy - 20), (hx, hy - 25), (hx + 17, hy - 20), (hx + 25, hy), (hx + 18, hy + 18), (hx - 18, hy + 18)], 7.5, 4, (0, -2), 2)), LONG, base=.5, vol=1.9, round_=4)
    for k, g in (('tt', -1), ('tp', 1)):  # chân trước, ở xa
        f, u = c[k][:2]
        ra = c[k][2] if len(c[k]) > 2 else 0
        x, y = g * (46 + ra) + dx * .6, -22 - f * KY - u - up * .9
        chan_dung(s, (g * 40 + dx, -78 - up + b), (x, y), 17, 13, TOI, 21 + g, True)
        ban_chan(s, x, y, TOI, .95, False)
    than = s.poly(xu([(-42, -28 + b), (-54, -56 + b), (-50 + dx * .7, -88 - up * .7 + b), (-28 + dx, -112 - up + b), (dx, -118 - up + b), (28 + dx, -112 - up + b), (50 + dx * .7, -88 - up * .7 + b), (54, -56 + b), (42, -28 + b), (18, -18 + b), (-18, -18 + b)], 9, 6, (0, 3), 5))
    long_thu(s, than, LONG, base=.5, vol=2.2, round_=6, folds=[(s.stroke([(dx, -112 - up + b), (dx * .5, -70 + b), (0, -44 + b)], 3), -.2, 1.4), (s.stroke([(-26 + dx, -98 - up + b), (-22, -64 + b)], 3), .16, 1.6), (s.stroke([(26 + dx, -98 - up + b), (22, -64 + b)], 3), .16, 1.6)])
    nut(s, [(-8 + dx, -108 - up + b), (-2 + dx, -96 - up + b), (-9 + dx, -86 - up + b), (-2 + dx * .5, -72 - up * .5 + b)], than, 2)
    nut(s, [(26 + dx, -100 - up + b), (32 + dx, -90 - up + b), (27 + dx, -80 - up * .8 + b)], than, 1.6)
    nut(s, [(-34 + dx, -92 - up + b), (-28 + dx, -82 - up * .8 + b), (-34 + dx, -72 - up * .7 + b)], than, 1.6)
    for k, g in (('st', -1), ('sp', 1)):
        f, u = c[k]
        x, y = g * 32, 2 - f * KY - u
        chan_dung(s, (g * 32, -42 + b), (x, y), 21, 13.5, LONG, 31 + g, False)
        ban_chan(s, x, y, LONG, 1.05, False)
        s.fill(s.stroke([(x - 8, y - 2), (x + 8, y - 2)], 2.4), '#25222b')
    s.part(s.poly(xu([(-8, -52 + b), (0, -58 + b), (8, -52 + b), (6, -42 + b), (-6, -42 + b)], 5, 3, (0, 3), 8)), LONG, OUT, base=.6)


def _chan_ngang(s, hong, x, y, w0, w1, rp, hat, do, xoay=None):
    m0 = s.xf
    if xoay is not None:
        s.xf = xoay
    chan_dung(s, hong, (x, y), w0, w1, rp, hat, do)
    b = s.poly([(x - 13, y - 13), (x + 6, y - 16), (x + 19, y - 9), (x + 22, y - 1), (x + 17, y + 2), (x - 12, y + 2), (x - 16, y - 4)])
    s.part(b, rp, OUT, base=.54, round_=3)
    for i in range(3):
        a = x + 9 + i * 5.4
        s.part(s.poly([(a - 2, y - 4 + i, 1), (a + 3, y - 4 + i, 1), (a + 6, y + 5 - i * .6, 1)], False), VUOT, OUT, base=.75, round_=1)
    s.xf = m0


def _ngang(s, t, b, cat, dau, ham, c, xf, nham, lua):
    P = t * math.tau
    goc = -cat * 44
    hong = (-50, -52 + b)
    nghieng = (goc + xf[0], xf[1], xf[2], *(hong if not xf[0] else xf[3:])) if cat else xf
    # chân xa
    f, u = c['st']
    _chan_ngang(s, (-44, -46 + b), -34 + f, -7 - u, 19, 12, TOI, 41, False)
    s.xf = nghieng
    f, u = c['tt'][:2]
    _chan_ngang(s, (38, -66 + b), 52 + f, -7 - u, 18, 13, TOI, 42, True)
    if lua:
        tan(s, t, 14, (-88, 70, -172, -50))
        for j, x in enumerate((-76, -66, -56, -45, -34, -23, -12, -1, 10, 21, 32, 43, 53)):
            y = -76 - 34 * math.exp(-((x - 18) / 38) ** 2)
            luoi_lua(s, x, y + b, (36 + (j * 7) % 17) * lua, P + j * 1.7, 15)
    than = s.poly(xu([(-78, -62 + b), (-70, -86 + b), (-44, -98 + b), (-14, -106 + b), (16, -120 + b), (42, -112 + b), (62, -92 + b), (62, -62 + b), (44, -42 + b), (0, -36 + b), (-44, -36 + b), (-72, -42 + b)], 9, 6.5, (-4, 0), 6))
    long_thu(s, than, LONG, base=.5, vol=2.2, round_=6, folds=[(s.stroke([(34, -100 + b), (22, -76 + b), (24, -54 + b)], 3), -.2, 1.6), (s.stroke([(-26, -92 + b), (-40, -70 + b), (-34, -48 + b)], 3), -.18, 1.6), (s.stroke([(-10, -96 + b), (10, -108 + b)], 4), .2, 1.6)])
    nut(s, [(4, -108 + b), (12, -98 + b), (6, -88 + b), (16, -78 + b)], than, 2)
    nut(s, [(-24, -96 + b), (-18, -86 + b), (-26, -76 + b)], than, 1.8)
    nut(s, [(-52, -88 + b), (-48, -78 + b), (-56, -70 + b)], than, 1.6)
    s.part(s.poly(xu([(-84, -66 + b), (-78, -74 + b), (-72, -66 + b), (-76, -58 + b)], 5, 3, (-3, 0), 8)), LONG, OUT, base=.55)
    s.xf = xf
    f, u = c['sp']
    _chan_ngang(s, (-52, -48 + b), -56 + f, 2 - u, 23, 13, LONG, 43, False)
    s.xf = nghieng
    f, u = c['tp'][:2]
    tren = u > 34
    if not tren:
        _chan_ngang(s, (36, -66 + b), 34 + f, 4 - u, 21, 14.5, LONG, 44, True)
    _dau_ngang(s, 74 + dau[0], -84 - dau[1] + b, ham, nham)
    if tren:
        _chan_ngang(s, (36, -66 + b), 34 + f, 4 - u, 21, 14.5, LONG, 44, True)


def _dau_ngang(s, x, y, ham, nham):
    ha = ham * 14
    s.part(s.poly(xu([(x - 14, y - 16), (x - 15, y - 31), (x - 6, y - 33), (x, y - 22)], 6, 2.4, hat=3)), TOI, OUT, base=.5)
    if ham > .1:
        s.fill(s.poly([(x + 6, y + 4), (x + 35, y + 4), (x + 32, y + 12 + ha), (x + 8, y + 14 + ha * .7)]), '#4a0f16')
        s.fill(s.stroke([(x + 10, y + 11 + ha * .6), (x + 26, y + 9 + ha * .8)], 5, 3), '#b8434a')
    hd = s.poly([(x - 8, y + 8), (x + 8, y + 11 + ha * .7), (x + 30, y + 9 + ha), (x + 34, y + 13 + ha), (x + 26, y + 19 + ha), (x + 4, y + 19 + ha * .7), (x - 10, y + 16)])
    s.part(hd, TOI, OUT, base=.6)
    if ham > .1:
        for d in (28, 20):
            s.part(s.poly([(x + d - 2, y + 11 + ha, 1), (x + d + 3, y + 11 + ha, 1), (x + d + 1.4, y + (3 if d == 28 else 6) + ha, 1)], False), VUOT, None, base=.85)
    m = s.poly(xu([(x - 26, y - 6), (x - 16, y - 23), (x + 2, y - 27), (x + 15, y - 19), (x + 18, y - 4), (x + 12, y + 11), (x - 6, y + 18), (x - 22, y + 13)], 7.5, 4, (-3, 2), 2))
    long_thu(s, m, LONG, base=.56, vol=1.9, round_=4)
    mz = s.poly([(x + 9, y - 13), (x + 24, y - 10), (x + 37, y - 8), (x + 41, y - 2), (x + 38, y + 5), (x + 22, y + 7), (x + 8, y + 9)])
    s.part(mz, ramp('#2c2830', '#443e48', '#5e5762', '#7a7280'), OUT, base=.58, round_=2.6)
    s.part(s.ell(x + 38, y - 6, 4.4, 3.6), ramp('#0f0d12', '#25222b', '#4b4653'), OUT, base=.5, round_=1.2)
    if ham > .1:
        for d, L in ((34, 9), (28, 4), (22, 5), (17, 4)):
            s.part(s.poly([(x + d - 2.2, y + 4, 1), (x + d + 2.2, y + 4, 1), (x + d + .4, y + 5 + L, 1)], False), VUOT, OUT if L > 5 else None, base=.85)
    if nham:
        s.fill(s.stroke([(x + 5, y - 9), (x + 13, y - 9)], 2), OUT)
    else:
        s.fill(s.poly([(x + 3, y - 7, 1), (x + 5, y - 14, 1), (x + 15, y - 10, 1), (x + 13, y - 5, 1)], False), LUA[0])
        s.fill(s.poly([(x + 5, y - 8, 1), (x + 6.6, y - 12, 1), (x + 13.4, y - 9, 1), (x + 12, y - 6.4, 1)], False), LUA[2])
        s.fill(s.ell(x + 9.4, y - 8.6, 1.7, 1.5), '#ffe0a0')
    s.fill(s.stroke([(x + 1, y - 15), (x + 9, y - 14.4), (x + 17, y - 10)], 2.6, 1.4), OUT)
    s.part(s.poly(xu([(x - 24, y - 12), (x - 26, y - 29), (x - 16, y - 32), (x - 9, y - 20), (x - 12, y - 11)], 6, 2.4, hat=4)), LONG, OUT, base=.5)
    s.part(s.ell(x - 17.6, y - 21, 4, 5.4), ramp('#3a1a1e', '#5a2226'), None, base=.5)


# ---------- động tác ----------
def dong_tac(h):
    """Bảng khung cho một hướng."""
    ng, len_ = h == 'ngang', h == 'len'
    A = {}
    S = lambda i, n: i / n * math.tau
    A['dung'] = [dict(t=i / 6, bob=round(1.4 - 1.4 * math.cos(S(i, 6))), dau=(0, -1.4 * math.sin(S(i, 6))), ham=.2 + .12 * math.sin(S(i, 6))) for i in range(6)]

    def buoc(i, n, dai, cao):
        o = {}
        for k, lech in (('tp', 0), ('st', .08), ('tt', .5), ('sp', .58)):
            a = S(i, n) + lech * math.tau
            o[k] = (math.cos(a) * dai, max(0, -math.sin(a)) * cao)
        return o
    A['di'] = [dict(t=i / 8, bob=round(1.5 * math.cos(2 * S(i, 8))), chan=buoc(i, 8, 13, 9), dau=(2, 2 * math.sin(2 * S(i, 8))), ham=.2, dx=0 if ng else 3 * math.sin(S(i, 8))) for i in range(8)]
    A['lao'] = []
    for i in range(6):
        a = S(i, 6)
        tr, sa = (math.cos(a) * 24, max(0, -math.sin(a)) * 16), (math.cos(a + 2.4) * 22, max(0, -math.sin(a + 2.4)) * 14)
        A['lao'].append(dict(t=i / 6, bob=round(-4 * max(0, -math.sin(a)) + 3), chan=dict(tp=tr, tt=(tr[0] * .8 + 4, tr[1] * .7), sp=sa, st=(sa[0] * .8 + 4, sa[1] * .7)), dau=(8, -10), ham=.7, lua=1.25))
    # vồ: nhấc chân phải lên cao, quật chéo xuống
    V = [((0, 6), 0, (0, 0), .2, 0), ((-8, 34, 6), .08, (-4, 3), .3, -4), ((-10, 60, 12), .14, (-6, 5), .5, -7), ((-10, 62, 12), .14, (-6, 5), .6, -7), ((24, 30, -8), .04, (6, 0), .9, 5), ((36, 2, -26), 0, (8, -6), 1, 9), ((32, 0, -26), 0, (6, -5), .7, 8), ((12, 2, -8), 0, (2, 0), .3, 3)]
    A['vo'] = [dict(t=i / 8, chan=dict(tp=tp), cat=c, dau=d, ham=hm, dx=0 if ng else x * (1 if len_ else -1) * -1, bob=(0, 0, 0, 0, 1, 4, 4, 1)[i], lua=1 + .3 * (i in (4, 5))) for i, (tp, c, d, hm, x) in enumerate(V)]
    # chồm dậy rồi giáng hai chân
    D = [(0, 3, 0, .2, (0, 0)), (.35, 0, 8, .3, (-2, 4)), (.8, 0, 18, .5, (-4, 8)), (1, 0, 24, .9, (-4, 10)), (1, 0, 26, 1, (-4, 12)), (.6, 0, 22, .9, (4, 2)), (0, 6, 0, 1, (8, -8)), (0, 7, 0, .9, (8, -9)), (0, 5, 0, .5, (5, -5)), (0, 1, 0, .25, (0, 0))]
    A['dap'] = [dict(t=i / 10, cat=c, bob=b, chan=dict(tp=(4 if i in (6, 7, 8) else 0, u), tt=(4 if i in (6, 7, 8) else 0, u)), ham=hm, dau=d, lua=1 + (.3 if i in (3, 4) else .5 if i in (6, 7) else 0)) for i, (c, b, u, hm, d) in enumerate(D)]
    G = [(0, .2, 3), (-4, .1, 4), (-6, .1, 5), (8, .8, 1), (12, 1, 0), (12, 1, 1), (12, .95, 0), (3, .4, 1)]
    A['gam'] = [dict(t=i / 8, dau=(6 if v > 0 else 0, v), ham=hm, bob=b, dx=0 if ng else (1.6 * (-1) ** i if i in (4, 5, 6) else 0), lua=1.6 if i in (3, 4, 5, 6) else 1) for i, (v, hm, b) in enumerate(G)]
    A['trung'] = [dict(t=i / 4, dau=(-8 * k, 6 * k), ham=.7 * k + .15, bob=-2 * k, nham=i < 2, dx=0 if ng else 5 * k, xf=(-4 * k, -4 * k if ng else 0, 0, -50, 0) if ng else (0, 0, (2 if len_ else -3) * k, 0, 0), lua=.6) for i, k in enumerate((.8, 1, .6, .2))]
    # gục xuống: khuỵu rồi nằm bẹp, lửa tắt dần
    A['nga'] = []
    for i, (b, d, hm, l) in enumerate([(-2, (-6, 8), 1, .8), (6, (0, 8), .9, .7), (14, (2, 2), .7, .5), (24, (4, -8), .5, .3), (32, (6, -24 if ng else -10), .3, 0), (30, (6, -20 if ng else -8), .3, 0), (34, (6, -28 if ng else -12), .2, 0), (34, (6, -28 if ng else -12), .2, 0)]):
        r = min(1, max(0, b) / 34)
        A['nga'].append(dict(t=i / 8, bob=b, dau=d, ham=hm, lua=l, nham=i > 2, chan=dict(tp=(14 * r, 0, 10 * r), tt=(16 * r, 0, 10 * r), sp=(-8 * r, 0), st=(-6 * r, 0))))
    return A


# ---------- hiệu ứng ----------
def dap_dat(i, n=8, w=256, h=128):
    """Đất nứt rực đỏ và lửa phụt lên khi gấu giáng chân, tâm mặt đất (128, 88)."""
    s = Sprite(w, h)
    p = (i + 1) / n
    R = 118 * (1 - (1 - p) ** 2.2)
    q = 1 - p
    s.fill(s.ell(128, 88, R, R * .3) & ~s.ell(128, 88, max(1, R - 13 * q - 1.5), max(.5, R * .3 - 6 * q - 1)), LUA[1])
    s.fill(s.ell(128, 88, R - 1.4, R * .3 - .8) & ~s.ell(128, 88, max(1, R - 8 * q - 2), max(.5, R * .3 - 4 * q - 1)), LUA[3] if p < .7 else LUA[2])
    r = np.random.default_rng(3)
    for k in range(11):
        a = k / 11 * math.tau + r.uniform(-.2, .2)
        c, d = math.cos(a), math.sin(a) * .3
        L = min(R, 96) * r.uniform(.7, 1)
        z = [(128 + c * 8, 88 + d * 8, 1), (128 + c * L * .5 + r.uniform(-5, 5), 88 + d * L * .5 + r.uniform(-2, 2), 1), (128 + c * L, 88 + d * L, 1)]
        s.fill(s.stroke(z, 6 * q + 2.4, 1), '#1c0f12')
        if p < .85:
            s.fill(s.stroke(z, 3.4 * q + .8, .8), LUA[2] if p > .4 else LUA[3])
    if .1 < p < .9:
        for k in range(9):
            x = 128 + (k - 4) * 21 * min(1, .5 + p)
            luoi_lua(s, x, 90 + 10 * math.cos((k - 4) * .5), 74 * math.sin(math.pi * p) * (1 - abs(k - 4) * .12), k * 1.3 + i, 12 * q + 3)
    return s


def bao_tron(i, n=8, w=208, h=144):
    """Vòng báo đòn trên mặt đất, đầy dần rồi loé; tâm (104, 72), phủ bán kính 100 ngang, 68 dọc."""
    s = Sprite(w, h)
    p = (i + 1) / n
    E = lambda k: s.ell(104, 72, 100 * k, 68 * k)
    y, x = np.mgrid[:h, :w]
    s.px[E(1)] = (190, 30, 30, 60)
    s.px[E(p)] = (225, 45, 35, 105)
    for k0, k1, a in ((1, .965, 255), (.86, .84, 190), (.5, .475, 190)):
        m = E(k0) & ~E(k1)
        s.px[m] = (255, 92, 64, a)
    for j in range(16):  # chữ bùa giả giữa hai vành
        a = j / 16 * math.tau + i * .05
        c, d = math.cos(a), math.sin(a)
        P = lambda u, v: (104 + (c * u - d * v) * 100, 72 + (d * u + c * v) * 68)
        m = s.stroke([(*P(.89, -.03), 1), (*P(.94, 0), 1), (*P(.89, .03), 1)] if j % 2 else [P(.89, 0), P(.94, 0)], 1.3)
        s.px[m] = (255, 130, 90, 230)
    for j in range(4):
        a = j / 4 * math.tau + .785
        m = s.stroke([(104 + math.cos(a) * 50, 72 + math.sin(a) * 34), (104 + math.cos(a) * 84, 72 + math.sin(a) * 57)], 1.4)
        s.px[m] = (255, 110, 80, 200)
    if i == n - 1:
        s.px[E(.96)] = (255, 170, 120, 150)
    return s
