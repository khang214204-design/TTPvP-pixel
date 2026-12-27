"""Lưng và mặt ngang của 12 kiểu tóc, cùng tai, sừng, đồ cài chỉ mới có mặt trước. Suy ra từ mặt trước đã duyệt.
LUNG[kiểu](s, d, v): vẽ cả tóc sau đầu, đè lên áo. NGANG[kiểu](s, d, v, lop): lop 'sau' nằm sau thân, 'truoc' trên đầu.
v: màu tóc, màu viền, độ sáng nền và màu dây buộc. Nhìn từ lưng thì bên trái màn hình là bên phải của mặt trước."""
import math
import numpy as np
from scipy import ndimage
from nhanvat import OUT, lerp
from pix import dilate, erode, ramp

G2 = (-1, 1)
HONG = ramp('#a24a5c', '#d07a86', '#f0a8ac')


class Mau:
    def __init__(self, d, TOC):
        bac = d['toc_mau'] == 'bac'
        self.rp, self.ln = TOC[d['toc_mau']], '#5b5058' if bac else OUT
        self.ba = .62 if d['toc_mau'] in ('bac', 'muoi') else .52
        self.day = d.get('day', '#8c2733')


def _nep(s, P, w=1.2, a=-.25, w2=None):
    return s.stroke(P, w, w2 or w), a, .55


def _q(g):
    return lambda *P: [(49 + g * a, *b) for a, *b in P]


def mang(s, v, P, folds=(), ba=0., vien=True, **k):
    m = s.poly(P)
    s.part(m, v.rp, v.ln if vien else None, base=v.ba + ba, folds=folds, **k)
    return m


def bim(s, v, A, B, n, r0=4., r1=2.8, cong=0., day=True, duoi=6):
    """Bím tết từ A tới B: các mắt chồng nhau, cuối bím buộc dây và xoè đuôi. cong: võng sang ngang."""
    for i in range(n):
        t = i / (n - 1)
        x, y = A[0] + (B[0] - A[0]) * t + math.sin(t * math.pi) * cong, A[1] + (B[1] - A[1]) * t
        r = r0 + (r1 - r0) * t
        s.part(s.ell(x, y, r, 2.9), v.rp, v.ln, base=v.ba + .03, round_=1.3, folds=[(s.stroke([(x - r * .7, y - 1.4), (x, y + .8), (x + r * .7, y - 1.4)], .9), -.2, 0)])
    if day:
        x, y = B
        s.part(s.poly([(x - r1 * .7, y + 3), (x + r1 * .7, y + 3), (x + r1 * .7, y + 3 + duoi * .5), (x, y + 3 + duoi, 1), (x - r1 * .7, y + 3 + duoi * .5)]), v.rp, v.ln, base=v.ba)
        s.fill(s.stroke([(x - r1 * .8, y + 2.6), (x + r1 * .8, y + 2.6)], 2.4), v.day)


# ---------- lưng ----------
_CHOM = [(49, 20.6), (57.4, 22.6), (63.6, 28.6), (65.6, 37)]  # nửa phải vòm đầu
_CHOM2 = [(32.4, 37), (34.4, 28.6), (40.6, 22.6)]


def _vom(s, v, giua, folds):
    return mang(s, v, _CHOM + giua + _CHOM2, folds)


def _toa(s, day, k=1., cac=((-13, -.26), (-8, .16), (-3.4, -.26), (1.6, .14), (6, -.26), (12.4, -.22))):
    """Nếp tóc xoã từ đỉnh đầu xuống day."""
    return [_nep(s, [(49 + x * .3, 24), (49 + x * 1.1, 40), (49 + x * k, day)], 1, a, 1.4) for x, a in cac]


def _hai_ben(s, tam, day=52):
    """Tóc rẽ ngôi giữa sau gáy, chải về hai bên tam (lệch ngang, y)."""
    f = [_nep(s, [(49, 21.4), (49, day)], 1, -.34)]
    for g in G2:
        for x, y, a in ((2, 30, .16), (2.4, 37, -.24), (2.6, 44, .14), (3, 50, -.22)):
            f.append(_nep(s, [(49 + g * x, y - 6), (49 + g * (x + tam[0]) / 2, (y + tam[1]) / 2), (49 + g * tam[0], tam[1])], 1, a))
    return f


