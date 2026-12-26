"""Quái nhỏ ở Trung Châu, vẽ theo ảnh mẫu Khang gửi: quái đào đá (mau/ket-chuong-1), nhện hang (mau/quai-heo-rung-nhen-hang). Heo rừng, heo lớn vẽ ở heo_rung.py.
Ba hướng xuong, len, ngang (quay phải, lật để ra trái). Khung 208x176, chân 104,144 như người.
python3 quai.py <thư mục>  ->  quai/<tên>/<động tác>-<hướng>.png và quai/quai.json"""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path
from pix import Sprite, dilate, erode, ramp, sheet

W, H, CX, CY = 208, 176, 104, 144
OUT = '#221f22'
VAY = ramp('#4a4a4c', '#6a696a', '#8c8a88', '#aeaba7')
VAY_TOI = ramp('#363638', '#4d4c4e', '#686766', '#838180')
DA = ramp('#5d4c40', '#806c5b', '#a28e7a', '#c0ad98')
DA_TOI = ramp('#43372f', '#5f5045', '#7c6a5b')
VUOT = ramp('#8a7352', '#c9b48c', '#ede0bf', '#fffbea')
TINH = ramp('#4a90b8', '#86c9e8', '#bfeafa', '#f6feff')
MUI = '#2b2627'
HUONG = ('xuong', 'len', 'ngang')
rgb = lambda c: tuple(int(v) for v in c)


class Quai(Sprite):
    def __init__(self):
        super().__init__(W, H, CX, CY)

    def net(self, P, c, w=1., w2=None, trong=None):
        m = self.stroke(P, w, w if w2 is None else w2)
        self.fill(m if trong is None else m & trong, c)


def tinh_the(s, x, y, a, ln, r):
    """Tinh thể mọc từ (x, y), nghiêng a độ so với phương thẳng đứng."""
    c, e = math.sin(math.radians(a)), -math.cos(math.radians(a))
    P = lambda t, n: (x + c * t - e * n, y + e * t + c * n)
    m = s.poly([P(0, -r * .8), P(ln * .66, -r), P(ln, 0), P(ln * .66, r), P(0, r * .8)], False)
    s.fill(dilate(m), '#2c5f80')
    s.fill(m, rgb(TINH[1]))
    s.fill(s.poly([P(0, -r * .8), P(ln * .66, -r), P(ln, 0), P(ln * .56, -r * .1), P(0, -r * .1)], False) & m, rgb(TINH[3]))
    s.fill(s.poly([P(0, r * .3), P(ln * .6, r * .3), P(ln * .7, r), P(0, r)], False) & m, rgb(TINH[0] if r > 2 else TINH[1]))


def mot_vay(s, vung, tam, rp, r, chay, toi=None):
    """Vài chiếc vảy ở các tâm; toi: từ độ cao này trở xuống vảy sẫm hơn cho có khối."""
    dx, dy = chay
    for x, y in tam:
        P = lambda t, n: (x + dx * t - dy * n, y + dy * t + dx * n)
        m = s.poly([P(-r * .9, -r), P(-r * .9, r), P(r * .35, r * .92), (*P(r * 1.35, 0), 1), P(r * .35, -r * .92)]) & vung
        d = 1 if toi is not None and y > toi else 0
        s.fill(m, rgb(rp[0]))
        t = erode(m)
        s.fill(t, rgb(rp[2 - d]))
        s.fill(s.stroke([P(-r * .6, r * .1), P(r * .5, 0)], 1.2) & t, rgb(rp[3 - d]))


def vay(s, vung, hang, rp=VAY, r=3.6, chay=(0, 1), toi=None):
    """Phủ vảy lên vùng. hang: các hàng (danh sách tâm) từ dưới lên, hàng trên đè hàng dưới; chay: hướng mũi vảy."""
    s.fill(vung, rgb(rp[1]))
    for tam in hang:
        mot_vay(s, vung, tam, rp, r, chay, toi)
    s.fill(vung & ~erode(vung), OUT)


def vuot(s, x, y, a, ln=8, w=2.6, cong=18):
    """Vuốt cong mọc từ (x, y) theo góc a (độ, 90 là xuống)."""
    P = [(x, y)]
    for i in (1, 2, 3):
        g = math.radians(a + cong * (i - 1) / 2)
        P.append((P[-1][0] + math.cos(g) * ln / 3, P[-1][1] + math.sin(g) * ln / 3))
    m = s.stroke(P, w, .9)
    s.fill(dilate(m), OUT)
    s.fill(m, rgb(VUOT[1]))
    s.fill(s.stroke(P[:3], max(.9, w * .45), .7) & m, rgb(VUOT[3]))


def hang_deu(x0, x1, y0, y1, bx=6.4, by=5.2):
    """Các hàng vảy so le, từ dưới lên."""
    o, y, i = [], y1, 0
    while y >= y0:
        x, h = x0 + (i % 2) * bx / 2, []
        while x <= x1:
            h.append((x, y))
            x += bx
        o.append(h)
        y -= by
        i += 1
    return o


