"""Lưng và mặt ngang của các áo (trừ Ngự thú tông, Vũ tộc nằm ở ao_phai.py), dùng cho dáng đứng, đi, chạy trên map.
Ảnh mẫu chỉ vẽ mặt trước, nên phần khuất suy ra từ đó: đồ đeo hông thì thấy ở cả lưng, đồ trước ngực thì chỉ còn quai.
b, L: người nhún và chồm tới; hem: vạt áo xoè; ins: mảng vạt áo để thêu lên."""
import math
import ao_phai
import toc_huong
from ao_phai import BAC, DONG, G2, GO, KEM, LONG, MA, NAU, NGOC, XANH, _q, bo_canh, lua, net, ta_ao, tua, tui
from nhanvat import CREAM, OUT, lerp
from pix import dilate, erode, ramp

TO = dict(nam=5.6, nu=4.6)  # bắp tay trần
VANG = ramp('#8f6420', '#c99838', '#f0cf6e')
SAT = ramp('#1b1a24', '#2b2a36', '#403e4c', '#595666')
CHAI = ramp('#33683a', '#5fae5a', '#a6e88c', '#e6ffd8')
TIM = ramp('#38254f', '#5a3f7c', '#7d5ea4', '#a486c8')
REU = ramp('#23291c', '#343c29', '#495239', '#646d4e', '#848c68')
HAT = ramp('#4e2418', '#7a3a24', '#a85a38')


# ---------- món dùng chung ----------
def ban_tinh(s, x, y):
    s.part(s.poly([(x - 3.6, y, 1), (x + 3.6, y, 1), (x + 3.6, y + 10, 1), (x - 3.6, y + 10, 1)], False), GO, OUT, base=.5)
    for a in (-1.8, 0, 1.8):
        for c in (2, 4, 7, 8.6):
            s.dots([(x + a, y + c)], '#f0cf6e')
    net(s, [(x - 2.8, y + 5.4), (x + 3.2, y + 5.4)], '#5a3b22')


def lo_doc(s, x, y, h=6):
    s.part(s.poly([(x - 1, y), (x + 1, y), (x + 2, y + 3), (x + 2, y + 1 + h), (x - 2, y + 1 + h), (x - 2, y + 3)]), CHAI, OUT, base=.68)
    net(s, [(x - .8, y), (x + .8, y)], '#c08c5e', 1.4)


def cuon_chi(s, x, y, m):
    s.part(s.poly([(x - 2.6, y - 1.8), (x + 2.6, y - 1.8), (x + 2.6, y + 1.8), (x - 2.6, y + 1.8)], False), m, OUT, base=.64)
    for a in (-3.2, 3.2):
        net(s, [(x + a, y - 2.2), (x + a, y + 2.2)], '#a67746', 1.4)


CHI = ramp('#6e1c1a', '#a32e28', '#cf5044'), ramp('#8d8272', '#bdb29e', '#e4dccb')


def bua_vang(s, x, y, ln=12):
    s.part(s.poly([(x - 2.2, y, 1), (x + 2.2, y, 1), (x + 2.4, y + ln, 1), (x - 2, y + ln, 1)], False), ramp('#b8892e', '#e3b94c', '#f7dc84'), OUT, base=.66)
    s.dots([(x, y + 3), (x, y + 4), (x - 1, y + 5), (x + 1, y + 6), (x, y + 7), (x, y + 9)], '#a5382c')


def banh_rang(s, x, y):
    m = s.ell(x, y, 2.1, 2.1)
    for a in range(0, 360, 60):
        m |= s.ell(x + 2.6 * math.cos(math.radians(a)), y + 2.6 * math.sin(math.radians(a)), .8, .8)
    s.part(m, DONG, OUT, base=.6, round_=1)
    s.dots([(x, y)], OUT)


def chuong(s, x, y):
    s.part(s.ell(x, y, 1.8, 2), DONG, OUT, base=.66, round_=.8)


def canh_tran(s, sh, el, h, to, da, bao=None):
    """Cánh tay trần, có giáp cổ tay nếu cho màu bao. Trả về mảng tay."""
    m = s.stroke([sh, el], to * 2, to * 1.7) | s.stroke([el, h], to * 1.7, to * 1.2)
    s.part(m, da, OUT, base=.6, round_=2.2)
    if bao is not None:
        s.part(s.stroke([lerp(el, h, .5), lerp(el, h, .88)], to * 1.7, to * 1.45), bao, OUT, base=.62, round_=1.6)
    return m