def l_hai_bui(s, d, v):
    _vom(s, v, [(64.4, 44), (60, 48), (54, 51), (49, 49.6), (44, 51), (38, 48), (33.6, 44)], _hai_ben(s, (12.4, 25)))
    for g in G2:
        q = _q(g)
        s.fill(s.stroke(q((14, 27), (18, 33), (17.4, 41)), 2.6, 1.6), OUT)
        s.fill(s.stroke(q((14, 27), (18, 33), (17.4, 40)), 1.2, .8), v.day)
        s.part(s.ell(49 + g * 13.4, 21.6, 6, 6), v.rp, v.ln, base=v.ba, folds=[_nep(s, q((9.6, 22), (13.4, 18.8), (17, 22)), 1, -.28), _nep(s, q((10.4, 24.6), (13.4, 22.6), (16.4, 24.8)), 1, -.2)])
        s.fill(s.stroke(q((9.4, 25.4), (14, 27.4)), 2.2), v.day)


def l_van_ke(s, d, v):
    s.toc = True
    mang(s, v, _CHOM + [(64.4, 46), (62, 58), (60, 72), (57, 86, 1), (53.4, 76), (49, 80, 1), (44.6, 76), (41, 86, 1), (38, 72), (36, 58), (33.6, 46)] + _CHOM2, _toa(s, 74, .7))
    s.toc = False
    for g in G2:
        q = _q(g)
        m = s.stroke(q((2, 21), (3, 11), (9, 4.6), (15, 8.6), (13.6, 17), (6, 22)), 4.4, 4)
        s.fill(dilate(m), v.ln)
        s.part(m, v.rp, None, base=v.ba + .04, round_=1.6)
    s.part(s.ell(49, 21, 5.4, 4.2), v.rp, v.ln, base=v.ba)
    s.fill(s.stroke([(43.6, 24.6), (49, 26), (54.4, 24.6)], 2.6), OUT)
    s.fill(s.stroke([(44, 24.6), (49, 25.8), (54, 24.6)], 1.1), '#e6c462')
    for g in G2:
        s.fill(s.stroke(_q(g)((14.6, 25.6), (15.6, 32)), .9), '#e6c462')
        s.dots(_q(g)((15.6, 33), (15.6, 34)), '#f09ab0')


def l_hai_duoi(s, d, v):
    _vom(s, v, [(64.4, 44), (60, 48), (54, 51), (49, 49.6), (44, 51), (38, 48), (33.6, 44)], _hai_ben(s, (13, 27)))
    s.toc = True
    for g in G2:
        q = _q(g)
        mang(s, v, q((11, 24), (17, 19.6), (23.4, 28), (25.4, 44), (22.4, 60), (23, 74, 1), (17.6, 67), (15.6, 50), (13.6, 34)), [_nep(s, q((16, 25), (20.6, 38), (20.6, 62)), 1.3), _nep(s, q((19, 25), (23, 38), (22.6, 54)), 1, .16), _nep(s, q((14, 30), (17, 46), (18.6, 60)), 1, .12)])
    s.toc = False
    for g in G2:
        q = _q(g)
        s.fill(s.stroke(q((11, 23.6), (16, 28.6)), 4), OUT)
        s.fill(s.stroke(q((11.4, 24), (15.6, 28.2)), 2.2), v.day)


def _vat_vai(s, v):
    """Tóc gom hết về một bên gáy (trái màn hình) rồi vắt ra trước vai."""
    f = [_nep(s, [(49 + x * .4, 23), (49 + x, 36), (lerp((49 + x, 0), (39, 0), .7)[0], 49), (36.6, 55)], 1.1, a) for x, a in ((-12, -.22), (-6, .16), (0, -.26), (5, .15), (10, -.26), (14, .12))]
    mang(s, v, _CHOM + [(65, 43), (62.4, 48.4), (55, 53), (47, 57), (41, 60), (35, 60), (31.6, 55), (32, 46)] + _CHOM2, f)


def l_sam(s, d, v):
    _vat_vai(s, v)
    bim(s, v, (36.4, 55), (32.6, 61.6), 3, 4.4, 4, day=False)


def l_buoc_thap(s, d, v):
    s.toc = True
    mang(s, v, [(40, 54), (33, 53), (28.6, 59), (28.8, 66, 1), (34, 65), (39, 61)], [_nep(s, [(37, 56), (32, 59), (30, 64)])])
    s.toc = False
    _vat_vai(s, v)
    s.fill(s.stroke([(32.4, 54.4), (39.4, 59.6)], 3.2), OUT)
    s.fill(s.stroke([(32.8, 54.7), (39, 59.2)], 1.7), v.day)


def l_tet(s, d, v):
    _vom(s, v, [(64.4, 44), (62, 50), (56, 52.6), (49, 50), (42, 52.6), (36, 50), (33.6, 44)], _hai_ben(s, (11.6, 49)))
    s.toc = True
    for g in G2:
        bim(s, v, (49 + g * 11.4, 51), (49 + g * 10, 74), 8, 4, 3, g * 1.6)
    s.toc = False
    s.fill(s.stroke([(33.6, 34), (41, 30.6), (49, 29.6), (57, 30.6), (64.4, 34)], 2.8), OUT)
    s.fill(s.stroke([(34, 34), (41, 30.6), (49, 29.6), (57, 30.6), (64, 34)], 1.2), v.day)


