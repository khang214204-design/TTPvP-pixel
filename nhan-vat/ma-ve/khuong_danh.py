"""Trùm cuối chương 1: Khương Bách Niên đánh hai chặng (docs/cot-truyen/chuong-1-ket.md, cảnh 7), đủ ba hướng.
khuong-gia: ông lão (tóc đen quá nửa); khuong-tre, khuong-tre-1..3: trẻ lại, tóc bạc thêm từng lọn; khuong-cuoi: ông lão tóc bạc trắng sau trận.
Mặt trước đã có ở npc_truyen.py và npc_ket.py, lưng và mặt ngang suy ra từ đó. Khung 208x176, chân 104,144.
python3 khuong_danh.py <thư mục>  ->  khuong-bach-nien/<tên>/<động tác>-<hướng>.png, kim-bay.png, khuong-bach-nien.json"""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image
import ao_phai
import dongtac_huong as dh
import npc
import npc_ket as nk
import npc_thanh_son as ts
import npc_truyen as nt
import tuy_bien as tb
from ao_phai import G2, _q, net
from nhanvat import OUT, lerp
from npc_danh import HUONG, P0, YEN, YEN_NGANG, _nm, bang as bang_npc, ngang_don, nguoi_don
from npc_truyen import BAC_TOC, DAT, DEN_TOC, KAKI, QUAN_XAM, REU, REU_DAM, sang
from pix import dilate, ramp, sheet

SU = ramp('#7d8894', '#b4bfc8', '#dfe6ea', '#ffffff')
NGOC = ramp('#2f8f74', '#5fcba0', '#a8f3cd', '#f2fff8')


# ---------- bình thuốc, bình ngọc ----------
def binh(s, x, y, a, C):
    P = tb._P(x, y, a)
    s.part(s.stroke([P(7), P(11)], 3.4, 2.8), C, OUT, base=.66)
    s.part(s.ell(*P(1.6), 5.4, 5.4), C, OUT, base=.66, round_=1.8)
    s.fill(s.stroke([P(10.6), P(11.6)], 3.4), sang(C, 0))


tb.VU['binh'] = lambda s, x, y, a, k, cao: binh(s, x, y, a, SU)
tb.VU['binh-ngoc'] = lambda s, x, y, a, k, cao: binh(s, x, y, a, NGOC)


def tay_mieng(s, x, y, g, C, da, vat=None):
    """Mặt trước: tay đưa lên miệng nằm trước râu tóc. g: bên tay (-1 là trái màn hình)."""
    tb.sleeve(s, (49 + g * 14, 60), (49 + g * 15.4, 68), (x + g * 2.6, y + 4), 4.6, 5, 4.4, C, OUT, None, 0)
    if vat is not None:
        binh(s, x + g * .6, y + .6, -90 - g * 52, vat)
    s.part(s.ell(x + g * 1.4, y + 2.4, 3.3, 3.1), da, OUT, base=.7, round_=1.4)


def quan_chan(s):
    """Dây quấn ống chân theo bước chân; quỳ thì không thấy."""
    for x, e in ts.hai_chan(s) if not s.quy else ():
        for y in (107, 110, 113):
            net(s, [(x - 4, y + e), (x + 4, y + e + 1)], '#8a8069', .8)


nt.xa_cap = quan_chan  # bản đứng yên vẽ dây ở chỗ cố định


# ---------- nhuộm tóc theo lọn ----------
def doi_mau(s, m, tu, sang_, bang):
    for i, c in enumerate(tu):
        s.px[(s.px[..., :3] == c.astype(np.uint8)).all(-1) & m, :3] = sang(sang_, bang[i])


def den(s, m):
    doi_mau(s, m, BAC_TOC, DEN_TOC, (0, 1, 2, 2, 3))


def vien_den(s):
    s.px[(s.px[..., :3] == (0x5b, 0x50, 0x58)).all(-1), :3] = (0x22, 0x1c, 0x24)


def gop(s, cac, w=3., w2=2.):
    m = np.zeros(s.px.shape[:2], bool)
    for P in cac:
        m |= s.stroke(P, w, w2)
    return m


