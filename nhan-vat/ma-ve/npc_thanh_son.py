"""Nhân vật ở Thành lớn và Sơn môn chương 1, vẽ theo ảnh mẫu Khang gửi (mau/cot-truyen-3): hai hộ vệ áo đen, quản kho, sư huynh nội môn, kiếm linh.
Mới có mặt trước, đứng thở. python3 npc_thanh_son.py <thư mục>  ->  ghi thêm vào npc/ và npc/npc.json."""
import math
import sys
import ao_phai
import npc
import tuy_bien as tb
from ao_phai import BAC, G2, _q, net
from nhanvat import OUT
from npc import TRANG, XANH_NHAT, ta_giua, ta_ngoai, va
from npc_truyen import KEM_VAI, NAU_DAM, sang, that_dai
from pix import dilate, erode, ramp

THAN_DEN = ramp('#1b1b20', '#2a2a30', '#3b3b42', '#4f4f57', '#696972')  # áo đen: nhiều sắc xám cho thấy nếp
THAN_VIEN = ramp('#232329', '#35353c', '#4a4a52', '#61616a')
THAN_QUAN = ramp('#17171b', '#232328', '#323238', '#45454c')
BANG = ramp('#2c2c32', '#43434b', '#5c5c65', '#777781')  # vải quấn tay, quấn chân
UNG_DEN = ramp('#141417', '#212125', '#313137', '#47474f')
DA_DAY = ramp('#2f1d14', '#4a2f21', '#67452f', '#875f42')  # dây da
SAT = ramp('#5b6070', '#8b91a0', '#bcc2ce', '#eef1f6')
NAU_KHO = ramp('#4a3524', '#654a33', '#806044', '#9b7a5a', '#b69777')
NAU_CO = ramp('#33231a', '#4a3527', '#614735', '#7a5c46')
QUAN_KHO = ramp('#262019', '#39312a', '#4d443a', '#64594c')
GIAY_VAI = ramp('#1f1a15', '#332b24', '#4a3f35', '#62554a')
XANH_VIEN = ramp('#5f86ad', '#7da4cb', '#9dc0e2', '#c4dbf0')
CHAM_DAM = ramp('#1f2a44', '#2f3f60', '#435679', '#5d7295')
NGOC_AO = ramp('#5d8a84', '#7ba8a1', '#9ac3bb', '#b8d8d0', '#d4e9e2')  # áo kiếm linh
NGOC_DAM = ramp('#44706c', '#5d8c87', '#79a6a0', '#97bdb6')
VANG_AO = ramp('#a58a52', '#cbb47c', '#e6d6a6', '#f5ebc9', '#fffbe9')
VANG_DAM = ramp('#8a6a30', '#b28f4a', '#d3b36c', '#ecd396')
TIM_AO = ramp('#4a4a70', '#646590', '#8082ac', '#9ea0c4', '#bfc0da')
TIM_DAM = ramp('#363557', '#4c4b73', '#65658f', '#8283aa')
SO_KHO = ramp('#4a2616', '#713f28', '#955a3c', '#b57a58')
BAC_TOC, DEN_TOC = tb.TOC['bac'], tb.TOC['huyen']
LINH = {'kiem-linh-sang': ('kiếm sáng nhất', VANG_AO, VANG_DAM, '#ffe08a'), 'kiem-linh-gay': ('kiếm gãy mũi', TIM_AO, TIM_DAM, '#b9b4ff'), 'kiem-linh-gi': ('kiếm gỉ sét', NGOC_AO, NGOC_DAM, '#8fdcff')}

AO = {'ho-ve-dao': (THAN_DEN, THAN_VIEN, THAN_VIEN, UNG_DEN), 'ho-ve-phi-tieu': (THAN_DEN, THAN_VIEN, THAN_VIEN, UNG_DEN), 'quan-kho': (NAU_KHO, NAU_CO, KEM_VAI, GIAY_VAI),
      'su-huynh': (TRANG, XANH_VIEN, TRANG[2:], CHAM_DAM), 'su-huynh-bac': (TRANG, XANH_VIEN, TRANG[2:], CHAM_DAM)} | {k: (v[1], v[2], KEM_VAI, KEM_VAI) for k, v in LINH.items()}