def l_song(s, d, v):
    s.toc = True
    f = [_nep(s, [(49 + x * .3, 24), (49 + x, 38), (49 + x * 1.05 + 2, 50), (49 + x - 1.6, 60), (49 + x + 1.8, 70), (49 + x * .9 - 1, 80)], 1.1, a, 1.4) for x, a in ((-13, -.24), (-8, .17), (-3, -.26), (2, .16), (7, -.26), (12.6, -.2))]
    mang(s, v, _CHOM + [(65, 45), (64, 52), (67.6, 60), (64.6, 68), (67, 77), (61.6, 85, 1), (58, 79), (53, 85.4, 1), (49, 79), (44.6, 85.4, 1), (40, 79), (36.4, 85, 1), (31, 77), (33.4, 68), (30.4, 60), (34, 52), (33, 45)] + _CHOM2, f)
    s.toc = False


def l_cat_bang(s, d, v):
    s.toc = True
    f = _toa(s, 78, 1.05, ((-13, -.24), (-8.6, .16), (-4, -.24), (0, .14), (4, -.24), (8.6, .16), (13, -.22)))
    mang(s, v, _CHOM + [(65.6, 50), (65, 80, 1), (33, 80, 1), (32.4, 50)] + _CHOM2, f)
    s.toc = False


def l_dung(s, d, v):
    P = [(34, 36), (29, 27, 1), (36, 28), (34.6, 17, 1), (42, 21.6), (43.6, 11, 1), (49.4, 19), (56, 10.6, 1), (56.8, 21), (64, 16.4, 1), (62.4, 27), (69.4, 26.6, 1), (65, 35), (69.4, 43.6, 1), (64.4, 45), (66, 54, 1), (59, 51.4), (55.4, 57, 1), (50, 52), (44, 57.4, 1), (40, 51.4), (32, 54, 1), (33.6, 45), (28.6, 44, 1), (33, 38)]
    f = [_nep(s, p, 1.2, a, .8) for p, a in (([(47, 40), (40, 30), (36, 21)], -.26), ([(49, 38), (46, 26), (44.4, 15)], -.26), ([(50, 38), (54, 27), (55.6, 15)], -.26), ([(52, 40), (59, 31), (62.6, 21)], -.24),
                                              ([(46, 41), (38, 40), (32, 42)], -.24), ([(53, 41), (60, 40), (66, 42)], -.24), ([(47, 43), (43, 50), (42, 55)], -.24), ([(52, 43), (56, 49), (58, 53)], -.22), ([(43, 37), (38, 33), (34, 29)], .16), ([(55, 37), (60, 32), (65, 28)], .16), ([(49, 44), (49, 51)], .16))]
    mang(s, v, P, f)


def _cum(s, v, tam, r=5):
    """Tóc xoăn: các cụm tròn chồng nhau, mỗi cụm một nét cong tối."""
    m = np.zeros((s.h, s.w), bool)
    for x, y in tam:
        m |= s.ell(x, y, r, r - .2)
    lo = ndimage.binary_fill_holes(m)
    s.part(lo, v.rp, v.ln, base=v.ba, round_=2, folds=[(s.ell(x, y, 3.6, 3.6) & ~s.ell(x + .5, y - .9, 2.9, 2.9), -.26, 0) for x, y in tam[::2]] + [(s.ell(x - 1, y - 1.4, 1.5, 1.2), .16, 0) for x, y in tam[1::2]])


def l_xoan(s, d, v):
    vong = [(49 + 14.6 * math.cos(a), 37 + 15.6 * math.sin(a)) for a in (i / 13 * math.tau for i in range(13))]
    trong = [(43, 27), (55, 28), (49, 31.4), (40, 35), (57.4, 36.4), (48, 40), (41, 44), (55, 45), (48.4, 49), (49, 24)]
    _cum(s, v, [p for c in zip(vong, trong + trong[:3]) for p in c])


def _cao(s, v, m, y=40):
    """Tóc cạo sát: mảng sẫm mờ dần về chân tóc."""
    s.part(m, v.rp, v.ln, base=v.ba - .18, round_=2.4)


def l_dinh(s, d, v):
    m = s.poly([(49, 21.6), (57, 23.4), (62.8, 29), (64, 36), (63.4, 43), (60, 47.6), (55, 50, 1), (49, 49), (43, 50, 1), (38, 47.6), (34.6, 43), (34, 36), (35.2, 29), (41, 23.4)])
    s.part(m, v.rp, v.ln, base=v.ba, folds=[(s.stroke([(35, 41), (42, 47), (49, 47.6), (56, 47), (63, 41)], 5), -.2, .9), (s.ell(49.6, 31, 3.4, 3), -.12, .8)])