DUOI_LUNG = [[(41, 52), (32, 62), (22, 67), (13, 67)], [(42, 60), (34, 74), (25, 82), (17, 84)]]
DUOI_NGANG = [[(36, 44), (29, 56), (20, 64), (9, 67)], [(36, 56), (29, 70), (21, 80), (11, 84)], [(38, 66), (33, 82), (26, 93), (18, 98)]]
LON_TRUOC = [[(44, 24), (38.4, 31), (36.6, 41), (37, 56), (39, 74)], [(53, 23), (59, 29), (61.6, 41), (60.6, 58)], [(38, 40), (29, 56), (14, 71)], [(49, 21), (43, 27), (41, 33)], [(56, 24), (61, 34), (59.4, 70)], [(40, 44), (31, 64), (20, 88)], [(38, 32), (28, 47), (10, 57)], [(47, 22), (52, 27), (56, 33)]]
LON_LUNG = [[(46, 23), (41, 36), (40, 56), (43, 82)], [(53, 23), (58, 36), (57, 58), (53, 80)], DUOI_LUNG[0], DUOI_LUNG[1], [(49, 22), (49, 50), (49, 84)], [(43, 25), (36, 38), (37, 54), (40, 74)], [(56, 25), (62, 40), (60, 58)], [(51, 24), (54, 44), (53, 70)], [(44, 24), (44, 50), (45, 78)]]
LON_NGANG = [[(56, 23), (48, 27), (40, 36), (36, 52), (35, 80)], [(60, 28), (52, 33), (47, 42), (42, 60), (40, 84)], DUOI_NGANG[1], DUOI_NGANG[0], DUOI_NGANG[2], [(46, 22), (36, 30), (33, 46), (33, 74)], [(52, 24), (43, 34), (39, 50), (38, 82)], [(57, 26), (55, 34), (54, 46), (55.4, 66)], [(41, 26), (36, 40), (38, 66)]]
SO_LON = (0, 1, 3, 9)


def bac(s, d, lon):
    n = SO_LON[d.get('toc_bac', 0)]
    if n:
        doi_mau(s, gop(s, lon[:n], 3.6 if n == 9 else 2.8, 2.4 if n == 9 else 1.8), DEN_TOC, BAC_TOC, (0, 2, 3, 4, 4))


# ---------- ông lão: lưng, ngang ----------
def tui_thuoc(s, x, y):
    net(s, [(x, y - 5), (x, y - 1)], sang(DAT, 1), 1.2)
    s.part(s.poly([(x - 2, y - 1), (x + 2, y - 1), (x + 4, y + 6), (x + 2.6, y + 10), (x - 2.6, y + 10), (x - 4, y + 6)]), KAKI, OUT, base=.62)
    net(s, [(x - 1.8, y), (x + 1.8, y)], sang(DAT, 0), 1.1)


def ho_lo(s, x, y, k=1.):
    for dy, r in ((0, 2.7), (6, 4.2)):
        s.part(s.ell(x, y + dy * k, r * k, r * k), npc.HO_LO, OUT, base=.62, round_=1.4)


def kg_lung_phu(s, d):
    tui_thuoc(s, 37.6, 82)
    ho_lo(s, 60, 83.4)


def kg_lung_dau(s, d):
    if d.get('toc_den') == 3:
        s.toc = True
        den(s, ~gop(s, [[(44, 24), (42, 36), (43, 48)], [(56, 26), (58, 36), (57, 46)], [(49, 18), (49, 12)]], 1.9, 1.5))
        vien_den(s)
        s.toc = False


def xa_ngang(s, ins, y0):
    f, ngoai = s.chan_ngang, ~dilate(ins)
    for x, dy in ((54 + f[2], f[3]), (47 + f[0], f[1])):
        for y in y0:
            net(s, [(x - 4, y + dy + .8), (x + 4, y + dy - .6)], '#8a8069', .9, ngoai)


def kg_ngang_than(s, d, b, L, hem, ins):
    if not s.quy:
        xa_ngang(s, ins, (106, 109, 112))
    ho_lo(s, 57 + L * .5 + hem * .3, 83 + b, .94)


def kg_ngang_vai(s, d, b, L, el):
    tui_thuoc(s, 41 + L * .5 - hem_cua(s), 82 + b)


def hem_cua(s):
    return getattr(s, 'sway', 0) * .2


def kg_dau(s, d):
    nt.kb_dau(s, d)
    if d.get('mieng_tay'):
        g, vat = d['mieng_tay']
        tay_mieng(s, 49 + g * 7, 57 if vat else 53, g, REU, tb.DA['hong'], dict(binh=SU, ngoc=NGOC).get(vat))


