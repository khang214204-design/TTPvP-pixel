"""Nhân vật cốt truyện chương 1, vẽ theo hai ảnh mẫu Khang gửi (mau/cot-truyen-1, cot-truyen-2). Mới có mặt trước, đứng thở.
python3 npc_truyen.py <thư mục>  ->  ghi thêm vào npc/ và npc/npc.json. Đương Khang ở duong_khang.py."""
import sys
import numpy as np
import ao_phai
import npc
import tuy_bien as tb
from ao_phai import G2, NAU, _q, net, tay_ngan, tui
from nhanvat import OUT
from npc import DA_BO, DAT, DEN, NAU_XAM, QUAN_NAU, XA_CAP, ho_lo, va, xa_cap
from pix import dilate, erode, ramp

REU = ramp('#4d564b', '#667064', '#808b7c', '#99a393', '#b2bbab')  # áo đại phu
REU_DAM = ramp('#363d3a', '#4a534e', '#5f6963', '#78827b')
LAM_CU = ramp('#2f3f57', '#42566f', '#576d89', '#6f86a2', '#8b9fb8')  # vải lam cũ
LAM_DAM = ramp('#232e42', '#313f56', '#43536c', '#5a6a83')
KAKI = ramp('#6d5839', '#8f764f', '#b0956a', '#c8b087', '#dcc8a4')
KAKI_DAM = ramp('#574629', '#75603f', '#937b55', '#ad956d')
KEM_VAI = ramp('#9a8c70', '#beb092', '#dcd0b4', '#efe6d0')
DO = ramp('#5c1a18', '#862a25', '#ab3d34', '#c95a4c')
NAU_AO = ramp('#3a2b22', '#523e32', '#6c5444', '#866c59', '#a08672')
NAU_DAM = ramp('#241a15', '#362821', '#4a3930', '#614c40')
NAU_RUONG = ramp('#49382a', '#67503c', '#866b51', '#a18568', '#b99e80')
QUAN_XAM = ramp('#4e443a', '#6b5f52', '#887a6a', '#a39584')
ROM = ramp('#7c5f2c', '#a3823f', '#c9a75c', '#e2c884', '#f3e2ac')
DA_NGAM = tb.DA['ngam']
tb.DA['nhot'] = ramp('#96766a', '#bd9c8c', '#ddc2b0', '#f0ddcf')  # da tái nhăn của người già đi sau một đêm
BAC_TOC, DEN_TOC = tb.TOC['bac'], tb.TOC['huyen']

AO = {  # áo, viền, lớp lót, đai và ủng
    'khuong-bach-nien': (REU, REU_DAM, KEM_VAI, XA_CAP), 'to-van-nuong': (LAM_CU, LAM_DAM, KEM_VAI, NAU), 'luc-tieu-man': (KAKI, KAKI_DAM, KAKI, XA_CAP),
    'luc-tieu-man-gia': (KAKI, KAKI_DAM, KAKI, XA_CAP), 'chu-thu-dien': (NAU_AO, NAU_DAM, KEM_VAI, NAU_DAM), 'ong-giu-ruong': (NAU_RUONG, NAU_XAM, NAU_RUONG, DA_NGAM)}