_DEN = dict(gioi='nam', da='trang', mat_kieu='hep', trong='#2e2a30', may='kiem', mieng='', ao='vo', vat_dai=True, tay_gon=True, bao_tay=BANG, quan=THAN_QUAN, dai=THAN_VIEN, de='#0f0f12', khong_tram=True)
_SH = dict(gioi='nam', tuoi='thanh', da='trang', mat='nhon', mat_kieu='phuong', trong='#3a3440', may='kiem', mieng='nhech', toc='duoi-ngua', mai='hai-ben', day='#7da4cb', ao='vo', vat_dai=True, tay_gon=True, bao_tay=CHAM_DAM, quan=ramp('#8f9bb2', '#b3bdd0', '#d3dae6', '#ebeff5'), dai=CHAM_DAM, de='#dfe5ee', vu_khi='kiem-bac', cam=(90, -60))
_KL = dict(gioi='nam', tuoi='thanh', dang=(.98, .98, 1.04, .97, 0), da='hong', mat='dai', mat_kieu='thuong', may='ngang', may_mau='#a9a2a8', mieng='mim', mai='chu-m', toc='xoa', toc_mau='bac', ao='dai', ta_lien=True, rach=True, tay_rong=8.8, cam=(90, -60))
NPC = {
    'ho-ve-dao': ('Hộ vệ áo đen cầm đao', 'cốt truyện', _DEN | dict(tuoi='trung', dang=(1.12, 1.24, 1.08, .97, 0), mat='vuong', toc='bui-cao', day='#2b2b31', vu_khi='dao-thep', cam=(84, -56))),
    'ho-ve-phi-tieu': ('Hộ vệ áo đen phóng phi toa', 'cốt truyện', _DEN | dict(tuoi='thanh', dang=(.94, .97, .94, .97, 0), mat='trai-xoan', toc='dinh', vu_khi='phi-tieu', cam=(84, -52))),
    'quan-kho': ('Quản kho', 'cốt truyện', dict(gioi='nam', tuoi='trung', dang=(1.2, 1.14, .95, 1.01, 0), da='trang', mat='vuong', mat_kieu='sup', trong='#4a4650', may='xuoi', mieng='', toc='bui-cao', day='#33231a', tram='#a8743e', ao='vo', vat_dai=True, tay_xan=True, mep_tay=KEM_VAI, quan=QUAN_KHO, dai=NAU_CO, de='#8d7a62', phu_dat=(13, 4, 5))),
    'su-huynh': ('Sư huynh nội môn', 'cốt truyện', _SH), 'su-huynh-bac': ('Sư huynh nội môn, một bên tóc mai đã bạc', 'cốt truyện', _SH | dict(mai_bac=True)),
} | {k: (f'Kiếm linh, {v[0]}', 'cốt truyện', _KL | dict(trong=v[3], dai=v[2], vu_khi=k)) for k, v in LINH.items()}


