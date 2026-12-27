"""Nhân vật đoạn kết chương 1, vẽ theo ảnh mẫu Khang gửi (mau/ket-chuong-1): Khương Bách Niên trẻ lại, người canh kho, vợ người gác cổng, hai bản già sau một đêm.
Mới có mặt trước, đứng thở. python3 npc_ket.py <thư mục>  ->  ghi thêm vào npc/ và npc/npc.json. Quái đào đá ở quai.py."""
import sys
import ao_phai
import npc
import tuy_bien as tb
from ao_phai import G2, GO, _q, net
from nhanvat import OUT
from npc import XA_CAP, va, xa_cap
from npc_thanh_son import hai_chan
from npc_truyen import DAT, KAKI, KEM_VAI, REU, REU_DAM, sang, that_dai
from pix import dilate, erode, ramp

CHAM = ramp('#26314a', '#36435f', '#475674', '#5d6d8c', '#7888a5')  # áo chàm người canh kho
CHAM_VIEN = ramp('#1f283d', '#2c3850', '#3b4965', '#50607d')
XAM_LEN = ramp('#33332f', '#484843', '#5e5e58', '#777770', '#908f87')  # áo khoác xám sờn
QUAN_THAN = ramp('#1f2129', '#2d303a', '#3d404c', '#505461')
QUAN_CHAM = ramp('#252f44', '#354158', '#48556d', '#5e6c85')
THUNG = ramp('#5a4a36', '#7d694e', '#a08a69', '#bfa985')  # dây thừng
UNG_VAI = ramp('#42362a', '#5f5040', '#7d6b56', '#99866e')
HONG = ramp('#8a4b50', '#ad6668', '#c98486', '#dda3a3', '#edc3c0')
HONG_DAM = ramp('#6d343b', '#8d4a51', '#aa6167', '#c37e82')
HONG_CU = ramp('#80555c', '#a07278', '#b98f93', '#cdaaab', '#dfc5c3')  # vải hồng bạc màu
HONG_CU_DAM = ramp('#653d45', '#83545c', '#9d6b72', '#b58689')
NAU_TAP = ramp('#4c3825', '#69503a', '#856a4e', '#9e8365')
GIAY = ramp('#1f1814', '#372c25', '#4d4037', '#66584c')
MEP = ramp('#a8837a', '#cba79b', '#e2c6b8', '#f1ded2')
BAC_TOC, DEN_TOC = tb.TOC['bac'], tb.TOC['huyen']

AO = {'khuong-bach-nien-tre': (REU, REU_DAM, KEM_VAI, XA_CAP), 'canh-kho': (CHAM, CHAM_VIEN, CHAM, UNG_VAI), 'canh-kho-gia': (CHAM, CHAM_VIEN, CHAM, UNG_VAI),
      'vo-gac-cong': (HONG, HONG_DAM, KEM_VAI, GIAY), 'vo-gac-cong-gia': (HONG_CU, HONG_CU_DAM, KEM_VAI, GIAY)}
_CK = dict(gioi='nam', ao='vo', vat_dai=True, dung_rong=True, toc='bui-cao', day='#5a4632', dai=XAM_LEN, de='#4a3c2e', khong_tram=True)
_VO = dict(gioi='nu', ao='dai', ta_lien=True, toc='bui-cao', day='#4a3a2c', tram='#8a5a34', mep_tay=MEP, dai=NAU_TAP)
NPC = {
    'khuong-bach-nien-tre': ('Khương Bách Niên trẻ lại', 'cốt truyện', dict(gioi='nam', tuoi='thanh', dang=(.98, 1.0, 1.05, .97, 0), da='trang', mat='nhon', mat_kieu='phuong', trong='#3a3034', may='kiem', mieng='mim', toc='xoa', mai='chu-m', ao='dai', ta_lien=True, tay_rong=7.6, dai=REU_DAM, vu_khi='kim', cam=(100, -40))),
    'canh-kho': ('Người canh kho', 'cốt truyện', _CK | dict(tuoi='trung', dang=(1.14, 1.26, 1.06, .97, 0), da='ngam', mat='vuong', mat_kieu='hep', trong='#2f2622', may='ram', mieng='', rau='quai-non', tay_tran=True, quan=QUAN_THAN)),
    'canh-kho-gia': ('Người canh kho, già đi sau một đêm', 'cốt truyện', _CK | dict(tuoi='lao', dang=(.92, .92, .86, .98, 6), da='nhot', mat='dai', mat_kieu='sup', trong='#4a3a30', may='xuoi', may_mau='#efecee', mieng='', toc_mau='bac', quan=QUAN_CHAM, tay_dat=(14, 3, -2))),
    'vo-gac-cong': ('Vợ người gác cổng', 'cốt truyện', _VO | dict(tuoi='thanh', dang=(.98, .92, .96, .95, 0), da='hong', mat='trai-xoan', mat_kieu='thuong', trong='#2f2a30', may='ngang', mieng='cuoi', mai='chu-m')),
    'vo-gac-cong-gia': ('Vợ người gác cổng, già đi sau khi trúng thuốc', 'cốt truyện', _VO | dict(tuoi='lao', dang=(.96, .86, .81, .97, 6), da='nhot', mat='trai-xoan', mat_kieu='tron', trong='#4a3a34', may='xuoi', may_mau='#efecee', mieng='xe', toc_mau='bac', tay_dat=(13, 1, 0))),
}