_KBN = dict(gioi='nam', tuoi='lao', dang=(1.02, .98, .97, .97, 4), da='hong', mat='dai', mat_kieu='sup', trong='#4a3a30', may='xuoi', may_mau='#f3f1f2', mieng='', toc='bui-cao', toc_mau='bac', day='#6a6258', tram='#a8743e', ao='vo', vat_dai=True, quan=QUAN_NAU, dai=QUAN_XAM, de='#6a5442', tay_dat=(8, -13, 6))
_NHAN = ('Khương Bách Niên', 'Khương Bách Niên, một lọn tóc đen', 'Khương Bách Niên, vài lọn tóc đen', 'Khương Bách Niên, tóc đen quá nửa')
NPC = {f'khuong-bach-nien{"-%d" % i if i else ""}': (t, 'cốt truyện', _KBN | dict(phai='khuong-bach-nien', toc_den=i) | (dict(may_mau='#85808a') if i == 3 else {})) for i, t in enumerate(_NHAN)} | {
    'to-van-nuong': ('Tô Vân Nương', 'cốt truyện', dict(gioi='nu', tuoi='trung', da='hong', mat='trai-xoan', mat_kieu='thuong', may='lieu', mieng='', toc='thap', ao='dai', ta_lien=True, tay_xan=True, mep_tay=ramp('#5f6b7c', '#7d899a', '#9ba6b4', '#b9c2cc'), dai=KEM_VAI)),
    'luc-tieu-man': ('Lục Tiểu Mãn', 'cốt truyện', dict(gioi='nam', tuoi='thieu', da='hong', mat='tron', mat_kieu='tron', trong='#3a3034', may='kiem', mieng='', toc='ngua-ngan', mai='roi', day='#a87646', ao='vo', tay_tran=True, dung_rong=True, quan=QUAN_XAM, dai=DO, de='#5b4632')),
    'luc-tieu-man-gia': ('Lục Tiểu Mãn, già đi sau một đêm', 'cốt truyện', dict(gioi='nam', tuoi='lao', dang=(.84, .8, .78, .97, 7), da='nhot', mat='dai', mat_kieu='sup', trong='#3a3034', may='xuoi', may_mau='#ece8ea', mieng='', toc='ngua-ngan', toc_mau='bac', day='#6a6258', ao='vo', rach=True, tay_tran=True, dung_rong=True, quan=QUAN_XAM, dai=DO, de='#5b4632', tay_dat=(14, 3, -3))),
    'chu-thu-dien': ('Chu Thủ Điền', 'cốt truyện', dict(gioi='nam', tuoi='trung', dang=(1.14, 1.24, 1.1, .99, 0), da='trang', mat='vuong', mat_kieu='hep', trong='#3a2f2a', may='kiem', may_mau='#4a444a', mieng='', toc='bui-cao', toc_mau='muoi', day='#4a3930', tram='#a8743e', ao='vo', vat_dai=True, quan=DEN, dai=NAU_DAM, de='#1c1512')),
    'ong-giu-ruong': ('Ông giữ ruộng', 'cốt truyện', dict(gioi='nam', tuoi='lao', da='ngam', mat='dai', mat_kieu='sup', trong='#3a2a20', may='xuoi', may_mau='#8f8a8a', mieng='', toc='dinh', toc_mau='muoi', ao='vo', tay_xan=True, mep_tay=KAKI, quan=ramp('#2f261f', '#463a30', '#5f5043', '#786757'), dai=KAKI_DAM, de='#b08a4c')),
}


def sang(rp, i):
    return tuple(int(v) for v in rp[i])


def that_dai(s, x, C, a, b):
    """Nút đai và hai dải buông; a, b là (lệch ngang, dài)."""
    for dx, ln in (a, b):
        s.part(s.stroke([(x, 77), (x + dx * .5, 77 + ln * .5), (x + dx, 77 + ln)], 2.4, 3.6), C, OUT, base=.6)
    s.part(s.ell(x, 76.4, 2.9, 2.5), C, OUT, base=.74, round_=1)


# ---------- Khương Bách Niên ----------
def kb_hv(s, d, ins, T):
    net(s, [(45.4, 80), (44.4, 100)], sang(REU_DAM, 1), 1.1, ins)
    va(s, 57, 95, 2.2, 1.6, REU_DAM, ins)


def kb_pk(s, d):
    xa_cap(s)
    that_dai(s, 50, QUAN_XAM, (-2.2, 20), (1.6, 14))
    net(s, [(40, 78), (39.6, 82)], sang(DAT, 1), 1.2)
    s.part(s.poly([(37.6, 82), (41.6, 82), (43.6, 89), (42, 93.4), (37, 93.4), (35.6, 89)]), KAKI, OUT, base=.62)  # túi thuốc vải
    s.part(s.poly([(37, 79.6), (42.2, 79.6), (41, 82.6), (38.2, 82.6)]), KAKI, OUT, base=.72)
    net(s, [(37.8, 82.8), (41.4, 82.8)], sang(DAT, 0), 1.1)
    for y, k in ((83.4, 2.7), (89.4, 4.2)):  # hồ lô
        s.part(s.ell(60, y, k, k), npc.HO_LO, OUT, base=.62, round_=1.4)
    net(s, [(60, 78.6), (60, 80.4)], '#7a4a1c', 1.2)


