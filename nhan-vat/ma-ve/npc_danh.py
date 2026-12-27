"""Lưng, mặt ngang và động tác đánh cho hai hộ vệ áo đen, sư huynh nội môn, ba kiếm linh (hình mặt trước ở npc_thanh_son.py).
Ảnh mẫu chỉ có mặt trước, phần khuất suy ra từ đó. Khung 208x176, chân 104,144, ba hướng xuong, len, ngang (trái là lật của ngang).
python3 npc_danh.py <thư mục> [tên ...]  ->  npc-danh/<tên>/<động tác>-<hướng>.png và npc-danh/npc-danh.json"""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image
import ao_phai
import di_map
import dongtac_huong as dh
import npc_thanh_son as ts
import tuy_bien as tb
import xuat_huong as xh
from ao_phai import G2, _q, net
from nhanvat import OUT, lerp
from npc import TRANG
from npc_truyen import sang
from pix import dilate, erode, sheet

HUONG = ('xuong', 'len', 'ngang')
P0 = (49, 118)  # điểm xoay ở bàn chân


# ---------- lưng ----------
def day_khan(s):
    """Nút khăn che mặt buộc sau gáy."""
    for P in ([(49, 47), (45, 53), (44.4, 60)], [(49, 47), (52.6, 52), (54.4, 58)]):
        m = s.stroke(P, 2.6, 2)
        s.fill(dilate(m), OUT)
        s.part(m, ts.THAN_VIEN, None, base=.7)
    s.part(s.stroke([(35.4, 45), (42, 47), (49, 47.6), (56, 47), (62.6, 45)], 3.2), ts.THAN_VIEN, OUT, base=.62)
    s.part(s.ell(49, 47.6, 2.8, 2.2), ts.THAN_VIEN, OUT, base=.78, round_=1)


def hv_lung_vay(s, d, ins, T):
    net(s, [(49, 80), (49, 101)], sang(ts.THAN_DEN, 0), 1, ins)
    for g in G2:
        net(s, _q(g)((8, 80), (11, 100)), sang(ts.THAN_DEN, 1), 1, ins)


def hd_lung_phu(s, d):
    ts.quan_chan(s)


def hd_lung_vai(s, d):
    ts.vai_canh(s, ts.THAN_DEN, None)
    for g in G2:  # hai quai bắt chéo sau lưng
        ts.dai_vai(s, 49 + g * 10.4, 53.4, 49 - g * 7.4, 72, 3)


def ht_lung_phu(s, d):
    ts.quan_chan(s, True)


def ht_lung_vai(s, d):
    ts.vai_canh(s, ts.THAN_DEN, None, 19.6)
    ts.dai_vai(s, 60, 54.6, 38, 72, 3.6)


def ht_lung_dau(s, d):
    """Mũ trùm nhìn từ sau, chóp hơi rủ, đuôi mũ phủ gáy."""
    m = s.poly([(49, 14.6, 1), (57, 18), (64, 25), (67, 36), (66, 46), (62.6, 54), (57, 59.4), (49, 61.6), (41, 59.4), (35.4, 54), (32, 46), (31, 36), (34, 25), (41, 18)])
    s.part(m, ts.THAN_DEN, OUT, base=.58, vol=1.1, folds=[(s.stroke([(49, 16), (49, 60)], 1.3), -.24, .4)] + [(s.stroke(_q(g)((2, 19), (11, 28), (13, 42), (8, 57)), 1.5), -.2, .6) for g in G2] + [(s.stroke(_q(g)((5, 26), (7, 40), (4, 54)), 1.4), .13, .7) for g in G2])


def sh_lung_vay(s, d, ins, T):
    for g in G2:
        net(s, _q(g)((7, 80), (10, 101)), sang(TRANG, 1), 1.1, ins)
    net(s, [(49, 80), (49, 100)], '#7da4cb', 1.4, ins)
    net(s, [(34, 99.6), (49, 101.4), (64, 99.6)], '#7da4cb', 1.6, ins)