# ---------- vũ khí ----------
def kiem_thang(s, x, y, a, ln, luoi=('#39415c', '#a5b6d0', '#eef4fb'), chuoi=('#3a2a22', '#7a5c46'), chan='#8b91a0', gay=False, gi=()):
    """Trường kiếm trơn. luoi: viền, má tối, má sáng; gay: mất mũi; gi: các đốm gỉ (dọc lưỡi, lệch)."""
    P = tb._P(x, y, a)
    if gay:
        ln *= .66
        ngoai, trong = [P(4, -2.6), P(ln - 1, -2.6), P(ln + 3, -.6), P(ln - 1, .6), P(ln + 1, 2.6), P(4, 2.6)], [P(5, -1.5), P(ln - 1.6, -1.5), P(ln + 1, -.6), P(ln - 2.4, .4), P(ln - .6, 1.5), P(5, 1.5)]
    else:
        ngoai, trong = [P(4, -2.6), P(ln - 5, -2.3), P(ln + 1), P(ln - 5, 2.3), P(4, 2.6)], [P(5, -1.5), P(ln - 5, -1.3), P(ln - 1), P(ln - 5, 1.3), P(5, 1.5)]
    s.fill(s.poly(ngoai, False), luoi[0])
    m = s.poly(trong, False)
    s.fill(m, luoi[2])
    s.fill(s.poly([P(4, .1), P(ln + 3, .1), P(ln + 3, 2), P(4, 2)], False) & m, luoi[1])
    for t, n in gi:
        s.fill(s.ell(*P(t, n), 1.3, 1) & m, '#8a4a2a')
    s.fill(s.stroke([P(-8), P(4)], 3), OUT)
    s.fill(s.stroke([P(-7), P(3)], 1.4), chuoi[1])
    s.fill(s.stroke([P(4, -4), P(4, 4)], 2.8), OUT)
    s.fill(s.stroke([P(4, -3.4), P(4, 3.4)], 1.4), chan)
    s.fill(s.ell(*P(-8.6), 1.8, 1.8), OUT)
    s.fill(s.ell(*P(-8.6), 1, 1), chan)


def dao_thep(s, x, y, a, k):
    """Đao lưỡi rộng dần về mũi, sống cong, đốc sắt tròn."""
    P = tb._P(x, y, a, max(.45, k))
    m = s.poly([(*P(4, -2), 1), P(18, -2.4), P(32, -4.6), (*P(46, -9.6), 1), P(41, 1), P(32, 3.6), P(18, 2.8), (*P(4, 2.2), 1)])
    s.fill(dilate(m), OUT)
    s.part(m, SAT, None, base=.66, vol=.6)
    s.fill(s.stroke([P(6, 1.2), P(20, 1.8), P(33, 2.4), P(42, -3)], 1.3, .8), '#ffffff')
    s.fill(s.stroke([P(-10), P(3)], 3.6), OUT)
    s.fill(s.stroke([P(-9), P(2)], 1.8), '#67452f')
    s.fill(s.stroke([P(4, -4), P(4, 4)], 3.2), OUT)
    s.fill(s.stroke([P(4, -3.4), P(4, 3.4)], 1.6), '#8b91a0')
    s.fill(s.ell(*P(-10.6), 2.2, 2.2), OUT)
    s.fill(s.ell(*P(-10.6), 1.2, 1.2), '#bcc2ce')


def phi_tieu(s, x, y, a, k=1.):
    P = tb._P(x, y, a, max(.6, k))
    s.fill(s.stroke([P(-7), P(8)], 2.6), OUT)
    s.fill(s.stroke([P(-7), P(8)], 1), '#8b91a0')
    m = s.poly([(*P(6, -2.6), 1), (*P(17), 1), (*P(6, 2.6), 1), P(4)], False)
    s.fill(dilate(m), OUT)
    s.fill(m, '#dfe4ec')
    for n in (-1.8, 1.8):
        s.fill(s.stroke([P(-5), P(-10, n)], 1.4), '#5c5c65')


CO = lambda k, ln=44: max(16, ln * k)
tb.VU.update({
    'dao-thep': lambda s, x, y, a, k, cao: dao_thep(s, x, y, a, k), 'phi-tieu': lambda s, x, y, a, k, cao: phi_tieu(s, x, y, a, k),
    'kiem-bac': lambda s, x, y, a, k, cao: kiem_thang(s, x, y, a, CO(k)),
    'kiem-linh-sang': lambda s, x, y, a, k, cao: kiem_thang(s, x, y, a, CO(k), ('#8a6a30', '#f2d987', '#fffdf0'), ('#8a6a30', '#ecd396'), '#f0cf6e'),
    'kiem-linh-gay': lambda s, x, y, a, k, cao: kiem_thang(s, x, y, a, CO(k), ('#363557', '#8f95b4', '#d3d7ea'), ('#363557', '#65658f'), '#8283aa', gay=True),
    'kiem-linh-gi': lambda s, x, y, a, k, cao: kiem_thang(s, x, y, a, CO(k), ('#3b2a1e', '#8a7156', '#b59c7c'), ('#3a2218', '#7a5232'), '#8a6a44', gi=((12, .4), (19, -.6), (25, .6), (31, -.2))),
})