def kb_dau(s, d):
    k = d.get('toc_den', 0)
    s.toc = True
    r = s.poly([(43.4, 52.6), (46, 50.4), (49, 50), (52, 50.4), (54.6, 52.6), (54.8, 58), (53, 66), (49.6, 76, 1), (46.4, 67), (43.4, 59)])  # râu dài nhọn
    s.part(r, BAC_TOC, '#5b5058', base=.7, folds=[(s.stroke([(46.6, 57), (48.4, 70)], .9), -.22, 0), (s.stroke([(51.6, 57), (50.4, 69)], .9), -.22, 0)])
    s.fill(s.stroke([(47.6, 52.8), (50.4, 52.8)], 1), '#a4655a')
    for g in G2:
        P = _q(g)((.4, 50), (3.4, 50.4), (5.6, 53), (6.2, 58.6))
        s.fill(s.stroke(P, 3.2, 1.2), '#5b5058')
        s.fill(s.stroke(P, 2, 1.1), sang(BAC_TOC, 3))
    if k:
        nhuom(s, k)
    s.toc = False


def nhuom(s, k):
    """Tóc bạc hoá đen: 1 là một lọn, 2 là vài lọn, 3 là quá nửa (chừa vài sợi bạc)."""
    n = lambda P, w=2.6, w2=1.4: s.stroke(P, w, w2)
    m = n([(41.6, 33), (44, 27), (47.6, 22)], 4, 2.4)
    if k == 2:
        for P in ([(35, 43), (36, 33), (42, 25)], [(56.6, 32), (54, 27), (51, 23)], [(63, 42), (62, 33), (57, 26)], [(45.6, 20), (46.4, 14)], [(52.4, 20), (51.6, 14)], [(45.4, 55), (46.6, 63), (48.6, 72)], [(53.4, 56), (52.6, 64)]):
            m = m | n(P, 2.1, 1.4)
    if k == 3:
        m = np.ones_like(m)
        for P in ([(38.6, 38), (40.6, 31), (45.6, 25)], [(59, 37), (56.6, 30.6), (52, 25)], [(49, 21), (49, 14)], [(49.4, 58), (49.6, 74)], [(51.8, 60), (50.8, 70)]):
            m = m & ~n(P, 1.9, 1.5)
    for i, c in enumerate(BAC_TOC):
        s.px[(s.px[..., :3] == c.astype(np.uint8)).all(-1) & m, :3] = sang(DEN_TOC, (0, 1, 2, 2, 3)[i])
    if k == 3:
        s.px[(s.px[..., :3] == (0x5b, 0x50, 0x58)).all(-1), :3] = (0x22, 0x1c, 0x24)


# ---------- Tô Vân Nương ----------
def tv_sau(s, d):
    s.dau = s.toc = True  # búi thấp lệch bên trái, sau gáy
    s.part(s.ell(33.4, 49.6, 7, 6.6), DEN_TOC, OUT, base=.56, folds=[(s.stroke([(28, 50), (33, 45.8), (38, 49)], 1), -.26, .5)])
    s.dau = s.toc = False


def tv_hv(s, d, ins, T):
    va(s, 60.6, 106, 2.8, 2.6, NAU_XAM, ins)
    m = s.poly([(40, 78, 1), (58, 78, 1), (61, 102, 1), (55, 104), (45, 104.4), (37, 102.4, 1)]) & ins  # tạp dề
    s.part(m, KEM_VAI, None, base=.68, folds=[(s.stroke([(x, 82), (49 + (x - 49) * 1.4, 102)], 1.1), -.2, .5) for x in (45, 53)])
    s.fill(m & ~erode(m), OUT)
    va(s, 44, 90, 2.8, 2.8, ramp('#8d8270', '#aa9f8b', '#c3b9a4'), m)


def tv_pk(s, d):
    for g in G2:
        s.part(s.stroke([(55, 76.4), (55 + g * 3.4, 74.6), (55 + g * 4, 77.6), (55, 76.8)], 1.8), KEM_VAI, OUT, base=.74, round_=1)
    that_dai(s, 55, KEM_VAI, (-1.4, 15), (2, 12))
    va(s, 55.6, 60, 1.6, 1.5, LAM_DAM)


def tv_vai(s, d):
    va(s, 38.6, 57, 2.6, 2, ramp('#5f6b7c', '#7d899a', '#9ba6b4'))
    va(s, 59.6, 57, 2.2, 1.8, LAM_DAM)