def kg_ngang_dau(s, d):
    s.toc = True
    r = s.poly([(55.4, 50.6), (58.4, 50), (62.6, 51.4), (63, 57), (61.4, 66), (58, 76, 1), (56.4, 66), (54.6, 58)])
    s.part(r, BAC_TOC, '#5b5058', base=.7, folds=[(s.stroke([(58.4, 56), (58.6, 70)], .9), -.22, 0)])
    P = [(63.4, 48.8), (60, 49.6), (57.6, 53), (57, 58.6)]
    s.fill(s.stroke(P, 3.2, 1.2), '#5b5058')
    s.fill(s.stroke(P, 2, 1.1), sang(BAC_TOC, 3))
    if d.get('toc_den') == 3:
        den(s, ~gop(s, [[(58, 25), (48, 29), (39, 40)], [(47, 19), (46, 13)], [(59.4, 58), (58.8, 73)]], 1.9, 1.5))
        vien_den(s)
    s.toc = False


# ---------- trẻ lại: lưng, ngang ----------
def kt_lung_vay(s, d, ins, T):
    net(s, [(49, 82), (49, 112)], sang(REU_DAM, 1), 1.1, ins)
    net(s, [(30, 112.6), (49, 115), (68, 112.6)], sang(REU_DAM, 2), 1, ins)


def kt_lung_phu(s, d):
    tui_thuoc(s, 38.4, 83)
    ho_lo(s, 59.6, 82.4, .88)


def la_toc(s):
    return np.any([(s.px[..., :3] == c.astype(np.uint8)).all(-1) for c in DEN_TOC], axis=0)


def kt_lung_dau(s, d):
    s.toc = True
    for P in DUOI_LUNG:  # đuôi tóc bay sang bên
        m = s.stroke(P, 8, 1)
        s.fill(dilate(m) & ~la_toc(s), OUT)
        s.part(m, DEN_TOC, None, base=.5, folds=[(s.stroke([(x, y + .8) for x, y in P], 1.2, .8), -.26, .5)])
    bac(s, d, LON_LUNG)
    s.toc = False


def kt_ngang_than(s, d, b, L, hem, ins):
    ho_lo(s, 57 + L * .5 + hem * .3, 83 + b, .86)


def kt_ngang_vai(s, d, b, L, el):
    tui_thuoc(s, 41 + L * .5 - hem_cua(s), 83 + b)


def kt_ngang_dau(s, d):
    s.toc = True
    for P, w in zip(DUOI_NGANG, (7, 7, 6)):
        m = s.stroke(P, w, 1) & ~(s.px[..., 3] > 0)  # đuôi tóc bay ra sau, nằm dưới tay áo
        s.fill(dilate(m) & ((s.px[..., 3] == 0) | m), OUT)
        s.part(m, DEN_TOC, None, base=.5, folds=[(s.stroke([(x, y + .8) for x, y in P], 1.2, .8), -.26, .5)])
    P = [(56, 29), (54.4, 39), (55.4, 52), (55, 68)]
    m = s.stroke(P, 4, 1)
    s.fill(dilate(m), OUT)
    s.part(m, DEN_TOC, None, base=.54)
    bac(s, d, LON_NGANG)
    s.toc = False


def tay_hut(s, k):
    """Hai bàn tay chìa thẳng ra trước, ngón xoè (k = 1) rồi co lại (k = 0); nằm trước tóc mai."""
    for g in G2:
        x, y = 49 + g * (12.4 + k), 65 - k
        m = s.poly([(49 + g * 13, 58), (49 + g * 19.6, 60.4), (x + g * 7.6, y + 5.4, 1), (x, y + 8.4), (x - g * 6.4, y + 4, 1)])
        s.part(m, REU, OUT, base=.62, round_=2)
        s.part(s.ell(x + g * .4, y + 3.4, 5.4, 3.8), REU_DAM, OUT, base=.3)
        for a in (-150, -112, -78, -40):
            P = tb._P(x, y, a)
            t = s.stroke([P(2), P(5.4 + k * 2.2)], 2.2, 1.6)
            s.fill(dilate(t), OUT)
            s.part(t, tb.DA['trang'], None, base=.74)
        s.part(s.ell(x, y, 3.8, 3.5), tb.DA['trang'], OUT, base=.7, round_=1.4)


def kt_dau_bac(s, d):
    nk.kt_dau(s, d)
    s.toc = True
    bac(s, d, LON_TRUOC)
    s.toc = False
    if d.get('tay_hut') is not None:
        tay_hut(s, d['tay_hut'])
    if d.get('mieng_tay'):
        tay_mieng(s, 49 + d['mieng_tay'][0] * 6, 51, d['mieng_tay'][0], REU, tb.DA['trang'])