def tay_ngan(s, C, N, ng, mep=None, dai=0., rong=0., rach=False):
    """Tay áo ngắn phủ ngoài cánh tay gần, nhìn ngang."""
    P = lambda *p: N(*((x + ng * k, y, *r) for x, y, k, *r in p))
    m = s.poly(P((38, 56, 0, 1), (50, 56, 0, 1), (51 + rong, 68, 1), (50 + rong, 71.4 + dai, 1, 1), (42.6, 73 + dai, 1), (35 - rong, 70.6 + dai, 1, 1), (36, 63, .4)))
    if rach:
        for x in (38, 42, 46):
            m = m & ~s.poly(P((x - 1.3, 76 + dai, 1), (x + 1.3, 76 + dai, 1), (x + .3, 68.4 + dai + x % 3, 1)), False)
    s.part(m, C, OUT, base=.62, folds=[(s.stroke(P((44, 60, .2), (43, 71 + dai, 1)), 1.2), -.22, .6)])
    if mep:
        net(s, P((34.6 - rong, 69 + dai, 1), (42.6, 71.2 + dai, 1), (50.4 + rong, 69.8 + dai, 1)), mep, 1.6, erode(m))
    return m


def _N(L, b, k=1.):
    return lambda *P: [(x + L * k, y + b, *r) for x, y, *r in P]


# ---------- lưng ----------
def lung_do_deo(s, d):
    """Đồ đeo trước ngực của mấy phái đầu, nhìn từ lưng. Gọi khi đang soi gương."""
    pk = d['phu_kien']
    if 'trang-hat' in pk:  # chuỗi hạt vòng qua gáy
        for x, y in ((39.4, 53.6), (42, 55.4), (45.4, 56.6), (49, 57), (52.6, 56.6), (56, 55.4), (58.6, 53.6)):
            s.part(s.ell(x, y, 2, 2), HAT, OUT, base=.7, round_=.8)
    if 'tap-de' in pk:  # quai tạp dề bắt chéo, nút thắt sau lưng
        for g in G2:
            net(s, _q(g)((6, 54), (0, 64), (-7, 73)), '#3d2a20', 2.2)
        net(s, [(39.6, 76.4), (58.4, 76.4)], '#3d2a20', 2.8)
        for g in G2:
            s.part(s.stroke([(49, 77), (49 + g * 3, 88)], 2, 2.6), ramp('#3d2a20', '#5c4030', '#7a5640'), OUT, base=.6)
            s.part(s.ell(49 + g * 3, 76, 2.8, 1.8), ramp('#3d2a20', '#5c4030', '#7a5640'), OUT, base=.6, round_=1)


def lung_vay(s, d, ins, T):
    p = d['phai']
    C, T4, U, G = ao_phai.MAU[p]
    if p == 'tran-tong':
        m = s.poly([(43.6, 78, 1), (54.4, 78, 1), (57, 112, 1), (41, 112, 1)], False) & ins
        s.part(m, C, None, base=.72, folds=[(s.stroke([(49, 80), (49, 112)], 1.2), -.18, .5)])
        for g in G2:
            net(s, _q(g)((5.2, 79), (6.4, 96), (8.4, 113)), '#5d6270', 1, ins)
            net(s, _q(g)((8.6, 79), (11.8, 95), (13.6, 111)), '#6c7282', 1.2, ins)
        net(s, [(31, 107.4), (49, 109.8), (67, 107.4)], '#dfe2e9', 1, ins)
    elif p == 'quy-tong':
        for x, y, k in ((35.4, 110, .8), (39.6, 112, .95), (44.4, 112, .75), (49, 113, 1), (53.6, 112, .75), (58.4, 112, .95), (62.6, 110, .8)):
            lua(s, x, y, k, ins)
        net(s, [(49, 80), (49, 98)], '#17151c', 1, ins)
    elif p == 'ngu-doc':
        s.part(ins & s.poly([(28, 103), (70, 103), (70, 118), (28, 118)], False), ramp('#241738', '#38254f', '#4f376c'), None, base=.6)
        ta_ao(s, ins, C, '#4f9450')
    elif p == 'khoi-loi':
        for x, a in ((39, -1.6), (43.4, -.8), (55, .8), (59, 1.6)):
            net(s, [(x, 82), (x + a, 95)], '#655d54', .8, ins)
        net(s, [(49, 82), (49, 101)], '#4a443d', 1, ins)
    elif p == 'thuong-hoi':
        ao_phai.hoa_van(s, d, ins, T)
    elif p == 'yeu':
        s.part(s.poly([(53, 85), (58, 84), (58.6, 90), (53.6, 91)], False) & ins, T4, OUT, base=.6)
        net(s, [(49, 81), (49, 94)], '#42261a', 1, ins)
        for y in (83, 87, 91):
            net(s, [(47.6, y), (50.4, y + .6)], '#c9a97a', .9, ins)
    elif p == 'quy':  # áo ngoài liền sau lưng, viền sáng ở gấu
        net(s, [(31, 109.4), (49, 111.8), (67, 109.4)], '#ced9ec', 1.1, ins)
        net(s, [(49, 80), (49, 111)], '#5a5880', 1, ins)
    elif p == 'ban-yeu':
        m = s.poly([(28, 104.6), (38, 106.4), (49, 106.8), (60, 106.4), (70, 104.6), (70, 118), (28, 118)], False) & ins
        s.part(m, KEM, None, base=.62, folds=[(s.stroke([(x, 105), (x + (x - 49) * .1, 114)], 1.2), -.2, .4) for x in (38, 45, 53, 60)])
        for x, a in ((40, -3), (49, 0), (58, 3)):
            net(s, [(x, 82), (x + a, 104)], '#a8413e', 1, ins)