def sh_lung_phu(s, d):
    for x, e in ts.hai_chan(s) if not s.quy else ():
        s.part(s.poly([(x - 5.2, 102 + e, 1), (x + 5.2, 102 + e, 1), (x + 5, 106 + e, 1), (x - 5, 106 + e, 1)], False), ts.CHAM_DAM, OUT, base=.6)
    s.part(s.poly([(39.6, 71), (58.4, 71), (58.8, 79.6), (39.2, 79.6)], False), ts.CHAM_DAM, OUT, base=.6)
    net(s, [(40, 73), (49, 73.8), (58, 73)], sang(ts.CHAM_DAM, 3), .8)
    net(s, [(43.4, 76), (46, 75), (49, 77), (52, 75), (54.6, 76)], '#9dc0e2', .9)


def sh_lung_vai(s, d):
    ts.vai_canh(s, TRANG, '#7da4cb', 20.4)


def sh_lung_dau(s, d):
    s.guong = s.toc = True
    m = s.stroke([(57, 17), (66, 24), (72, 36), (77, 47)], 2.8, 2.4)
    s.fill(dilate(m), OUT)
    s.part(m, ts.XANH_VIEN, None, base=.7)
    s.guong = s.toc = False


def kl_lung_vay(s, d, ins, T):
    C = ts.AO[d['phai']]
    net(s, [(49, 80), (49, 110)], sang(C[1], 1), 1, ins)
    for x, y in ((38, 104), (60, 100), (52, 107)):
        s.fill(s.ell(x, y, 2.6, 1.6) & ins, sang(C[0], 1))


def kl_lung_phu(s, d):
    for x, e in ts.hai_chan(s):
        for y in (113 + e, 115.6 + e):
            net(s, [(x - 4, y), (x + 4, y + .8)], '#9a8c70', .9)


# ---------- ngang ----------
def quan_chan_ngang(s, vat, ung=False):
    """vat: mảng vạt áo, băng quấn không vẽ đè lên đó khi nhấc chân."""
    f, ngoai = s.chan_ngang, ~dilate(vat)
    for x, y0 in ((54 + f[2], f[3]), (47 + f[0], f[1])):
        for y in (106, 109, 112) if not ung else (106.6,):
            net(s, [(x - 4, y + y0 + .8), (x + 4, y + y0 - .6)], sang(ts.BANG, 2), 1, ngoai)


def _nm(b, L):
    return (lambda *P: [(x + L, y + b, *r) for x, y, *r in P]), (lambda *P: [(x + L * .5, y + b, *r) for x, y, *r in P])


def hd_ngang_than(s, d, b, L, hem, ins, phi=False):
    N, M = _nm(b, L)
    if not s.quy:
        quan_chan_ngang(s, ins, phi)
    net(s, [(46, 80 + b), (43 - hem * .3, 101)], sang(ts.THAN_DEN, 0), 1, ins)
    for y in (74, 76.6):
        net(s, M((41.4, y), (50, y + .8), (58.4, y)), sang(ts.THAN_DEN, 0), .8)
    if phi:  # dây chéo cài phi tiêu
        P = N((45, 54), (57.6, 70.6))
        ts.dai_vai(s, *P[0], *P[1], 3.4)
        for x, y in ((50.4, 61), (54.2, 66)):
            net(s, N((x + 1.6, y - 3.6), (x - 1.8, y + 5)), OUT, 2.7, None, 1.6)
            net(s, N((x + 1.6, y - 3.4), (x - 1.6, y + 4.6)), '#e4e8ef', 1.1)
    else:
        P = N((50, 53.6), (53.4, 71))
        ts.dai_vai(s, *P[0], *P[1], 3.4)
        s.part(s.poly(N((49.6, 59), (53.8, 58.6), (54, 62.6), (50, 63)), False), ts.SAT, OUT, base=.6)
        s.part(s.stroke([(55.6 + L * .5, 78 + b), (57 + hem * .4, 92 + b)], 2.6, 3), ts.THAN_VIEN, OUT, base=.62)


