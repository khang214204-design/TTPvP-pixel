"""NPC tông môn và phường thị, vẽ theo hai ảnh mẫu Khang gửi (mau/npc-tong-mon, npc-phuong-thi). Mới có mặt trước, đứng thở.
python3 npc.py <thư mục>  ->  npc/<tên>.png (dải 6 khung 208x176, chân ở 104,144) và npc/npc.json. Người của cốt truyện ở npc_truyen.py."""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from scipy import ndimage
import ao_phai
import tuy_bien as tb
from ao_phai import BAC, DONG, G2, GO, KEM, NAU, NGOC, _q, net, tay_ngan, tua, tui
from nhanvat import OUT
from pix import dilate, erode, ramp, sheet

TRANG = ramp('#8d9ab4', '#b6c1d4', '#d9e0ec', '#eff3f8', '#ffffff')
XANH_NHAT = ramp('#5f86ad', '#86aace', '#abcbe4', '#cfe2f1')
XANH = ramp('#5a82ab', '#7ba3ca', '#97bcdc', '#b3d0e8')  # áo khoác xanh
LAM = ramp('#4a6d94', '#6b91b8', '#93b6d4', '#bcd4e8')
VAI = ramp('#8d8470', '#b0a78f', '#d0c8b2', '#e7e1cf', '#f6f2e6')  # vải mộc
QUAN_MOC = ramp('#766e5f', '#968d7b', '#b3aa97', '#ccc4b2')
XA_CAP = ramp('#8a8069', '#b1a68b', '#d2c8ae', '#ebe3cd')
DAT = ramp('#4b3f30', '#6b5b45', '#8b785c', '#a99475')
CHAM = ramp('#2c3a52', '#40526f', '#586c8b', '#7387a4', '#93a5bd')  # vải chàm cũ
NAU_XAM = ramp('#4a3f38', '#665850', '#84746a', '#a29186')
QUAN_NAU = ramp('#352b24', '#4d4036', '#67584b', '#827162')
GACH = ramp('#5e211c', '#833029', '#a5443a', '#bf5e50', '#d5806f')
VANG_DAT = ramp('#75501f', '#9b6f31', '#bd9049', '#d6ae6c')
DEN = ramp('#1d1c1f', '#2f2d31', '#444147', '#5b575e', '#77727a')
DA_BO = ramp('#3b2216', '#5a3522', '#7a4b31', '#976344', '#b27f5c')
HO_LO = ramp('#7a4a1c', '#a86e2c', '#cf964a', '#eec078')
AO = {  # áo, viền, lớp lót, đai và ủng
    'tap-dich': (VAI, LAM, VAI[2:], XA_CAP), 'ngoai-mon': (TRANG, XANH_NHAT, TRANG[2:], TRANG), 'chan-truyen': (TRANG, XANH_NHAT, TRANG[2:], TRANG),
    'truong-lao': (TRANG, LAM, TRANG[2:], LAM), 'tong-chu': (TRANG, XANH_NHAT, TRANG[2:], BAC), 'ban-rong': (CHAM, NAU_XAM, XA_CAP[1:], XA_CAP),
    'chu-tuu-quan': (GACH, VANG_DAT, XA_CAP[1:], NAU_XAM), 'tho-ren': (NAU_XAM, DA_BO, NAU_XAM, DA_BO), 'dau-gia': ao_phai.MAU['thuong-hoi'], 'tan-tu': (CHAM, NAU_XAM, XA_CAP[1:], XA_CAP)}
