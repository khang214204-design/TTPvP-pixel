"""Heo rừng phát điên và heo lớn ở Ruộng bậc thang, vẽ theo ảnh mẫu Khang gửi (mau/quai-heo-rung-nhen-hang), dùng lại khung xương của Đương Khang.
Lông nâu, nửa lưng đã bạc, nanh cùn, mắt đỏ, khói đen ở mõm. Xuất chung với quái khác: python3 quai.py <thư mục>"""
import math
import duong_khang as dk
from duong_khang import OUT, Lon, bo, long, nga
from pix import dilate, ramp

NAU = ramp('#3b2f28', '#57463b', '#76614f', '#967f69', '#b49c84')
NAU_DAU = ramp('#40332b', '#5f4d40', '#7f6955', '#a08871', '#bfa78d')
NAU_TOI = ramp('#2e2521', '#44372f', '#5b4a3f', '#766253')
CHAN_NAU = ramp('#372b25', '#504137', '#6b584b', '#88735f')
BOM_BAC = ramp('#7d7671', '#a7a19b', '#cbc7c1', '#e6e4df', '#fbfaf7')
MONG_NAU = ramp('#2c2320', '#4a3c34', '#6c594c', '#8d7867')
MOM_NAU = ramp('#4a3a31', '#665345', '#836d5b', '#a18a75')
THUONG, LON = dict(k=.44, dau=1.22, than=.94), dict(k=.62, dau=1.1, than=1.)
BANG_MAU = dict(LONG=NAU, BOM=BOM_BAC, TOI=NAU_TOI, CHAN=CHAN_NAU, MONG=MONG_NAU, MOM=MOM_NAU)
to_lon = lambda s: s.k > .5


def mat_do(s, x, y, nham):
    a, c = (int(v) for v in s.tp(x, y))
    if nham:
        s.px[c - 2:c + 2, a - 2:a + 3, :3] = (0x7f, 0x69, 0x55)
        s.px[c + 1, a - 2:a + 3, :3] = (0x2c, 0x22, 0x1f)
        return
    s.px[c - 2:c + 3, a - 2:a + 3, :3] = (0x2c, 0x22, 0x1f)
    s.px[c - 1:c + 2, a - 1:a + 2, :3] = (0xd8, 0x2c, 0x22)
    s.px[c, a, :3] = (0x4a, 0x0c, 0x0c)
    s.px[c - 1, a - 1, :3] = (0xff, 0xb0, 0x9c)


def nanh(s, P, w0, w1):
    nga(s, P, w0 * (1.3 if to_lon(s) else 1.15), w1)


def dau_thang(s, x, y, vay=0, nham=False):
    for g in (-1, 1):
        dk.tai(s, x + g * 21, y - 20, g, vay if g > 0 else vay * .4)
    m = bo(s, [(x - 14, y - 34), (x, y - 40), (x + 14, y - 34), (x + 27, y - 14), (x + 33, y + 4), (x + 38, y + 20), (x + 26, y + 38), (x + 14, y + 44), (x - 14, y + 44), (x - 26, y + 38), (x - 38, y + 20), (x - 33, y + 4), (x - 27, y - 14)], 8, 5, (0, 4), 13)
    long(s, m, NAU_DAU, 13, xuoi=(0, 1), base=.6)
    mm = s.poly([(x - 9, y + 3), (x, y), (x + 9, y + 3), (x + 15, y + 20), (x + 17, y + 34), (x + 9, y + 44), (x - 9, y + 44), (x - 17, y + 34), (x - 15, y + 20)])
    long(s, mm, MOM_NAU, 17, .5, (0, 1), False, base=.6, round_=2)
    for g in (-1, 1):
        s.fill(s.stroke([(x + g * 7, y - 5), (x + g * 21, y - 10)], 5, 3), '#33271f')
        mat_do(s, x + g * 15, y + 1, nham)
        d = 1.25 if to_lon(s) else 1
        nanh(s, [(x + g * 13, y + 38), (x + g * 24 * d, y + 35), (x + g * 32 * d, y + 25), (x + g * 32 * d, y + 25 - 13 * d)], 9, 3 if to_lon(s) else 5)
    s.part(s.poly([(x - 14, y + 33), (x - 10, y + 25), (x, y + 23), (x + 10, y + 25), (x + 14, y + 33), (x + 11, y + 42), (x, y + 44), (x - 11, y + 42)]), dk.MUI, OUT, base=.64, round_=1.4)
    for g in (-1, 1):
        s.fill(s.ell(x + g * 5.4, y + 34, 2.6, 3.6), '#33201f')