def ht_ngang_than(s, d, b, L, hem, ins):
    hd_ngang_than(s, d, b, L, hem, ins, True)


def vai_ngang(s, C, vien, b, L, el, rong=0.):
    """Vai cứng của áo khoác không tay, nhìn ngang."""
    N, _ = _nm(b, L)
    n = (el[0] - 40) * .2
    m = s.poly(N((38.4, 54, 1), (44, 52), (50, 54, 1), (52.6 + rong + n, 60.6, 1), (44 + n, 63.4), (35.4 - rong + n, 61, 1)))
    s.part(m, C, OUT, base=.66)
    if vien:
        net(s, N((35.8 - rong + n, 60.2), (44 + n, 62.4), (52.2 + rong + n, 59.8)), vien, 1.8, erode(m))


def hv_ngang_vai(s, d, b, L, el):
    vai_ngang(s, ts.THAN_DEN, None, b, L, el)


def khan_ngang(s):
    m = s.poly([(48, 52), (59, 53), (60, 57.6), (56, 61), (47, 60), (43.6, 56)])
    s.part(m, ts.THAN_QUAN, OUT, base=.6)
    m = s.poly([(48.6, 46.6, 1), (55, 46.6), (61, 45, 1), (65.4, 46.2, 1), (64, 51), (60, 56), (54, 57), (48.6, 53)])
    s.part(m, ts.THAN_DEN, OUT, base=.6, folds=[(s.stroke([(49, 50), (56, 52), (63, 49)], 1), -.24, .5), (s.stroke([(50, 53.4), (56, 55), (60, 53.6)], 1), -.2, .5)])


def hd_ngang_dau(s, d):
    khan_ngang(s)
    for P in ([(34.6, 47.6), (30, 52), (28.6, 59)], [(34.6, 47.6), (32, 54), (33, 61)]):  # đuôi khăn bay sau gáy
        m = s.stroke(P, 2.6, 2)
        s.fill(dilate(m), OUT)
        s.part(m, ts.THAN_VIEN, None, base=.7)
    s.part(s.stroke([(34, 46.6), (41, 48), (49, 48.6)], 3), ts.THAN_VIEN, OUT, base=.62)


def ht_ngang_dau(s, d):
    khan_ngang(s)
    lo = s.poly([(61, 25, 1), (56, 31), (53.4, 38), (53, 47), (55.6, 56, 1), (72, 60, 1), (72, 25, 1)], False)
    m = s.poly([(50, 15, 1), (58, 18), (64, 24), (65.6, 30.6, 1), (62, 40), (60, 50), (57.6, 58), (51, 60.4), (42, 59.6), (35, 54.6), (31.4, 46), (30.4, 36), (32.4, 26), (40, 18)])
    vanh = m & ~lo
    s.part(vanh, ts.THAN_DEN, None, base=.6, vol=1.1, folds=[(s.stroke([(50, 17), (40, 26), (37, 40), (42, 56)], 1.5), -.22, .6), (s.stroke([(55, 20), (48, 30), (46.6, 44), (49, 57)], 1.4), -.2, .6)])
    s.fill(vanh & ~erode(m), OUT)
    s.fill(dilate(lo) & vanh, sang(ts.THAN_DEN, 0))


def sh_ngang_than(s, d, b, L, hem, ins):
    N, M = _nm(b, L)
    if not s.quy:
        f = s.chan_ngang
        for x, y in ((54 + f[2], f[3]), (47 + f[0], f[1])):
            s.part(s.poly([(x - 5, 102 + y, 1), (x + 5, 102 + y, 1), (x + 4.8, 106 + y, 1), (x - 4.8, 106 + y, 1)], False) & ~dilate(ins), ts.CHAM_DAM, OUT, base=.62)
    net(s, [(55, 80 + b), (57 + hem * .4, 101)], '#7da4cb', 1.5, ins)
    net(s, [(34 - hem, 99), (45, 101.2), (62 + hem * .6, 99.8)], '#7da4cb', 1.5, ins)
    s.part(s.poly(M((40.6, 71), (59.2, 71), (59.4, 79.4), (40.2, 79.4)), False), ts.CHAM_DAM, OUT, base=.6)
    net(s, M((41, 73), (50, 73.8), (59, 73)), sang(ts.CHAM_DAM, 3), .8)
    net(s, M((44, 76), (47, 75), (50, 77), (53, 75), (56, 76)), '#9dc0e2', .9)
    s.part(s.stroke([(54 + L * .5, 78 + b), (56 + hem * .2, 84 + b), (55.4 - hem * .2, 91 + b)], 2.6, 3), ts.CHAM_DAM, OUT, base=.66)