def l_can_ben(s, d, v):
    m = s.poly([(49, 21.6), (57, 23.4), (62.8, 29), (64, 36), (63.4, 43), (60, 47.6), (55, 50, 1), (49, 49), (43, 50, 1), (38, 47.6), (34.6, 43), (34, 36), (35.2, 29), (41, 23.4)])
    s.part(m, v.rp, v.ln, base=v.ba - .22, round_=3)
    mang(s, v, [(43, 23), (49, 20), (55, 23), (57.4, 31), (56, 40), (49, 45, 1), (42, 40), (40.6, 31)], [_nep(s, [(49 + x, 40 - abs(x) * .4), (49 + x * .9, 30), (49 + x * .3, 21)], 1, a) for x, a in ((-5, -.24), (-1.6, .16), (1.6, -.24), (5, .14))], .06)
    s.part(s.poly([(45.4, 19.6), (44, 14.6), (46, 11), (51, 11), (53.6, 14.6), (52.4, 19.6)]), v.rp, v.ln, base=v.ba, folds=[_nep(s, [(46, 17), (49, 13.4), (52, 17)], 1)])
    s.fill(s.stroke([(45.4, 19.4), (52.4, 19.4)], 2), v.day)


LUNG = {'hai-bui': l_hai_bui, 'van-ke': l_van_ke, 'hai-duoi': l_hai_duoi, 'sam': l_sam, 'tet': l_tet, 'song': l_song, 'cat-bang': l_cat_bang, 'buoc-thap': l_buoc_thap, 'dung': l_dung, 'xoan': l_xoan, 'can-ben': l_can_ben, 'dinh': l_dinh}


# ---------- ngang, mặt quay sang phải ----------
_MAI = {'roi': [(63.4, 27), (65.6, 33), (64.6, 40, 1), (62.4, 34.6), (61, 38.6, 1), (58.6, 34), (56, 38, 1), (54, 35)], 'ngang': [(63.4, 27), (65.4, 33), (64.4, 38, 1), (55, 37.6, 1), (54, 35)], 'lech': [(63.4, 27), (65.6, 34), (64.4, 44, 1), (60, 38), (55, 35)],
        'che-mat': [(63.4, 27), (66, 35), (65, 50, 1), (61, 44), (57.6, 38), (54.4, 35)], 'chu-m': [(62, 26), (65.4, 31), (65, 40), (62.6, 46, 1), (61, 38), (57.6, 33.4), (54.4, 34)]}
_KHONG_MAI = [(63, 26.4), (65, 31.6, 1), (59.6, 30.6), (55.4, 33.4)]
_LAO = [(61.6, 25.4), (63.6, 29.6, 1), (58.4, 29.4), (54.4, 33)]


def mai_ngang(d):
    return _LAO if d['tuoi'] == 'lao' else _MAI.get(d.get('mai'), _KHONG_MAI)


def _mu(s, d, v, dinh, gay=((43.4, 49.6, 1), (38, 48.6), (33.4, 44)), tai=True, ho=48, nep=None):
    """Mảng tóc trên đầu nhìn ngang, nếp chải về phía dinh. tai: chừa tai."""
    duoi = [(52.8, 41), (52, ho, 1), (49.4, 44), (46.4, 41.4), (43.8, 44)] if tai else [(52.8, 41), (52.4, 52, 1), (48, 53)]
    m = s.poly([(49, 20.8), (57, 22)] + mai_ngang(d) + duoi + list(gay) + [(31.8, 36), (34, 28), (41, 22.4)])
    f = [(s.stroke([a, (lerp(a, dinh, .5)[0], lerp(a, dinh, .5)[1] + c), dinh], 1.6, 1), x, .55) for a, c, x in (((60, 28), -2, -.26), ((55, 32), -1, .16), ((53, 38), 0, -.28), ((46, 41), 1, .16), ((41, 46), 2, -.26), ((35, 42), 1, .14))] if nep is None else nep
    s.part(m, v.rp, v.ln, base=v.ba, folds=f)


def _xoa(s, d, v):
    """Tóc trên đầu chải xuôi xuống lưng."""
    _mu(s, d, v, (44, 21), ((44, 52, 1), (38, 54), (32, 50)))