def hai_chan(s):
    """Chỗ hai ống chân đang đứng (x, độ nhấc) ở mặt trước hoặc lưng, theo bước chân."""
    a, b, c, e = s.chan
    P = ((43 + a, b), (55 + c, e))
    return [(98 - x, y) for x, y in P] if s.guong else P


# ---------- hai hộ vệ áo đen ----------
def khan_den(s):
    """Khăn đen che từ sống mũi xuống cổ."""
    m = s.poly([(44, 52), (54, 52), (55.6, 57), (53, 62), (45, 62), (42.4, 57)])
    s.part(m, THAN_QUAN, OUT, base=.62, folds=[(s.stroke([(44, 57), (49, 59), (54, 57)], 1), -.24, .5)])
    m = s.poly([(37.4, 45.6, 1), (43, 46.4), (49, 45), (55, 46.4), (60.6, 45.6, 1), (59.6, 52), (55, 56.4), (49, 58), (43, 56.4), (38.4, 52)])
    s.part(m, THAN_DEN, OUT, base=.6, folds=[(s.stroke([(40.6, 49.6), (49, 52), (57.4, 49.6)], 1), -.24, .5), (s.stroke([(43, 53.6), (49, 55.4), (55, 53.6)], 1), -.2, .5), (s.stroke([(49, 46), (49, 49)], 1), .18, 0)])


def vai_canh(s, C, vien, w=20.6, y=55.4):
    """Áo khoác không tay, vai cứng vểnh ra."""
    for g in G2:
        q = _q(g)
        m = s.poly(q((6.6, 53, 1), (12.6, 52), (w, y, 1), (w - 1, 61.4, 1), (14, 62), (9, 60.6)))
        s.part(m, C, OUT, base=.68)
        if vien:
            net(s, q((w - 1, y + .4), (w - 2, 61)), vien, 2, erode(m))


def ve_vat(s, d, ins, T):
    s.part(s.stroke([(46.4, 78), (44, 102)], 2.6) & ins, T, None, base=.72)
    net(s, [(48.4, 80), (46, 102)], sang(THAN_DEN, 0), .9, ins)
    s.part(s.stroke([(33, 99.6), (49, 101.6), (65, 99.6)], 2.4) & ins, T, None, base=.6)


def quan_chan(s, ung=False):
    if s.quy:
        return
    for x, e in hai_chan(s):
        for y in (106, 109, 112) if not ung else (106.6,):
            net(s, [(x - 4, y + 1 + e), (x + 4, y - .6 + e)], sang(BANG, 2), 1)
        if not ung:
            net(s, [(x - 4, y - 5 + e), (x + 4, y - 2.6 + e)], sang(BANG, 1), .8)


def dai_vai(s, x0, y0, x1, y1, w=3.6):
    net(s, [(x0, y0), (x1, y1)], OUT, w + 2)
    s.part(s.stroke([(x0, y0), (x1, y1)], w), DA_DAY, None, base=.66)


def hd_pk(s, d):
    quan_chan(s)
    for y in (74, 76.6):
        net(s, [(40.4, y), (49, y + .8), (57.6, y)], sang(THAN_DEN, 0), .8)
    that_dai(s, 54.6, THAN_VIEN, (-1, 18), (2, 12))


def hd_vai(s, d):
    vai_canh(s, THAN_DEN, None)
    for g in G2:
        x = 49 + g * 10.4
        dai_vai(s, x, 53.4, 49 + g * 9.4, 66.6)
        s.part(s.poly([(x - 2.2, 58.6), (x + 2.2, 58.6), (x + 2, 62.6), (x - 2.4, 62.6)], False), SAT, OUT, base=.6)
        s.dots([(x - .4, 60.6)], '#4a2f21')