def sh_ngang_vai(s, d, b, L, el):
    vai_ngang(s, TRANG, '#7da4cb', b, L, el, .4)


def lon_mai(s, P, bac):
    rp, ln = (ts.BAC_TOC, '#5b5058') if bac else (ts.DEN_TOC, OUT)
    m = s.stroke(P, 4, 1)
    s.fill(dilate(m), ln)
    s.part(m, rp, None, base=.68 if bac else .56)


def sh_ngang_dau(s, d):
    s.toc = True
    lon_mai(s, [(54, 32), (51.6, 41), (52.6, 52), (54, 66)], d.get('mai_bac'))
    if d.get('mai_bac'):
        for P in ([(54, 33), (50, 27), (43, 23)], [(50, 36), (45, 30)]):
            net(s, P, sang(ts.BAC_TOC, 2), 1.3, None, .8)
    m = s.stroke([(38, 20), (28, 25), (21, 35), (17, 45)], 2.8, 2.4)  # dải buộc tóc bay ra sau
    s.fill(dilate(m), OUT)
    s.part(m, ts.XANH_VIEN, None, base=.7)
    s.toc = False


def kl_ngang_than(s, d, b, L, hem, ins):
    C = ts.AO[d['phai']]
    for x, y in ((38 - hem * .5, 104), (46, 107), (54, 101)):
        s.fill(s.ell(x, y, 2.6, 1.6) & ins, sang(C[0], 1))
    N, M = _nm(b, L)
    for y in (74, 76.6):
        net(s, M((41.4, y), (50, y + .8), (58.4, y)), sang(C[1], 0), .8)


def kl_ngang_dau(s, d):
    s.toc = True
    lon_mai(s, [(53.6, 31), (51, 41), (52, 54), (53.6, 70)], True)
    s.toc = False
    if d['mat_kieu'] != 'nhay':
        s.fill(s.poly([(56, 42.4), (61, 42.4), (60.6, 46.8), (56.6, 46.8)], False), d['trong'])
        s.fill(s.ell(58.8, 44.6, 1.2, 1.1), '#ffffff')


_LINH = dict(lung_vay=kl_lung_vay, lung_phu=kl_lung_phu, ngang_than=kl_ngang_than, ngang_dau=kl_ngang_dau)
_SH = dict(lung_vay=sh_lung_vay, lung_phu=sh_lung_phu, lung_vai=sh_lung_vai, lung_dau=sh_lung_dau, ngang_than=sh_ngang_than, ngang_vai=sh_ngang_vai, ngang_dau=sh_ngang_dau)
for _k, _v in ({'ho-ve-dao': dict(lung_vay=hv_lung_vay, lung_phu=hd_lung_phu, lung_vai=hd_lung_vai, lung_dau=lambda s, d: day_khan(s), ngang_than=hd_ngang_than, ngang_vai=hv_ngang_vai, ngang_dau=hd_ngang_dau),
                'ho-ve-phi-tieu': dict(lung_vay=hv_lung_vay, lung_phu=ht_lung_phu, lung_vai=ht_lung_vai, lung_dau=ht_lung_dau, ngang_than=ht_ngang_than, ngang_vai=hv_ngang_vai, ngang_dau=ht_ngang_dau),
                'su-huynh': _SH, 'su-huynh-bac': _SH} | {k: _LINH for k in ts.LINH}).items():
    ao_phai.RIENG[_k] = ao_phai.RIENG[_k] | _v