def n_hai_bui(s, d, v, lop):
    if lop != 'truoc':
        return
    s.part(s.ell(54.4, 19.4, 5.2, 5.4), v.rp, v.ln, base=v.ba - .12)  # búi bên kia
    _mu(s, d, v, (41, 24))
    s.fill(s.stroke([(40, 27), (36.4, 33), (37.4, 42)], 2.6, 1.6), OUT)
    s.fill(s.stroke([(40, 27), (36.4, 33), (37.4, 41)], 1.2, .8), v.day)
    s.part(s.ell(40, 20.6, 6, 6), v.rp, v.ln, base=v.ba, folds=[_nep(s, [(36.4, 21), (40, 17.8), (43.6, 21)], 1, -.28), _nep(s, [(37, 23.6), (40, 21.6), (43.4, 23.8)], 1, -.2)])
    s.fill(s.stroke([(37, 26.4), (43.6, 26)], 2.2), v.day)


def n_van_ke(s, d, v, lop):
    if lop == 'sau':
        mang(s, v, [(36, 34), (46, 44), (44, 58), (42.4, 72), (38.6, 86, 1), (35, 78), (31, 83, 1), (30.6, 64), (31, 48)], [_nep(s, [(36, 44), (35, 60), (34.6, 78)]), _nep(s, [(41, 48), (39.6, 72)], 1, .16)], -.06)
        return
    for dx, dy, b in ((5, -1.4, -.14), (0, 0, .04)):
        m = s.stroke([(44 + dx, 22 + dy), (45.6 + dx, 11 + dy), (39 + dx, 4.4 + dy), (31.4 + dx, 9 + dy), (33 + dx, 17 + dy), (40 + dx, 22 + dy)], 4.4, 4)
        s.fill(dilate(m), v.ln)
        s.part(m, v.rp, None, base=v.ba + b, round_=1.6)
    _xoa(s, d, v)
    s.part(s.ell(43, 21.4, 4.6, 3.8), v.rp, v.ln, base=v.ba)
    s.fill(s.stroke([(38.6, 25), (44, 26.4), (49.4, 24)], 1.2), '#e6c462')
    s.part(s.ell(50.6, 23, 2.4, 2.4), ramp('#c25c70', '#f09ab0', '#ffe0e6'), OUT, base=.7, round_=1)
    s.dots([(50.6, 23)], '#f4d983')
    s.fill(s.stroke([(39, 26), (38, 32)], .9), '#e6c462')
    s.dots([(38, 33), (38, 34)], '#f09ab0')


def n_hai_duoi(s, d, v, lop):
    if lop == 'sau':  # đuôi bên kia
        mang(s, v, [(44, 24), (38, 20), (32, 26), (31, 40), (34, 54), (33, 64, 1), (39, 58), (41, 44)], (), -.14)
        return
    _mu(s, d, v, (39, 25))
    mang(s, v, [(41, 25), (35.6, 19.4), (28, 27), (25, 42), (27.6, 58), (25.6, 73, 1), (32, 67), (35.6, 52), (37.4, 36)], [_nep(s, [(35, 24), (30, 38), (30, 62)], 1.3), _nep(s, [(32, 25), (27.4, 38), (28, 52)], 1, .16), _nep(s, [(38, 30), (34, 46), (32, 60)], 1, .14)])
    s.fill(s.stroke([(42, 24), (37.4, 29.4)], 4), OUT)
    s.fill(s.stroke([(41.6, 24.4), (37.8, 29)], 2.2), v.day)


def _gom(s, d, v):
    """Tóc gom xuống gáy, vòng qua vai bên kia ra trước."""
    f = [_nep(s, P, 1.3, a, 1) for P, a in (([(60, 27), (50, 27), (41, 36), (39, 50)], -.26), ([(56, 24), (45, 25), (37, 35), (36.6, 49)], .16), ([(50, 22), (39, 26), (34, 36), (35, 46)], -.24), ([(57, 30.6), (48, 32), (43, 40), (42, 50)], .15))]
    _mu(s, d, v, (39, 50), ((45, 51.6, 1), (40, 53.6), (33.6, 49)), nep=f)


def n_sam(s, d, v, lop):
    if lop == 'nguc':
        bim(s, v, (57.6, 58), (60.6, 81), 8, 3.8, 2.8, 1.6, duoi=8)
    elif lop == 'truoc':
        _gom(s, d, v)


def n_buoc_thap(s, d, v, lop):
    if lop == 'nguc':
        mang(s, v, [(55, 56), (61, 57.4), (63.4, 66), (62.4, 76), (59, 87, 1), (56.8, 76), (56.4, 66)], [_nep(s, [(59, 59), (60, 68), (59.4, 82)])])
        s.fill(s.stroke([(54.4, 59.4), (61.4, 58.4)], 3), OUT)
        s.fill(s.stroke([(54.8, 59.3), (61, 58.5)], 1.5), v.day)
    elif lop == 'truoc':
        _gom(s, d, v)