def tv_dau(s, d):
    net(s, [(40, 28), (36.4, 34), (35.4, 40)], sang(BAC_TOC, 1), .9)
    net(s, [(58.6, 28), (61.6, 33)], sang(BAC_TOC, 0), .8)
    net(s, [(46.8, 50), (49, 50.8), (51.2, 50)], '#a8504a', 1)


# ---------- Lục Tiểu Mãn ----------
def lm_chan(s, d):
    xa_cap(s)
    for x in (41, 57):  # ống quần túm dưới gối
        s.part(s.poly([(x - 6, 98), (x + 6, 98), (x + 6.6, 102.6), (x + 4.6, 105), (x - 4.6, 105), (x - 6.6, 102.6)]), QUAN_XAM, OUT, base=.56, folds=[(s.stroke([(x + a, 100), (x + a * .8, 105)], .9), -.24, .4) for a in (-3, 0, 3)])
        net(s, [(x + (5 if x > 49 else -5), 105), (x + (7 if x > 49 else -7), 108)], sang(XA_CAP, 2), 1)


def lm_pk(s, d):
    lm_chan(s, d)
    that_dai(s, 55, DO, (-1.6, 22), (2.4, 19))


def tay_coc(s, dai=0., rach=False):
    """Tay áo cộc rộng phủ kín vai trần."""
    for g in G2:
        q = _q(g)
        m = s.poly(q((4.4, 54.6, 1), (12, 53.4), (17.4, 57.6), (21.6, 67 + dai, 1), (15, 68.6 + dai), (6, 68 + dai, 1)))
        if rach:
            for x in (8, 11.4, 15, 18.6):
                m = m & ~s.poly(q((x - 1.3, 72 + dai), (x + 1.3, 72 + dai), (x + .3, 65 + dai + x % 2)), False)
        s.part(m, KAKI, OUT, base=.62, folds=[(s.stroke(q((11, 57), (14, 62), (14, 68 + dai)), 1.2), -.22, .6)])
        if not rach:  # gấu xắn
            s.part(s.stroke(q((6.4, 66.6), (13.6, 67.4), (20.6, 65.4)), 3.4), KAKI, OUT, base=.76, round_=1.4)


def duoi_toc(s, d):
    """Đuôi ngựa ngắn, đuôi chỉa."""
    rp, ln = (BAC_TOC, '#5b5058') if d['toc_mau'] == 'bac' else (DEN_TOC, OUT)
    s.dau = s.toc = True
    s.part(s.poly([(52, 17), (61, 15), (68, 22), (70.6, 32), (75, 38, 1), (69.4, 38.6), (71.6, 48, 1), (66.4, 44), (65.6, 53, 1), (61.6, 45), (59, 30)]), rp, ln, base=.5, folds=[(s.stroke([(61, 20), (66, 30), (66, 46)], 1.3), -.26, .6), (s.stroke([(64, 20), (69, 30)], 1.2), .16, .6)])
    s.dau = s.toc = False


def goc_duoi(s, d):
    rp, ln = (BAC_TOC, '#5b5058') if d['toc_mau'] == 'bac' else (DEN_TOC, OUT)
    s.part(s.poly([(49, 21), (51, 15), (57, 13), (62.6, 17), (59, 23), (53, 24)]), rp, ln, base=.6)
    net(s, [(50.4, 21.8), (55, 21), (58.6, 22.8)], d['day'], 2.2)


def lm_vai(s, d):
    tay_coc(s)


def lm_dau(s, d):
    goc_duoi(s, d)
    s.fill(s.poly([(45.2, 48.9, 1), (52.8, 48.9, 1), (52, 51), (50.6, 52.6), (47.4, 52.6), (46, 51)]), '#7a3030')  # cười nhe răng
    s.fill(s.poly([(46.2, 49.5), (51.8, 49.5), (51.4, 51), (46.6, 51)], False), '#fff8f0')
    s.toc = True
    for P in ([(37, 30), (31.6, 33), (29, 38)], [(61, 30), (66.4, 34), (68, 40)], [(36, 38), (32.4, 43), (32, 48)], [(45, 21), (41, 17.4), (37.4, 17)], [(57, 15), (61, 9.6), (66, 8.6)], [(54, 15), (52.6, 10), (55, 6.6)]):  # tóc chỉa
        net(s, P, OUT, 4.4, None, 1.2)
        net(s, P, sang(DEN_TOC, 2), 2.4, None, .8)
    s.toc = False