# ---------- nhện hang ----------
VO = ramp('#232a38', '#343d4e', '#475265', '#616d82', '#8290a5')
VO_TOI = ramp('#1b212c', '#283040', '#384253', '#4b576a')
LUC = ramp('#2f8a5c', '#6fd694', '#b4f5c4', '#f2fff2')


def tinh_luc(s, x, y, a, ln, r):
    c, e = math.sin(math.radians(a)), -math.cos(math.radians(a))
    P = lambda t, n: (x + c * t - e * n, y + e * t + c * n)
    m = s.poly([P(0, -r * .8), P(ln * .6, -r), P(ln, 0), P(ln * .6, r), P(0, r * .8)], False)
    s.fill(dilate(m), '#1d5a44')
    s.fill(m, rgb(LUC[1]))
    s.fill(s.poly([P(0, -r), P(ln * .6, -r), P(ln, 0), P(0, 0)], False) & m, rgb(LUC[3]))


def chan_nhen(s, goc, goi, dat, rp, w=4.6):
    """Chân nhện ba đốt: từ thân lên gối rồi cắm xuống, đầu mút trắng ngà."""
    (a, b), (c, d), (x, y) = goc, goi, dat
    giua = (c + (x - c) * .55, d + (y - d) * .5)
    P = [s.stroke([goc, goi], w, w * .9), s.stroke([goi, giua], w * .92, w * .8), s.stroke([giua, dat], w * .78, 1.2)]
    s.fill(dilate(P[0] | P[1] | P[2]), OUT)
    for m, k in zip(P, (.66, .6, .54)):
        s.part(m, rp, None, base=k, round_=1.4)
    for q in (goi, giua):  # khớp
        s.fill(s.ell(*q, w * .3, w * .3), rgb(rp[0]))
    s.fill(s.stroke([(giua[0] + (x - giua[0]) * .55, giua[1] + (y - giua[1]) * .55), dat], w * .62, 1), rgb(VUOT[2 if rp is VO else 1]))


def bung_nhen(s, x, y, rx, ry, cac, khe=None):
    m = s.ell(x, y, rx, ry)
    s.part(m, VO, OUT, base=.46, round_=5, vol=2.4)
    t = erode(m)
    for a, b in ((-.5, -.3), (.1, -.55), (.55, -.1), (-.2, .3), (.4, .4), (-.65, .2)):  # lông tơ
        s.net([(x + rx * a, y + ry * b), (x + rx * a - 1.5, y + ry * b + 3)], rgb(VO[0]), .9, None, t)
    if khe:
        s.net(khe, rgb(VO[0]), 1, None, t)
    for a in cac:
        tinh_luc(s, *a)


def mat_nhen(s, ds):
    for x, y, k in ds:
        s.fill(s.ell(x, y, k + .9, k + .9), '#123a2a')
        s.fill(s.ell(x, y, k, k), rgb(LUC[1]))
        s.dots([(x - .4, y - .5)], '#eafff0')


def ham(s, x, y, g, ln=8, mo=0.):
    """Một bên hàm: khối tròn và răng cong chụm vào trong."""
    s.part(s.poly([(x - 3, y - 4), (x + 3, y - 4), (x + 3.4, y + 1), (x + g * .6, y + 5), (x - 3.4, y + 1)]), VO, OUT, base=.62, round_=1.6)
    s.net([(x + g * 1.6, y + 2), (x + g * (1.6 + mo), y + 4.6), (x - g * (.8 - mo), y + ln)], OUT, 2.4, 1)


def xuc_tu(s, P, rp=VO):
    chan_nhen(s, *P, rp, 3.2)