_c = dict(toc_nguoi='nhan', mat_kieu='thuong', mieng='mim', toc_mau='huyen', khong_that=True)
NPC = {  # mã: nhãn, khu, thiết kế
    'tap-dich': ('Tạp dịch', 'tông môn', dict(gioi='nam', tuoi='thieu', da='trang', mat='tron', trong='#5a4030', may='ngang', toc='bui-cao', mai='hai-ben', day='#8a98a6', tram='#5b4a3a', ao='vo', tay_xan=True, mep_tay=VAI[1:], quan=QUAN_MOC, dai=DAT, de='#7a5a34')),
    'ngoai-mon': ('Đệ tử ngoại môn', 'tông môn', dict(gioi='nu', tuoi='thanh', da='hong', mat='tron', trong='#5a4030', may='lieu', mieng='cuoi', toc='bui-cao', mai='hai-ben', day='#86aace', tram='#a87646', ao='vo', vat_dai=True, tay_gon=True, bao_tay=LAM, quan=ramp('#7f8ca2', '#a0adc0', '#bfc9d8', '#dbe2eb'), dai=LAM, de='#6b91b8')),
    'chan-truyen': ('Đệ tử chân truyền', 'tông môn', dict(gioi='nam', tuoi='thanh', da='trang', mat='trai-xoan', mat_kieu='phuong', trong='#3f6fb0', may='kiem', toc='quan', mai='hai-ben', day='#a0a9ba', ao='dai', ta_lien=True, tay_gon=True, bao_tay=BAC, dai=LAM)),
    'truong-lao': ('Trưởng lão', 'tông môn', dict(gioi='nu', tuoi='trung', da='trang', mat='trai-xoan', mat_kieu='sup', trong='#4a7ab0', may='lieu', mieng='son', toc='bui-cao', mai='hai-ben', day='#a0a9ba', tram='#dfe5ee', ao='dai', ta_lien=True, tay_rong=8.4, dai=LAM)),
    'tong-chu': ('Tông chủ', 'tông môn', dict(gioi='nam', tuoi='lao', da='trang', mat='dai', mat_kieu='sup', trong='#5a6a7a', may='xuoi', may_mau='#d6cec8', mieng='', toc='quan', toc_mau='bac', rau='ba-chom', day='#a0a9ba', ao='dai', ta_lien=True, tay_rong=8.8, dai=LAM)),
    'ban-rong': ('Người bán hàng rong', 'phường thị', dict(gioi='nam', tuoi='lao', da='ngam', mat='dai', mat_kieu='sup', trong='#4a3626', may='xuoi', may_mau='#d6cec8', mieng='', toc='bui-cao', toc_mau='bac', rau='ba-chom', day='#7a5a34', tram='#8a5a2c', ao='vo', rach=True, tay_xan=True, mep_tay=NAU_XAM, quan=QUAN_NAU, dai=DAT, de='#7a5a34')),
    'chu-tuu-quan': ('Chủ tửu quán', 'phường thị', dict(gioi='nu', tuoi='trung', dang=(1.2, 1.12, .95, 1.03, 0), da='hong', mat='tron', mat_kieu='nham', may='lieu', mieng='cuoi', ma='#ee9c90', toc='bui-cao', toc_mau='huyen', day='#3a8a86', tram='#a8623a', ao='dai', ta_lien=True, tay_xan=True, mep_tay=XA_CAP, dai=DEN)),
    'tho-ren': ('Thợ rèn', 'phường thị', dict(gioi='nam', tuoi='trung', dang=(1.22, 1.36, 1.09, 1.0, 0), da='ngam', mat='vuong', mat_kieu='hep', trong='#3a2a20', may='ram', mieng='', rau='quai-non', toc='bui-cao', toc_mau='huyen', day='#7a4b31', tram='#1f1c22', ao='vo', tay_tran=True, dung_rong=True, quan=QUAN_NAU, de='#241812')),
    'dau-gia': ('Người chủ trì đấu giá', 'phường thị', dict(gioi='nu', tuoi='thanh', da='trang', mat='trai-xoan', mat_kieu='dao-hoa', trong='#7a4a2c', may='lieu', mieng='son', toc='nua-bui', toc_mau='huyen', mai='hai-ben', day='#eccb72', tram='#f0cf6e', ao='dai', ta_lien=True, dai=DONG)),
    'tan-tu': ('Tán tu', 'phường thị', dict(gioi='nam', tuoi='thanh', da='ngam', mat='nhon', mat_kieu='phuong', trong='#6a5a2c', may='kiem', toc='duoi-ngua', toc_mau='huyen', mai='roi', day='#8b785c', ao='vo', rach=True, tay_gon=True, bao_tay=XA_CAP, mau_tay=ramp('#71654f', '#94866b', '#b3a588', '#cdc1a5'), quan=QUAN_NAU, dai=DAT, de='#5b3f26')),
}