def n_tet(s, d, v, lop):
    if lop == 'nguc':
        return
    if lop == 'sau':
        bim(s, v, (37, 50), (34, 71), 7, 3.6, 2.8, -1)
        return
    _mu(s, d, v, (41, 48), ((44.6, 51.4, 1), (39, 51.4), (33.4, 45)))
    bim(s, v, (41.6, 51), (39.4, 74), 8, 4, 3, -1.4)
    s.fill(s.stroke([(32.6, 35), (41, 31), (52, 29.4), (63.6, 31)], 2.8), OUT)
    s.fill(s.stroke([(33, 35), (41, 31), (52, 29.4), (63.2, 31)], 1.2), v.day)


def n_song(s, d, v, lop):
    if lop == 'sau':
        mang(s, v, [(36, 34), (47, 44), (45, 52), (48, 60), (43.6, 68), (46, 76), (41, 87, 1), (37.6, 79), (33, 85, 1), (28, 76), (31, 67), (26.4, 59), (30.6, 50)], [_nep(s, [(35, 44), (32.6, 54), (35, 64), (32, 76)]), _nep(s, [(40, 46), (38, 56), (41, 66), (38, 80)], 1.2, .16), _nep(s, [(44, 48), (42.4, 58), (43, 72)], 1, -.2)], -.02)
    elif lop == 'truoc':
        _xoa(s, d, v)


def n_cat_bang(s, d, v, lop):
    if lop == 'sau':
        mang(s, v, [(36, 34), (47, 44), (45.6, 80, 1), (30, 80, 1), (30.4, 48)], [_nep(s, [(x, 46), (x - .6, 79)], 1.1, a) for x, a in ((34, -.24), (37.6, .16), (41, -.24))], -.04)
    elif lop == 'truoc':
        _xoa(s, d, v)
        mang(s, v, [(46, 36), (54, 35), (54.6, 46), (54.4, 57, 1), (46.6, 57, 1), (46, 46)], [_nep(s, [(50.4, 40), (50.4, 57)], 1), _nep(s, [(47.8, 42), (48, 57)], 1, .14)])  # mảng tóc cắt bằng ngang má


def n_dung(s, d, v, lop):
    if lop != 'truoc':
        return
    P = [(56, 32), (64.6, 31, 1), (62, 26.4), (67, 18, 1), (58.4, 21), (57.4, 11.4, 1), (50.4, 18.4), (45.6, 8.6, 1), (42, 19), (33.6, 13.4, 1), (35, 23.6), (26, 23, 1), (31, 31.4), (24.6, 36.6, 1), (31.4, 40), (28, 48.6, 1), (36, 47), (38.4, 53.6, 1), (43.4, 48.6), (43.8, 44), (46.4, 41.4), (49.4, 44), (52, 47, 1), (52.8, 40), (54, 35)]
    mang(s, v, P, [_nep(s, p, 1.2, a, .8) for p, a in (([(55, 30), (59, 25), (64, 20)], -.24), ([(51, 32), (54, 24), (56, 15)], -.26), ([(47, 33), (46, 23), (45.6, 13)], -.26), ([(43, 34), (38, 25), (35.4, 17)], -.26), ([(41, 37), (34, 30), (29, 25)], -.24), ([(41, 40), (34, 38), (27, 37)], -.24), ([(42, 43), (36, 44), (31, 47)], -.22), ([(49, 31), (50, 23)], .16), ([(43, 31), (40, 23)], .16))])


def n_xoan(s, d, v, lop):
    if lop != 'truoc':
        return
    _cum(s, v, [(61, 28.6), (57, 22.4), (50.4, 19.4), (43.6, 20), (37.4, 23.6), (33, 29.4), (31, 36.4), (32, 43.6), (36, 49.4), (41.6, 51), (52, 26), (45, 26.6), (39, 31), (50, 33), (43.6, 35), (38, 39.6), (41.6, 45), (56.6, 29.4), (50.6, 39)], 4.8)


def _dau_tron(s):
    return s.poly([(49, 21.6), (57, 23.2), (62.6, 28), (63.6, 32.4, 1), (58.6, 32), (54.6, 35), (53, 41, 1), (49.4, 40), (45.4, 41), (43.6, 45), (44, 49.4, 1), (38.4, 48.4), (34.6, 43), (33.4, 36), (35.4, 28.8), (41.4, 23.4)])


def n_dinh(s, d, v, lop):
    if lop == 'truoc':
        s.part(_dau_tron(s), v.rp, v.ln, base=v.ba, folds=[(s.stroke([(54, 36), (47, 38), (41, 42), (39, 47)], 5), -.2, .9)])