def nhen(huong, bob=0., chan8=((0, 0),) * 8, gat=0., nham=False, gio=0., mo=0., doi=(0, 0), co=0.):
    """chan8: (tới trước, nhấc) của bốn chân bên trái/gần rồi bốn chân bên phải/xa, từ trước ra sau; gio: hai chân trước giơ lên doạ; mo: há hàm; co: chân co quắp lại (lúc chết)."""
    s, b = Quai(), bob
    s.ox, s.oy = s.ox + doi[0], s.oy + doi[1]
    rut = lambda x, y: (x * (1 - .55 * co), y * (1 - co) - 3 * co)
    if huong == 'ngang':
        xa = ((14, 29, 40, -8), (9, 21, 27, -10), (3, 1, 4, -9), (-1, -20, -27, -9))  # gốc x, gối x, chỗ chạm đất
        gan = ((13, 31, 44, 0), (6, 7, 11, 6), (2, -9, -17, 5), (-2, -26, -44, 0))
        for i, (g, u, x, y) in enumerate(xa):
            f, n = chan8[4 + i]
            x, y = rut(x, y)
            k = gio if i == 0 else 0
            chan_nhen(s, (g, -18 + b), (u + f * .5 + k * 2, (-34 if i in (0, 3) else -32) + b * .5 - n * .5 - k * 12), (x + f + k * 6, y - n - k * 38), VO_TOI, 4)
        bung_nhen(s, -18, -29 + b, 18.4, 15, ((-34, -33 + b, -50, 5, 1.8), (-25, -40 + b, -14, 10, 3.2), (-9, -42 + b, 12, 7, 2.2), (-3, -36 + b, 34, 6, 2), (-16, -32 + b, -16, 7, 2.6), (-28, -28 + b, -30, 5, 2), (-18, -23 + b, 0, 3, 1.4)))
        s.part(s.poly([(-34, -26 + b), (-40, -24 + b, 1), (-33, -19 + b)]), VO, OUT, base=.5)
        gan = tuple((g, u * (1 - .3 * co), *rut(x, y)) for g, u, x, y in gan)
        ve_chan = lambda i: (lambda g, u, x, y, f, n, k: chan_nhen(s, (g, -13 + b), (u + f * .5 + k * 2, (-30 if i in (0, 3) else -27) + b * .5 - n * .5 - k * 16), (x + f + k * 4, y - n - k * 48), VO, 4.8))(*gan[i], *chan8[i], gio if i == 0 else 0)
        ve_chan(3)
        ve_chan(0)
        s.part(s.poly([(-3, -26 + b), (4, -31 + b), (14, -31 + b), (18, -24 + b), (16, -14 + b), (6, -10 + b), (-2, -14 + b)]), VO, OUT, base=.5, round_=3, vol=2)
        x, y = 19, -20 + b + gat
        xuc_tu(s, ((x + 3, y + 4), (x + 10, y + 3), (x + 11, y + 13)), VO_TOI)
        ham(s, x + 6.6, y + 7, -1, 8, mo)
        s.part(s.poly([(x - 8, y - 8), (x, y - 11), (x + 8, y - 8), (x + 11.4, y), (x + 8, y + 6), (x - 2, y + 7), (x - 9, y + 2)]), VO, OUT, base=.56, round_=2.6, vol=2)
        ham(s, x + 1.6, y + 8, -1, 8, mo)
        if not nham:
            mat_nhen(s, ((x + 7, y - 4.6, 1.2), (x + 2.4, y - 4, 1.7), (x + 8.6, y - .6, 1.1), (x + 4.8, y + .4, 1.4), (x, y + .2, 1.1), (x - 2.6, y - 4.4, 1)))
        xuc_tu(s, ((x - 3, y + 6), (x + 2, y + 9), (x + 3, y + 17)))
        ve_chan(2)
        ve_chan(1)
    else:
        lung = huong == 'len'
        m = -1 if lung else 1
        cac = ((9, 21, 32, 9), (12, 27, 43, 2), (12, 29, 42, -7), (9, 21, 30, -14))  # trước ra sau: gốc x, gối x, đất x, đất y khi nhìn mặt
        xa = lambda i: cac[i][3] * m < -4

        def mot(g, i):
            a, c, x, y = cac[i]
            (x, y), c = rut(x, y), c * (1 - .3 * co)
            f, u = chan8[i if g < 0 else 4 + i]
            n = gio if i == 0 else 0
            cao = -28 if xa(i) else -27 + abs(i - 1.5) * 1.2
            chan_nhen(s, (g * a, -14 + b), (g * (c + n * 5), cao + b * .5 - u * .5 - n * 20), (g * (x + n * 9), (y + f * .6) * m - u - n * 62), VO_TOI if xa(i) else VO, 4 if xa(i) else 4.8)

        def cac_chan(khuat):
            for i in sorted(range(4), key=lambda i: cac[i][3] * m):
                if xa(i) == khuat:
                    mot(-1, i)
                    mot(1, i)
        cac_chan(True)
        if lung:
            for g in (-1, 1):
                s.part(s.ell(g * 5, -31 + b + gat, 3, 3), VO_TOI, OUT, base=.6, round_=1.4)
            s.part(s.ell(0, -29 + b, 13, 10), VO_TOI, OUT, base=.56, round_=2.6)
            cac_chan(False)
            bung_nhen(s, 0, -22 + b, 18, 15.4, ((-13, -30 + b, -40, 6, 2), (-7, -34 + b, -20, 12, 2.6), (7, -35 + b, 10, 9, 2.3), (14, -29 + b, 42, 6, 2), (-8, -20 + b, -12, 7, 2.5), (7, -19 + b, 10, 7, 2.6), (0, -27 + b, 0, 5, 1.8), (-1, -13 + b, -4, 4, 1.6)))
            s.part(s.poly([(-3, -9 + b), (3, -9 + b), (0, -4 + b, 1)]), VO_TOI, OUT, base=.5)
        else:
            bung_nhen(s, 0, -33 + b, 18, 14.6, ((-15, -38 + b, -52, 7, 1.9), (-8, -44 + b, -20, 12, 2.6), (5, -45 + b, 8, 8, 2.1), (12, -42 + b, 34, 10, 2.4), (-7, -35 + b, -12, 6, 1.9), (8, -34 + b, 12, 7, 2.1), (-2, -40 + b, 0, 4, 1.3)), [(0, -47 + b), (0, -34 + b)])
            cac_chan(False)
            y = -20 + b + gat
            for g in (-1, 1):
                xuc_tu(s, ((g * 8, y + 5), (g * 13, y + 6), (g * 9.6, y + 17)))
                ham(s, g * 3.8, y + 10, g, 8, mo)
            s.part(s.poly([(-7, y - 10), (7, y - 10), (12.6, y - 3), (12, y + 4), (6, y + 7.4), (-6, y + 7.4), (-12, y + 4), (-12.6, y - 3)]), VO, OUT, base=.52, round_=3, vol=2)
            s.net([(0, y - 8), (0, y - 5)], rgb(VO[0]), 1)
            if not nham:
                for g in (-1, 1):
                    mat_nhen(s, ((g * 2.6, y - 1.4, 1.7), (g * 7, y - 1.8, 1.4), (g * 3, y + 3.4, 1.3), (g * 7.4, y + 2.6, 1.1)))
    s.outline(OUT)
    return s