def lg_pk(s, d):
    xa_cap(s)
    for x in (41, 57):  # quần thùng thình buộc cổ chân
        s.part(s.poly([(x - 6, 97), (x + 6, 97), (x + 7, 106), (x + 4.6, 110.4), (x - 4.6, 110.4), (x - 7, 106)]), QUAN_XAM, OUT, base=.54, folds=[(s.stroke([(x + a, 99), (x + a * .8, 110)], 1), -.24, .5) for a in (-3, 1, 3.6)])
        net(s, [(x - 4, 110.6), (x + 4, 110.6)], sang(XA_CAP, 2), 1.3)
    that_dai(s, 49, DO, (-3, 24), (2.4, 22))
    for P in ([(46.6, 57), (48.4, 59)], [(51.4, 57), (49.8, 59)]):
        net(s, P, sang(tb.DA['nhot'], 0), .8)


def lg_vai(s, d):
    tay_coc(s, 6, True)


def lg_dau(s, d):
    goc_duoi(s, d)
    for g in G2:  # hốc mắt trũng, má hóp
        net(s, _q(g)((3, 46.6), (5.6, 47.8), (8.2, 46)), '#a27c74', 1.2)
        net(s, _q(g)((7.8, 49), (6.4, 52.6)), sang(tb.DA['nhot'], 0), 1)
    net(s, [(46, 53.6), (47.4, 52.4), (50.6, 52.4), (52, 53.6)], '#7a4644', .9)
    net(s, [(45, 32), (49, 31.4), (53, 32)], sang(tb.DA['nhot'], 1), .8)
    s.toc = True
    for P in ([(37, 27), (32, 33), (30, 41)], [(35, 34), (31, 43), (32, 51)], [(62, 33), (66, 43), (64, 53)], [(44, 27), (40, 31), (38.6, 36)], [(57, 16), (64, 11), (70, 13)], [(47, 22), (42, 16), (37, 17)], [(62, 38), (62.6, 50), (60, 57)]):
        net(s, P, '#5b5058', 3.4, None, 1)
        net(s, P, sang(BAC_TOC, 3), 1.7, None, .7)
    s.toc = False


# ---------- Chu Thủ Điền ----------
def ct_hv(s, d, ins, T):
    s.part(s.stroke([(33, 99.4), (49, 101.4), (65, 99.4)], 4) & ins, NAU_DAM, None, base=.6)
    s.part(s.stroke([(45, 78), (43.4, 101)], 2.6) & ins, NAU_DAM, None, base=.6)


def ct_pk(s, d):
    s.part(s.poly([(39, 70.6), (59, 70.6), (59.4, 80), (38.6, 80)], False), NAU_DAM, OUT, base=.6)
    for y in (73.4, 76.6):
        net(s, [(39.6, y), (49, y + 1), (58.6, y)], sang(NAU_DAM, 0), .9)
    that_dai(s, 54.6, NAU_DAM, (-1.8, 20), (.6, 16))
    net(s, [(58, 80), (58.4, 84)], '#a0703c', 1)
    s.part(s.poly([(56.8, 84), (60, 84), (60, 89.6), (56.8, 89.6)], False), ao_phai.GO, OUT, base=.6)  # thẻ gỗ thôn trưởng
    net(s, [(58.4, 90), (58.4, 94)], '#7a4b31', 1.8)
    for x in (43, 55):
        net(s, [(x - 4.4, 109), (x + 4.4, 109)], sang(NAU_AO, 2), 1.1)


def ct_vai(s, d):
    tay_ngan(s, NAU_AO, None, -1.6, 4)
    for g in G2:
        s.part(s.stroke(_q(g)((9.6, 75), (15, 75.8), (20, 73.6)), 4), NAU_DAM, OUT, base=.7, round_=1.6)


def ct_dau(s, d):
    R = tb.TOC['muoi']
    s.part(s.poly([(43.6, 51.4), (45.4, 48.8), (49, 48.4), (52.6, 48.8), (54.4, 51.4), (53.4, 57), (49, 60.4), (44.6, 57)]), R, '#332e34', base=.62, folds=[(s.stroke([(x, 54), (x, 59)], .9), -.2, .3) for x in (47, 51)])
    s.fill(s.stroke([(46.6, 52), (51.4, 52)], 1.6), '#a5685a')
    net(s, [(45, 53.2), (46.4, 50.6), (49, 49.6), (51.6, 50.6), (53, 53.2)], sang(R, 1), .9)