def lung_phu_kien(s, d):
    """Gọi khi đang soi gương, nên toạ độ ghi theo mặt trước."""
    p = d['phai']
    C, T, U, G = ao_phai.MAU[p]
    if p == 'tran-tong':
        chuong(s, 49, 75.8)
        for g in G2:
            bua_vang(s, 49 + g * 9.8, 80)
    elif p == 'quy-tong':
        for g in G2:
            net(s, _q(g)((9, 60), (7, 66), (8.4, 71)), MA[0], 1)
        chuong(s, 41, 81)
        tui(s, 39.6, 88, 3, LONG)
        s.part(s.ell(59.6, 84, 2.8, 2.8), NGOC, OUT, base=.7, round_=1)
        s.dots([(59.2, 84), (60, 84)], OUT)
    elif p == 'ngu-doc':
        for x in (43.6, 54.4):
            bo_canh(s, x, 75.8)
        lo_doc(s, 40.6, 80, 7)
        tui(s, 57.4, 84, 3.4, TIM)
    elif p == 'khoi-loi':
        for g in G2:  # quai giáp vai
            net(s, _q(g)((9.6, 58), (6, 66), (8, 72)), OUT, 3)
            net(s, _q(g)((9.6, 58), (6, 66), (8, 72)), '#7a5032', 1.6)
        banh_rang(s, 49, 75.8)
        cuon_chi(s, 40.4, 82, CHI[0])
        cuon_chi(s, 40.4, 88, CHI[1])
        tui(s, 57.6, 84, 3.8)
    elif p == 'thuong-hoi':  # dải cổ vàng ôm gáy, đồ đeo hông
        for w, c in ((5.4, OUT), (3.4, '#c99838'), (1.2, '#f0cf6e')):
            net(s, [(40.4, 53.6), (44, 56), (49, 57), (54, 56), (57.6, 53.6)], c, w)
        ban_tinh(s, 40.8, 81)
        tui(s, 58, 85, 3.4, DONG)
    elif p == 'yeu':
        tui(s, 57.6, 83, 3.4)
        net(s, [(41, 79), (40, 87)], OUT, 2.6)
        net(s, [(41, 79), (40, 87)], '#c9a97a', 1.1)
        s.part(s.poly([(38.4, 86), (41.6, 86), (40, 92, 1)], False), CREAM, OUT, base=.7)
    elif p == 'ban-yeu':
        net(s, [(40, 75.8), (58, 75.8)], '#b5694a', 1)


LUNG = {'tran-tong', 'quy-tong', 'ngu-doc', 'khoi-loi', 'thuong-hoi', 'yeu', 'quy', 'ban-yeu'}


# ---------- ngang: thân, vạt, đai ----------
def _hoa(s, P, a, b):
    for x, y in P:
        s.dots([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], a)
        s.dots([(x, y)], b)


def ng_dao_mon(s, d, b, L, hem, ins):
    for i in range(3):
        x = 38.6 - hem * .7
        net(s, [(x - 2, 99 + i * 2.6), (x + 2, 99 + i * 2.6)], '#e6eaee', 1, ins)


def ng_hop_hoan(s, d, b, L, hem, ins):
    _hoa(s, ((38 - hem * .6, 102), (44, 96), (53, 102)), '#fff0ee', '#d9ae4a')