# ---------- động tác ----------
YEN = dict(tay=(15, 0, 0), phu=(15, 0, 0), vk=(88, -58))  # như dáng đứng mặt trước đã duyệt
YEN_NGANG = dict(near=(48.5, 80), far=(60.5, 76), ang=28)
# ném phi tiêu: rút tay ra sau, vung qua đầu rồi thả ở khung 3; khung 5 rút cây khác trên dây. None là tay trống
NEM = [((16, 2, 6), (60, 0), None, 0, 0, 0, 1), ((18, -5, 24), (120, 40), (10, 12, 10), -2, -1, -1, 1), ((17, -8, 30), (150, 50), (8, 14, 12), -3, -1, -1, 2), ((9, 20, 24), (0, 6), (17, -4, 5), 3, 5, 6, 1), ((3, 24, 10), None, (18, -5, 5), 4, 4, 7, 2),
       ((6, 9, 14), None, None, 1, 1, 3, 1), ((14, 4, 3), (70, -30), None, 0, 0, 1, 0)]
NEM_NGANG = [((46, 74), 0, -.6, 0, 0, 1, None, (38, 68)), ((38, 56), -140, -2, -1, -1, 1, (68, 66), (33, 64)), ((35, 51), -150, -2.8, -2, -1, 2, (70, 64), (32, 61)), ((70, 56), -4, 3.4, 6, 6, 1, (52, 75), (57, 58)), ((73, 70), None, 3.8, 5, 7, 2, (51, 76), (60, 65)),
             ((57, 64), None, 1, 1, 3, 1, None, (46, 70)), ((50, 78), 14, 0, 0, 1, 0, None, (43, 72))]


def nguoi_don(bang, sau):
    """Bảng đòn (cùng dạng dongtac_huong.DON) -> tư thế mặt trước hoặc lưng."""
    m, o = -1 if sau else 1, []
    for tay, w, phu, toi, sw, bu, kh in bang:
        tr = (-1, -bu * .3 * m, 1.4, bu * .42 * m) if not sau else (-1.4, bu * .42 * m, 1, -bu * .3 * m)
        o.append(dict(tay=tay, phu=phu or YEN['phu'], vk=w, bob=kh * .7 + (toi * .8 if not sau else -toi * .55), sway=sw * .35, hem=max(0, bu) * .28, feet=tr if bu > 0 else (0, 0, 0, 0), xf=(toi * 1.1 * m, 0, toi * .8 * m, *P0)))
    return o


def ngang_don(bang):
    o = []
    for h, a, l, sw, st, b, f, e in bang:
        o.append(dict(near=h, far=f or (60 - l * 1.6, 75), nel=e, lean=l, sway=sw, hem=max(0, st) * .5, feet=(-st * .8, 0, st, 0), bob=b) | (dict(ang=a) if a is not None else dict(co_vk=False)))
    return o