# ---------- Khương Bách Niên trẻ lại ----------
def kim(s, x, y, a, k=1.):
    """Bốn kim bạc dài xoè giữa các ngón tay."""
    for lech in (-26, -9, 8, 25):
        P = tb._P(x, y, a + lech, max(.6, k))
        s.fill(s.stroke([P(1), P(16)], 1.9), '#4a5064')
        s.fill(s.stroke([P(1), P(15.4)], .8), '#f2f5fb')


tb.VU['kim'] = lambda s, x, y, a, k, cao: kim(s, x, y, a, k)


def kt_sau(s, d):
    """Tóc đen dài bay sang một bên."""
    s.dau = s.toc = True
    m = s.poly([(46, 28), (36, 30), (31, 38), (24, 47), (14, 54), (4, 57, 1), (14, 60), (21, 58.6), (17, 67), (8, 75, 1), (18, 74), (24, 71), (21, 82), (14, 92, 1), (24, 88), (30, 80), (31, 88), (28, 97, 1), (36, 90), (41, 76), (46, 56)])
    s.part(m, DEN_TOC, OUT, base=.5, folds=[(s.stroke(P, 1.3, .8), a, .5) for P, a in (([(37, 34), (28, 48), (14, 57)], .2), ([(38, 40), (29, 58), (14, 74)], -.26), ([(40, 44), (31, 64), (20, 88)], .2), ([(42, 50), (37, 70), (31, 92)], -.26))])
    s.dau = s.toc = False


def kt_hv(s, d, ins, T):
    net(s, [(46.4, 80), (44, 100), (41.6, 114)], sang(REU_DAM, 1), 1.2, ins)
    net(s, [(30, 112.6), (49, 115), (68, 112.6)], sang(REU_DAM, 2), 1, ins)


def kt_pk(s, d):
    for x, e in hai_chan(s) if not s.quy else ():
        for y in (112.6 + e, 115 + e):
            net(s, [(x - 4, y), (x + 4, y + .8)], '#8a8069', .8)
    for y in (74, 76.6):
        net(s, [(40.4, y), (49, y + .8), (57.6, y)], sang(REU_DAM, 0), .8)
    that_dai(s, 44.6, REU_DAM, (-2, 24), (1.4, 20))
    net(s, [(56, 78), (54.6, 82)], sang(DAT, 1), 1.1)
    s.part(s.poly([(52.8, 83), (56.4, 83), (58.4, 89), (57, 93), (52.2, 93), (50.8, 89)]), KAKI, OUT, base=.64)  # túi thuốc
    net(s, [(52.8, 83.6), (56.4, 83.6)], sang(DAT, 0), 1.1)
    for y, k in ((82.4, 2.5), (88, 3.7)):  # hồ lô
        s.part(s.ell(61.4, y, k, k), npc.HO_LO, OUT, base=.62, round_=1.4)


def kt_dau(s, d):
    s.toc = True
    for g, day in ((-1, 74), (1, 70)):  # hai lọn dài trước ngực
        P = _q(g)((8, 30), (12.6, 40), (12, 54), (9.4, day))
        m = s.stroke(P, 4.4, 1)
        s.fill(dilate(m), OUT)
        s.part(m, DEN_TOC, None, base=.54, folds=[(s.stroke(_q(g)((11.6, 38), (11.6, 58)), .9), .2, .3)])
    s.toc = False