# ---------- ông giữ ruộng ----------
def gr_hv(s, d, ins, T):
    va(s, 42.6, 91, 2.2, 1.8, NAU_XAM, ins)
    va(s, 56, 87, 2, 2, KAKI_DAM, ins)


def gr_pk(s, d):
    for x in (43, 55):
        s.part(s.poly([(x - 4.8, 100), (x + 4.8, 100), (x + 5, 104.6), (x - 5, 104.6)], False), QUAN_XAM, OUT, base=.6)  # ống quần xắn
        net(s, [(x - 3.6, 110.6), (x + 3.6, 113)], '#8a6630', 1.2)  # quai dép rơm
        net(s, [(x + 3.6, 110.6), (x - 3.6, 113)], '#8a6630', 1.2)
        net(s, [(x - 3.6, 113.6), (x + 3.6, 113.6)], '#c9a75c', 1.3)
    va(s, 43, 97, 2, 1.8, KAKI_DAM)
    va(s, 56.4, 66, 2.2, 2.2, KAKI_DAM)
    that_dai(s, 55, KAKI_DAM, (-1.6, 15), (1.8, 11))


def gr_vai(s, d):
    va(s, 38.4, 57, 2.8, 2, KAKI_DAM)
    va(s, 60, 57, 2.6, 2, QUAN_XAM)
    m = s.stroke([(34.4, 72.6), (34.4, 77)], 6.4, 5.8)  # băng vải cẳng tay trái
    s.part(m, KEM_VAI, OUT, base=.7, round_=1.6)
    for y in (73, 75.6):
        net(s, [(31.4, y + 1), (37.4, y)], sang(KEM_VAI, 0), .8, m)


def gr_dau(s, d):
    R = tb.TOC['muoi']
    for g in G2:
        P = _q(g)((.4, 49.8), (3.4, 50.4), (5, 53.4))
        s.fill(s.stroke(P, 2.6, 1), '#4a4348')
        s.fill(s.stroke(P, 1.2, .7), sang(R, 4))
    s.part(s.poly([(46.2, 54), (51.8, 54), (51.4, 59), (49, 64, 1), (46.6, 59)]), R, '#4a4348', base=.72)
    m = s.poly([(49, 7, 1), (56, 13.6), (66, 23), (76, 32.6, 1), (68, 36.4), (49, 38.6), (30, 36.4), (22, 32.6, 1), (32, 23), (42, 13.6)])  # nón rơm
    s.part(m, ROM, OUT, base=.62, round_=4)
    e = erode(m)
    for y, w in ((15, 7.6), (21.4, 14.6), (28, 21)):
        net(s, [(49 - w, y), (49, y + 2.6), (49 + w, y)], sang(ROM, 1), .9, e)
    for x in (27, 35, 42.6, 49, 55.4, 63, 71):
        net(s, [(49 + (x - 49) * .1, 9), (x, 37)], sang(ROM, 1), .7, e)
    net(s, [(23, 32.6), (31, 35.6), (49, 37.6), (67, 35.6), (75, 32.6)], sang(ROM, 0), 1.2, e)


VE = {
    'khuong-bach-nien': dict(hoa_van=kb_hv, phu_kien=kb_pk, tren_dau=kb_dau), 'to-van-nuong': dict(sau_chan=tv_sau, hoa_van=tv_hv, phu_kien=tv_pk, vai_ngoai=tv_vai, tren_dau=tv_dau),
    'luc-tieu-man': dict(sau_chan=duoi_toc, phu_kien=lm_pk, vai_ngoai=lm_vai, tren_dau=lm_dau), 'luc-tieu-man-gia': dict(sau_chan=duoi_toc, phu_kien=lg_pk, vai_ngoai=lg_vai, tren_dau=lg_dau),
    'chu-thu-dien': dict(hoa_van=ct_hv, phu_kien=ct_pk, vai_ngoai=ct_vai, tren_dau=ct_dau), 'ong-giu-ruong': dict(hoa_van=gr_hv, phu_kien=gr_pk, vai_ngoai=gr_vai, tren_dau=gr_dau),
}
ao_phai.MAU.update(AO)
ao_phai.RIENG.update(VE)
tb.P5.update(AO)
npc.NPC.update(NPC)

if __name__ == '__main__':
    npc.xuat(sys.argv[1], NPC)