def bang(huong):
    """Mọi động tác cho một hướng; tên động tác như bộ dong-tac/, thêm nem, uong, tho, quy."""
    ngang, sau = huong == 'ngang', huong == 'len'
    m = -1 if sau else 1
    A = xh.ngang('kiem-khach') if ngang else dh.tat_ca('kiem-khach', sau)
    for q in A['dung']:
        q.update(ang=30) if ngang else q.update(YEN)
    di = di_map.bang(huong)['di']  # đi thong thả, vũ khí chúc xuống
    for q in di:
        q.update(dict(ang=34 + q['sway'] * 2) if ngang else dict(vk=(104, -44), tay=(17, q['tay'][1] * .5, 2)))
    A['di'] = di
    A['nem'] = ngang_don(NEM_NGANG) if ngang else nguoi_don(NEM, sau)
    # nuốt viên đan: tay kia đưa lên miệng, ngửa đầu, cả người gồng
    A['uong'] = []
    for t, r in ((0, 0), (.6, 0), (1, 0), (1, 1), (.4, 2), (0, 3)):
        if ngang:
            q = dict(near=(48.5, 80), far=lerp((60.5, 76), (65.4, 53), t), fel=lerp((58, 70), (66, 65), t), ang=30, bob=(0, 0, 0, -1, 3, 1)[(0, 1, 2, 3, 4, 5)[len(A['uong'])]], sway=-r, blink=r in (1, 2), lean=(-1 if r == 1 else .8 if r == 2 else 0))
        else:
            q = dict(YEN, phu=(15 - 9.6 * t, 11 * t, 35 * t), bob=(0, 0, 0, -1, 3, 1)[len(A['uong'])], sway=-r, blink=r in (1, 2))
        A['uong'].append(q)
    # đứng thở dốc sau loạt đòn: khom người, vai nhấp nhô, kiếm chống xuống
    A['tho'] = []
    for i in range(6):
        w = math.sin(i / 6 * math.tau)
        b = 4 + w * 1.4
        A['tho'].append(dict(near=(54, 80 + b), far=(62, 82 + b), nel=(45, 73 + b), ang=66, lean=3, bob=b, sway=2 + w, hem=2, feet=(-4, 0, 4, 0), blink=i in (3, 4), cui=2) if ngang else
                        dict(tay=(17, 5, -2), phu=(13, 7, 1), vk=(74, -70), bob=b, sway=w, hem=2, feet=(-2.4, 0, 2.4, 0), blink=i in (3, 4), cui=2, xf=(0, 0, 1.4 * m, *P0)))
    # quỳ gối: ba khung khuỵu xuống, ba khung giữ
    A['quy'] = []
    for i, (h, b) in enumerate(((0, 5), (9, 3), (17, 2), (15, 1), (15, 2), (15, 1.6))):
        ha = i >= 1
        q = dict(near=(55, 84 + b), far=(62, 84 + b), nel=(45, 74 + b), ang=20, lean=1 + min(i, 2) * .8, co_vk=i < 2) if ngang else dict(tay=(14, 6, -4), phu=(14, 6, -4), vk=(100, -40) if i < 2 else None)
        A['quy'].append(q | dict(bob=b, hem=2 + ha * 3, sway=(1, 2, 3, 0, 0, .6)[i], blink=i in (2, 4), quy=ha, cui=(0, 1, 2.4, 3, 3.4, 3)[i], xf=(0, 0, h, *P0), feet=(-2, 0, 2, 0)))
    return A


FPS = dict(xh.FPS, di=10, nem=13, uong=8, tho=7, quy=9, tan=10)
_CHUNG = ('dung', 'di', 'chay', 'trung')
BO = {'ho-ve-dao': (*_CHUNG, 'danh1', 'danh2', 'danh3', 'nga'), 'ho-ve-phi-tieu': (*_CHUNG, 'ne', 'nem', 'quy'), 'su-huynh': (*_CHUNG, 'ne', 'do', 'danh1', 'danh2', 'danh3', 'dam', 'uong', 'quy'), 'su-huynh-bac': (*_CHUNG, 'ne', 'do', 'danh1', 'danh2', 'danh3', 'dam', 'tho', 'quy')}
BO |= {k: ('dung', 'chay', 'ne', 'danh1', 'danh2', 'dam', 'trung', 'tan') for k in ts.LINH}
LAP = ('dung', 'di', 'chay', 'tho')
CHAM = dict(danh1=3, danh2=3, danh3=4, dam=3)
_HAT = np.random.default_rng(7).random((176, 208))


def tan(im, t, sang_):
    """Kiếm linh tan thành đốm sáng bay lên; t từ 0 tới 1."""
    p = np.asarray(im).copy()
    ys = np.mgrid[:176, :208][0]
    giu = _HAT + (ys - 40) / 104 * .9 > t * 1.9
    vien = (p[..., 3] > 0) & giu & (_HAT + (ys - 40) / 104 * .9 < t * 1.9 + .16)
    o = p.copy()
    o[~giu] = 0
    o[vien, :3] = sang_
    y, x = np.nonzero((p[..., 3] > 0) & ~giu & (_HAT % .09 < .012 * (1.15 - t)))
    len_ = ((_HAT[y, x] * 977) % 1 * 26 * t + 4).astype(int)
    ok = y - len_ > 1
    o[(y - len_)[ok], x[ok]] = (*sang_, 255)
    return Image.fromarray(o)