# ---------- người canh kho ----------
def ck_ao(s, gia=False):
    """Áo khoác xám cụt tay, mép sờn."""
    for g in G2:
        q = _q(g)
        m = s.poly(q((5.6, 52.6, 1), (12.4, 51.6), (19.6, 54.6, 1), (18, 57.4, 1), (19.4, 60, 1), (16.4, 62, 1), (14.6, 73), (9.4, 73.4, 1), (9.6, 62)))
        s.part(m, XAM_LEN, OUT, base=.62, folds=[(s.stroke(q((13.6, 60), (12.6, 72)), 1.1), -.22, .5)])
        if gia:
            va(s, 49 + g * 13, 58 + g, 1.8, 1.4, UNG_VAI, erode(m))


def ck_ta(s, d, ins, T):
    for g in G2:  # tà áo khoác buông dưới đai
        q = _q(g)
        m = s.poly(q((8, 78, 1), (12, 78, 1), (15.4, 93, 1), (9.4, 95.6, 1)), False)
        s.part(m, XAM_LEN, OUT, base=.58, folds=[(s.stroke(q((11, 80), (12.4, 93)), 1.1), -.24, .5)])
    net(s, [(47.4, 80), (46.8, 100)], sang(CHAM_VIEN, 0), 1, ins)


def thung(s):
    """Dây thừng thắt đai, hai đầu buông."""
    net(s, [(40.6, 76), (49, 77.6), (57.6, 76)], OUT, 4)
    net(s, [(40.8, 76), (49, 77.6), (57.4, 76)], sang(THUNG, 2), 2.2)
    for x in (42, 45, 48, 51, 54, 57):
        s.dots([(x, 77.4 - abs(x - 49) * .14)], '#5a4a36')
    for dx, ln in ((-1, 13), (1.6, 10)):
        net(s, [(53, 78), (53 + dx, 78 + ln)], OUT, 2.8)
        net(s, [(53, 78), (53 + dx, 77.4 + ln)], sang(THUNG, 2), 1.3)


def chuy_go(s, y=0):
    """Chuỳ gỗ giắt chéo bên hông."""
    P = [(52.4, 64 + y), (57, 76 + y), (62, 88 + y), (66.4, 99 + y)]
    m = s.stroke(P, 3.4, 7.4)
    s.fill(dilate(m), OUT)
    s.part(m, GO, None, base=.62)
    for t in (0, 2.6, 5.2):  # cán quấn vải
        net(s, [(51.4 + t * .4, 67 + t + y), (55 + t * .4, 65.6 + t + y)], sang(KEM_VAI, 0), .9, m)
    s.part(s.ell(52, 63.4 + y, 2.6, 1.9), GO, OUT, base=.5, round_=1)


def ck_chan(s, C, y0=100, y1=108):
    for x in (42, 56):
        s.part(s.poly([(x - 5.8, y0 - 2), (x + 5.8, y0 - 2), (x + 6.6, y1 - 3), (x + 4.6, y1), (x - 4.6, y1), (x - 6.6, y1 - 3)]), C, OUT, base=.56, folds=[(s.stroke([(x + a, y0), (x + a * .8, y1 - 1)], .9), -.24, .4) for a in (-2.8, .4, 3)])
        for y in (y1 + 1.8, y1 + 4):
            net(s, [(x - 3.6, y), (x + 3.6, y + .8)], sang(XA_CAP, 3), 1)


def ck_pk(s, d):
    ck_chan(s, QUAN_THAN, 99, 106)


def ck_vai(s, d):
    ck_ao(s)
    for g in G2:  # tay áo chàm xắn tới bắp tay
        q = _q(g)
        m = s.poly(q((13.6, 57, 1), (17.6, 57.6), (21.4, 65.6, 1), (15.4, 67.6), (13, 64, 1)))
        s.part(m, CHAM, OUT, base=.64)
        s.part(s.stroke(q((14.4, 66.6), (21, 64.8)), 2.8), CHAM, OUT, base=.78, round_=1)
    s.part(s.poly([(46, 53, 1), (52, 53, 1), (49, 61, 1)], False), tb.DA['ngam'], None, base=.7)
    thung(s)
    chuy_go(s)


def cg_pk(s, d):
    ck_chan(s, QUAN_CHAM, 97, 109)


def cg_vai(s, d):
    ck_ao(s, True)
    for P in ([(46.4, 56), (48.2, 59)], [(51.6, 56), (49.8, 59)]):
        net(s, P, sang(tb.DA['nhot'], 0), .8)
    thung(s)
    chuy_go(s, 1)


def soi_bay(s, cac):
    s.toc = True
    for P in cac:
        net(s, P, '#5b5058', 2.6, None, .8)
        net(s, P, sang(BAC_TOC, 3), 1.2, None, .6)
    s.toc = False