ao_phai.RIENG['khuong-bach-nien'] = nt.VE['khuong-bach-nien'] | dict(tren_dau=kg_dau, lung_phu=kg_lung_phu, lung_dau=kg_lung_dau, ngang_than=kg_ngang_than, ngang_vai=kg_ngang_vai, ngang_dau=kg_ngang_dau)
ao_phai.RIENG['khuong-bach-nien-tre'] = nk.VE['khuong-bach-nien-tre'] | dict(tren_dau=kt_dau_bac, lung_vay=kt_lung_vay, lung_phu=kt_lung_phu, lung_dau=kt_lung_dau, ngang_than=kt_ngang_than, ngang_vai=kt_ngang_vai, ngang_dau=kt_ngang_dau)

_GIA = nt.NPC['khuong-bach-nien-3'][2] | dict(vu_khi='kim', toc_nguoi='nhan')
_TRE = nk.NPC['khuong-bach-nien-tre'][2] | dict(phai='khuong-bach-nien-tre', toc_nguoi='nhan', toc_mau='huyen')
NGUOI = {'khuong-gia': ('Khương Bách Niên, chặng một', _GIA), 'khuong-cuoi': ('Khương Bách Niên sau trận, tóc bạc trắng', nt.NPC['khuong-bach-nien'][2] | dict(vu_khi='kim', toc_nguoi='nhan'))}
NGUOI |= {f'khuong-tre{"-%d" % i if i else ""}': (f'Khương Bách Niên trẻ lại{", tóc bạc mức %d" % i if i else ""}', _TRE | dict(toc_bac=i)) for i in range(4)}


# ---------- động tác ----------
# hàng của mặt trước, lưng: tay (ra ngoài, ra trước, lên), kim (quay, ngẩng), tay kia, chồm tới, nghiêng, bước, khuỵu
# hàng của ngang: tay, góc kim, ngả người, đưa, bước, khuỵu, tay kia, khuỷu
KIM = [((15, 3, 4), (70, -30), None, 0, 0, 0, 1), ((17, -5, 22), (120, 40), (10, 12, 8), -2, -1, -1, 1), ((17, -8, 27), (150, 50), (8, 14, 10), -3, -1, -1, 2), ((8, 21, 22), None, (17, -4, 5), 3, 4, 5, 1), ((3, 24, 12), None, (18, -5, 5), 4, 3, 6, 2),
       ((8, 14, 8), None, None, 2, 2, 4, 1), ((14, 4, 2), None, None, 0, 0, 1, 0)]
KIM_N = [((47, 75), 0, -.4, 0, 0, 1, None, (38, 68)), ((39, 58), -140, -1.8, -1, -1, 1, (67, 67), (33, 65)), ((36, 53), -150, -2.4, -2, -1, 2, (69, 65), (32, 62)), ((69, 57), None, 3, 5, 5, 1, (52, 75), (57, 59)), ((72, 69), None, 3.4, 4, 6, 2, (51, 76), (60, 65)),
         ((62, 72), None, 1.6, 2, 4, 1, None, (49, 72)), ((50, 79), None, 0, 0, 1, 0, None, (43, 72))]
# vốc bột trong túi rồi hất thấp ra trước
KHOI = [((12, 5, -4), None, None, 0, 0, 0, 2), ((9, 7, -5), None, None, 0, -1, 0, 3), ((18, -6, 6), None, (12, 8, 8), -2, -2, -1, 3), ((12, 20, 2), None, (17, -3, 5), 3, 3, 5, 4), ((2, 25, 16), None, (18, -5, 6), 4, 4, 6, 2), ((0, 22, 20), None, (17, -4, 5), 3, 3, 6, 1), ((10, 10, 6), None, None, 1, 1, 2, 1)]
KHOI_N = [((54, 82), None, .6, 0, 0, 2, None, (43, 74)), ((56, 84), None, 1, 0, 0, 3, None, (44, 75)), ((35, 74), None, -1.6, -2, -1, 3, (66, 70), (34, 66)), ((66, 80), None, 3, 4, 5, 4, (50, 74), (55, 74)), ((74, 64), None, 3.4, 5, 6, 2, (48, 74), (60, 64)), ((73, 60), None, 2.4, 4, 6, 1, (49, 74), (59, 62)), ((58, 74), None, .8, 1, 2, 1, None, (47, 71))]
# lướt chém: khung 0, 1 lấy đà; 2, 3 lao đi (lặp trong lúc lướt); 4, 5 chém; 6, 7 thu về
LUOT = [((16, -4, 6), (60, -10), (12, 8, 8), -1, 0, 0, 4), ((18, -9, 8), (130, -6), (10, 12, 10), -3, -2, -1, 6), ((19, -9, 9), (150, 0), (19, -9, 8), 6, -4, 8, 5), ((19, -9, 10), (154, 4), (19, -9, 9), 6, 4, 9, 5),
        ((14, 18, 16), (30, 10), (17, -6, 7), 6, 6, 9, 4), ((-8, 22, 8), (-50, -10), (19, -6, 8), 6, 6, 10, 4), ((-7, 18, 4), (-50, -20), (17, -3, 5), 4, 3, 8, 3), ((10, 8, 2), (60, -40), None, 1, 1, 2, 1)]