def hd_dau(s, d):
    khan_den(s)


def ht_pk(s, d):
    quan_chan(s, True)
    for y in (74, 76.6):
        net(s, [(40.4, y), (49, y + .8), (57.6, y)], sang(THAN_DEN, 0), .8)


def ht_vai(s, d):
    vai_canh(s, THAN_DEN, None, 19.6)
    dai_vai(s, 38, 54.6, 60, 72, 3.6)
    for x, y in ((46.6, 62.4), (51, 65.8), (55.4, 69.2)):  # phi toa cài trên dây, mũi chúc xuống
        net(s, [(x + 1.6, y - 3.6), (x - 1.8, y + 5)], OUT, 2.7, None, 1.6)
        net(s, [(x + 1.6, y - 3.4), (x - 1.6, y + 4.6)], '#e4e8ef', 1.1)


def ht_dau(s, d):
    khan_den(s)
    lo = s.poly([(49, 30.6, 1), (54, 33.4), (59.4, 39), (60.4, 46), (57, 52), (49, 56), (41, 52), (37.6, 46), (38.6, 39), (44, 33.4)])  # lỗ hở mũ trùm
    s.part(s.poly([(38, 30), (60, 30), (60.4, 37.6), (49, 36.4), (37.6, 37.6)], False) & lo, THAN_QUAN, None, base=.44)
    m = s.poly([(49, 14.6, 1), (57, 18), (64, 25), (67, 36), (66, 46), (61.6, 53.6), (55, 58), (49, 59.4), (43, 58), (36.4, 53.6), (32, 46), (31, 36), (34, 25), (41, 18)])
    vanh = m & ~lo
    s.part(vanh, THAN_DEN, None, base=.6, vol=1.1, folds=[(s.stroke(_q(g)((2, 19), (10, 25), (15, 38), (12, 54)), 1.4), -.2, .6) for g in G2] + [(s.stroke([(49, 16), (49, 29)], 1.1), -.24, .3)])
    s.fill(vanh & ~erode(m), OUT)
    s.fill(dilate(lo) & vanh, sang(THAN_DEN, 0))


# ---------- quản kho ----------
def qk_hv(s, d, ins, T):
    net(s, [(46.6, 80), (45.4, 101)], sang(NAU_CO, 1), 1.1, ins)


def qk_pk(s, d):
    for x in (43, 55):  # ống quần túm, giày vải thấp
        s.part(s.poly([(x - 5.4, 100), (x + 5.4, 100), (x + 5.8, 108), (x + 4.4, 111), (x - 4.4, 111), (x - 5.8, 108)]), QUAN_KHO, OUT, base=.56, folds=[(s.stroke([(x + a, 102), (x + a * .8, 110)], .9), -.22, .4) for a in (-2.6, 2)])
        s.part(s.poly([(x - 3.4, 111), (x + 3.4, 111), (x + 3.2, 114.4), (x - 3.2, 114.4)], False), tb.DA['trang'], OUT, base=.6)
    that_dai(s, 41.4, NAU_CO, (-.6, 6), (.6, 5))
    v = s.ell(41, 84.6, 3.2, 3.2)  # vòng chìa khoá
    s.fill(dilate(v), OUT)
    s.fill(v, '#aab0bd')
    s.fill(s.ell(41, 84.6, 1.7, 1.7), sang(NAU_KHO, 1))
    for x, ln in ((38, 8), (41, 10), (44, 8)):
        s.fill(s.poly([(x - 1.5, 88), (x + 1.5, 88), (x + 1.5, 88 + ln), (x - 1.5, 88 + ln)], False), OUT)
        net(s, [(x, 88), (x, 87 + ln)], '#d5dae3', 1)
        s.dots([(x + 1, 86 + ln)], '#d5dae3')