def va(s, x, y, w, h, C, trong=None):
    """Miếng vá có đường khâu."""
    m = s.poly([(x - w, y - h + 1), (x + w, y - h), (x + w - 1, y + h), (x - w, y + h - 1)], False)
    m = m if trong is None else m & trong
    s.part(m, C, None, base=.6)
    net(s, [(x - w, y - h + 1), (x + w, y - h), (x + w - 1, y + h), (x - w, y + h - 1), (x - w, y - h + 1)], '#4d4036', .7, m)


def ngoc_tua(s, x, y, ln=8, mau=LAM):
    net(s, [(x, y - 6), (x, y)], '#6c7486', 1)
    s.part(s.ell(x, y, 2.6, 2.8), NGOC, OUT, base=.72, round_=1)
    tua(s, x, y + 3.4, ln, mau)


def ho_lo(s, x, y, k=1.):
    s.part(s.ell(x, y - 4.4 * k, 2.2 * k, 2.2 * k) | s.ell(x, y, 3.6 * k, 3.6 * k), HO_LO, OUT, base=.62, round_=1.4)


def bua(s, x, y):
    s.part(s.poly([(x - 1.9, y, 1), (x + 1.9, y, 1), (x + 1.9, y + 8, 1), (x - 1.9, y + 8, 1)], False), ramp('#b09258', '#d9bf84', '#f2e0b0'), OUT, base=.7)
    s.dots([(x, y + 2), (x - 1, y + 4), (x, y + 5), (x + .6, y + 6)], '#a5382c')


def xa_cap(s):
    """Dây quấn ống chân."""
    for x in (43, 55):
        for y in (107, 110, 113):
            net(s, [(x - 4, y), (x + 4, y + 1)], '#8a8069', .8)


def ta_ngoai(s, ins, C, vien, trong=5.4, day=106):
    """Áo khoác ngoài mở giữa: hai tà dài hai bên."""
    for g in G2:
        q = _q(g)
        m = s.poly(q((trong - 1.6, 77, 1), (13, 77, 1), (17, 96), (19, day, 1), (trong + 3, day + 1.6, 1), (trong + .8, 92)), False) & ins
        s.part(m, C, None, base=.62, folds=[(s.stroke(q((9, 82), (13, day)), 1.2), -.24, .5)])
        net(s, q((trong - 1, 78), (trong + 1.4, 92), (trong + 3.6, day), (19, day - 1.4)), vien, 1.5, ins)


def ta_giua(s, ins, C, vien, w=4.6, day=108):
    m = s.poly([(49 - w + .8, 77, 1), (49 + w - .8, 77, 1), (49 + w, day - 5, 1), (49, day, 1), (49 - w, day - 5, 1)], False) & ins
    s.part(m, C, None, base=.72)
    net(s, [(49 - w + 1, 78), (49 - w + .4, day - 5), (49, day - .6), (49 + w - .4, day - 5), (49 + w - 1, 78)], vien, 1.3, ins)


def dai_nguc(s, C, vien, w=4.4, x0=7.6):
    """Hai dải vạt áo khoác thẳng trước ngực."""
    for g in G2:
        q = _q(g)
        m = s.poly(q((x0 - 1, 52.6, 1), (13.4, 55), (13.6, 64), (10.6, 73, 1), (x0 - w * .4, 73, 1), (x0 + 1, 62)))
        s.part(m, C, OUT, base=.62)
        net(s, q((x0 + .2, 53.4), (x0 + 1.8, 62), (x0 - w * .2, 72)), vien, 1.2, erode(m))


# ---------- từng người: hoa_van là vạt dưới, phu_kien là đai và ngực, vai_ngoai đè lên tay ----------
def td_hv(s, d, ins, T):
    s.part(s.stroke([(43.6, 78), (42.4, 97)], 3) & ins, T, None, base=.6)


def td_pk(s, d):
    va(s, 43, 100, 2.6, 2.4, LAM)
    va(s, 55.6, 102, 2.4, 2, NAU_XAM)
    xa_cap(s)
    net(s, [(54, 78), (55, 88)], OUT, 3.2)
    net(s, [(54, 78), (55, 87.4)], '#8b785c', 1.6)
    tui(s, 59, 84, 4, DAT)


