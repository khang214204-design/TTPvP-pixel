"""Vẽ thử dáng đứng Long tộc, Vu tộc, Cự nhân theo ba ảnh mẫu Khang gửi (1911, 1912, 1913).
python3 ba_toc.py <ảnh ra>"""
import math
import random
import sys
import tuy_bien as tb
from tuy_bien import DA, OUT, TOC, Hinh, lerp, sleeve
from pix import ramp, erode, dilate

KEM = ramp('#a39076', '#c9b797', '#e6d9bd', '#f5edd9', '#fffaf0')
KEM2 = ramp('#b9ad9a', '#d9d0bf', '#eee8dc', '#fbf8f1')
LAM = ramp('#38607f', '#5a8cae', '#86b3cf', '#b4d3e2')
SUNG = ramp('#8d7a62', '#b9a688', '#dccdb0', '#f3ead4')
SUNG2 = ramp('#2f6388', '#4d8cb4', '#7db6d4', '#b2dbe8')
LONG_THU = ramp('#54402b', '#7d6343', '#a88b62', '#cdb288', '#ead7b2')
LONG_SANG = ramp('#6b5843', '#948063', '#bba888', '#d9cbae', '#f0e7d2')
DA_THU = ramp('#2f251c', '#463829', '#5e4d39', '#78654c', '#947f62')
DA_NAU = ramp('#3a2217', '#573524', '#764a32', '#956344', '#b18059')
GIAY = ramp('#2c1d15', '#442e21', '#5e4230', '#7b5a42')
XUONG = ramp('#a08c6a', '#cfc09c', '#efe5c8', '#fffbea')
XAM = '#a5382c'
DO_GACH = ramp('#4a1f16', '#6e3021', '#93452e', '#b3613f', '#cc8259')
CHAM = ramp('#23263a', '#343a56', '#4a5272', '#66708f')
VAI = ramp('#5a4833', '#7b6648', '#9c8661', '#bba57f', '#d5c4a0')
LUC = ramp('#14333a', '#1f4c54', '#2f6a70', '#46898b', '#6aa9a5')
DONG = ramp('#5e3c12', '#8f6420', '#c0913a', '#e3bd62', '#f9e39a')
DA_XANH = ramp('#3d5450', '#5d7a72', '#86a296', '#b2c8b8', '#d8e6d6')
THAN = {'cu-nam': (1.34, 1.5, 1.27, 1.1, 0), 'cu-nu': (1.24, 1.28, 1.2, 1.06, 0)}


# ---------- món dùng chung ----------
def rang_cua(s, pts, w, dai, buoc=2.6, hat=1, hai_ben=True):
    """Dải lông: nét dày có gai hai bên mép."""
    rd = random.Random(hat)
    m = s.stroke(pts, w)
    from pix import curve
    q = curve(pts, False, 12)
    di, tr = 0, q[0]
    for a, b in zip(q, q[1:]):
        di += math.hypot(b[0] - a[0], b[1] - a[1])
        if di < buoc:
            continue
        di = 0
        k = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
        nx, ny = -(b[1] - a[1]) / k, (b[0] - a[0]) / k
        for g in (1, -1) if hai_ben else (1,):
            l = w / 2 + dai * rd.uniform(.6, 1.15)
            m = m | s.poly([(b[0] - ny * 1.3, b[1] + nx * 1.3), (b[0] + ny * 1.3, b[1] - nx * 1.3), (b[0] + g * nx * l + rd.uniform(-.8, .8), b[1] + g * ny * l + .8)], False)
    return m


def long_thu(s, pts, w, dai=1.6, rp=LONG_THU, hat=1, line=OUT, **k):
    m = rang_cua(s, pts, w, dai, hat=hat, **k)
    rd = random.Random(hat + 9)
    soi = []
    for _ in range(int(m.sum() / 16)):
        t = rd.random() * (len(pts) - 1)
        i = int(t)
        p = lerp(pts[i], pts[i + 1], t - i)
        x, y = p[0] + rd.uniform(-w / 2, w / 2), p[1] + rd.uniform(-w / 2, w / 2)
        soi.append((s.stroke([(x, y), (x + rd.uniform(-.8, .8), y + 2)], .9) & m, rd.choice((-.24, -.2, .2)), 0))
    s.part(m, rp, line, base=.62, round_=2, folds=soi)
    return m


def canh(s, trai, tay, da, w=(6, 5, 4), sh=(39.4, 59), ra=3):
    """Cánh tay trần. Trả về hàm chấm điểm dọc tay và mặt nạ, để vẽ hình xăm, bao tay lên trên."""
    s.guong = not trai
    q = tay if trai else (98 - tay[0], tay[1])
    el = lerp(sh, q, .5)
    el = (el[0] - ra, el[1] + 1)
    co = lerp(el, q, .86)
    m = s.stroke([sh, lerp(sh, el, .5), el], w[0] * 2, w[1] * 1.9) | s.stroke([el, lerp(el, co, .4), co], w[1] * 2, w[2] * 1.7)
    s.part(m, DA[da], OUT, base=.62, round_=2.6)
    s.part(s.ell(*q, w[2] * .8, w[2] * .85), DA[da], OUT, base=.7, round_=1.4)
    s.guong = False

    def tai(t):  # t: 0 vai, 1 khuỷu, 2 cổ tay
        p, h = (lerp(sh, el, t), (el[0] - sh[0], el[1] - sh[1])) if t < 1 else (lerp(el, co, t - 1), (co[0] - el[0], co[1] - el[1]))
        k = math.hypot(*h)
        return p, (h[0] / k, h[1] / k)
    return m, tai