# cắn: giơ hai chân trước doạ, chồm tới bập hàm. (giơ, dời tới, nhún, há, gật)
NHEN = dict(danh=[(.4, -1, 0, 1, 0), (.85, -3, -2, 2, -1), (1., -4, -3, 2.4, -2), (.3, 8, 1, 2.6, 2), (0, 11, 3, 0, 4), (0, 6, 2, 0, 2), (0, 1, 0, 0, 0)], trung=[(.3, -5, -2, 1, -2), (.2, -7, 2, 1, 0), (0, -4, 3, 0, 1), (0, -1, 1, 0, 0)],
            nga=[(.3, -5, -2, 1, -2), (.5, -5, 2, 1, 0), (.2, -4, 6, 0, 1), (0, -4, 10, 0, 2), (0, -4, 9, 0, 2), (0, -4, 10, 0, 2)])


def nhen_the(viec, i, huong='ngang'):
    if viec in NHEN:
        g, toi, b, mo, gat = NHEN[viec][i]
        return dict(gio=g, doi=huong_doi(huong, toi), bob=b, mo=mo, gat=gat, nham=viec == 'nga' and i > 1 or viec == 'trung' and i < 2, co=(0, .1, .45, .85, .8, .85)[i] if viec == 'nga' else 0)
    n = SO[viec]
    a = i / n * math.tau
    if viec == 'dung':
        return dict(bob=round(.8 - .8 * math.cos(a)), gat=.6 * math.sin(a), nham=i == 4, gio=0.)

    def q(p):  # hai bộ chân bước so le
        p = (i / n + p) % 1
        return (6 * (1 - 4 * p), 0) if p < .5 else (6 * (4 * (p - .5) - 1), 6 * math.sin((p - .5) * math.tau))
    return dict(bob=round(math.sin(2 * a) * .8), chan8=tuple(q((k % 2) * .5 + (k // 4) * .5 + (k % 4) * .06) for k in range(8)))


# ---------- quái đào đá ----------
def dd_chan(s, x, y, dy, rp, b, g=0):
    """Chân ngắn phủ vảy, bàn chân ba vuốt chạm đất ở (x, y)."""
    m = s.poly([(x - 5, -23 + b), (x + 5, -23 + b), (x + 8.4, -15 + b), (x + 6.4, y - 3), (x - 6.4, y - 3), (x - 8.4, -15 + b)])
    vay(s, m, hang_deu(x - 8, x + 8, -21 + b, y - 5, 5.6, 4.6), rp, 3, toi=-10)
    s.part(s.poly([(x - 6.6 + g, y - 5), (x + 6.6 + g, y - 5), (x + 7.6 + g * 2, y - .4), (x - 7.6 + g * 2, y - .4)]), DA_TOI if rp is VAY_TOI else DA, OUT, base=.55, round_=2)
    for k in (-1, 0, 1):
        vuot(s, x + k * 4.4 + g * 2.4, y - 1.6, 84 - k * 20 - g * 14, 4.4, 2.2, 0)


def dd_tay(s, vai, khuyu, tay, rp, huong=90, xoe=16):
    """Tay phủ vảy, ba vuốt dài."""
    for k in (-1, 0, 1):
        a = math.radians(huong)
        vuot(s, tay[0] - math.sin(a) * k * 2.8 + math.cos(a) * 2, tay[1] + math.cos(a) * k * 2.8 + math.sin(a) * 2, huong + k * xoe, 10, 2.8, 16)
    m = s.stroke([vai, khuyu, tay], 9.4, 8)
    dx, dy = tay[0] - vai[0], tay[1] - vai[1]
    d = math.hypot(dx, dy)
    n = 5
    T = [(vai[0] + (khuyu[0] - vai[0]) * min(1, t * 2) + (tay[0] - khuyu[0]) * max(0, t * 2 - 1), vai[1] + (khuyu[1] - vai[1]) * min(1, t * 2) + (tay[1] - khuyu[1]) * max(0, t * 2 - 1)) for t in (i / (n - 1) for i in range(n))]
    ux, uy = dx / d, dy / d
    vay(s, m, [[(x - uy * k * 3, y + ux * k * 3) for k in ((-1, 1) if i % 2 else (-1.8, 0, 1.8))] for i, (x, y) in reversed(list(enumerate(T)))], rp, 2.9, (ux, uy))


def dd_mat(s, x, y, nham, rong=2.2):
    if nham:
        s.net([(x - 2, y), (x + 2, y)], OUT, 1.2)
        return
    s.fill(s.ell(x, y, rong + 1.1, 2.7), '#3a1214')
    s.fill(s.ell(x, y, rong, 1.8), '#e8221c')
    s.dots([(x - .6, y - .8)], '#ffd0c0')


def dao_da(huong, bob=0., gat=0., vung=0., duoi=0., nham=False, chan2=((0, 0), (0, 0)), nghieng=0., tay=None, doi=(0, 0), xf=None):
    """gat: đầu gật; vung: tay vung; duoi: đuôi lắc; chan2: (tới trước, nhấc) của chân gần (trái) và chân xa (phải).
    tay: hai bàn tay (gần hoặc trái, xa hoặc phải) dời (ngang, dọc) thay cho vung; doi: dời cả con; xf: (độ, dx, dy, tâm x, tâm y) khi ngã."""
    s, b = Quai(), bob
    s.ox, s.oy = s.ox + doi[0], s.oy + doi[1]
    if xf:
        s.xf = xf
    s.tay = tay
    {'xuong': dd_xuong, 'len': dd_len, 'ngang': dd_ngang}[huong](s, b, gat, vung, duoi, nham, chan2, nghieng)
    s.outline(OUT)
    return s


def dd_xuong(s, b, gat, vung, duoi, nham, ch, ng):
    KY = .5
    m = s.stroke([(8, -14 + b), (20, -8), (30, -4 + duoi), (38, -5 + duoi * 2)], 12, 2)
    vay(s, m, [[(x, y)] for x, y in ((36, -4 + duoi * 2), (31, -4 + duoi), (26, -6), (21, -8), (16, -10))], VAY_TOI, 4, (.9, .4))
    for a in ((-9, -57 + b, -16, 11, 2.6), (12, -56 + b, 22, 19, 4.2), (21, -46 + b, 44, 12, 2.8)):
        tinh_the(s, *a)
    lung = s.poly([(-9, -60 + b), (9, -60 + b), (20, -51 + b), (25, -36 + b), (24, -18 + b), (15, -8 + b), (-15, -8 + b), (-24, -18 + b), (-25, -36 + b), (-20, -51 + b)])
    vay(s, lung, hang_deu(-25, 25, -56 + b, -10 + b), VAY_TOI, 3.8, toi=-28 + b)
    for i in sorted((0, 1), key=lambda k: ch[k][0]):
        g = -1 if i == 0 else 1
        dd_chan(s, g * 11.4, ch[i][0] * KY - ch[i][1], 0, VAY, b)
    bung = s.poly([(-11, -46 + b), (11, -46 + b), (14, -34 + b), (14, -18 + b), (8, -9 + b), (-8, -9 + b), (-14, -18 + b), (-14, -34 + b)])
    s.part(bung, DA, OUT, base=.6, round_=5)
    for y in (-30, -24, -18, -13):
        s.net([(-12, y + b), (0, y + 1.6 + b), (12, y + b)], rgb(DA[1]), .9, None, erode(bung))
    if s.tay is None:
        for g, v in ((-1, vung), (1, -vung)):
            dd_tay(s, (g * 19, -42 + b), (g * 24.6, -31 + b), (g * (20 - abs(v) * .16), -19 + b + v), VAY, 90 + g * 4)
    y = gat + b
    for g in (-1, 1):
        s.part(s.ell(g * 13, -51 + y, 2.8, 3.2), DA, OUT, base=.6, round_=1.4)
    dau = s.poly([(0, -66 + y), (8, -63.6 + y), (13, -56 + y), (12.6, -47 + y), (8, -40 + y), (0, -37 + y), (-8, -40 + y), (-12.6, -47 + y), (-13, -56 + y), (-8, -63.6 + y)])
    s.part(dau, DA, OUT, base=.6, round_=4)
    tran = s.poly([(0, -67 + y), (8.6, -64 + y), (14, -56 + y), (12.4, -52.6 + y, 1), (5, -54 + y), (0, -50 + y, 1), (-5, -54 + y), (-12.4, -52.6 + y, 1), (-14, -56 + y), (-8.6, -64 + y)])
    vay(s, tran, hang_deu(-12, 12, -66 + y, -54 + y, 5.6, 4.4), VAY, 3.2)
    for g in (-1, 1):
        dd_mat(s, g * 6.6, -49.4 + y, nham)
        s.net([(g * 3.4, -52 + y), (g * 9.6, -53 + y)], OUT, 1.2)
    s.part(s.ell(0, -42 + y, 5, 5.2), DA_TOI, OUT, base=.7, round_=2)
    s.fill(s.ell(0, -42.8 + y, 3.2, 2.1), MUI)
    s.dots([(-1.5, -44 + y), (-.5, -44 + y)], '#7d7472')
    s.net([(-3, -37.4 + y), (3, -37.4 + y)], MUI, .9)
    for g, (x, v) in zip((-1, 1), s.tay or ()):  # tay đang đánh thì che trước mặt
        dd_tay(s, (g * 19, -42 + b), (g * 24.6 + x * .5, -31 + b + v * .6), (g * 20 + x, -19 + b + v), VAY, 90 + g * 4 if v > -12 else -90 - g * 14)


def dd_len(s, b, gat, vung, duoi, nham, ch, ng):
    KY = .5
    y = gat * .6 + b
    for g, v, x in ((-1, -vung, 0), (1, vung, 0)) if s.tay is None else ((-1, s.tay[0][1], s.tay[0][0]), (1, s.tay[1][1], s.tay[1][0])):
        dd_tay(s, (g * 19, -42 + b), (g * 25 + x * .5, -31 + b + v * (.6 if s.tay else 0)), (g * (22 - abs(v) * .16) + x, -20 + b + v), VAY_TOI, 90 + g * 4 if v > -12 else -90 + g * 14)
    for g in (-1, 1):
        s.part(s.ell(g * 13, -52 + y, 2.8, 3.2), DA_TOI, OUT, base=.6, round_=1.4)
    dau = s.poly([(0, -67 + y), (8.6, -64 + y), (13.6, -56 + y), (12, -44 + y), (-12, -44 + y), (-13.6, -56 + y), (-8.6, -64 + y)])
    vay(s, dau, hang_deu(-13, 13, -65 + y, -45 + y, 6, 4.8), VAY, 3.5)
    for i in sorted((0, 1), key=lambda k: -ch[k][0]):
        g = -1 if i == 0 else 1
        dd_chan(s, g * 11.4, -ch[i][0] * KY - ch[i][1], 0, VAY_TOI, b)
    lung = s.poly([(-8, -58 + b), (8, -58 + b), (20, -50 + b), (25, -35 + b), (24, -18 + b), (14, -8 + b), (-14, -8 + b), (-24, -18 + b), (-25, -35 + b), (-20, -50 + b)])
    vay(s, lung, hang_deu(-25, 25, -57 + b, -9 + b, 6.6, 5.2), VAY, 4, toi=-24 + b)
    d = duoi
    m = s.stroke([(0, -24 + b), (d * .6, -10 + b), (d * 1.6, 0), (d * 3, 8)], 15, 2.4)
    vay(s, m, [[(d * 2.7, 6)], [(d * 2, 2)], [(d * 1.4 - 2, -2), (d * 1.4 + 2, -2)], [(d - 4, -7 + b), (d, -6 + b), (d + 4, -7 + b)], [(-3, -12 + b), (3, -12 + b)], [(-6, -17 + b), (0, -17 + b), (6, -17 + b)], [(-3.4, -22 + b), (3.4, -22 + b)], [(0, -27 + b)]], VAY, 3.6)
    khoa = s.poly([(-9, -34 + b), (9, -34 + b), (8, -24 + b), (-8, -24 + b)])
    for h in ([(-6.6, -26 + b), (0, -25 + b), (6.6, -26 + b)], [(-3.3, -31 + b), (3.3, -31 + b)]):
        mot_vay(s, khoa | dilate(khoa), h, VAY, 4, (0, 1))
    for a in ((-12, -44 + b, -24, 11, 2.8), (-3, -47 + b, -4, 13, 3.2), (7, -42 + b, 14, 20, 4.4), (15, -32 + b, 34, 13, 3.2), (-6, -31 + b, -14, 9, 2.4)):
        tinh_the(s, *a)
        s.net([(a[0] - 4.4, a[1] + 1), (a[0], a[1] + 2.6), (a[0] + 4.4, a[1] + 1)], rgb(VAY[1]), 2)


def dd_ngang(s, b, gat, vung, duoi, nham, ch, ng):
    L = ng
    gan, xa = s.tay or ((vung * .7, -abs(vung) * .2), (-vung * .7, -abs(vung) * .2))
    goc = lambda q: 72 if q[1] > -8 else 20 if q[1] > -20 else -60
    dd_tay(s, (11 + L, -40 + b), (19 + L + (xa[0] * .4 if s.tay else 0), -32 + b + (xa[1] * .5 if s.tay else 0)), (21 + L + xa[0], -21 + b + xa[1]), VAY_TOI, goc(xa) + 2)
    dd_chan(s, 5 + ch[1][0], -2 - ch[1][1], 0, VAY_TOI, b, 1)
    for a in ((-7 + L, -59 + b, -8, 11, 2.6), (-15 + L, -53 + b, -24, 20, 4.4), (-22 + L * .6, -41 + b, -46, 14, 3.4), (-24, -30 + b, -62, 9, 2.4)):
        tinh_the(s, *a)
    bung = s.poly([(4 + L, -46 + b), (13 + L, -42 + b), (16 + L * .7, -28 + b), (14, -14 + b), (6, -7 + b), (-8, -8 + b), (-10, -30 + b)])
    s.part(bung, DA, OUT, base=.6, round_=5)
    for y in (-34, -27, -20, -13):
        s.net([(2 + L * .6, y + 1 + b), (16 + L * .6, y - 1.6 + b)], rgb(DA[1]), .9, None, erode(bung))
    duoi_ = [(-40, -3 + duoi), (-47, -4 + duoi * 1.8)]
    lung = s.poly([(9 + L, -60 + b), (0 + L, -62 + b), (-12 + L, -57 + b), (-21 + L * .6, -44 + b), (-25, -28 + b), (-26, -15 + b), (-32, -8), duoi_[0], (*duoi_[1], 1), (-38, 1 + duoi * .5), (-24, .6), (-12, -6 + b), (-4, -18 + b), (-1 + L * .5, -32 + b), (4 + L, -42 + b), (10 + L, -46 + b)])
    T = [((-43, -3 + duoi * 1.5), (-1, .2)), ((-37, -2 + duoi), (-1, .2)), ((-31, -3.4), (-1, .4))]
    H_ = [[(x, y) for x, y in ((-26, -6), (-20, -4), (-15, -8 + b))], [(-24, -12 + b), (-17, -11 + b), (-11, -14 + b)], [(-23, -19 + b), (-16, -18 + b), (-9, -20 + b)], [(-20, -25 + b), (-13, -25 + b), (-6, -27 + b)], [(-21 + L * .3, -32 + b), (-15 + L * .3, -32 + b), (-8 + L * .3, -33 + b), (-3 + L * .3, -35 + b)],
          [(-18 + L * .6, -39 + b), (-11 + L * .6, -39 + b), (-4 + L * .6, -41 + b)], [(-16 + L * .8, -46 + b), (-9 + L * .8, -46 + b), (-2 + L * .8, -47 + b), (4 + L * .8, -47 + b)], [(-10 + L, -52 + b), (-3 + L, -53 + b), (4 + L, -53 + b)], [(-5 + L, -58 + b), (2 + L, -59 + b), (8 + L, -58 + b)]]
    giu = []
    for (x, y), c in T:
        giu.append(((x, y), c))
    vay(s, lung, [], VAY)
    for (p, c) in giu:
        mot_vay(s, lung, [p], VAY, 4, c, -20)
    for h in H_:
        mot_vay(s, lung, h, VAY, 4, (-.45, .9), -22 + b)
    s.fill(lung & ~erode(lung), OUT)
    dd_chan(s, -5 + ch[0][0], 0 - ch[0][1], 0, VAY, b, 1)
    x, y = 13 + L * 1.4, -50 + b + gat
    dau = s.poly([(x - 9, y - 9), (x - 1, y - 12), (x + 5, y - 8), (x + 13, y - 1), (x + 19, y + 3), (x + 20, y + 7), (x + 14, y + 10), (x + 4, y + 9), (x - 6, y + 9), (x - 11, y + 2)])
    s.part(dau, DA, OUT, base=.6, round_=4)
    s.part(s.poly([(x + 11, y - 1), (x + 18, y + 2), (x + 20.6, y + 6), (x + 15, y + 9.4), (x + 9, y + 7)]), DA_TOI, None, base=.66, round_=2.4)
    s.fill(s.ell(x + 18.6, y + 4, 2.6, 2.6), MUI)
    s.dots([(x + 18, y + 2)], '#7d7472')
    s.net([(x + 9, y + 8), (x + 17, y + 8.4)], MUI, 1)
    tran = s.poly([(x - 12, y + 4, 1), (x - 11, y - 7), (x - 3, y - 13), (x + 5, y - 10), (x + 9, y - 5, 1), (x + 2, y - 6), (x - 3, y - 1), (x - 6, y + 6, 1)])
    vay(s, tran, [[(x - 9, y + 2)], [(x - 9, y - 4), (x - 4, y - 3)], [(x - 7, y - 9), (x - 1, y - 8)], [(x - 2, y - 11), (x + 4, y - 8)]], VAY, 3.3, (-.6, .8))
    s.part(s.ell(x - 4, y + 1, 2.6, 3.2), DA, OUT, base=.6, round_=1.4)
    dd_mat(s, x + 5, y - 1, nham)
    s.net([(x + 2, y - 4.4), (x + 8, y - 3.4)], OUT, 1.2)
    dd_tay(s, (1 + L, -39 + b), (7 + L + (gan[0] * .4 if s.tay else 0), -28 + b + (gan[1] * .5 if s.tay else 0)), (15 + L + gan[0], -19 + b + gan[1]), VAY, goc(gan))


# (gật đầu, nghiêng tới, dời tới, nhún, hai tay (tới trước, xuống))
DD = dict(
    danh=[(-1, 0, -1, 1, ((-4, -8), (0, 0))), (-2, -3, -3, 1, ((-6, -30), (0, -4))), (-2, -4, -4, 1, ((-8, -33), (0, -4))), (3, 6, 5, 1, ((16, -12), (2, 0))), (4, 7, 6, 2, ((10, 5), (2, 0))), (2, 3, 3, 1, ((2, 4), (0, 0)))],
    huc=[(-1, -1, 0, 1, None), (-5, -5, -4, 1, None), (-6, -6, -5, 1, None), (6, 6, 5, 2, None), (10, 9, 8, 3, None), (7, 7, 7, 3, None), (3, 3, 3, 2, None), (0, 0, 1, 1, None)],
    trung=[(-4, -5, -4, 0, None), (-2, -6, -6, 2, None), (2, -2, -4, 3, None), (1, 0, -1, 1, None)],
    nga=[(-4, -5, -4, 0, None), (3, 3, -2, 3, None), (4, 4, 0, 3, None), (4, 4, 0, 3, None), (4, 4, 0, 3, None), (4, 4, 0, 3, None)])
DD_NGA = ((0, 0), (14, -2), (34, -4), (50, -5), (46, -6), (50, -5))  # độ ngã khi quay ngang, nâng cho khỏi lún đất


def huong_doi(huong, toi):
    return {'ngang': (toi, 0), 'xuong': (0, toi * .7), 'len': (0, -toi * .7)}[huong]


def dd_the(viec, i, huong='ngang'):
    if viec in DD:
        g, ng, toi, b, tay = DD[viec][i]
        q = dict(gat=g, nghieng=ng, doi=huong_doi(huong, toi), bob=b, nham=viec in ('trung', 'nga') or viec == 'huc' and i in (4, 5), duoi=(2, -1)[i % 2], chan2=((-toi * .5, 0), (toi * .5, 0)))
        if huong != 'ngang':
            q['gat'] = g * (1 if huong == 'xuong' else -.6)
        if tay:  # nhìn trước, sau thì tới trước là xuống, lên
            q['tay'] = tay if huong == 'ngang' else tuple((x * .5 * k, y + x * (.6 if huong == 'xuong' else -.3)) for k, (x, y) in zip((1, -1), tay))
        if viec == 'nga':
            do, n = DD_NGA[i]
            q['duoi'] = (0, 2, 4, 6, 4, 6)[i] if huong == 'ngang' else 0
            do = do * 1.6 if huong != 'ngang' else do
            q['xf'] = (do, 0, n, 12, 0) if huong == 'ngang' else (-do, 0, n * 2.6, -14, 0)
        return q
    n = SO[viec]
    a = i / n * math.tau
    if viec == 'dung':
        return dict(bob=round(.7 - .7 * math.cos(a)), gat=.8 * math.sin(a - .8), vung=.8 * math.sin(a), duoi=1.6 * math.sin(a), nham=i == 4)

    def q(p):
        p = (i / n + p) % 1
        return (9 * (1 - 4 * p), 0) if p < .5 else (9 * (4 * (p - .5) - 1), 5 * math.sin((p - .5) * math.tau))
    return dict(bob=round(-abs(math.sin(a)) * 2.4) + 1, gat=1.2 * math.sin(2 * a), vung=4.4 * math.cos(a), duoi=2.6 * math.sin(a), chan2=(q(0), q(.5)), nghieng=2)


SO, FPS = dict(dung=6, di=8), dict(dung=5, di=10, danh=12, huc=12, trung=12, nga=11)
DANH = {'dao-da': dict(danh=(6, 3), huc=(8, 4)), 'nhen-hang': dict(danh=(7, 4)), 'heo-rung': dict(danh=(8, 4)), 'heo-lon': dict(danh=(8, 4))}  # đòn -> (số khung, khung chạm)
so = lambda n, v: SO.get(v) or DANH[n].get(v, (0,))[0] or dict(trung=4, nga=6)[v]
viec_cua = lambda n: (*SO, *DANH[n], 'trung', 'nga')
def heo(co):
    def ve(huong, **q):
        import heo_rung
        im = heo_rung.ve(getattr(heo_rung, co), huong, **q)
        x, y = heo_rung.dk.CX - CX, heo_rung.dk.CY - CY
        im.px = im.px[y:y + H, x:x + W]
        return im
    return ve


def heo_the(viec, i, huong):
    import heo_rung
    return heo_rung.the(viec, i, huong)


QUAI = {'dao-da': ('Quái đào đá', dao_da, dd_the), 'nhen-hang': ('Nhện hang', nhen, nhen_the), 'heo-rung': ('Heo rừng', heo('THUONG'), heo_the), 'heo-lon': ('Heo lớn', heo('LON'), heo_the)}


def anh(a):
    n, viec, h, i = a
    _, ve, the = QUAI[n]
    im = ve(h, **the(viec, i, h)).image()
    b = im.getbbox()
    assert b[0] > 0 and b[1] > 0 and b[2] < W and b[3] < H, ('chạm mép', a, b)
    return im


def xuat(dich, ds=None):
    R = Path(dich) / 'quai'
    R.mkdir(parents=True, exist_ok=True)
    f = R / 'quai.json'
    J = json.loads(f.read_text()) if f.exists() else dict(khung=[W, H], chan=[CX, CY], huong_ngang='quay phải, quay trái thì lật gương', quai={})
    viec = [(n, v, h, i) for n in ds or QUAI for v in viec_cua(n) for h in HUONG for i in range(so(n, v))]
    with Pool(4) as p:
        D = dict(zip(viec, p.map(anh, viec, chunksize=4)))
    for n in ds or QUAI:
        (R / n).mkdir(exist_ok=True)
        E = J['quai'][n] = {k: v for k, v in J['quai'].get(n, {}).items() if k == 'tranh'} | dict(ten=QUAI[n][0], dong_tac={})
        for v in viec_cua(n):
            e = E['dong_tac'][v] = dict(so_khung=so(n, v), fps=FPS[v], lap=v in SO, huong={h: f'{n}/{v}-{h}.png' for h in HUONG})
            if v in DANH[n]:
                k = DANH[n][v][1]
                e.update(khung_trung=k, tam_voi=D[n, v, 'ngang', k].getbbox()[2] - CX)
            for h in HUONG:
                sheet([D[n, v, h, i] for i in range(so(n, v))]).save(R / n / f'{v}-{h}.png')
    f.write_text(json.dumps(J, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    xuat(sys.argv[1])