def dau_ngang(s, x, y, vay, nham):
    dk.tai(s, x + 12, y - 22, 1, vay * .4, True)
    d = 1.3 if to_lon(s) else 1
    nanh(s, [(x + 38, y + 32), (x + 47, y + 26), (x + 49, y + 14 - 6 * d)], 7, 3)
    m = bo(s, [(x - 32, y - 18), (x - 16, y - 34), (x + 6, y - 32), (x + 20, y - 14), (x + 32, y + 4), (x + 42, y + 18), (x + 36, y + 38), (x + 10, y + 42), (x - 14, y + 42), (x - 34, y + 26), (x - 38, y + 4)], 8, 5, (-3, 4), 13)
    long(s, m, NAU_DAU, 13, xuoi=(-1.6, 2), base=.6)
    mm = s.poly([(x + 18, y - 4), (x + 32, y + 4), (x + 44, y + 17), (x + 47, y + 32), (x + 36, y + 41), (x + 18, y + 40), (x + 9, y + 28), (x + 11, y + 10)])
    long(s, mm, MOM_NAU, 17, .5, (1, 1), False, base=.58, round_=2)
    s.fill(s.stroke([(x + 8, y + 37), (x + 22, y + 43), (x + 38, y + 42)], 2), OUT)
    dk.tai(s, x - 20, y - 19, -1, vay)
    s.fill(s.stroke([(x - 8, y - 8), (x + 9, y - 4)], 5, 3), '#33271f')
    mat_do(s, x + 2, y + 2, nham)
    s.part(s.poly([(x + 33, y + 32), (x + 34, y + 22), (x + 42, y + 18), (x + 50, y + 23), (x + 52, y + 32), (x + 46, y + 40), (x + 36, y + 40)]), dk.MUI, OUT, base=.62, round_=1.4)
    s.fill(s.ell(x + 46, y + 30, 2.4, 3.6), '#33201f')
    nanh(s, [(x + 27, y + 38), (x + 17, y + 34), (x + 13 - d, y + 23), (x + 15, y + 23 - 12 * d)], 9, 3 if to_lon(s) else 5)


def duoi(s, P, hat):
    m = s.stroke(P, 5, 3.4)
    s.fill(dilate(m), OUT)
    s.part(m, NAU, None, base=.5, round_=2)
    (a, b), (x, y) = P[-2], P[-1]
    long(s, bo(s, [(x - 4, y - 6), (x + 4, y - 6), (x + 6, y + 6), (x + (x - a) * .4, y + 18), (x - 6, y + 6)], 6, 4, (0, 5), hat), NAU_TOI, hat, xuoi=(0, 1), base=.5)


def khoi(s, huong, t, x, y):
    """Sợi khói đen lượn lên từ mõm (điểm ảnh trong khung), nửa trong."""
    if huong == 'len':
        return
    for j in range(17):
        a = x + math.sin(j * .55 + t) * (1 + j * .16) + j * .25
        for k in range(3 if j < 5 else 2):
            u, v = int(a) + k, int(y) - j
            if 0 <= u < s.w and 0 <= v < s.h and s.px[v, u, 3] == 0:
                s.px[v, u] = (0x2a, 0x26, 0x2c, max(70, 215 - j * 9))


def ve(co, huong, t=0., co_khoi=True, **q):
    giu = {k: getattr(dk, k) for k in (*BANG_MAU, 'dau_thang', 'dau_ngang', '_duoi')}
    for k, v in BANG_MAU.items():
        setattr(dk, k, v)
    dk.dau_thang, dk.dau_ngang, dk._duoi = dau_thang, dau_ngang, duoi
    try:
        s = dk.ve(huong, co, **q)
    finally:
        for k, v in giu.items():
            setattr(dk, k, v)
    k, d, (ex, ey) = co['k'], q.get('dau', (0, 0)), q.get('doi', (0, 0))
    if not co_khoi:
        return s
    if huong == 'xuong':
        khoi(s, huong, t, dk.CX + ex + 24 * k, dk.CY + ey + (-70 + d[1]) * k)
    elif huong == 'ngang':
        khoi(s, huong, t, dk.CX + ex + (56 * co['than'] + 52 * co['dau'] + d[0]) * k, dk.CY + ey + (-92 + d[1]) * k)
    return s


# húc: lùi lấy đà, cào đất, lao tới, hất nanh. (đầu tới trước, đầu xuống), nhún, dời tới trước, bốn chân (tới trước, nhấc)
_0 = (0, 0)
HUC = [((-4, 6), 2, -1, (_0,) * 4), ((-9, 13), 5, -4, ((-10, 9), _0, _0, _0)), ((-10, 14), 6, -5, ((8, 2), _0, _0, _0)), ((8, 16), 0, 4, ((26, 10), (18, 12), (-24, 3), (-18, 8))), ((13, -6), -3, 9, ((14, 0), (8, 3), (-18, 0), (-12, 0))),
       ((10, -20), -4, 9, ((8, 0), (2, 0), (-12, 0), (-6, 0))), ((5, -8), 0, 5, ((4, 0), _0, (-6, 0), _0)), ((0, 2), 1, 1, (_0,) * 4)]
TRUNG = [((-9, -10), -2, -4), ((-12, -4), 5, -6), ((-5, 5), 5, -4), ((0, 2), 2, -1)]
NGA = [((-9, -10), -2, -4), ((-6, 4), 16, -5), ((0, 12), 32, -4), ((4, 20), 44, -3), ((4, 17), 41, -3), ((5, 21), 44, -3)]


def the(viec, i, huong='ngang'):
    if viec in ('dung', 'di'):
        return dk.tu_the(viec, i, dk.NHO) | dict(t=i / dk.SO[viec] * math.tau)
    d, b, toi, *ch = {'danh': HUC, 'trung': TRUNG, 'nga': NGA}[viec][i]
    n = viec == 'nga' and i > 1
    dau, doi = {'ngang': (d, (toi, 0)), 'xuong': ((0, d[1] * .7 + d[0] * .6), (0, toi * .7)), 'len': ((0, d[1] * .5 - d[0] * .5), (0, -toi * .7))}[huong]
    if n:  # khuỵu xuống, bốn chân choãi ra
        x = min(1, (i - 1) / 2)
        ch = [((22 * x, 0), (18 * x, 0), (-16 * x, 0), (-10 * x, 0))]
    return dict(dau=dau, bob=b, doi=doi, nham=viec in ('trung', 'nga'), vay=6 if viec != 'danh' else 3, duoi=1. if i % 2 else -.6, t=i * .8, co_khoi=not n) | (dict(chan4=ch[0]) if ch else {})