LUOT_N = [((44, 74), 150, 0, 0, 0, 4, (62, 72), (37, 68)), ((36, 70), 170, 2, -2, -2, 6, (66, 72), (34, 63)), ((30, 68), 172, 7, -5, 8, 5, (40, 72), (34, 62)), ((29, 67), 176, 7, -7, 9, 5, (39, 71), (33, 61)),
          ((66, 58), -30, 6, 6, 9, 4, (46, 72), (56, 60)), ((75, 70), 20, 6.4, 8, 10, 4, (44, 72), (62, 66)), ((70, 76), 36, 4.4, 4, 8, 3, (48, 74), (58, 71)), ((54, 78), 30, 1, 1, 2, 1, None, (45, 72))]
# vòng kim: thu người, hai tay bắt chéo trước ngực rồi bung ra hai bên
VONG = [((13, 6, 6), (70, 0), (13, 6, 6), 0, 0, 0, 2), ((4, 13, 16), (-60, 50), (4, 13, 18), 0, 0, 0, 5), ((3, 13, 18), (-60, 60), (3, 13, 20), 0, 1, 0, 6), ((3, 13, 19), (-60, 62), (3, 13, 21), 0, -1, 0, 6),
        ((24, 4, 20), None, (24, 4, 20), 0, 2, 0, 0), ((26, 2, 24), None, (26, 2, 24), 0, 4, 0, -2), ((25, 2, 20), None, (25, 2, 20), 0, 2, 0, 0), ((17, 4, 4), None, (17, 4, 4), 0, 0, 0, 1)]
VONG_N = [((52, 74), 0, 0, 0, 0, 2, (60, 73), None), ((58, 62), -70, 1, 0, 1, 5, (60, 64), (47, 72)), ((58, 60), -76, 1.4, 1, 1, 6, (60, 62), (47, 71)), ((58, 59), -78, 1.4, -1, 1, 6, (60, 61), (47, 71)),
          ((30, 58), None, -.6, 3, 3, 0, (76, 58), (35, 60)), ((27, 54), None, -1.4, 5, 4, -2, (79, 54), (33, 58)), ((29, 60), None, -.6, 3, 3, 0, (77, 60), (34, 62)), ((44, 74), None, 0, 0, 1, 1, (64, 73), None)]
# hút thọ nguyên: đưa hai tay ra, các ngón co lại kéo về; khung 3 đến 6 lặp trong lúc hút
HUT = [((14, 4, 6), None, (13, 5, 6), 0, 0, 0, 1), ((16, -4, 12), None, (14, 2, 12), -2, -1, 0, 2), ((12, 22, 32), None, (13, 20, 30), 3, 3, 5, 2), ((11, 26, 35), None, (12, 24, 33), 4, 5, 7, 3), ((9, 24, 33), None, (10, 22, 32), 4, 6, 7, 3),
       ((12, 26, 36), None, (13, 24, 34), 4, 4, 7, 4), ((10, 24, 34), None, (11, 23, 33), 4, 3, 7, 3), ((8, 12, 16), None, (9, 11, 15), -1, -2, 2, 2), ((14, 4, 3), None, None, 0, 0, 1, 1)]