def n_can_ben(s, d, v, lop):
    if lop != 'truoc':
        return
    s.part(_dau_tron(s), v.rp, v.ln, base=v.ba - .22, round_=3)
    mang(s, v, [(63.6, 31, 1), (62, 26), (56, 21.8), (48, 20), (40, 22.4), (35.4, 28), (38, 31), (46, 28), (55, 28.4)], [_nep(s, [(61, 28), (53, 24), (45, 20)], 1.1), _nep(s, [(37, 29), (41, 24.4), (45, 20)], 1.1, .16)], .06)
    s.part(s.poly([(42, 20), (39.6, 15), (41.4, 11), (46.4, 10.6), (49.6, 14), (49, 19.6)]), v.rp, v.ln, base=v.ba, folds=[_nep(s, [(42, 17), (45, 13.4), (48, 16.6)], 1)])
    s.fill(s.stroke([(42, 20), (49, 19.6)], 2), v.day)


NGANG = {'hai-bui': n_hai_bui, 'van-ke': n_van_ke, 'hai-duoi': n_hai_duoi, 'sam': n_sam, 'tet': n_tet, 'song': n_song, 'cat-bang': n_cat_bang, 'buoc-thap': n_buoc_thap, 'dung': n_dung, 'xoan': n_xoan, 'can-ben': n_can_ben, 'dinh': n_dinh}


# ---------- tai, sừng, đồ cài nhìn ngang; hàm (s, rp, xa) như ao_huong.DAU_NGANG ----------
def _sung(cac, mau, vong=(), dx=6, dy=-1.):
    """cac: (điểm, dày gốc, dày ngọn); sừng bên kia lệch dx, dy và tối hơn."""
    def f(s, rp, xa):
        P = lambda q: [(x + dx, y + dy) if xa else (x, y) for x, y in q]
        m = np.zeros((s.h, s.w), bool)
        for q, w, w2 in cac:
            m |= s.stroke(P(q), w, w2)
        s.fill(dilate(m), OUT)
        s.part(m, mau, None, base=.44 if xa else .62, round_=1.2, folds=[(s.stroke(P(q), .8), -.2, 0) for q in vong])
    return f


def _tron(mau, trong, xam=None):
    def f(s, rp, xa):
        x, y = (52.4, 19.6) if xa else (43.6, 20)
        s.part(s.ell(x, y, 5.2, 5.4), mau if mau is not None else rp, OUT, base=.46 if xa else .62)
        if not xa:
            s.part(s.ell(x + 1, y + .6, 2.8, 3), trong, None, base=.72, round_=1)
            if xam:
                s.fill(s.stroke([(x - 3.4, y - 2.4), (x - 1.8, y - .4)], 1), OUT)
    return f


def _tai_tho(s, rp, xa):
    x = 6 if xa else 0
    s.part(s.poly([(41 + x, 23), (38 + x, 12), (38.4 + x, 1), (42.4 + x, -1), (46.4 + x, 8), (47.6 + x, 23)]), ramp('#b9aeb0', '#ddd4d2', '#f5f0ec', '#ffffff'), OUT, base=.5 if xa else .66)
    if not xa:
        s.part(s.stroke([(44.6, 19), (41.6, 5)], 3.2, 2), HONG, None, base=.66, round_=1)


def _long_vu(cac, ngon):
    def f(s, rp, xa):
        if xa:
            return
        for x, y, a, ln in cac:
            r = math.radians(a)
            b = (x + math.cos(r) * ln, y + math.sin(r) * ln)
            m = s.stroke([(x, y), b], 3.8, 1.5)
            s.fill(dilate(m), OUT)
            s.part(m, ramp('#9db4c8', '#cfdde8', '#f3f7fa', '#ffffff'), None, base=.67, round_=1)
            s.fill(s.stroke([lerp((x, y), b, .64), b], 2, 1), ngon)
    return f


def _la_hoa(s, rp, xa):
    if xa:
        return
    for x, y, a in ((38, 23, 220), (45, 19.6, 255), (55, 21, 300)):
        c, e = math.cos(math.radians(a)), math.sin(math.radians(a))
        P = lambda t, n=0: (x + c * t - e * n, y + e * t + c * n)
        s.part(s.poly([(*P(0), 1), P(5, -3.2), (*P(12), 1), P(5, 3.2)]), ramp('#2f6b34', '#4d9348', '#7cbc5e', '#b4e07c'), OUT, base=.6)
        s.fill(s.stroke([P(2), P(9)], .8), '#2f6b34')
    s.part(s.ell(41, 28, 3, 3), ramp('#d08a9a', '#f0b4bc', '#ffe0e0'), '#7a3a4a', base=.7, round_=1)
    s.dots([(41, 28)], '#f4d983')