def ng_huyet_sat(s, d, b, L, hem, ins):
    for x in (39 - hem * .6, 47):
        net(s, [(x, 100, 1), (x - 1.4, 96, 1), (x + 1, 93, 1), (x, 88, 1)], '#c8302c', .9, ins)


def ng_phat_mon(s, d, b, L, hem, ins):
    """Cà sa vắt vai bên kia, hở vai gần; chuỗi hạt trước ngực."""
    import tuy_bien as tb
    N = _N(L, b)
    C, T, U, G = tb.P5['phat-mon']
    th = s.poly(N((42, 53), (53, 52), (59.6, 57), (60, 66), (58.4, 73, 1), (41, 73, 1), (38.4, 64), (38.8, 57)))
    s.part(th, U if d['gioi'] == 'nu' else tb.DA[d.get('da', 'trang')], OUT, base=.62)
    v = s.poly(N((53, 51), (61, 56), (61, 73, 1), (38, 73, 1), (38.6, 69), (47, 62))) & th
    s.part(v, C, None, base=.62, folds=[(s.stroke(N((57, 58), (53, 66), (46, 72)), 1.2), -.24, .6)])
    s.part(s.stroke(N((53, 52.6), (47.4, 61.4), (38.4, 68.6)), 2.8) & th, T, None, base=.6)
    s.fill(th & ~erode(th), OUT)
    for x, y in ((47, 54.4), (49.4, 57.6), (52, 60.6), (54.8, 63.2), (57.4, 65)):
        s.part(s.ell(*N((x, y))[0], 1.9, 1.9), HAT, OUT, base=.7, round_=.8)


def ng_khi_tong(s, d, b, L, hem, ins):
    """Tạp dề da nhìn ngang: che ngực và vạt trước, dây buộc sau lưng."""
    from nhanvat2 import HIDE
    N, M = _N(L, b), _N(L * .5, b)
    m = s.poly(N((52, 58.6, 1), (59, 60), (60.4, 68), (59.6, 74, 1), (49, 74, 1), (49.6, 66)))
    s.part(m, HIDE, OUT, base=.6)
    net(s, N((52.6, 59), (50, 54)), '#3d2a20', 1.6)
    m = s.poly([(50 + L * .5, 76 + b, 1), (59.6 + L * .5, 76 + b, 1), (61.4 + hem * .3, 86 + b), (62.4 + hem * .6, 94.6, 1), (49.4 + hem * .2, 95.4, 1)])
    s.part(m, HIDE, OUT, base=.6, folds=[(s.stroke([(54, 80 + b), (54.6, 93)], 1.2), -.2, .6)])
    net(s, M((41, 76.4), (59, 76.4)), '#3d2a20', 2.8)
    net(s, [(42 + L * .5, 77 + b), (39 - hem * .4, 86 + b)], '#3d2a20', 2)


def ng_sat_thu(s, d, b, L, hem, ins):
    N = _N(L, b)
    net(s, N((42, 55), (57.6, 71)), OUT, 3.4)
    net(s, N((42.4, 55.4), (57.2, 70.6)), '#584850', 1.8)
    for x, y in ((50, 63), (53.4, 66.4), (56.6, 69.8)):
        net(s, N((x + 1.6, y - 2), (x - 1, y + 2)), '#c0c5d2', 1.3)


def ng_tran_tong(s, d, b, L, hem, ins):
    N, M = _N(L, b), _N(L * .5, b)
    s.part(s.stroke(N((54.6, 57), (55.6, 65), (55.4, 72)), 3), ao_phai.MAU['tran-tong'][1], OUT, base=.72)
    net(s, [(55, 80 + b), (57, 95), (57.4 + hem * .4, 111)], '#5d6270', 1.2, ins)
    net(s, [(41 - hem * .2, 82 + b), (38 - hem * .5, 96), (35 - hem * .9, 110)], '#6c7282', 1.2, ins)
    for x in (45, 55):
        chuong(s, *M((x, 75.4))[0])
    bua_vang(s, 49 + L * .5 - hem * .15, 80 + b)