def td_vai(s, d):
    va(s, 38.6, 57.4, 2.6, 1.8, QUAN_MOC)


def nm_hv(s, d, ins, T):
    s.part(s.stroke([(45, 78), (43.4, 101)], 3) & ins, T, None, base=.62)


def nm_pk(s, d):
    for x in (43, 55):  # mũi ủng xanh
        s.part(s.poly([(x - 4.6, 116, 1), (x + 4.6, 116, 1), (x + 4.4, 119, 1), (x - 4.4, 119, 1)], False), XANH_NHAT, None, base=.6)
    net(s, [(40.4, 75.4), (57.6, 74.4)], '#4a6d94', .8)
    for a, ln in ((-1.4, 19), (2.4, 14)):
        s.part(s.stroke([(54, 76), (54 + a, 77 + ln)], 2.6, 3.6), LAM, OUT, base=.6)
    s.part(s.ell(54, 76, 2.6, 2.4), LAM, OUT, base=.72, round_=1)


def nm_vai(s, d):
    tay_ngan(s, TRANG, '#86aace', 0, -2)


def ct_hv(s, d, ins, T):
    ta_ngoai(s, ins, XANH, '#eff3f8', 5, 107)
    ta_giua(s, ins, TRANG, '#86aace', 5, 108)
    for x in (46.6, 51.4):  # sóng ở gấu
        s.fill(s.stroke([(x - 1.6, 103), (x, 100.6), (x + 1.4, 102)], .9) & ins, '#86aace')


def ct_pk(s, d):
    dai_nguc(s, XANH, '#eff3f8', 6, 6.2)
    s.part(s.poly([(45.6, 75.8), (49, 73), (52.4, 75.8), (49, 78.6)], False), BAC, OUT, base=.72)
    ngoc_tua(s, 57.4, 87, 9)


def ct_vai(s, d):
    tay_ngan(s, TRANG, '#86aace')
    for g in G2:
        m = s.poly(_q(g)((6.4, 53, 1), (13, 52.4), (19.6, 55, 1), (19.4, 59.4, 1), (13, 60), (8.4, 60)))
        s.part(m, XANH, OUT, base=.66)


def tl_hv(s, d, ins, T):
    ta_ngoai(s, ins, TRANG, '#6b91b8', 6.4, 107)
    ta_giua(s, ins, XANH, '#eff3f8', 5.4, 109)
    for g in G2:
        net(s, _q(g)((1, 104), (3, 100), (1.4, 96)), '#eff3f8', .9, ins)


def tl_pk(s, d):
    dai_nguc(s, LAM, '#cfe2f1', 3, 6.6)
    s.part(s.ell(49, 75.8, 3.4, 2.6), BAC, OUT, base=.72, round_=1)
    net(s, [(42.6, 79), (45, 84), (49, 86), (53, 84), (55.4, 79)], '#6c7486', 1)
    ngoc_tua(s, 49, 88, 11, BAC)


def tl_dau(s, d):
    s.part(s.poly([(44, 21.6, 1), (45, 16.4), (49, 13.6, 1), (53, 16.4), (54, 21.6, 1), (49, 23.4)]), BAC, OUT, base=.66)
    s.dots([(48.6, 18), (49.4, 19)], '#3f72ac')
    for g in G2:
        net(s, _q(g)((13.6, 47), (13.6, 51)), '#dfe5ee', 1.3)
    net(s, [(60.4, 18), (60.4, 28)], '#dfe5ee', 1.3)  # trâm rủ
    s.dots([(60, 29), (60, 30)], '#6b91b8')


def tc_sau(s, d):
    s.dau = s.toc = True  # tóc bạc xoã sau lưng
    s.part(s.poly([(34, 36), (64, 36), (66.6, 54), (66, 64), (63, 73, 1), (35, 73, 1), (32, 64), (31.4, 54)]), tb.TOC['bac'], '#5b5058', base=.42)
    s.dau = s.toc = False


def tc_hv(s, d, ins, T):
    ta_ngoai(s, ins, TRANG, '#86aace', 6, 109)
    ta_giua(s, ins, XANH_NHAT, '#eff3f8', 5.4, 110)
    for g in G2:
        net(s, _q(g)((11, 106), (14.6, 102), (12, 98)), '#86aace', 1, ins)
        net(s, _q(g)((1, 105), (3, 100), (1.2, 95)), '#eff3f8', .9, ins)