def _hoa_sen(s, rp, xa):  # cài bên trái người, nhìn từ bên phải chỉ thấy cánh ló trên tóc
    if not xa:
        return
    for a in (205, 238, 270, 302, 335):
        r = math.radians(a)
        x, y = 50, 25
        s.part(s.poly([(x, y, 1), (x + math.cos(r - .4) * 5, y + math.sin(r - .4) * 5), (x + math.cos(r) * 11, y + math.sin(r) * 11, 1), (x + math.cos(r + .4) * 5, y + math.sin(r + .4) * 5)]), ramp('#c96a88', '#f0a5b8', '#ffdbe2', '#ffffff'), OUT, base=.56, round_=1.2)


def _tram_xuong(s, rp, xa):
    import ba_toc
    if xa:
        return
    b = s.stroke([(38, 19.4), (57, 17.6)], 1.8)
    for x, y in ((37.4, 18.4), (37.8, 20.8), (57.6, 16.4), (57.8, 18.8)):
        b = b | s.ell(x, y, 1.6, 1.4)
    s.fill(dilate(b), OUT)
    s.part(b, ba_toc.XUONG, None, base=.72, round_=1)


def _mot_sung(s, rp, xa):
    if xa:
        return
    m = s.stroke([(60.6, 29), (64.6, 21), (67, 11)], 5, 1)
    s.fill(dilate(m), OUT)
    s.part(m, ramp('#8d7a62', '#b9a688', '#dccdb0', '#f3ead4'), None, base=.62, round_=1.2, folds=[(s.stroke(q, .8), -.2, 0) for q in ([(59, 25), (65, 26.6)], [(61.4, 20), (67, 21.4)], [(64, 15), (68, 16)])])


DAU = {
    'tai-ho': _tron(ramp('#8a4e14', '#c0732a', '#e89a45', '#f8c883'), ramp('#cfc3b4', '#f3ece2'), True), 'tai-gau': _tron(None, ramp('#3a2a20', '#5f4736', '#8a6c50', '#bb9c78')), 'tai-tho': _tai_tho,
    'sung-cuu': _sung([([(49, 24), (41, 18.6), (35, 24), (37, 32.4), (44, 32.6), (44.6, 26.8)], 5.4, 1.6)], ramp('#3a2a20', '#5f4736', '#8a6c50', '#bb9c78'), ([(44, 17), (43.6, 23)], [(38, 18), (40, 23)], [(33, 25), (38, 25.6)], [(35, 34), (38.4, 29.6)], [(41, 35), (41.6, 30.4)]), 7, -2),
    'sung-giao': _sung([([(49, 25), (43.4, 16), (34, 10)], 4.6, 1)], ramp('#2f6388', '#4d8cb4', '#7db6d4', '#b2dbe8'), ([(48.6, 20), (44.6, 23.6)], [(44.4, 14.6), (40.6, 18)])),
    'sung-ma': _sung([([(53, 26), (55.4, 18.6), (52.6, 11.6)], 5.4, 1.2)], ramp('#3a1518', '#6a2224', '#a03a34', '#d8705a'), (), 6),
    'sung-cong': _sung([([(50, 26), (42, 22.6), (36, 14), (40, 3.6)], 5.4, 1)], ramp('#2c2140', '#4a3a6c', '#6f5a9c', '#a08cc8'), ([(47, 21), (44.6, 27)], [(42, 16.6), (37.6, 21)], [(39.6, 11), (34, 13.4)])),
    'mot-sung': _mot_sung, 'tai-vu': _long_vu(((46, 43, 222, 13), (45.6, 44, 196, 14), (45.6, 45.4, 168, 11)), '#5b8fc0'), 'la-hoa': _la_hoa, 'hoa-sen': _hoa_sen, 'tram-xuong': _tram_xuong}


def tai_ngang(s, ten, da, vien):
    """Tai nhọn, tai vây: thay cho tai người nên vẽ sau tóc."""
    if ten == 'tai-nhon':
        s.part(s.poly([(49.6, 49, 1), (45.4, 48), (42.6, 43), (37.4, 35.4, 1), (46, 39), (50, 43.4)]), da, vien, base=.62, round_=1.3)
        s.fill(s.stroke([(47.6, 46), (43.4, 40.4)], .8), '#%02x%02x%02x' % tuple(int(c) for c in da[0]))
    elif ten == 'tai-vay':
        m = s.poly([(50, 41, 1), (38, 33, 1), (40.6, 40.6), (34.6, 44, 1), (40.6, 46.6), (38.6, 53, 1), (49.6, 49.6, 1)], False)
        s.part(m, ramp('#3a7f9a', '#62b0c0', '#9adbd8', '#d2f6ee'), OUT, base=.6)
        for x, y in ((40, 36), (37.6, 44), (40.6, 50.6)):
            s.fill(s.stroke([(48.6, 45), (x, y)], .8), '#3a7f9a')