def ng_quy_tong(s, d, b, L, hem, ins):
    for x, y, k in ((35.6 - hem * .8, 110, .85), (41 - hem * .5, 112, 1), (47, 112.6, .8), (52.6, 112, .95), (58, 111, .8)):
        lua(s, x, y, k, ins)
    s.part(s.poly([(53 + L * .5, 78 + b), (57.4 + L * .5, 78 + b), (59.4 + hem * .5, 95), (59.6 + hem * .6, 105, 1), (56.8 + hem * .5, 102, 1), (54.6 + hem * .4, 105.6, 1)], False), XANH, OUT, base=.6)
    x = L * .5 - hem * .1
    chuong(s, 44.6 + x, 81.6 + b)
    chuong(s, 48 + x, 82.6 + b)
    tui(s, 46 + x, 88.6 + b, 3, LONG)


def ng_ngu_doc(s, d, b, L, hem, ins):
    C = ao_phai.MAU['ngu-doc'][0]
    s.part(ins & s.poly([(18, 103), (80, 104), (80, 118), (18, 118)], False), ramp('#241738', '#38254f', '#4f376c'), None, base=.6)
    net(s, [(26 - hem, 101.6), (45, 104.4), (66 + hem * .5, 103.4)], '#4f9450', 1.5, ins)
    net(s, [(48, 80 + b), (47, 92), (45.6 - hem * .2, 104)], '#4f9450', 1.3, ins)
    net(s, [(55.6, 80 + b), (57, 92), (58 + hem * .4, 104)], '#4f9450', 1.3, ins)
    N, M = _N(L, b), _N(L * .5, b)
    for x in (45, 54.6):
        bo_canh(s, *M((x, 75.2))[0])
    x = L * .5 - hem * .1
    lo_doc(s, 44 + x, 79.6 + b, 7)
    tui(s, 50.4 + x, 84 + b, 3.2, TIM)
    for w, c in ((4.6, OUT), (2.8, '#b9bfca'), (1, '#ffffff')):  # kiềng bạc
        net(s, N((46, 54), (51, 58.6), (57, 60)), c, w)
    s.part(s.ell(*N((58.4, 63))[0], 1.8, 2.2), BAC, OUT, base=.8, round_=1)


def ng_khoi_loi(s, d, b, L, hem, ins):
    N, M = _N(L, b), _N(L * .5, b)
    for x in (41 - hem * .3, 46, 56):
        net(s, [(x, 82 + b), (x - .8, 95)], '#655d54', .8, ins)
    for x, y in ((47.4, 54.6), (49.8, 57.8), (52.4, 61), (55, 64), (57.6, 66.6)):
        s.part(s.ell(*N((x, y))[0], 1.5, 1.5), GO, OUT, base=.68, round_=.8)
    s.part(s.poly(N((56.6, 68, 1), (60, 68, 1), (59.6, 73, 1), (57, 73, 1)), False), GO, OUT, base=.72)
    banh_rang(s, *M((54.6, 75.2))[0])
    x = L * .5 - hem * .1
    cuon_chi(s, 53.4 + x, 82 + b, CHI[0])
    cuon_chi(s, 53.4 + x, 88 + b, CHI[1])
    tui(s, 45.4 + x, 84 + b, 3.8)


def ng_thuong_hoi(s, d, b, L, hem, ins):
    N = _N(L, b)
    m = s.stroke(N((47, 53), (53, 60), (55, 71.6)), 4)
    s.fill(dilate(m), OUT)
    s.part(m, DONG, None, base=.6)
    net(s, [(55, 80 + b), (56.4, 95), (57 + hem * .4, 111)], '#bf9234', 1.6, ins)
    net(s, [(27 - hem, 107.4), (45, 109), (62 + hem * .5, 108)], '#eccb72', 1, ins)
    for x in (37 - hem * .6, 42 - hem * .3, 47, 52):
        net(s, [(x - 1.8, 104.6), (x, 101.4), (x + 1.8, 102.6), (x + .8, 104.2)], '#eccb72', .9, ins)
    x = L * .5 - hem * .1
    ban_tinh(s, 47 + x, 80 + b)
    tui(s, 54 + x, 85 + b, 3.2, DONG)


def ng_yeu(s, d, b, L, hem, ins):
    s.part(s.poly([(42 - hem * .3, 84 + b), (47 - hem * .3, 83 + b), (47.6 - hem * .3, 89 + b), (42.6 - hem * .3, 90 + b)], False) & ins, ao_phai.MAU['yeu'][1], OUT, base=.6)
    x = L * .5 - hem * .1
    tui(s, 48.6 + x, 82.6 + b, 3.4)
    net(s, [(55 + x, 79 + b), (55.6 + x, 87 + b)], OUT, 2.6)
    net(s, [(55 + x, 79 + b), (55.6 + x, 87 + b)], '#c9a97a', 1.1)
    s.part(s.poly([(54 + x, 86 + b), (57.4 + x, 86 + b), (55.8 + x, 92 + b, 1)], False), CREAM, OUT, base=.7)