HUT_N = [((50, 74), None, 0, 0, 0, 1, (62, 72), None), ((42, 66), None, -1.8, -1, -1, 2, (60, 66), (36, 66)), ((68, 60), None, 2.6, 4, 5, 2, (73, 64), (56, 62)), ((74, 58), None, 3.6, 5, 7, 3, (77, 65), (60, 61)), ((72, 59), None, 3.6, 7, 7, 3, (76, 64), (59, 62)),
         ((74, 57), None, 3.8, 6, 7, 4, (77, 64), (60, 61)), ((73, 58), None, 3.6, 4, 7, 3, (76, 63), (60, 62)), ((56, 64), None, -1, -2, 2, 2, (62, 66), (46, 68)), ((49, 77), None, 0, 0, 1, 1, None, None)]


def vat(q, ten):
    return q | dict(vat=ten)


def bang(huong, gia):
    ngang, sau = huong == 'ngang', huong == 'len'
    m, B = -1 if sau else 1, bang_npc(huong)
    don = lambda a, b: ngang_don(b) if ngang else nguoi_don(a, sau)
    A = {k: B[k] for k in ('di', 'trung')}
    A['chay'] = B['chay']
    if gia:  # đứng chắp tay sau lưng như dáng đã duyệt
        A['dung'] = []
        for i in range(6):
            t = i / 6 * math.tau
            o = dict(bob=round(.5 - .5 * math.cos(t)), sway=math.sin(t - .8), blink=i == 4)
            A['dung'].append(o | (dict(near=(37, 76 + o['bob']), far=(39, 77), nel=(35, 68), fel=(48, 70), co_vk=False) if ngang else dict(tay=(8, -13, 6), phu=(8, -13, 6), vk=None)))
        for q in A['di']:
            q.update(dict(co_vk=False, near=(37, 76 + q.get('bob', 0)), nel=(35, 68)) if ngang else dict(vk=None))
        A['kim'] = don(KIM, KIM_N)
        A['khoi'] = don(KHOI, KHOI_N)
        # uống thuốc: lấy bình ở hông, đưa lên, ngửa cổ; khung 3 đến 5 lặp trong lúc hồi máu
        A['uong'] = []
        for i, (t, r) in enumerate(((0, 0), (.45, 0), (.85, 0), (1, 1), (1, 2), (1, 1.4), (.5, 0), (0, 0))):
            b = (1, 1, 0, 0, -1, 0, 1, 0)[i]
            if ngang:
                q = dict(near=lerp((53, 81), (69, 50 - r), t), nel=lerp((44, 74), (58, 63), t), ang=lerp((-70, 0), (-158 - r * 4, 0), t)[0], bob=b, lean=-r * .9, sway=-r, blink=r > 0, far=(58, 77))
            else:
                q = dict(tay=(lerp((14, 0), (3.4, 0), t)[0], 12 * t + 2, 36 * t - 2 + r), phu=(14, 3, 0), vk=(-20 - 40 * t, 70), bob=b, sway=-r, blink=r > 0)
            if huong == 'xuong' and t > .8:
                q.update(mieng_tay=(-1, 'binh'), vk=None, tay=(9, -4, 8))
            A['uong'].append(vat(q, 'binh') if 0 < i < 7 else q | (dict(co_vk=False) if ngang else dict(vk=None)))
        # bình vỡ, choáng: loạng choạng, tay ôm đầu
        A['choang'] = []
        for i in range(6):
            w, c = math.sin(i / 6 * math.tau), math.cos(i / 6 * math.tau)
            A['choang'].append(dict(near=(60 + w, 52 + c), nel=(50, 64), far=(66, 74 + w * 2), co_vk=False, bob=3 + abs(c), lean=w * 2.4, sway=w * 3, hem=w * 2, feet=(-3, 0, 4, 0), blink=i % 3 != 1) if ngang else
                               dict(tay=(9, 9, 31), phu=(20, 2, 6 + w * 3), vk=None, bob=3 + abs(c), sway=w * 3, hem=1 + abs(w), feet=(-3, 0, 3, 0), blink=i % 3 != 1, xf=(w * 5, w * 2, 0, *P0)))
    else:
        A['dung'] = []
        for i in range(8):
            t = i / 8 * math.tau
            o = dict(bob=round(.5 - .5 * math.cos(t)), sway=math.sin(t) * 2.4, blink=i == 6)
            A['dung'].append(o | (dict(YEN_NGANG, ang=34) if ngang else YEN))
        for q in A['di']:
            if ngang:
                q.update(ang=40)
        A['luot'] = don(LUOT, LUOT_N)
        A['vong'] = don(VONG, VONG_N)
        A['hut'] = don(HUT, HUT_N)
        if huong == 'xuong':
            for i, k in ((2, .6), (3, 1), (4, .2), (5, 1), (6, .4)):
                A['hut'][i].update(tay_hut=k, tay=(17, 2, 14), phu=(17, 2, 14))
    # khuỵu xuống rồi ho, tay che miệng
    quy = lambda h, b, i, che, giat: (dict(near=lerp((55, 84 + b), (63, 57 + b), che), nel=lerp((45, 74 + b), (52, 68 + b), che), far=(61, 86 + b), lean=1.6 + giat, bob=b, co_vk=False) if ngang else dict(tay=(14, 6, -4), phu=(14 - 10 * che, 6 + 6 * che, -4 + 33 * che), vk=None, bob=b)) | dict(
        hem=2 + (h > 6) * 3, sway=giat * 2, quy=h > 6, cui=min(3, h / 5) + giat, blink=che > .5, xf=(0, 0, h, *P0), feet=(-2, 0, 2, 0))
    A['quy'] = [quy(h, b, i, 0, 0) for i, (h, b) in enumerate(((0, 5), (9, 3), (17, 2), (15, 1)))]
    A['ho'] = [quy(15, b, i, c, g) for i, (b, c, g) in enumerate(((1, .5, 0), (1, 1, 0), (3, 1, 1.4), (1.4, 1, .2), (3.4, 1, 1.6), (2, 1, .4), (1.6, 1, 0), (1, .7, 0)))]
    if huong == 'xuong':
        for q in A['ho'][1:7]:
            q.update(mieng_tay=(1, None), phu=(9, -4, 8))
    A['ngoi'] = [quy(15, 1 + .5 - .5 * math.cos(i / 6 * math.tau), i, 0, 0) for i in range(6)]
    if gia:  # đốt hết thọ nguyên: đang quỳ thì mở bình ngọc uống, đứng thẳng dậy
        A['doi'] = []
        for t, r in ((.3, 0), (.8, 0), (1, 1), (1, 2), (1, 2.4), (1, 2)):
            q = quy(15 if len(A['doi']) < 4 else 8 if len(A['doi']) == 4 else 0, 1, 0, 0, 0)
            q |= dict(near=lerp((56, 82), (69, 50 - r), t), nel=lerp((45, 74), (58, 63), t), ang=lerp((-70, 0), (-160, 0), t)[0], co_vk=True, lean=-r * .7) if ngang else dict(tay=(14 - 10.6 * t, 12 * t, 36 * t), vk=(-60, 70))
            if huong == 'xuong' and t > .7:
                q.update(mieng_tay=(-1, 'ngoc'), vk=None, tay=(9, -4, 8))
            A['doi'].append(vat(q | dict(cui=0, blink=r > 0), 'binh-ngoc'))
    return A