def tc_pk(s, d):
    dai_nguc(s, TRANG, '#86aace')
    s.part(s.ell(49, 75.8, 3.8, 3), BAC, OUT, base=.74, round_=1)
    net(s, [(42, 79), (45, 84), (49, 85.4), (53, 84), (56, 79)], '#3a7f66', 1.1)
    for x in (41, 57):
        ngoc_tua(s, x, 85, 7)
    ngoc_tua(s, 49, 88, 11)


def tc_vai(s, d):
    for g in G2:  # vai áo cứng vểnh lên
        q = _q(g)
        m = s.poly(q((6, 52.6, 1), (13, 52), (23.4, 52.4, 1), (21, 60.6, 1), (14, 61.6), (8, 60.6, 1)), False)
        s.part(m, TRANG, OUT, base=.72)
        net(s, q((22.6, 53), (20.4, 60)), '#86aace', 2, erode(m))
        net(s, q((10, 58.6), (13, 55.4), (16.6, 57.6)), '#86aace', 1, erode(m))
        s.part(s.poly(q((9, 58.6), (11.4, 61), (9, 63.4), (6.6, 61)), False), BAC, OUT, base=.74)
        tua(s, 49 + g * 9, 63.6, 6, LAM)
    s.dau = True
    for g in G2:  # hai lọn tóc bạc dài trước ngực
        m = s.stroke(_q(g)((13.2, 40), (12.4, 52), (10.6, 65)), 3, 1.2)
        s.fill(dilate(m), '#5b5058')
        s.part(m, tb.TOC['bac'], None, base=.68)
    s.dau = False


def tc_dau(s, d):  # mão bạc cao
    s.part(s.poly([(43.4, 20, 1), (42.6, 6.4, 1), (46, 8.4, 1), (49, 5.6, 1), (52, 8.4, 1), (55.4, 6.4, 1), (54.6, 20, 1)], False), BAC, OUT, base=.66, folds=[(s.stroke([(x, 9), (x, 18)], 1), -.22, 0) for x in (46.4, 51.6)])
    s.part(s.poly([(42.6, 17, 1), (49, 14.4, 1), (55.4, 17, 1), (54.6, 22.4, 1), (49, 23.8), (43.4, 22.4, 1)], False), BAC, OUT, base=.56)
    s.dots([(48.6, 18), (49.4, 18), (49, 19), (49, 17)], '#3f72ac')
    net(s, [(35, 19.4), (63, 19.4)], '#6c7486', 1)


def br_sau(s, d):  # nón tre sau lưng
    m = s.ell(41, 66, 19, 18)
    s.part(m, ramp('#6e5628', '#94763a', '#b99a55', '#d9bf7e'), OUT, base=.6, round_=4)
    e = erode(m)
    for r in (15, 10.6):
        v = s.ell(41, 66, r, r * .95)
        s.fill(v & ~erode(v) & e, '#94763a')
    for a in range(0, 180, 30):
        c, h = math.cos(math.radians(a)) * 18, math.sin(math.radians(a)) * 17
        s.fill(s.stroke([(41 - c, 66 - h), (41 + c, 66 + h)], .8) & e, '#94763a')


def br_hv(s, d, ins, T):
    va(s, 55, 91, 2.6, 2.4, QUAN_NAU, ins)


def br_pk(s, d):
    for a, b in (((39, 55), (58, 74)), ((59, 55), (40, 74))):  # dây thừng chéo ngực
        net(s, [a, b], OUT, 3.2)
        net(s, [a, b], '#c9a56a', 1.5)
    for x, y in ((42.6, 58.6), (55.4, 58.6), (49, 65.6)):
        bua(s, x, y)
    s.part(s.poly([(36, 78), (43.4, 78), (44, 89), (40, 91.4), (35.4, 89)]), DAT, OUT, base=.66)  # túi vải bên hông
    net(s, [(36, 82), (43.4, 82)], '#4b3f30', 1)
    bua(s, 47.4, 80)
    s.part(s.poly([(51, 80), (53.6, 80), (53.6, 89), (51, 89)], False), ramp('#7a6a2c', '#a8964a', '#cfc07c'), OUT, base=.66)
    ho_lo(s, 57, 86, .8)
    ho_lo(s, 61, 87.6)
    va(s, 55.6, 102, 2.4, 2.2, NAU_XAM)
    xa_cap(s)