def ng_quy(s, d, b, L, hem, ins):
    """Áo ngoài mỏng khoác hờ, phía trước lộ áo trong sẫm."""
    N = _N(L, b)
    th = s.poly(N((53, 53), (59, 57), (59.6, 66), (58, 71.6, 1), (52, 71.6, 1), (52.6, 62)))
    s.part(th, d['mau_than'], OUT, base=.62)
    s.part(s.stroke(N((51, 54), (54.6, 58.6), (58, 65)), 2.4) & dilate(th), ao_phai.MAU['quy'][2], None, base=.7)
    net(s, N((46.4, 53), (51.6, 61), (51.2, 71)), '#ced9ec', 1.2)
    net(s, [(57.4 + L * .5, 80 + b), (58, 95), (60 + hem * .5, 111)], '#ced9ec', 1.2, ins)
    net(s, [(27 - hem, 110), (45, 111.4), (60 + hem * .5, 110.6)], '#ced9ec', 1.1, ins)


def ng_ban_yeu(s, d, b, L, hem, ins):
    m = s.poly([(18, 104), (45, 106.4), (80, 105), (80, 118), (18, 118)], False) & ins
    s.part(m, KEM, None, base=.62, folds=[(s.stroke([(x, 105), (x - 1, 114)], 1.2), -.2, .4) for x in (36, 42, 49, 56)])
    net(s, [(55.6, 80 + b), (57, 94), (58 + hem * .4, 105)], '#f0b692', 1.8, ins)
    T = ao_phai.MAU['ban-yeu'][1]
    x = L * .5
    for a, ln in ((-1.4, 13), (2, 10)):  # nơ thắt lệch
        s.part(s.stroke([(55 + x, 76.6 + b), (55 + x + a - hem * .3, 77 + ln + b)], 2.4, 3.2), T, OUT, base=.66)
    s.part(s.ell(53 + x, 75.4 + b, 2.6, 2) | s.ell(57.4 + x, 75.4 + b, 2.2, 1.9), T, OUT, base=.78, round_=1.2)


NGANG = {'dao-mon': ng_dao_mon, 'hop-hoan': ng_hop_hoan, 'huyet-sat': ng_huyet_sat, 'phat-mon': ng_phat_mon, 'khi-tong': ng_khi_tong, 'sat-thu': ng_sat_thu, 'tran-tong': ng_tran_tong, 'quy-tong': ng_quy_tong,
         'ngu-doc': ng_ngu_doc, 'khoi-loi': ng_khoi_loi, 'thuong-hoi': ng_thuong_hoi, 'yeu': ng_yeu, 'quy': ng_quy, 'ban-yeu': ng_ban_yeu}


# ---------- ngang: món phủ vai gần, vẽ sau ống tay ----------
def _ng(el):
    return (el[0] - 40) * .35


def va_huyet_sat(s, d, b, L, el, h):
    N = _N(L, b)
    s.part(s.poly(N((38.4, 57), (40.6, 53), (46, 52), (50, 55), (51.4, 61.6, 1), (47.4, 60.8), (45, 65, 1), (42, 61.4), (37, 62.6, 1))), SAT, OUT, base=.6)
    net(s, N((40.4, 57.6), (45, 55.4), (49, 57.8)), '#8a8698', .9)


def va_tran_tong(s, d, b, L, el, h):
    N, n = _N(L, b), _ng(el)
    for m in (s.poly(N((37 + n, 62, 1), (49.6 + n, 62, 1), (51 + n, 70.6, 1), (44 + n, 73), (35.4 + n, 71, 1))), s.poly(N((36.6 + n * .5, 59, 1), (50 + n * .5, 59, 1), (51.4 + n * .5, 66, 1), (44 + n * .5, 68.4), (35.4 + n * .5, 66.4, 1)))):
        s.part(m, BAC, OUT, base=.56)
    m = s.poly(N((37, 56), (40, 52.4), (45, 51.4), (50, 53.6), (52, 60.6, 1), (44, 63.6), (35.6, 61, 1)))
    s.part(m, BAC, OUT, base=.62)
    net(s, N((37.4, 59.4), (44, 61.4), (50.4, 59)), '#6c7282', 1, erode(m))
    net(s, N((41.6, 57.6), (43, 55.2), (46, 55.4), (45.6, 58)), '#6c7282', 1, erode(m))
    x, y = N((51.4, 62))[0]
    tua(s, x, y + 2, 6)
    s.part(s.poly([(x, y - 3, 1), (x + 2.4, y, 1), (x, y + 3, 1), (x - 2.4, y, 1)], False), BAC, OUT, base=.76)