_HAT = np.random.default_rng(11).random((176, 208))
SANG = {'tre': ((255, 255, 255), (150, 246, 200)), 'gia': ((255, 255, 255), (196, 200, 214))}


def hoa(a, b, t, mau, len_=True):
    """Đổi dần hình a thành hình b, ranh giới sáng chạy từ chân lên đầu (len_) hoặc từ đầu xuống chân."""
    a, b = np.asarray(a), np.asarray(b)
    y = (144 - np.mgrid[:176, :208][0]) / 112
    v = (y if len_ else 1 - y) * .82 + _HAT * .18
    n = t * 1.24
    o = np.where((v < n - .2)[..., None], b, a).copy()
    dai = (v >= n - .2) & (v < n) & ((a[..., 3] > 0) | (b[..., 3] > 0))
    o[dai] = (*mau[1], 255)
    o[dai & (v >= n - .14) & (v < n - .05)] = (*mau[0], 255)
    return Image.fromarray(o)


FPS = dict(dung=6, di=10, chay=12, kim=13, khoi=12, uong=8, choang=8, trung=12, quy=9, ho=9, ngoi=5, doi=9, luot=15, vong=12, hut=11, gia_lai=9)
BO = {'khuong-gia': ('dung', 'di', 'kim', 'khoi', 'uong', 'choang', 'trung', 'quy', 'ho', 'doi'), 'khuong-cuoi': ('ngoi', 'ho')}
BO |= {n: ('dung', 'di', 'chay', 'luot', 'vong', 'hut', 'trung', 'quy', 'ho') + (('gia-lai',) if n[-1] == '3' else ()) for n in NGUOI if 'tre' in n}
LAP = ('dung', 'di', 'chay', 'choang', 'ho', 'ngoi')
THEM = dict(kim=dict(khung_phong=3), khoi=dict(khung_phong=4), uong=dict(khung_lap=[3, 5]), luot=dict(khung_lap=[2, 3], khung_trung=5), vong=dict(khung_phong=4), hut=dict(khung_lap=[3, 6], khung_trung=3))