def qk_vai(s, d):
    va(s, 40, 59.6, 1.8, 1.5, NAU_CO)
    P = tb._P(56, 67.4, -12)  # sổ kho ôm trước ngực, tay giữ mép dưới
    bia = s.poly([(*P(-7, -9.6), 1), (*P(6.4, -9.6), 1), (*P(6.4, 9.6), 1), (*P(-7, 9.6), 1)], False)
    s.part(bia, SO_KHO, OUT, base=.62)
    net(s, [P(-4.4, -9.6), P(-4.4, 9.6)], '#3b2216', 1, bia)
    net(s, [P(-6, -9.4), P(6, -9.4)], '#f0e4c6', 1.6)
    s.fill(s.poly([P(-2, -5.6), P(4, -5.6), P(4, -2.4), P(-2, -2.4)], False), '#e2d2a8')
    s.part(s.stroke([(62.6, 75.6), (56.4, 74.4)], 5.4, 5), tb.DA['trang'], OUT, base=.68, round_=1.4)
    for x in (55.4, 57.6):
        net(s, [(x, 73), (x - .2, 75.8)], sang(tb.DA['trang'], 1), .7)


def qk_dau(s, d):
    for g in G2:  # ria mỏng, má phính
        net(s, _q(g)((.6, 49.6), (3, 49.4), (5.4, 51)), '#2b2428', 1.7, None, .8)
        net(s, _q(g)((6.8, 48.6), (6.4, 51.6)), sang(tb.DA['trang'], 1), .8)
    net(s, [(46.4, 52), (49, 52.8), (51.6, 52)], '#a24a44', 1)


# ---------- sư huynh nội môn ----------
def sh_sau(s, d):
    s.dau = s.toc = True
    s.part(s.poly([(53, 16), (62, 15), (68, 23), (70, 36), (68.4, 50), (70.6, 63, 1), (64.6, 58), (62, 66, 1), (59.4, 48), (57, 30)]), DEN_TOC, OUT, base=.5, folds=[(s.stroke([(61, 19), (65, 34), (64.6, 56)], 1.3), -.26, .6), (s.stroke([(64, 19), (68, 34), (67, 52)], 1.2), .18, .6)])
    m = s.stroke([(57, 17), (66, 24), (72, 36), (77, 47)], 2.8, 2.4)  # dải buộc tóc bay
    s.fill(dilate(m), OUT)
    s.part(m, XANH_VIEN, None, base=.7)
    s.dau = s.toc = False


def sh_hv(s, d, ins, T):
    ta_ngoai(s, ins, TRANG, '#7da4cb', 5.4, 101)
    ta_giua(s, ins, TRANG, '#7da4cb', 5, 102)


def sh_pk(s, d):
    for x, e in hai_chan(s) if not s.quy else ():  # viền xanh trên cổ ủng
        s.part(s.poly([(x - 5.2, 102 + e, 1), (x + 5.2, 102 + e, 1), (x + 5, 105.6 + e, 1), (x, 108 + e, 1), (x - 5, 105.6 + e, 1)], False), CHAM_DAM, OUT, base=.66)
        net(s, [(x - 4, 103.6 + e), (x, 106 + e), (x + 4, 103.6 + e)], '#9dc0e2', 1)
    s.part(s.poly([(39.6, 71), (58.4, 71), (58.8, 79.6), (39.2, 79.6)], False), CHAM_DAM, OUT, base=.6)
    net(s, [(40, 73), (49, 73.8), (58, 73)], sang(CHAM_DAM, 3), .8)
    net(s, [(43.4, 76), (46, 75), (49, 77), (52, 75), (54.6, 76)], '#9dc0e2', .9)
    s.part(s.stroke([(56, 78), (60, 84), (62.6, 90)], 2.6, 3), CHAM_DAM, OUT, base=.66)


def sh_vai(s, d):
    vai_canh(s, TRANG, '#7da4cb', 20.4)