def va_quy_tong(s, d, b, L, el, h):
    N, n = _N(L, b), _ng(el)
    m = tay_ngan(s, ao_phai.MAU['quy-tong'][0], N, n, None, 2, 1.2, True)
    (x1, y1), (x2, y2) = N((40 + n, 74.6), (46.6 + n, 74))
    lua(s, x1, y1, .9, erode(m))
    lua(s, x2, y2, .95, erode(m), -1)
    m = s.poly(N((38, 50, 1), (42, 49.6, 1), (46, 51.4, 1), (50, 50.6, 1), (52.6, 54, 1), (56, 56, 1), (54, 58.4, 1), (54.4, 62.6, 1), (50.4, 60.8, 1), (48, 65, 1), (45, 61.4, 1), (41.4, 65.4, 1), (39.6, 61, 1), (35, 62.6, 1), (36, 58, 1), (33, 56, 1), (36.6, 53.6, 1)), False)
    s.part(m, LONG, OUT, base=.6, round_=2)
    for a in (((39, 53), (39, 58)), ((43.6, 53), (44, 59)), ((48.4, 54), (49.4, 59))):
        net(s, N(*a), '#716b7c', 1, erode(m), .6)


def va_ngu_doc(s, d, b, L, el, h):
    tay_ngan(s, ao_phai.MAU['ngu-doc'][0], _N(L, b), _ng(el), '#4f9450')


def va_khoi_loi(s, d, b, L, el, h):
    N, n = _N(L, b), _ng(el)
    tay_ngan(s, ao_phai.MAU['khoi-loi'][0], N, n, '#534b43')
    s.part(s.poly(N((37 + n * .4, 58, 1), (50 + n * .4, 58, 1), (50.6 + n * .4, 63.6, 1), (44 + n * .4, 65.4), (36.4 + n * .4, 63.8, 1))), NAU, OUT, base=.52)
    m = s.poly(N((38, 53.4, 1), (49.4, 53, 1), (51, 60, 1), (44, 61.6), (36.8, 60.4, 1)))
    s.part(m, NAU, OUT, base=.68)
    net(s, N((38, 58.8), (44, 60), (50, 58.4)), '#5a3521', 1, erode(m))
    s.dots(N((40, 55.6), (47.6, 55.2), (39.6, 57.4), (48.4, 57)), '#f0cf6e')


def va_thuong_hoi(s, d, b, L, el, h):
    N = _N(L, b)
    m = s.poly(N((38.4, 54.6), (44, 52.6), (49.6, 55), (50.4, 62), (46, 66, 1), (42, 65, 1), (37.6, 61)))
    s.part(m, ao_phai.MAU['thuong-hoi'][0], OUT, base=.66)
    net(s, N((38, 60.6), (42.4, 64), (46, 64.6), (50, 61.6)), '#eccb72', 1.7, m)
    net(s, N((41.4, 57), (44, 59), (43.4, 61), (46.6, 60), (47, 57)), '#bf9234', 1, erode(m))


def va_yeu(s, d, b, L, el, h):
    N, n = _N(L, b), _ng(el)
    tay_ngan(s, REU, N, n, None, -1.4, -.6, True)
    s.part(s.poly(N((38.6, 54), (44, 52.4), (50, 54.6), (50.6, 60, 1), (48, 59.4), (46.6, 64, 1), (43.4, 60.8), (40.6, 64.4, 1), (39.6, 60.4), (36.4, 61, 1))), ao_phai.MAU['yeu'][0], OUT, base=.64)
    a, c = lerp(el, h, .46), lerp(el, h, .84)
    m = s.stroke([a, c], 9, 8)  # bao tay lông
    for x, y in ((a[0] - 4, a[1] + 1), (a[0] + 4, a[1] + 1), (c[0] - 3.6, c[1]), (c[0] + 3.6, c[1])):
        m |= s.poly([(x - 1.6, y - 1.6), (x + 1.6, y - 1.6), (x + (1.4 if x > a[0] else -1.4), y + 2.4, 1)], False)
    s.part(m, NAU, OUT, base=.6, round_=1.4)
    s.part(s.ell(*h, 3.2, 3.2), _da(d), OUT, base=.7, round_=1.4)