def ve(n, h, q):
    d = NGUOI[n][1]
    if q.get('quy') and d['ao'] == 'dai':  # quỳ thì vạt áo dài gập lại ngang gối
        d = d | dict(ao='vo', vat_dai=True, quan=REU, de='#6a5442')
    if 'tay_hut' in q:
        d = d | dict(tay_hut=q['tay_hut'])
    if q.get('mieng_tay'):
        d = d | dict(mieng_tay=q['mieng_tay'])
    if q.get('vat'):
        d = d | dict(vu_khi=q['vat'])
    return tb.ve_ngang(d, q) if h == 'ngang' else tb.ve(d, h == 'len', q)


def khung(a):
    n, h = a
    A, o = bang(h, 'tre' not in n), {}
    for k in BO[n]:
        if k == 'gia-lai':  # hết thọ nguyên: đang quỳ thì hoá lại ông lão tóc bạc
            x, y = ve(n, h, A['quy'][3]).image(), ve('khuong-cuoi', h, bang(h, True)['ngoi'][0]).image()
            o[k] = [(x, None)] + [(hoa(x, y, i / 8, SANG['gia'], False), None) for i in range(1, 9)]
        else:
            o[k] = [(s.image(), s.mui) for s in (ve(n, h, q) for q in A[k])]
            if k == 'doi':
                x, y = o[k][-1][0], ve('khuong-tre', h, bang(h, False)['dung'][0]).image()
                o[k] += [(hoa(x, y, i / 8, SANG['tre']), None) for i in range(1, 9)]
    if 'kim' in o:  # chỗ kim rời tay: đầu bàn tay ở khung ném, lấy như đang còn cầm kim
        q = A['kim'][3] | (dict(co_vk=True, ang=-4) if h == 'ngang' else dict(vk=(0, 6)))
        o['kim'][3] = (o['kim'][3][0], ve(n, h, q).mui)
    return o


def kim_bay():
    s = tb.Hinh(40, 16, 0, 0)
    s.neo, s._than = None, lambda x, y: (x, y)
    for P in ([(9, 8), (33, 8)],):
        s.fill(s.stroke(P, 2.8, 1.8), '#4a5064')
        s.fill(s.stroke(P, 1.2, .8), '#f2f5fb')
    s.fill(s.stroke([(2, 8), (9, 8)], 1), '#c9d3e6')
    return s.image()


def xuat(dich, ds):
    R = Path(dich) / 'khuong-bach-nien'
    J = dict(ghi_chu='Hướng trái là lật của ngang. khung_phong: kim, bột rời tay; khung_lap: các khung lặp khi giữ thế; khung_trung: khung chạm đòn; diem_phong: chỗ phóng trong khung. Đổi mức tóc khuong-tre -> -1 -> -2 -> -3 sau mỗi đòn mạnh, khung hình khớp nhau.',
             khung=[208, 176], chan=[104, 144], dan='kim-bay.png', nguoi={})
    viec = [(n, h) for n in ds for h in HUONG]
    with Pool(4) as p:
        D = dict(zip(viec, p.map(khung, viec, chunksize=1)))
    for n in ds:
        (R / n).mkdir(parents=True, exist_ok=True)
        E = J['nguoi'][n] = dict(ten=NGUOI[n][0], dong_tac={})
        for k in BO[n]:
            e = E['dong_tac'][k] = dict(fps=FPS[k.replace('-', '_')], so_khung=len(D[n, 'xuong'][k]), lap=k in LAP) | THEM.get(k, {})
            if k == 'kim':
                e['diem_phong'] = {h: [round(float(v)) for v in D[n, h][k][3][1]] for h in HUONG}
            for h in HUONG:
                fs = [q[0] for q in D[n, h][k]]
                for i, im in enumerate(fs):
                    b = im.getbbox() or (1, 1, 2, 2)
                    if b[0] == 0 or b[1] == 0 or b[2] == 208 or b[3] == 176:
                        print('chạm mép', n, k, h, i, b)
                sheet(fs).save(R / n / f'{k}-{h}.png')
    kim_bay().save(R / 'kim-bay.png')
    (R / 'khuong-bach-nien.json').write_text(json.dumps(J, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    xuat(sys.argv[1], sys.argv[2:] or list(BO))