def br_vai(s, d):
    va(s, 37.6, 57, 3, 2, NAU_XAM)
    va(s, 61, 57, 2.6, 1.8, NAU_XAM)


def tq_hv(s, d, ins, T):
    s.part(s.stroke([(30, 107), (49, 109.6), (68, 107)], 1.4) & ins, VANG_DAT, None, base=.5)
    m = s.poly([(39, 78, 1), (59, 78, 1), (62.4, 103, 1), (49, 105.6), (35.6, 103, 1)]) & ins  # tạp dề đen
    s.part(m, DEN, None, base=.62, folds=[(s.stroke([(x, 82), (49 + (x - 49) * 1.4, 102)], 1.2), -.2, .5) for x in (44, 54)])
    s.fill(m & ~erode(m), OUT)


def tq_pk(s, d):
    s.part(s.poly([(38.6, 77.4, 1), (44, 77.4, 1), (43.4, 94, 1), (37.6, 93, 1)], False), ramp('#a89c84', '#cfc4ac', '#ece4d2', '#fbf7ec'), OUT, base=.68)  # khăn vắt
    net(s, [(38, 90.4), (43.4, 91.4)], '#7d8ca0', .9)
    for a in (-2.4, 2.4):
        s.part(s.stroke([(49, 77), (49 + a, 90)], 2, 2.8), DEN, OUT, base=.7)
    s.part(s.ell(49, 76, 2.8, 2), DEN, OUT, base=.75, round_=1)
    net(s, [(55, 79), (55, 83)], '#7a5a34', 1)
    v = s.ell(55, 85, 2.6, 2.6)
    s.fill(v & ~erode(v), '#d6ae4c')
    for x in (53.6, 55, 56.4):
        net(s, [(x, 87.4), (x + (x - 55) * .3, 91)], '#d6ae4c', 1)
    tui(s, 60, 84, 3.4, XA_CAP)


def tq_dau(s, d):
    s.part(s.stroke([(41, 21.6), (49, 24), (57, 21.6)], 2.8), ramp('#24615e', '#3a8a86', '#66b4a8'), OUT, base=.62)
    s.dots([(45, 22), (49, 23), (53, 22)], '#e08a4a')


def tr_pk(s, d):
    m = s.poly([(42, 60, 1), (56, 60, 1), (59.6, 74), (61, 97, 1), (49, 100), (37, 97, 1), (38.4, 74)])  # tạp dề da
    s.part(m, DA_BO, OUT, base=.58, folds=[(s.stroke([(45, 82), (43, 95)], 1.2), -.2, .6), (s.stroke([(54, 82), (56, 95)], 1.2), -.16, .6)])
    for g in G2:
        net(s, _q(g)((6, 61), (8, 53)), OUT, 3.2)
        net(s, _q(g)((6, 61), (8, 53)), '#5a3522', 1.8)
        s.dots([(49 + g * 6 - (g < 0), 61)], '#c9ccd2')
    net(s, [(44.4, 63.6), (53.6, 63.6), (53.6, 69), (44.4, 69), (44.4, 63.6)], '#3b2216', .9)
    s.part(s.poly([(38, 74), (60, 74), (60, 78.4), (38, 78.4)], False), DA_BO, OUT, base=.42)
    s.part(s.poly([(46.6, 73.4), (51.4, 73.4), (51.4, 79), (46.6, 79)], False), BAC, OUT, base=.6)
    s.dots([(49, 76), (48.4, 76)], '#3b2216')
    tui(s, 41, 84, 3.8, DA_BO)
    for a, b in (((55, 79), (58.6, 93)), ((58.6, 79), (55.4, 93))):  # kìm
        net(s, [a, b], OUT, 2.6)
        net(s, [a, b], '#8b91a0', 1.1)