def vong(s, trai, tay, t, day, rp, rong, line=OUT):
    """Băng ngang cánh tay tại t."""
    m, tai = tay
    s.guong = not trai
    (x, y), (ux, uy) = tai(t)
    b = s.stroke([(x + uy * rong, y - ux * rong), (x - uy * rong, y + ux * rong)], day)
    if isinstance(rp, str):
        s.fill(b & erode(m), rp)
    else:
        s.part(b & dilate(m), rp, line, base=.62, round_=1.4)
    s.guong = False


def bong_toc(s, d, x0, y0, x1, y1, w=3.4, hat=('#d6b45a', '#a5382c')):
    """Bím tóc thả trước ngực, có hạt."""
    rp = TOC[d['toc_mau']]
    n = max(3, int((y1 - y0) / 3.4))
    for i in range(n):
        p = lerp((x0, y0), (x1, y1), i / (n - 1))
        s.part(s.ell(p[0], p[1], w / 2 + .6 - i * .06, 2.1), rp, OUT, base=.6, round_=1)
    for i, c in enumerate(hat):
        p = lerp((x0, y0), (x1, y1), .62 + .3 * i)
        s.dots([(p[0] - .5, p[1]), (p[0] + .5, p[1])], c)
    s.part(s.poly([(x1 - 1.4, y1 + 1), (x1 + 1.4, y1 + 1), (x1, y1 + 5, 1)]), rp, OUT, base=.5)


def long_chim(s, x, y, goc, dai=10):
    a = math.radians(goc)
    c, e = math.cos(a), math.sin(a)
    t = (x + c * dai, y + e * dai)
    m = s.stroke([(x, y), lerp((x, y), t, .6), t], 3.4, 1)
    s.fill(dilate(m), OUT)
    s.part(m, ramp('#8a7a62', '#c9bda2', '#efe8d6'), None, base=.66, round_=1)
    s.fill(s.stroke([lerp((x, y), t, .72), t], 2.4, 1), '#4a3826')