def khung(a):
    n, h = a
    d, A = {k: v for k, v in ts.NPC[n][2].items()} | dict(phai=n, toc_nguoi='nhan'), bang(h)
    d.setdefault('toc_mau', 'huyen')
    ve = lambda q: tb.ve_ngang(d, q) if h == 'ngang' else tb.ve(d, h == 'len', q)
    if n in ts.LINH and h != 'ngang':  # tay áo rộng: tay kia đưa ra sau, lên cao quá thì ống áo gấp thành góc
        for qs in A.values():
            for q in qs:
                u, v, z = q['phu']
                q['phu'] = (max(u, 15), max(-3, min(v, 8)), min(z, 5))
    o = {}
    for k in BO[n]:
        if k == 'tan':
            goc = ve(A['trung'][2]).image()
            m = tuple(int(ts.LINH[n][3][i:i + 2], 16) for i in (1, 3, 5))
            o[k] = [(tan(goc, i / 7, m), None) for i in range(8)]
        else:
            o[k] = [(s.image(), s.mui) for s in map(ve, A[k])]
    return o


def xuat(dich, ds):
    R = Path(dich) / 'npc-danh'
    R.mkdir(parents=True, exist_ok=True)
    f = R / 'npc-danh.json'
    J = json.loads(f.read_text()) if f.exists() else dict(ghi_chu='khung_trung: khung chạm đòn; tam_voi: đầu vũ khí cách chân bao nhiêu khi quay ngang; khung_phong, diem_phong: khung và chỗ phi tiêu rời tay; giu: các khung lặp lại khi giữ thế; hướng trái là lật của ngang',
                                                              khung=[208, 176], chan=[104, 144], npc={})
    viec = [(n, h) for n in ds for h in HUONG]
    with Pool(4) as p:
        D = dict(zip(viec, p.map(khung, viec, chunksize=1)))
    for n in ds:
        (R / n).mkdir(exist_ok=True)
        E = J['npc'][n] = dict(ten=ts.NPC[n][0], dong_tac={})
        for k in BO[n]:
            e = E['dong_tac'][k] = dict(fps=round(FPS[k] * (1.35 if n == 'su-huynh-bac' and k in (*CHAM, 'ne', 'chay') else 1)), so_khung=len(D[n, 'xuong'][k]), lap=k in LAP, huong={})
            if k in CHAM:
                e.update(khung_trung=CHAM[k], tam_voi=D[n, 'ngang'][k][CHAM[k]][0].getbbox()[2] - 104)
            if k == 'do':
                e.update(khung_giu=[1, 2], khung_bi_danh=3)
            if k == 'quy':
                e['giu'] = [3, 5]
            if k == 'nem':
                e.update(khung_phong=3, diem_phong={h: [round(v) for v in D[n, h][k][3][1]] for h in HUONG}, dan='phi-tieu-bay.png')
            for h in HUONG:
                fs = [q[0] for q in D[n, h][k]]
                for i, im in enumerate(fs):
                    b = im.getbbox() or (1, 1, 2, 2)
                    if b[0] == 0 or b[1] == 0 or b[2] == 208 or b[3] == 176:
                        print('chạm mép', n, k, h, i, b)
                sheet(fs).save(R / n / f'{k}-{h}.png')
                e['huong'][h] = f'{n}/{k}-{h}.png'
    if 'ho-ve-phi-tieu' in ds:
        s = tb.Hinh(40, 16, 0, 0)
        s.neo, s._than = None, lambda x, y: (x, y)
        ts.phi_tieu(s, 18, 8, 0)
        s.image().save(R / 'phi-tieu-bay.png')
    f.write_text(json.dumps(J, ensure_ascii=False, indent=1))
    return D


if __name__ == '__main__':
    xuat(sys.argv[1], sys.argv[2:] or list(BO))