def sh_dau(s, d):
    s.toc = True
    for g in G2:  # hai lọn mai dài tới ngực; nhuom: bên trái màn hình đã bạc
        bac = d.get('mai_bac') and g < 0
        rp, ln = (BAC_TOC, '#5b5058') if bac else (DEN_TOC, OUT)
        m = s.stroke(_q(g)((9.6, 31), (13, 40), (12.4, 52), (9.8, 66)), 4, 1)
        s.fill(dilate(m), ln)
        s.part(m, rp, None, base=.68 if bac else .56, folds=[(s.stroke(_q(g)((12, 38), (12, 54)), .9), -.22, .3)])
        if bac:  # vài sợi bạc lan lên chân tóc
            for P in ([(41, 33), (40.4, 27), (44, 23)], [(37, 34), (37.6, 28)]):
                net(s, P, sang(BAC_TOC, 2), 1.3, None, .8)
    s.toc = False


# ---------- kiếm linh ----------
def kl_hv(s, d, ins, T):
    m = s.poly([(47, 80, 1), (49.6, 80, 1), (51, 100), (52, 118, 1), (42, 118, 1), (44, 98)], False) & ins  # khe áo hở lớp trong
    s.part(m, KEM_VAI, None, base=.6)
    for P in ([(47, 80), (44.4, 98), (42.4, 112)], [(49.6, 80), (51, 100), (52, 112)]):
        net(s, P, sang(T, 1), 1.2, ins)
    for x, y in ((36, 104), (60, 100), (57, 107)):  # vệt phai màu gần gấu
        s.fill(s.ell(x, y, 2.6, 1.6) & ins, sang(AO[d['phai']][0], 1))


def kl_pk(s, d):
    for x, e in hai_chan(s):
        for y in (113 + e, 115.6 + e):
            net(s, [(x - 4, y), (x + 4, y + .8)], '#9a8c70', .9)
    for y in (74, 76.6):
        net(s, [(40.4, y), (49, y + .8), (57.6, y)], sang(AO[d['phai']][1], 0), .8)


def kl_dau(s, d):
    s.toc = True
    for g in G2:  # hai lọn bạc dài trước ngực
        m = s.stroke(_q(g)((8, 30), (12.8, 40), (12.6, 54), (10.4, 70)), 4, 1)
        s.fill(dilate(m), '#5b5058')
        s.part(m, BAC_TOC, None, base=.7, folds=[(s.stroke(_q(g)((11.6, 38), (12, 56)), .9), -.2, .3)])
    s.toc = False
    if d['mat_kieu'] != 'nhay':  # mắt sáng không có con ngươi
        for g in G2:
            x = 49 + g * 5.4
            s.fill(s.poly([(x - 2.4, 42.6), (x + 2.4, 42.6), (x + 1.8, 46.6), (x - 1.8, 46.6)], False), d['trong'])
            s.fill(s.ell(x, 44.6, 1.2, 1.1), '#ffffff')


_LINH = dict(hoa_van=kl_hv, phu_kien=kl_pk, tren_dau=kl_dau)
_SHV = dict(sau_chan=sh_sau, hoa_van=sh_hv, phu_kien=sh_pk, vai_ngoai=sh_vai, tren_dau=sh_dau)
VE = {'ho-ve-dao': dict(hoa_van=ve_vat, phu_kien=hd_pk, vai_ngoai=hd_vai, tren_dau=hd_dau), 'ho-ve-phi-tieu': dict(hoa_van=ve_vat, phu_kien=ht_pk, vai_ngoai=ht_vai, tren_dau=ht_dau),
      'quan-kho': dict(hoa_van=qk_hv, phu_kien=qk_pk, vai_ngoai=qk_vai, tren_dau=qk_dau), 'su-huynh': _SHV, 'su-huynh-bac': _SHV} | {k: _LINH for k in LINH}
ao_phai.MAU.update(AO)
ao_phai.RIENG.update(VE)
tb.P5.update(AO)
npc.NPC.update(NPC)

if __name__ == '__main__':
    npc.xuat(sys.argv[1], NPC)