def tr_vai(s, d):
    for g in G2:  # vai áo rách
        q = _q(g)
        s.part(s.poly(q((7.4, 53, 1), (13, 52), (18.6, 54, 1), (17.6, 57, 1), (19.4, 60, 1), (16, 59.6, 1), (15.4, 63.6, 1), (12.4, 60.6, 1), (10, 63, 1), (9, 58)), False), NAU_XAM, OUT, base=.64)


def dg_hv(s, d, ins, T):
    ao_phai.RIENG.pop('dau-gia')
    ao_phai.hoa_van(s, d | dict(phai='thuong-hoi'), ins, T)
    ao_phai.RIENG['dau-gia'] = VE['dau-gia']
    m = ins & s.poly([(28, 105.6), (43, 107.4), (49, 109), (55, 107.4), (70, 105.6), (70, 118), (28, 118)], False)  # váy lót vàng
    s.part(m, DONG, None, base=.6, folds=[(s.stroke([(x, 106), (x + (x - 49) * .1, 114)], 1), -.22, .4) for x in (37, 43, 49, 55, 61)])


def dg_pk(s, d):
    for g in G2:
        q = _q(g)
        m = s.stroke(q((7.6, 52.6), (8.4, 62), (7.6, 72.4)), 3.6)
        s.fill(dilate(m), OUT)
        s.part(m, DONG, None, base=.6)
    s.part(s.poly([(45.4, 75.8), (49, 73), (52.6, 75.8), (49, 78.6)], False), ramp('#8f6420', '#f0cf6e', '#fff0b8'), OUT, base=.72)
    s.part(s.ell(46.6, 84, 2, 2), NGOC, OUT, base=.72, round_=1)
    tua(s, 46.6, 87, 10, DONG[:3])
    s.part(s.poly([(56.4, 81), (59.6, 83), (59.6, 87.4), (56.4, 89.4), (53.2, 87.4), (53.2, 83)], False), DONG, OUT, base=.66)
    tua(s, 56.4, 90, 7, DONG[:3])


def dg_vai(s, d):
    for g in G2:
        q = _q(g)
        m = s.poly(q((8, 53, 1), (13, 52), (20.6, 53, 1), (18.8, 62, 1), (13.6, 61.6), (9, 60)), False)
        s.part(m, AO['dau-gia'][0], OUT, base=.7)
        net(s, q((19.8, 53.6), (18, 61.4)), '#eccb72', 1.8, erode(m))
        net(s, q((10.6, 58), (13, 55), (15.4, 57.6), (13.4, 58.8)), '#bf9234', 1, erode(m))


def dg_dau(s, d):
    s.part(s.poly([(43, 22, 1), (43.6, 17.4), (46.6, 19), (49, 14, 1), (51.4, 19), (54.4, 17.4), (55, 22, 1), (49, 23.8)]), DONG, OUT, base=.7)
    for g in G2:
        net(s, _q(g)((8, 22.8), (17.6, 21)), OUT, 2.6)
        net(s, _q(g)((8, 22.6), (17, 21)), '#f0cf6e', 1.1)
        net(s, _q(g)((17, 22), (17, 30)), '#d6ae4c', .9)
        s.dots([(49 + g * 17, 31), (49 + g * 13.4, 50)], '#fff0b8')


def tt_hv(s, d, ins, T):
    va(s, 42, 90, 2.4, 2.2, NAU_XAM, ins)
    va(s, 55, 87, 2.2, 2, DAT, ins)


def tt_pk(s, d):
    net(s, [(40, 56), (58, 75)], OUT, 2.8)
    net(s, [(40, 56), (58, 75)], '#a88a5a', 1.3)
    va(s, 53.4, 66, 1.9, 1.7, NAU_XAM)
    for a, ln in ((-1, 14), (1.6, 11)):
        s.part(s.stroke([(43, 77), (43 + a, 78 + ln)], 2, 2.8), DAT, OUT, base=.66)
    ho_lo(s, 58, 87, 1.2)
    va(s, 58.4, 87.6, 1.5, 1.3, QUAN_MOC)
    va(s, 43, 100.6, 2.4, 2.2, GACH[1:4])
    va(s, 55.6, 101, 2.4, 2, NAU_XAM)
    xa_cap(s)