def hoc_ma(s):
    """Mắt trũng, má hóp của người già đi sau một đêm."""
    for g in G2:
        net(s, _q(g)((3, 46.8), (5.6, 48), (8.2, 46.2)), '#a27c74', 1.1)
        net(s, _q(g)((8, 48.6), (6.6, 52.4)), sang(tb.DA['nhot'], 0), 1)


def cg_dau(s, d):
    hoc_ma(s)
    s.toc = True
    r = s.poly([(44.4, 52.4), (46.4, 50.4), (49, 50), (51.6, 50.4), (53.6, 52.4), (53.4, 57), (51.6, 62), (49, 68.6, 1), (46.8, 62), (44.6, 57)])
    s.part(r, BAC_TOC, '#5b5058', base=.72, folds=[(s.stroke([(47.4, 56), (48.6, 65)], .9), -.22, 0), (s.stroke([(51, 56), (50, 64)], .9), -.2, 0)])
    net(s, [(47.4, 52.4), (50.6, 52.4)], '#9a6058', 1)
    s.toc = False
    soi_bay(s, ([(36, 36), (32.4, 42), (31.4, 49)], [(62, 36), (65.6, 43), (65.4, 51)], [(54, 18), (58, 20.4), (60, 24)]))


# ---------- vợ người gác cổng ----------
def vg_hv(s, d, ins, T):
    m = s.poly([(39.4, 78, 1), (58.6, 78, 1), (61.6, 99.6, 1), (55, 101.4), (45, 101.4), (36.4, 99.6, 1)]) & ins  # tạp dề nâu
    s.part(m, NAU_TAP, None, base=.62, folds=[(s.stroke([(x, 82), (49 + (x - 49) * 1.4, 99)], 1.1), -.2, .5) for x in (44, 54)])
    s.fill(m & ~erode(m), OUT)
    if d['phai'].endswith('gia'):
        s.fill(s.poly([(53, 102), (54.6, 102), (54, 97.6)], False) & m, OUT)
        for x, y in ((40, 107), (59, 109), (50, 106)):
            s.fill(s.ell(x, y, 2.4, 1.5) & ins, sang(HONG_CU, 1))


def vg_pk(s, d):
    for y in (74, 76.6):
        net(s, [(40.4, y), (49, y + .8), (57.6, y)], sang(NAU_TAP, 0), .8)
    if not d['phai'].endswith('gia'):
        for g in G2:
            s.part(s.stroke([(54.6, 77), (54.6 + g * 3.6, 75.4), (54.6 + g * 3.4, 79.4), (54.6, 77.4)], 1.8), NAU_TAP, OUT, base=.74, round_=1)
        that_dai(s, 54.6, NAU_TAP, (-1.4, 19), (2, 15))


def vg_dau(s, d):
    if d['toc_mau'] == 'bac':
        hoc_ma(s)
        soi_bay(s, ([(36.6, 34), (34, 42), (34.6, 50)], [(61.4, 36), (64.6, 45), (63, 53)], [(41, 24), (36.6, 26), (33.6, 32)]))
        return
    s.toc = True
    for g in G2:  # tóc mai mảnh
        net(s, _q(g)((11.8, 40), (13, 47), (11.8, 54)), OUT, 2.6, None, 1)
        net(s, _q(g)((11.8, 40), (13, 47), (11.8, 53)), sang(DEN_TOC, 2), 1.1, None, .6)
    s.toc = False
    for g in G2:
        s.dots([(49 + g * 7, 49), (49 + g * 8, 48.8)], '#eba79c')


_VOG = dict(hoa_van=vg_hv, phu_kien=vg_pk, tren_dau=vg_dau)
VE = {'khuong-bach-nien-tre': dict(sau_chan=kt_sau, hoa_van=kt_hv, phu_kien=kt_pk, tren_dau=kt_dau), 'canh-kho': dict(hoa_van=ck_ta, phu_kien=ck_pk, vai_ngoai=ck_vai),
      'canh-kho-gia': dict(hoa_van=ck_ta, phu_kien=cg_pk, vai_ngoai=cg_vai, tren_dau=cg_dau), 'vo-gac-cong': _VOG, 'vo-gac-cong-gia': _VOG}
ao_phai.MAU.update(AO)
ao_phai.RIENG.update(VE)
tb.P5.update(AO)
npc.NPC.update(NPC)

if __name__ == '__main__':
    npc.xuat(sys.argv[1], NPC)