def va_quy(s, d, b, L, el, h):
    tay_ngan(s, ao_phai.MAU['quy'][0], _N(L, b), _ng(el), '#ced9ec', 3, 1.4)


def va_ban_yeu(s, d, b, L, el, h):
    tay_ngan(s, ao_phai.MAU['ban-yeu'][0], _N(L, b), _ng(el), '#f0b692')


def _da(d):
    import tuy_bien as tb
    return tb.DA[d.get('da', 'trang')]


VAI = {'huyet-sat': va_huyet_sat, 'tran-tong': va_tran_tong, 'quy-tong': va_quy_tong, 'ngu-doc': va_ngu_doc, 'khoi-loi': va_khoi_loi, 'thuong-hoi': va_thuong_hoi, 'yeu': va_yeu, 'quy': va_quy, 'ban-yeu': va_ban_yeu}


# ---------- ngang: tai, sừng, đồ cài đầu. xa: phần bên kia, vẽ trước tóc ----------
def _tai(ngoai, trong, mau_trong, dx):
    def f(s, rp, xa):
        P = [(x + (dx if xa else 0), y, *r) for x, y, *r in ngoai]
        s.part(s.poly(P), rp, OUT, base=.46 if xa else .6)
        if not xa:
            s.part(s.poly(trong), mau_trong, None, base=.6)
    return f


def _sung_rong(s, rp, xa):
    import ba_toc
    x = 5 if xa else 0
    P = lambda *p: [(a + x, b) for a, b in p]
    m = s.stroke(P((50, 27), (46.6, 20), (41.4, 14.6)), 4.4, 3.2) | s.stroke(P((41.4, 14.6), (37.4, 8.6), (39, 1.6)), 3, 1) | s.stroke(P((42.4, 15.6), (36.6, 14), (32.4, 9.4)), 2.4, 1) | s.stroke(P((47.6, 21.6), (53, 17), (54, 11.6)), 2.2, 1)
    s.fill(dilate(m), OUT)
    s.part(m, ba_toc.SUNG, None, base=.5 if xa else .62, round_=1.3)
    s.part(s.stroke(P((37.8, 10), (37.4, 6), (39, 1.6)), 2.8, 1.2) | s.stroke(P((35, 12.4), (32.4, 9.4)), 2.2, 1), ba_toc.SUNG2, None, base=.62, round_=1.1)


def _long_chim(s, rp, xa):
    import ba_toc
    if xa:
        return
    s.part(s.stroke([(33, 32), (41, 29), (51, 27.6), (63, 30.6)], 2.2), ba_toc.DA_NAU, OUT, base=.6)
    ba_toc.long_chim(s, 43, 33, 142, 12)
    ba_toc.long_chim(s, 44.4, 35, 112, 11)


def _tram_da(s, rp, xa):
    import ba_toc
    if xa:
        return
    s.fill(s.stroke([(35.6, 18.6), (59.4, 17)], 2.8), OUT)
    s.fill(s.stroke([(36, 18.6), (59, 17)], 1.1), '#b2c8b8')
    for x, y in ((35.4, 18), (60, 16)):
        m = s.ell(x, y, 2.3, 2.3)
        s.fill(dilate(m), OUT)
        s.part(m, ba_toc.DA_XANH, None, base=.66, round_=1)


HONG = ramp('#a24a5c', '#d07a86', '#f0a8ac')
DAU_NGANG = {'tai-soi': _tai([(40, 25, 1), (39.4, 15), (43, 6.6, 1), (50, 14), (53.4, 25, 1), (47, 27, 1)], [(45.4, 24, 1), (43.8, 15), (45, 11.4, 1), (49, 17), (50.6, 24, 1)], ramp('#6a605c', '#9c918a', '#cdc4ba'), 7),
             'tai-meo': _tai([(40, 26, 1), (42.6, 12, 1), (53.4, 24, 1), (47, 27, 1)], [(45, 24, 1), (44.6, 16.6, 1), (50.4, 23.4, 1)], HONG, 7),
             'tai-cao': _tai([(39, 26, 1), (42.6, 6.6, 1), (53.4, 24, 1), (47, 27, 1)], [(45, 24, 1), (44.6, 12.4, 1), (50.4, 23.4, 1)], HONG, 7),
             'sung-rong': _sung_rong, 'long-chim': _long_chim, 'tram-da': _tram_da} | toc_huong.DAU