def tt_vai(s, d):
    tay_ngan(s, CHAM, None, -1, -4, True)
    m = s.poly([(37.4, 52), (43, 49.4), (49, 51), (55, 49.4), (60.6, 52), (64, 59, 1), (58, 59.4), (53, 63.4, 1), (49, 61), (43, 62), (36, 66, 1), (34, 60)])  # khăn quàng rách
    s.part(m, DAT, OUT, base=.64, folds=[(s.stroke(P, 1.3), a, .5) for P, a in (([(38, 55), (48, 58.6), (59, 54.6)], -.28), ([(37, 59), (47, 61), (57, 58)], -.2), ([(41, 52.4), (49, 55), (57, 52)], .16))])


VE = {
    'tap-dich': dict(hoa_van=td_hv, phu_kien=td_pk, vai_ngoai=td_vai), 'ngoai-mon': dict(hoa_van=nm_hv, phu_kien=nm_pk, vai_ngoai=nm_vai), 'chan-truyen': dict(hoa_van=ct_hv, phu_kien=ct_pk, vai_ngoai=ct_vai),
    'truong-lao': dict(hoa_van=tl_hv, phu_kien=tl_pk, tren_dau=tl_dau), 'tong-chu': dict(sau_chan=tc_sau, hoa_van=tc_hv, phu_kien=tc_pk, vai_ngoai=tc_vai, tren_dau=tc_dau),
    'ban-rong': dict(sau_chan=br_sau, hoa_van=br_hv, phu_kien=br_pk, vai_ngoai=br_vai), 'chu-tuu-quan': dict(hoa_van=tq_hv, phu_kien=tq_pk, tren_dau=tq_dau), 'tho-ren': dict(phu_kien=tr_pk, vai_ngoai=tr_vai),
    'dau-gia': dict(hoa_van=dg_hv, phu_kien=dg_pk, vai_ngoai=dg_vai, tren_dau=dg_dau), 'tan-tu': dict(hoa_van=tt_hv, phu_kien=tt_pk, vai_ngoai=tt_vai),
}
ao_phai.MAU.update(AO)
ao_phai.RIENG.update(VE)
tb.P5.update(AO)
FPS = 5


def bit_tran(s, da):
    """Khe trống nhỏ giữa chân tóc và trán người già: tô màu da."""
    a = np.s_[45:82, 97:111]
    lb, k = ndimage.label(s.px[..., 3] == 0)
    for i in set(np.unique(lb[a])) - {0}:
        if (lb == i).sum() < 9:
            s.px[lb == i] = (*(int(v) for v in da[1]), 255)


def khung(n):
    """Sáu khung đứng thở, có một khung chớp mắt."""
    d = _c | dict(phai=n) | NPC[n][2]
    r = d.get('tay_dat') or (15 if d['ao'] == 'vo' else 15.6, 0, 0)
    o = []
    for i in range(6):
        t = i / 6 * math.tau
        s = tb.ve(d, False, dict(bob=round(.5 - .5 * math.cos(t)), sway=math.sin(t - .8), blink=i == 4 and d['mat_kieu'] != 'nham', tay=r, phu=d.get('phu_dat') or r, vk=d.get('cam')))
        bit_tran(s, tb.DA[d['da']])
        o.append(s.image())
    return o


def lam(ds=None):
    ds = list(ds or NPC)
    with Pool(4) as p:
        return dict(zip(ds, p.map(khung, ds, chunksize=1)))


def xuat(dich, ds):
    """Ghi dải hình của ds vào <đích>/npc, cập nhật npc.json, giữ nguyên người khác đã có trong đó."""
    R = Path(dich) / 'npc'
    R.mkdir(parents=True, exist_ok=True)
    f = R / 'npc.json'
    J = dict(khung=[208, 176], chan=[104, 144], fps=FPS, npc=json.loads(f.read_text())['npc'] if f.exists() else {})
    for n, fs in lam(ds).items():
        b = fs[0].getbbox()
        assert b[0] > 0 and b[1] > 0 and b[2] < 208 and b[3] < 176, (n, b)
        sheet(fs).save(R / f'{n}.png')
        J['npc'][n] = dict(ten=NPC[n][0], khu=NPC[n][1], so_khung=len(fs), hinh=f'{n}.png', tranh=f'tranh/{n}.webp')
    f.write_text(json.dumps(J, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    xuat(sys.argv[1], NPC)