def nanh(s, pts, dai=4, hat=1):
    """Vòng nanh thú."""
    from pix import curve
    s.fill(s.stroke(pts, 1.1), '#5a3420')
    q = curve(pts, False, 6)
    n = 5
    for i in range(n):
        x, y = q[int((i + .5) / n * (len(q) - 1))]
        l = dai * (1.35 if i == n // 2 else .9)
        m = s.poly([(x - 1.2, y, 1), (x + 1.2, y, 1), (x + (x - 49) * -.04, y + l, 1)], False)
        s.fill(dilate(m), OUT)
        s.part(m, XUONG, None, base=.7, round_=.8)


def dau(s, d, mat_them=None, tren=None):
    s.dau = True
    tb.mat(s, d)
    if mat_them:
        mat_them(s)
    s.toc = True
    tb.rau(s, d)
    s.toc = False
    tb.toc_truoc(s, d)
    if tren:
        tren(s)
    s.dau = False


def sau_lung(s, d):
    s.dau = s.toc = True
    tb.toc_sau(s, d)
    s.dau = s.toc = False


def nguoi(co):
    s = Hinh(tb.W, tb.H, tb.OX, tb.OY)
    s.co = co
    return s


def nep(s, x, y0, y1, xoe=1.25, d=-.24):
    c = lambda y: 49 + (x - 49) * (1 + (xoe - 1) * (y - y0) / (y1 - y0))
    return s.stroke([(c(y0), y0), (c((y0 + y1) / 2), (y0 + y1) / 2), (c(y1), y1)], 1, 2), d, .7


# ---------- Long tộc ----------
def sung_rong(s):
    for g in (-1, 1):
        P = lambda *p: [(49 + g * a, b) for a, b in p]
        goc, ngon = P((6.4, 27), (9.4, 20.5), (14.4, 15.4)), P((14.4, 15.4), (17.4, 9.4), (15.4, 1.6))
        n1, n2 = P((13.4, 16.4), (18.6, 14.6), (22.4, 9.6)), P((8, 24), (14.4, 24.4), (20, 20.6))
        m1 = s.stroke(goc, 4.4, 3.2)
        m2 = s.stroke(ngon, 3, 1) | s.stroke(n1, 2.4, 1)
        m3 = s.stroke(n2, 2.2, 1)
        s.fill(dilate(m1 | m2 | m3), OUT)
        s.part(m1 | m3 | m2, SUNG, None, base=.62, round_=1.3)
        s.part(s.stroke(P((17, 10.6), (16.8, 6), (15.4, 1.6)), 2.8, 1.2) | s.stroke(P((19.6, 13.4), (22.4, 9.6)), 2.2, 1), SUNG2, None, base=.62, round_=1.1)


def tai_rong(s, da):
    for g in (-1, 1):
        m = s.poly([(49 + g * 10.6, 41, 1), (49 + g * 17.4, 37.6, 1), (49 + g * 14.6, 45), (49 + g * 11, 47.6, 1)])
        s.part(m, DA[da], tb.VIEN_DA, base=.62, round_=1.3)
        s.fill(dilate(m) & ~m & (s.px[..., 3] == 0), OUT)
        s.part(s.stroke([(49 + g * 15.6, 39), (49 + g * 17, 38)], 1.2, .9), SUNG2, None, base=.6)


def vay_ma(s):
    for g in (-1, 1):
        s.dots([(49 + g * a, b) for a, b in ((10, 46.6), (9, 48), (8, 49.4), (10, 44.8))], '#6fa9c6')
        s.dots([(49 + g * a, b) for a, b in ((9, 46.8), (8, 48.2))], '#9cc9dc')


def long_toc(gioi):
    nu = gioi == 'nu'
    d = dict(gioi=gioi, tuoi='thanh' if nu else 'lao', da='trang', mat='trai-xoan' if nu else 'dai', mat_kieu='dao-hoa' if nu else 'sup', trong='#4a7f9c', may='lieu' if nu else 'xuoi', may_mau='#3a3030' if nu else '#a49a98',
             mieng='son' if nu else '', rau=None if nu else 'ba-chom', toc='nua-bui', toc_mau='nau' if nu else 'bac', mai='hai-ben' if nu else None, day='#5a8cae', tram='#dccdb0')
    if nu:
        d['toc_mau'] = 'huyen'
    s = nguoi(tb.THAN[gioi, d['tuoi']])
    sau_lung(s, d)
    ao_long(s, nu, d['da'])
    dau(s, d, vay_ma, lambda s: (tai_rong(s, d['da']), sung_rong(s)))
    if nu:  # lọn tóc trước ngực
        for g in (-1, 1):
            s.part(s.stroke([(49 + g * 11.4, 50), (49 + g * 10.4, 60), (49 + g * 9, 70)], 3.4, 1.2), TOC[d['toc_mau']], OUT, base=.55)
    s.outline(OUT)
    return s


def ao_long(s, nu, da):
    """Áo Long tộc: vải kem viền lam, váy hai lớp, đai có tua ngọc."""
    # giày, váy trong
    for x in (43.4, 54.6):
        s.part(s.poly([(x - 4, 108, 1), (x + 4, 108, 1), (x + 5, 117), (x + 3.4, 119.8), (x - 3.4, 119.8), (x - 5, 117)]), KEM2 if nu else GIAY, OUT, base=.6)
    m = s.poly([(41, 76, 1), (57, 76, 1), (62.6, 98), (65.4, 115.4, 1), (57, 117), (49, 117.4), (41, 117), (32.6, 115.4, 1), (35.4, 98)])
    s.part(m, KEM2, OUT, base=.58, folds=[nep(s, x, 98, 117) for x in (38, 43, 49, 55, 60)])
    # áo ngoài, hai vạt viền lam, hở giữa
    ngoai = s.poly([(40.6, 74, 1), (57.4, 74, 1), (61.6, 90), (66.4, 108.6, 1), (57, 110.6), (49, 111), (41, 110.6), (31.6, 108.6, 1), (36.4, 90)])
    ho = s.poly([(48, 78, 1), (50.4, 78, 1), (53.4, 96), (56, 113, 1), (43, 113, 1), (46, 96)], False) if nu else s.poly([(45.6, 74, 1), (52.4, 74, 1), (54.6, 96), (56.4, 113, 1), (41.6, 113, 1), (43.4, 96)], False)
    vat = ngoai & ~ho
    s.part(vat, KEM, None, base=.64, folds=[nep(s, x, 80, 110, 1.5) for x in (41.6, 56.4)] + [nep(s, x, 80, 110, 1.4, .14) for x in (44, 54)])
    if not nu:
        s.part(ho & ngoai, KEM, None, base=.52, folds=[nep(s, x, 80, 112, 1.2) for x in (47, 51)])
    vien = s.stroke([(30, 107), (41, 109), (49, 109.4), (57, 109), (68, 107)], 4.2) & vat
    mep = dilate(dilate(dilate(ho))) & vat
    s.part(vien | mep, LAM, None, base=.6, round_=1.4)
    hoa = [(x, y) for y in range(82, 106, 4) for x in ((44.6 - (y - 80) * .16, 53.4 + (y - 80) * .16))] + [(x, 108.4) for x in (34, 37, 40, 58, 61, 64)]
    for x, y in hoa:
        X, Y = (int(v) for v in s.tp(x, y))
        if (vien | mep)[Y, X]:
            s.px[Y, X, :3] = (214, 232, 240)
    s.fill((ngoai & ~erode(ngoai)) | (dilate(ho) & vat), OUT)
    # thân áo
    th = s.poly([(43, 53), (49, 52.4), (55, 53), (60.4, 56.4), (60.6, 64), (56.8, 76, 1), (41.2, 76, 1), (37.4, 64), (37.6, 56.4)])
    s.part(th, KEM, OUT, base=.62, folds=[(s.stroke([(41, 65.4), (45, 66.6), (48, 65)], 1.1), -.2, .6), (s.stroke([(57, 65.4), (53, 66.6), (50, 65)], 1.1), -.2, .6)])
    s.part(s.poly([(44.6, 47), (53.4, 47), (53.4, 54), (49, 59.6), (44.6, 54)]), DA[da][:3], None, base=.38)
    for q, c, w in (([(44.4, 52.4), (46.6, 57), (49, 61)], KEM2, 2.6), ([(53.6, 52.4), (50, 58.4), (47, 63)], KEM2, 2.4), ([(42.2, 52.6), (44.6, 58), (47.6, 63)], LAM, 3.4), ([(55.8, 52.6), (51, 60.6), (43, 74)], LAM, 3.8)):
        s.part(s.stroke(q, w) & th, c, None, base=.66)
    s.fill(th & ~erode(th), OUT)
    if not nu:  # áo khoác mở, hai dải lam chạy dọc
        for g in (-1, 1):
            q = [(49 + g * 8.4, 54), (49 + g * 8.6, 66), (49 + g * 7, 76)]
            s.part(s.stroke(q, 5.4) & th, LAM, None, base=.62, round_=1.6)
            s.fill(s.stroke([(49 + g * 5.6, 56), (49 + g * 5.8, 66), (49 + g * 4.4, 76)], .9) & th, OUT)
            s.dots([(49 + g * 8.6, y) for y in (58, 62, 66, 70)], '#d6e8f0')
    # đai kem, dây lam có tua và ngọc
    s.part(s.poly([(40, 72, 1), (58, 72, 1), (58.4, 79, 1), (39.6, 79, 1)], False), KEM2, OUT, base=.56)
    s.fill(s.stroke([(40.4, 75.6), (49, 76), (57.6, 75.6)], 1.8), '#38607f')
    for x, l in ((47, 15), (51.6, 20)) if nu else ((48, 22), (51, 18)):
        s.fill(s.stroke([(49, 76), (x, 82), (x + .4, 76 + l)], 1.6), '#38607f')
        s.part(s.ell(x + .4, 76 + l, 1.7, 1.7), XUONG, OUT, base=.7, round_=.8)
        s.fill(s.stroke([(x + .4, 79 + l), (x + .4, 83 + l)], 2.2, 1.4), '#5a8cae')
    # tay áo rộng, mu bàn tay có vảy
    for trai in (False, True):
        s.guong = not trai
        q, sh = (33 if nu else 32.6, 80), (39.4, 59)
        el = lerp(sh, q, .5)
        el = (el[0] - 3.4, el[1] + 1.4)
        s.part(s.ell(q[0], q[1] + 1, 3.2, 3.6), DA[da], OUT, base=.7, round_=1.4)
        s.dots([(q[0] - 1, q[1] + 1), (q[0], q[1] + 2), (q[0] - 1, q[1] + 3)], '#6fa9c6')
        w = lerp(el, q, .9)
        sleeve(s, sh, el, w, 5, 6, 8, KEM, OUT, LAM, 5)
        if nu:  # tay ngắn khoác ngoài
            a, b = lerp(sh, el, .1), lerp(sh, el, .98)
            k = s.poly([(40, 53.4), (35.6, 56), (30.4, 67.4, 1), (39.6, 71.4, 1), (43, 62)])
            s.part(k, KEM, OUT, base=.68, folds=[(s.stroke([(38.6, 58), (36, 68)], 1.1), -.2, .6)])
            s.part(s.stroke([(30.4, 67.2), (39.8, 71)], 3) & erode(k), LAM, None, base=.62)
        s.guong = False


# ---------- Vu tộc ----------
def xam_mat(nu):
    def f(s):
        for g in (-1, 1):
            if nu:
                for a in (0, 2.4):
                    s.fill(s.stroke([(49 + g * (7 + a * .8), 46.4 + a * .2), (49 + g * (6.4 + a * .8), 49.6)], .9), XAM)
            else:
                s.fill(s.stroke([(49 + g * 10, 45), (49 + g * 5.6, 47.4)], 1), XAM)
                s.fill(s.stroke([(49 + g * 9.6, 48), (49 + g * 6, 50)], 1), XAM)
                s.fill(s.stroke([(49 + g * 7.4, 34), (49 + g * 6, 38)], 1), XAM)
        if nu:
            s.fill(s.stroke([(49, 32), (49, 36.4)], 1), XAM)
            for g in (-1, 1):
                s.fill(s.stroke([(49 + g * 3, 32.6), (49 + g * 2, 35.4)], .9), XAM)
        else:
            s.fill(s.stroke([(49, 33), (49, 37)], 1), XAM)
    return f


def vu_toc(gioi):
    nu = gioi == 'nu'
    d = dict(gioi=gioi, tuoi='thieu' if nu else 'trung', da='ngam', mat='trai-xoan' if nu else 'vuong', mat_kieu='thuong' if nu else 'hep', trong='#7a4a22', may='ngang' if nu else 'ram', may_mau='#231c1c', mieng='mim' if nu else 'xe', rau=None if nu else 'de',
             toc='nua-bui' if nu else 'xoa', toc_mau='huyen', mai=None, day='#8a5a34', tram='#efe5c8')
    s = nguoi(tb.THAN[gioi, d['tuoi']])
    sau_lung(s, d | dict(toc='ngan'))
    ao_vu(s, nu, d['da'])

    def tren(s):
        for g in (-1, 1) if nu else (-1,):
            long_chim(s, 49 + g * 14, 33, 90 - g * 42, 11)
            long_chim(s, 49 + g * 13.4, 35, 90 - g * 18, 10)
        if nu:  # trâm xương
            b = s.stroke([(38, 18.6), (60, 16)], 1.8)
            for x, y in ((37.4, 17.6), (37.8, 20), (60.6, 14.8), (60.8, 17.2)):
                b = b | s.ell(x, y, 1.6, 1.4)
            s.fill(dilate(b), OUT)
            s.part(b, XUONG, None, base=.72, round_=1)
        else:
            s.part(s.stroke([(36, 30), (42, 24.6), (49, 23), (56, 24.6), (62, 30)], 2), DA_NAU, OUT, base=.6)
            s.dots([(49, 23), (44, 24), (54, 24)], '#efe5c8')
    dau(s, d, xam_mat(nu), tren)
    for g in (-1, 1):
        bong_toc(s, d, 49 + g * 12.6, 49, 49 + g * (10.6 if nu else 13), 62 if nu else 64, 2.8)
        if not nu:
            bong_toc(s, d, 49 + g * 15.4, 47, 49 + g * 16.6, 58, 2.4, ('#d6b45a',))
    s.outline(OUT)
    return s


def ao_vu(s, nu, da):
    """Áo Vu tộc: da thú, lông quanh vai, đai xương, tay xăm đỏ."""
    x0, x1 = (43, 55) if nu else (42, 56)
    tb.ong(s, x0, x1, DA_THU, GIAY, '#241812')
    for bx in (x0, x1):  # dây quấn và lông ở cổ giày
        for y in (107, 111):
            s.fill(s.stroke([(bx - 4, y), (bx + 4, y + 3)], .9), '#2c1d15')
            s.fill(s.stroke([(bx + 4, y), (bx - 4, y + 3)], .9), '#8d6a4c')
        long_thu(s, [(bx - 5, 103.4), (bx + 5, 103.4)], 4, 2, LONG_SANG, hat=int(bx), buoc=2)
        long_thu(s, [(bx - 4.4, 115), (bx + 4.4, 115)], 1.6, 1.2, LONG_SANG, hat=int(bx) + 3, buoc=2)
    # váy da nhiều lớp, mép rách
    m = s.poly([(40, 76, 1), (58, 76, 1), (62.4, 88), (64.4, 98, 1), (60, 97, 1), (57, 100, 1), (53, 98, 1), (49, 101, 1), (45, 98, 1), (41, 100, 1), (38, 97, 1), (33.6, 98, 1), (35.6, 88)])
    s.part(m, DA_THU, OUT, base=.52, folds=[nep(s, x, 80, 98) for x in (41, 45, 53, 57)])
    p = s.poly([(44.6, 78, 1), (53.4, 78, 1), (55, 92), (55.4, 100, 1), (52.6, 99, 1), (50, 106, 1), (47.6, 102, 1), (45.6, 103, 1), (43, 97, 1)])
    s.part(p, DA_NAU if not nu else VAI, OUT, base=.56, folds=[nep(s, x, 82, 102, 1.2) for x in (47, 51.6)])
    for g in (-1, 1):
        q = s.poly([(49 + g * 2, 77, 1), (49 + g * 9.4, 77, 1), (49 + g * 14, 88), (49 + g * 13.6, 91, 1), (49 + g * 7, 87), (49 + g * 3, 81)])
        s.part(q, DA_NAU, OUT, base=.6)
        long_thu(s, [(49 + g * 3, 82), (49 + g * 7.6, 87.6), (49 + g * 14, 91.4)], 2, 1.4, LONG_SANG, hat=7 + g)
    # thân
    th = s.poly([(43, 53), (49, 52.4), (55, 53), (61, 56.4), (61.4, 64), (58, 77, 1), (40, 77, 1), (36.6, 64), (37, 56.4)])
    s.part(th, DA_NAU if nu else DA_THU, OUT, base=.6, folds=[(s.stroke([(43, 66), (45, 73)], 1.2), -.2, .7), (s.stroke([(57, 64), (53, 73)], 1.2), -.2, .7)])
    s.part(s.poly([(44.6, 47), (53.4, 47), (53.4, 55), (49, 61), (44.6, 55)]), DA[da][:3], None, base=.42)
    long_thu(s, [(55.6, 57), (50, 66), (42.6, 74)], 2, 1.3, LONG_SANG, hat=3)
    # tay xăm
    for trai in (False, True):
        t = canh(s, trai, (32 if trai else 66, 80), da, (4.6, 4, 3.6) if nu else (6, 5, 4.2))
        for a, day in ((.96, 1), (1.3, 1), (1.8, 1)) if nu else ((.72, 1), (.96, 1), (1.3, 1), (1.56, 1), (1.82, 1)):
            vong(s, trai, t, a, day, XAM, 7)
        if nu:
            s.guong = not trai
            k = s.poly([(41, 54), (36, 56), (31.8, 66, 1), (39.8, 69.4, 1), (43, 62)])
            s.part(k, VAI, OUT, base=.6)
            long_thu(s, [(31.8, 66), (39.6, 69.4)], 2, 1.4, LONG_SANG, hat=5, buoc=2)
            s.guong = False
    # khăn lông quanh vai
    rp = LONG_SANG if nu else LONG_THU
    long_thu(s, [(49, 60.4), (42, 58), (35, 58) if nu else (32.6, 59.6)], 6.4 if nu else 8.4, 2.8, rp, hat=11)
    long_thu(s, [(49, 60.4), (56, 58), (63, 58) if nu else (65.4, 59.6)], 6.4 if nu else 8.4, 2.8, rp, hat=12)
    if not nu:  # mảng lông rủ một bên ngực
        long_thu(s, [(56, 60), (56.6, 66), (55.6, 71)], 4.6, 2, LONG_THU, hat=21)
    s.part(s.poly([(45, 48), (53, 48), (52.6, 55), (49, 58.4), (45.4, 55)]), DA[da][:3], None, base=.42)
    nanh(s, [(42.4, 56), (45.4, 60.6), (49, 62), (52.6, 60.6), (55.6, 56)], 4 if nu else 5)
    # đai đầu lâu và xương
    s.part(s.poly([(39, 71.6, 1), (59, 71.6, 1), (59.4, 79.6, 1), (38.6, 79.6, 1)], False), DA_NAU, OUT, base=.5)
    s.fill(s.stroke([(39.4, 72.6), (58.6, 72.6)], .9), '#b18059')
    for g in (-1, 1):
        x = 49 + g * 6.4
        b = s.stroke([(x, 74), (x, 77.4)], 1.4) | s.ell(x, 73.6, 1.5, 1) | s.ell(x, 77.8, 1.5, 1)
        s.fill(b, '#efe5c8')
    so = s.poly([(46, 73), (49, 71), (52, 73), (51.6, 77), (50, 82, 1), (48, 82, 1), (46.4, 77)])
    s.fill(dilate(so), OUT)
    s.part(so, XUONG, None, base=.72, round_=1.2)
    for g in (-1, 1):
        s.dots([(49 + g * 1.5, 75.4), (49 + g * 1.5, 76.4)], OUT)


# ---------- Cự nhân ----------
def dia(s, x, y, r, rp):
    """Đĩa đá hoặc đồng chạm vòng."""
    s.part(s.ell(x, y, r, r), rp, OUT, base=.66, round_=1.4)
    if r > 3:
        X, Y = s.tp(x, y)
        m = s.ell(x, y, r - 1.7, r - 1.7) & ~s.ell(x, y, r - 2.7, r - 2.7)
        s.fill(m, tuple(int(v) for v in rp[1]))


def cu_nhan(gioi):
    nu = gioi == 'nu'
    da = 'ngam'
    d = dict(gioi=gioi, tuoi='thanh' if nu else 'trung', da=da, mat='trai-xoan' if nu else 'vuong', mat_kieu='phuong' if nu else 'hep', trong='#5a3a22', may='lieu' if nu else 'ram', may_mau='#231c1c', mieng='mim' if nu else 'xe', rau=None,
             toc='nua-bui', toc_mau='huyen', mai=None, day='#8f6420', tram='#b2c8b8')
    s = nguoi(THAN['cu-nu' if nu else 'cu-nam'])
    sau_lung(s, d)
    ao_cu(s, nu, da)

    def tren(s):
        s.fill(s.stroke([(38, 29.6), (43, 25)], .8), '#6f7796')
        for g in (-1, 1):
            m = s.ell(49 + g * 13.6, 14.4 - g * 1.4, 2.2, 2.2)
            s.fill(dilate(m), OUT)
            s.part(m, DA_XANH, None, base=.66, round_=1)

    def van(s):  # vân đá mờ trên trán
        s.fill(s.stroke([(53, 32), (54.6, 34.6), (54, 37)], .8), '#c07f5b')
        s.fill(s.stroke([(41, 46), (43, 47.4), (43.4, 50)], .8), '#c07f5b')
    dau(s, d, van, tren)
    for g in (-1, 1):
        bong_toc(s, d, 49 + g * 12.4, 49, 49 + g * (10.4 if nu else 10.8), 64 if nu else 61, 3.4, ('#c0913a',))
    s.outline(OUT)
    return s


def ao_cu(s, nu, da):
    """Áo Cự nhân: vải vắt một vai, vòng cổ đá, đai đĩa đá, bao tay đồng."""
    P = lambda g, *p: [(49 + g * a, b, *r) for a, b, *r in p]
    # chân trần, dép dây
    for g in (-1, 1):
        x = 7.4 if not nu else 6
        if not nu:
            s.part(s.poly(P(g, (.8, 84, 1), (12.6, 84, 1), (13, 98), (11.4, 104), (3.6, 104), (1.8, 98))), DA_THU, OUT, base=.52, folds=[(s.stroke(P(g, (4, 100), (8, 98), (12, 101)), 1.2), -.22, .6)])
        s.part(s.poly(P(g, (x - 4.4, 102, 1), (x + 4.4, 102, 1), (x + 4, 113), (x + 5.4, 117.4), (x + 4, 119.6), (x - 4, 119.6), (x - 5, 117.4), (x - 4, 113))), DA_NAU if not nu else GIAY, OUT, base=.55)
        for y in (105, 108.6, 112):
            s.fill(s.stroke(P(g, (x - 3.6, y), (x + 3.6, y + 2)), 1), '#2c1d15')
        s.part(s.poly(P(g, (x - 4, 117), (x + 4.4, 117), (x + 5, 119.8), (x - 4.6, 119.8))), DA[da], OUT, base=.66, round_=1)
        s.dots(P(g, (x - 1.4, 119), (x + 1.4, 119)), '#%02x%02x%02x' % tuple(int(v) for v in DA[da][0]))
        if not nu:
            long_thu(s, P(g, (x - 5, 103), (x + 5, 103)), 3.4, 2, LONG_THU, hat=4 + g, buoc=2)
    if nu:  # váy hai lớp
        m = s.poly([(41, 76, 1), (57, 76, 1), (62.6, 96), (64.6, 112, 1), (57, 113.6), (49, 114), (41, 113.6), (33.4, 112, 1), (35.4, 96)])
        s.part(m, VAI, OUT, base=.44, folds=[nep(s, x, 98, 113) for x in (38, 43, 49, 55, 60)])
        m = s.poly([(40.6, 76, 1), (57.4, 76, 1), (62.6, 92), (65.4, 104, 1), (58, 106.4), (50, 109, 1), (47, 108.6), (40, 106.4), (32.6, 105, 1), (35.4, 92)])
        s.part(m, LUC, OUT, base=.56, folds=[nep(s, x, 82, 106) for x in (40, 45, 54, 58)])
        s.part(s.stroke([(31, 103), (40, 104.6), (47, 107), (50, 107.4), (58, 104.6), (67, 102)], 2.6) & erode(m), DONG, None, base=.46, round_=1.2)
        s.part(s.stroke([(46, 80), (45, 94), (43.6, 106)], 2.4) & erode(m), DONG, None, base=.46, round_=1.2)
        for g, y in ((-1, 92), (1, 96)):
            q = s.poly(P(g, (-3, 77, 1), (9, 77, 1), (12.4, 86), (13.6, y, 1), (9, y - 1), (2, 86)))
            s.part(q, VAI, OUT, base=.6, folds=[(s.stroke(P(g, (2, 80), (7, 86), (12, y - 3)), 1.1), -.2, .6), (s.stroke(P(g, (4, 79), (9, 83)), 1), -.18, .6)])
    else:
        m = s.poly([(40, 76, 1), (58, 76, 1), (62, 88), (63.4, 98, 1), (57, 97, 1), (49, 99), (41, 97, 1), (34.6, 98, 1), (36, 88)])
        s.part(m, VAI, OUT, base=.5, folds=[nep(s, x, 82, 98) for x in (39, 44, 54, 59)])
        q = s.poly([(39.6, 77, 1), (48, 77, 1), (46, 88), (42, 95, 1), (35, 94, 1), (36, 86)])
        s.part(q, DO_GACH, OUT, base=.5, folds=[nep(s, 41, 80, 95)])
        q = s.poly([(50, 77, 1), (58.4, 77, 1), (62, 88), (63, 95, 1), (57, 92), (50, 83)])
        s.part(q, CHAM, OUT, base=.6, folds=[(s.stroke([(53, 80), (58, 86), (62, 92)], 1.1), -.2, .6)])
        p = s.poly([(44, 77, 1), (54, 77, 1), (54.6, 92), (55, 103, 1), (52, 102, 1), (50, 105, 1), (47, 103, 1), (43, 104, 1), (43.4, 92)])
        s.part(p, DO_GACH, OUT, base=.6, folds=[nep(s, x, 82, 104, 1.1) for x in (46.6, 51.6)])
        for x in (44.4, 53.8):
            s.fill(s.stroke([(x, 80), (x, 100)], .9) & p, '#66708f')
        for i in range(6):  # chuỗi hạt đá ở hông
            a = i / 5
            s.part(s.ell(53 + a * 8, 81.4 + math.sin(a * math.pi) * 5, 1.5, 1.5), DA_XANH, OUT, base=.7, round_=.8)
    # thân trần
    th = s.poly([(43, 53), (49, 52.4), (55, 53), (61, 55.6), (62.4, 63), (58.4, 77, 1), (39.6, 77, 1), (35.6, 63), (37, 55.6)]) if not nu else s.poly([(43, 53), (49, 52.4), (55, 53), (60.4, 56), (60.6, 64), (56.8, 77, 1), (41.2, 77, 1), (37.4, 64), (37.6, 56)])
    s.part(th, DA[da], OUT, base=.64, folds=[(s.stroke([(38.6, 65.6), (43, 67.4), (48, 65.6)], 1.1), -.3, .5), (s.stroke([(48.6, 58), (48.6, 66)], 1), -.22, .5)] if not nu else ())
    s.part(s.poly([(44, 46), (54, 46), (54.6, 55), (49, 57), (43.4, 55)]), DA[da], None, base=.44)
    # vải vắt chéo từ vai phải hình sang hông trái
    vat = s.poly([(52, 53), (59, 53.4), (63, 58), (62.4, 66), (59.4, 78, 1), (38, 78, 1), (40, 72, 1), (47, 65)]) if not nu else s.poly([(51.6, 53), (59, 53.6), (62, 58), (61.4, 66), (58, 78, 1), (40, 78, 1), (39.6, 72), (46, 65)])
    if nu:
        q = s.poly([(38.6, 62, 1), (45, 61), (50, 64), (49, 77, 1), (40, 77, 1), (38, 68)]) & th
        s.part(q, VAI, OUT, base=.6, folds=[(s.stroke([(40, 66), (46, 67)], 1), -.2, .5), (s.stroke([(40, 70), (45, 71)], 1), -.2, .5)])
    s.part(vat & th, LUC if nu else DO_GACH, OUT, base=.6, folds=[(s.stroke([(57, 55), (52, 66), (43, 76)], 1.2), -.24, .7), (s.stroke([(60, 58), (57, 68), (51, 77)], 1.2), -.22, .7)])
    s.part(s.stroke([(52, 54), (46.6, 65), (39, 73.6)], 2.6) & th, DONG if nu else CHAM, None, base=.5 if nu else .7, round_=1.2)
    s.fill(th & ~erode(th), OUT)
    # tay trần, vân đá, bao tay đồng
    for trai in (False, True):
        t = canh(s, trai, (32.6 if trai else 65.4, 81), da, (8, 6.6, 5.4) if not nu else (5.8, 5, 4.4), sh=(39.6, 59.6), ra=2.4)
        s.guong = not trai
        for a, b, c in ((.25, -2, 2), (.55, 1.4, -2.4), (.8, -2.6, .6)):
            (x, y), _ = t[1](a)
            s.fill(s.stroke([(x + b, y - 1.6), (x + (b + c) / 2 + .8, y), (x + c, y + 2)], .8) & erode(t[0]), tuple(int(v) for v in DA[da][0]))
        s.guong = False
        r = 8 if not nu else 6
        vong(s, trai, t, 1.4, 7.4 if not nu else 6.4, GIAY, r + 1)
        vong(s, trai, t, 1.52, 4.6 if not nu else 4.2, DONG, r)
        if nu:
            vong(s, trai, t, .72, 3, DA_XANH if trai else DONG, 6)
    # mảnh vải trên vai
    if not nu:
        q = s.poly([(53, 53.4), (59, 52), (65.6, 55), (68, 60.4, 1), (62, 61), (57, 60)])
        s.part(q, DO_GACH, OUT, base=.66, folds=[(s.stroke([(57, 54), (61, 59)], 1), -.2, .5)])
        long_thu(s, [(62, 61.4), (68.6, 60.4)], 1.4, 1, LONG_THU, hat=2, buoc=2)
    else:
        q = s.poly([(53, 53.4), (59, 52.6), (65, 56), (67.4, 63.4, 1), (61, 64.6, 1), (56.6, 60)])
        s.part(q, LUC, OUT, base=.66, folds=[(s.stroke([(58, 54), (63, 62)], 1), -.2, .5)])
        s.fill(s.stroke([(61, 63.6), (67, 62.4)], 1.2), '#bba57f')
    # vòng cổ đá, đĩa đồng
    co = [(41.6, 53.4), (45, 57.6), (49, 58.8), (53, 57.6), (56.4, 53.4)]
    s.part(s.stroke(co, 5 if not nu else 4.4), DA_XANH if not nu else DONG, OUT, base=.62, round_=1.6)
    for x, y in ((45, 57), (49, 58.4), (53, 57)):
        s.dots([(x + 2, y - 1), (x + 2, y), (x + 2, y + 1)], '#3d5450' if not nu else '#5e3c12')
    dia(s, 49, 66, 4.6 if not nu else 4, DONG if not nu else DA_XANH)
    dia(s, 58.6, 58.6, 3 if not nu else 2.6, DONG if not nu else DA_XANH)
    # đai bản to, đĩa đá
    s.part(s.poly([(39, 71.6, 1), (59, 71.6, 1), (59.4, 79.6, 1), (38.6, 79.6, 1)], False), DA_NAU if not nu else LUC, OUT, base=.52)
    if nu:
        s.part(s.poly([(39.4, 73.4, 1), (58.8, 73.4, 1), (59, 78, 1), (39, 78, 1)], False), DA_NAU, OUT, base=.56)
        s.part(s.poly([(53.4, 76, 1), (57, 76, 1), (57.6, 90), (56.6, 95, 1), (53.6, 94, 1), (54, 86)]), DA_NAU, OUT, base=.6)
        dia(s, 45, 75.8, 3.4, DA_XANH)
        dia(s, 55.4, 75.8, 2.4, DA_NAU)
    else:
        dia(s, 49, 75.6, 6, DA_XANH)
        for x in (42.4, 55.6):
            dia(s, x, 75.6, 3.4, DA_XANH)


def nhan_toc(gioi):
    return tb.ve(dict(gioi=gioi, tuoi='thanh', phai='vai-tho', toc_nguoi='nhan', da='trang', mat='nhon' if gioi == 'nam' else 'trai-xoan', mat_kieu='thuong', trong='#6b4128', may='kiem' if gioi == 'nam' else 'lieu', may_mau='#1f1f2e', mieng='mim',
                      toc='duoi-ngua', toc_mau='den', day='#8a4a3a', tram='#c98a4a', ao='vo' if gioi == 'nam' else 'dai', tay=(-15, 79), phu=(15, 79)))


if __name__ == '__main__':
    from PIL import Image, ImageDraw, ImageFont
    ds = [[('Long tộc, lão niên', long_toc('nam')), ('Vu tộc, trung niên', vu_toc('nam')), ('Cự nhân, trung niên', cu_nhan('nam'))],
          [('Long tộc, thanh niên', long_toc('nu')), ('Vu tộc, thiếu nữ', vu_toc('nu')), ('Cự nhân, thanh niên', cu_nhan('nu'))]]
    font = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
    R, C = 1440, 750  # hai hàng ba tộc phóng 5 lần, dưới cùng là hàng so chiều cao phóng 3 lần
    im = Image.new('RGB', (R, C * 2 + 560), '#6f665e')
    dr = ImageDraw.Draw(im)

    def dat(s, cx, chan, k, to):
        dr.ellipse((cx - to * k, chan - 7 * k, cx + to * k, chan + 4 * k), fill='#514a45')
        q = s.image().resize((s.w * k, s.h * k), 0)
        im.paste(q, (cx - 104 * k, chan - 144 * k), q)
    for j, hang in enumerate(ds):
        for i, (t, s) in enumerate(hang):
            x, y = 240 + i * 480, j * C + 690
            dat(s, x, y, 5, 34 if i == 2 else 25)
            dr.text((x, y + 38), t, font=font(28), fill='#ffe9bf', anchor='mm')
    dr.rectangle((0, C * 2 + 10, R, C * 2 + 560), fill='#5d554e')
    dr.text((R // 2, C * 2 + 44), 'So chiều cao với Nhân tộc', font=font(28), fill='#ffe9bf', anchor='mm')
    for i, s in enumerate((ds[0][0][1], ds[0][1][1], nhan_toc('nam'), ds[0][2][1])):
        dat(s, 190 + i * 353, C * 2 + 510, 3, 34 if i == 3 else 25)
    im.save(sys.argv[1])
