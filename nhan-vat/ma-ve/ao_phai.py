"""Áo sáu phái và bốn tộc, vẽ theo ảnh mẫu Khang gửi (thư mục mau/): Trận tông, Ngự thú tông, Quỷ tông, Ngũ độc môn, Khôi lỗi môn, Thương hội,
Yêu tộc, Vũ tộc, Quỷ tộc, Bán yêu. Chỉ giữ món nhìn ra được ở cỡ pixel. tuy_bien.ve gọi sau_chan, hoa_van, phu_kien, vai_ngoai; chỉ có mặt trước."""
import math
from nhanvat import OUT, LEATHER, CREAM
from pix import ramp, erode, dilate

BAC = ramp('#5d6270', '#8b91a0', '#b9bfca', '#dfe3ea', '#ffffff')
DONG = ramp('#8f6420', '#c99838', '#f0cf6e', '#fff0b8')
GO = ramp('#5a3b22', '#7f5632', '#a67746', '#c99b66')
NAU = ramp('#3a2114', '#5a3521', '#7d4d2f', '#a06a42', '#c08c5e')
LONG = ramp('#17151c', '#26232c', '#3a3642', '#544f5e', '#716b7c')
NGOC = ramp('#2b6a4a', '#4b9c6c', '#86cf98', '#cdf2d2')
XANH = ramp('#173d3c', '#24595a', '#357a76', '#5ba39a')
VU = ramp('#8ba0bd', '#bccbdf', '#e4ecf5', '#ffffff')
MA = '#2fa35c', '#8df0ac'  # lửa ma trơi: thân, lõi
MAU = {  # áo, viền, lớp lót, đai và ủng
    'tran-tong': (ramp('#5d6270', '#7f8594', '#a3a8b6', '#c2c6d1', '#dfe2e9'), ramp('#4b5060', '#656b7c', '#858b9b'), ramp('#c3c9d2', '#e6e9ee', '#ffffff'), BAC),
    'ngu-thu': (ramp('#3f2216', '#5e3624', '#7e4a31', '#9a6244', '#b98059'), ramp('#173d3c', '#24595a', '#357a76'), ramp('#c4b592', '#e2d6b6', '#f5edd6'), NAU),
    'quy-tong': (ramp('#17151c', '#211e28', '#2e2a36', '#3f3a49', '#575163'), ramp('#3a3547', '#4d475d', '#665f78'), ramp('#2c2836', '#3d384a', '#524b62'), ramp('#15131a', '#221f29', '#34303d', '#4b4656')),
    'ngu-doc': (ramp('#2c1c45', '#412a63', '#5a3a84', '#7450a0', '#9672bc'), ramp('#33683a', '#4f9450', '#7cc070'), ramp('#c9bfae', '#e8e0d0', '#fbf6ea'), ramp('#241738', '#38254f', '#4f376c', '#6a4e8a')),
    'khoi-loi': (ramp('#4a443d', '#655d54', '#81786c', '#9c9285', '#b8ae9f'), ramp('#3c3630', '#534b43', '#6d6359'), ramp('#b5aa98', '#d9d0c0', '#f0eadc'), ramp('#3a2416', '#573722', '#7a5032', '#9c6c46')),
    'thuong-hoi': (ramp('#121214', '#1d1c1f', '#2a292c', '#3b3a3d', '#535156'), ramp('#8a6420', '#bf9234', '#eccb72'), ramp('#c4b592', '#e2d6b6', '#f5edd6'), ramp('#121214', '#1d1c1f', '#2a292c', '#3b3a3d')),
    'yeu': (ramp('#42261a', '#633b27', '#845236', '#a36c49', '#c08a62'), ramp('#4e4426', '#6f6238', '#93834f'), ramp('#5f5636', '#80754c', '#a39768'), ramp('#2c2420', '#453a32', '#625447', '#85735f')),
    'vu-toc': (ramp('#7f95b4', '#b4c5da', '#dbe5f0', '#f0f5fa', '#ffffff'), ramp('#4f7196', '#7397bb', '#a3c0da'), ramp('#c3c9d2', '#e6e9ee', '#ffffff'), ramp('#4a6a90', '#6b8fb6', '#96b6d4', '#c4d8ea')),
    'quy': (ramp('#45436a', '#5a5880', '#75739a', '#9391b4', '#b4b3cf'), ramp('#2d2b45', '#403d5e', '#565378'), ramp('#a9b0d0', '#ccd4ea', '#eef2fb'), ramp('#2d2b45', '#444163', '#5e5b80', '#7d7b9e')),
    'ban-yeu': (ramp('#7c2a2c', '#a8413e', '#c95d54', '#e07f71', '#f0a594'), ramp('#b5694a', '#d98f6a', '#f0b692'), ramp('#cbb48e', '#e8d8b6', '#f8efd8'), ramp('#5a3423', '#7d4b33', '#a06747', '#c08a68')),
}
KEM = ramp('#b59d78', '#d3bf98', '#ebdcba', '#f8efd8', '#fffaea')
MAC = {  # tuỳ chọn riêng cho tuy_bien.ve
    'tran-tong': dict(ao='dai', ta_lien=True, tay_gon=True, dai=NAU, khong_that=True),
    'ngu-thu': dict(ao='vo', mau_tay=ramp('#6b4a2c', '#8d6640', '#b08656', '#cba474', '#e2c497'), mau_than=ramp('#6b4a2c', '#8d6640', '#b08656', '#cba474', '#e2c497'), quan=ramp('#33201a', '#4a2f25', '#654334', '#825a47'), khong_that=True),
    'quy-tong': dict(ao='dai', rach=True, khong_that=True),
    'ngu-doc': dict(ao='dai', ta_lien=True, mau_co=ramp('#4a2f72', '#64438f', '#8361ac'), mau_tay=ramp('#4e3478', '#6b4a98', '#8a66b6', '#a985cf', '#c8abe2'), khong_that=True),
    'khoi-loi': dict(ao='vo', vat_dai=True, mau_tay=ramp('#6a645a', '#8a8376', '#aaa294', '#c6beb0', '#ddd6c9'), quan=ramp('#3c3731', '#544d45', '#6f675c', '#8b8274'), khong_that=True),
    'thuong-hoi': dict(ao='dai', ta_lien=True, dai=DONG, khong_that=True),
    'yeu': dict(ao='vo', rach=True, tay_tran=True, dai=ramp('#23291c', '#343c29', '#495239', '#646d4e'), quan=ramp('#23291c', '#343c29', '#495239', '#646d4e'), khong_that=True),
    'vu-toc': dict(ao='dai', mau_ta=ramp('#6f90b6', '#93b1cf', '#bcd2e6'), khong_that=True),
    'quy': dict(ao='dai', mau_ta=ramp('#2d2b45', '#403d5e', '#565378'), mau_than=ramp('#2d2b45', '#403d5e', '#565378', '#706d94', '#8f8db0')),
    'ban-yeu': dict(ao='dai', ta_lien=True, mau_tay=KEM, dai=ramp('#b5694a', '#d98f6a', '#f0b692', '#fbd3b6'), khong_that=True),
}
G2 = (-1, 1)
# mã áo -> các hàm vẽ riêng của áo NPC, đăng ký ở npc*.py. Mặt trước: sau_chan, hoa_van, phu_kien, vai_ngoai, tren_dau.
# Lưng: lung_sau, lung_vay, lung_phu, lung_vai, lung_dau. Ngang: ngang_sau, ngang_than, ngang_vai, ngang_dau (tham số như các hàm cùng tên bên dưới).
RIENG = {}


def rieng(viec, s, d, *a):
    """Gọi hàm vẽ riêng của áo NPC; trả về True nếu áo này là của NPC."""
    R = RIENG.get(d['phai'])
    if R is None:
        return False
    if viec in R:
        R[viec](s, d, *a)
    return True


def tren_dau(s, d):
    """Đồ đội, trâm vẽ sau cùng trên đầu."""
    rieng('tren_dau', s, d)


def _q(g):
    return lambda *P: [(49 + g * a, y, *r) for a, y, *r in P]


def net(s, P, c, w=1., trong=None, w2=None):
    m = s.stroke(P, w, w if w2 is None else w2)
    s.fill(m if trong is None else m & trong, c)


def lua(s, x, y, k, trong=None, g=1):
    """Ngọn lửa ma trơi: thân xanh, lõi sáng."""
    q = lambda P: [(x + g * a * k, y + b * k, *r) for a, b, *r in P]
    for H, c in (([(0, 0), (3.4, -2.6), (2.6, -6), (3.6, -9.4, 1), (.6, -7.4), (-1, -12.4, 1), (-2, -7), (-3.6, -3)], MA[0]), ([(0, -.6), (1.8, -2.6), (.6, -4.6), (-.6, -8, 1), (-1.8, -3)], MA[1])):
        m = s.poly(q(H))
        s.fill(m if trong is None else m & trong, c)


def tay_ngan(s, C, mep=None, rong=0., dai=0., rach=False):
    """Tay áo ngắn phủ ngoài ống tay. Trả về hai mảng để thêu lên."""
    ra = []
    for g in G2:
        q = _q(g)
        m = s.poly(q((6.6, 54, 1), (13, 55.4), (17.6, 60.4), (21.8 + rong, 70.4 + dai, 1), (17, 72.6 + dai), (9.6, 72 + dai, 1), (7.6, 63)))
        if rach:
            for x in (13.6, 16.4, 19.4):
                m = m & ~s.poly(q((x - 1.2, 75 + dai), (x + 1.4, 75 + dai), (x + .4, 68.6 + dai + x % 2)), False)
        s.part(m, C, OUT, base=.62, folds=[(s.stroke(q((12.6, 58), (15.6, 64), (16.4, 72 + dai)), 1.2), -.22, .6)])
        if mep:
            s.fill(s.stroke(q((9.6, 70.6 + dai), (17, 71.2 + dai), (22.4 + rong, 69 + dai)), 1.9) & erode(m), mep)
        ra.append(m)
    return ra


def tua(s, x, y, ln, mau=BAC):
    s.part(s.poly([(x - 1, y), (x + 1, y), (x + 1.8, y + ln), (x - 1.8, y + ln)], False), mau, OUT, base=.62)


def tui(s, x, y, r=3.6, mau=NAU):
    s.part(s.poly([(x - r * .6, y - r), (x + r * .6, y - r), (x + r, y + r * .6), (x, y + r * 1.2), (x - r, y + r * .6)]), mau, OUT, base=.6)
    net(s, [(x - r * .6, y - r * .3), (x + r * .6, y - r * .3)], DONG[2])


def long_ria(s, P, ln, C, g):
    """Dải lông xù dọc theo P: các chỏm nhọn chĩa ra ngoài."""
    m = s.stroke(P, 3)
    for i, (x, y) in enumerate(P):
        m |= s.poly([(x - 1.8 * g, y - 1.4, 1), (x + 1.8 * g, y - .4, 1), (x + g * (1 + i % 2), y + ln, 1)], False)
    s.part(m, C, OUT, base=.6, round_=1)


def sau_chan(s, d, sau=False):
    """Tà áo sau lưng: nhìn từ trước thì vẽ trước chân, nhìn từ lưng (sau) thì vẽ sau chân và liền hơn."""
    if rieng('lung_sau' if sau else 'sau_chan', s, d):
        return
    if d['phai'] == 'ngu-thu' and sau:
        for g in G2:
            q = _q(g)
            m = s.poly(q((.4, 78, 1), (12, 80), (15.8, 98), (17, 109, 1), (9, 113, 1), (1.4, 108, 1)))
            s.part(m, XANH, OUT, base=.56, folds=[(s.stroke(q((8, 84), (11, 110)), 1.2), -.22, .5)])
            net(s, q((1.8, 107), (9, 111.6), (17, 108)), '#5ba39a', 1.2, erode(m))
    elif d['phai'] == 'ngu-thu':
        for g in G2:
            q = _q(g)
            s.part(s.poly(q((2, 78), (12, 80), (16.4, 98), (17.4, 108, 1), (11, 112, 1), (4, 106, 1))), XANH, OUT, base=.5, folds=[(s.stroke(q((9, 84), (12, 108)), 1.2), -.2, .5)])


def hoa_van(s, d, ins, T):
    p = d['phai']
    if p not in MAU or rieng('hoa_van', s, d, ins, T):
        return
    C, T4, U, G = MAU[p]
    if p == 'tran-tong':  # tà giữa có bát quái, bùa vàng hai bên
        m = s.poly([(44.4, 78, 1), (53.6, 78, 1), (55, 102, 1), (49, 109.6, 1), (43, 102, 1)], False) & ins
        s.part(m, C, None, base=.72)
        s.fill(m & ~erode(m), '#5d6270')
        for g in G2:
            net(s, _q(g)((8.4, 79), (11.6, 95), (13.4, 111)), '#6c7282', 1.2, ins)
        s.part(s.ell(49, 95, 4, 4), ramp('#4b5060', '#656b7c', '#858b9b'), None, base=.6)
        s.part(s.ell(49, 95, 2.2, 2.2), BAC, None, base=.8)
        s.dots([(48, 95), (48, 94), (49, 96)], '#4b5060')
    elif p == 'quy-tong':
        for x, y, k in ((35.4, 110, .8), (40, 112, .95), (45, 112, .7), (53, 112, .7), (58, 112, .95), (62.6, 110, .8)):
            lua(s, x, y, k, ins)
        s.part(s.poly([(50.6, 78), (55.4, 78), (57.6, 96), (58, 107, 1), (54.6, 104, 1), (52, 107.6, 1)], False) & ins, XANH, OUT, base=.6)
    elif p == 'ngu-doc':  # nhiều tà chồng nhau viền xanh, váy tím sẫm bên trong
        s.part(ins & s.poly([(28, 103), (70, 103), (70, 118), (28, 118)], False), ramp('#241738', '#38254f', '#4f376c'), None, base=.6)
        ta_ao(s, ins, C, '#4f9450')
    elif p == 'khoi-loi':  # vân gỗ
        for x, a in ((39, -1.6), (43.4, -.8), (55, .8), (59, 1.6)):
            net(s, [(x, 82), (x + a, 93)], '#655d54', .8, ins)
    elif p == 'thuong-hoi':  # tà đen viền vàng, sóng vàng ở gấu
        ta_ao(s, ins, C, '#bf9234')
        net(s, [(31, 110), (49, 112.6), (67, 110)], '#eccb72', 1.6, ins)
        for x in (38, 42.6, 47, 51.4, 56, 60.4):
            s.fill(s.stroke([(x - 1.8, 103.6), (x, 100.4), (x + 1.8, 101.6), (x + .8, 103.2)], .9) & ins, '#eccb72')
    elif p == 'yeu':  # vết vá
        s.part(s.poly([(38, 84), (43, 83), (43.6, 89), (38.6, 90)], False) & ins, T4, OUT, base=.6)
        for x, y in ((40, 82), (44, 86), (39, 91)):
            net(s, [(x - 1, y), (x + 1, y + 1)], '#c08a62', .8, ins)
    elif p == 'vu-toc':  # hoa lông ở gấu váy
        for x, y, a in ((37, 109, -1), (43, 111, -.4), (55, 111, .4), (61, 109, 1)):
            net(s, [(x, y), (x + a, y - 8)], '#a3c0da', 1.6, ins, .6)
    elif p == 'quy':  # áo ngoài mỏng, viền sáng
        for g in G2:
            net(s, _q(g)((5.6, 79), (8.6, 96), (11, 113)), '#ced9ec', 1.1, ins)
    elif p == 'ban-yeu':  # váy đỏ xẻ một bên, váy lót kem
        m = s.poly([(28, 104.6), (43, 106.4), (44, 98), (47, 106.8), (58, 106.4), (70, 104.6), (70, 118), (28, 118)], False) & ins
        s.part(m, KEM, None, base=.62, folds=[(s.stroke([(x, 105), (x + (x - 49) * .1, 114)], 1.2), -.2, .4) for x in (38, 45, 53, 60)])
        net(s, [(44.6, 79), (44.4, 97), (43, 106)], '#f0b692', 2, ins)
        for x, a in ((40, -3), (51, .6), (56, 3)):
            net(s, [(x, 82), (x + a, 104)], '#a8413e', 1, ins)

def ta_ao(s, ins, C, vien):
    """Tà giữa nhọn và hai tà bên có viền, chừa gấu váy trong."""
    for g in G2:
        q = _q(g)
        m = s.poly(q((3, 78, 1), (12, 78, 1), (15.6, 96), (17, 104, 1), (6.6, 106, 1), (5, 92)), False) & ins
        s.part(m, C, None, base=.62, folds=[(s.stroke(q((8, 82), (11.6, 103)), 1.1), -.24, .5)])
        net(s, q((3, 78), (5.4, 92), (6.8, 105.4), (17.4, 103.4)), vien, 1.4, ins)
    m = s.poly([(45, 78, 1), (53, 78, 1), (54, 101, 1), (49, 106.4, 1), (44, 101, 1)], False) & ins
    s.part(m, C, None, base=.7)
    net(s, [(45, 79), (44, 101), (49, 106), (54, 101), (53, 79)], vien, 1.3, ins)


def bo_canh(s, x, y):
    """Con bọ bạc trên đai Ngũ độc môn."""
    for a in (-1, 0, 1):
        net(s, [(x - 3, y + a * 2), (x + 3, y - a * 2)], '#8b91a0', .8)
    s.part(s.ell(x, y, 1.9, 2.3), BAC, '#4b4460', base=.75, round_=.8)


def phu_kien(s, d):
    p = d['phai']
    if p not in MAU or rieng('phu_kien', s, d):
        return
    C, T, U, G = MAU[p]
    if p == 'tran-tong':
        for g in G2:
            q = _q(g)
            s.part(s.stroke(q((9.4, 54), (9, 64), (8.4, 72.4)), 3), T, None, base=.72)
            for y in (57, 61, 65, 69):
                s.dots([(49 + g * 9 - (g > 0), y), (50 + g * 9 - (g > 0), y)], '#c2c6d1')
            x = 49 + g * 9.6  # bùa vàng
            s.part(s.poly([(x - 2.2, 80, 1), (x + 2.2, 80, 1), (x + 2.6, 93, 1), (x - 1.8, 93, 1)], False), ramp('#b8892e', '#e3b94c', '#f7dc84'), OUT, base=.66)
            s.dots([(x, 83), (x, 84), (x - 1, 85), (x + 1, 86), (x, 87), (x, 89), (x, 90)], '#a5382c')
        for x in (43, 49, 55):
            s.part(s.ell(x, 75.8, 2.3, 2.3), DONG, OUT, base=.66, round_=1)
    elif p == 'ngu-thu':
        for g in G2:  # thân áo khoác nâu hai bên, lộ áo vải trong
            q = _q(g)
            m = s.poly(q((7.4, 53, 1), (13, 56), (13.4, 63), (10.4, 73, 1), (6.4, 73, 1), (8.6, 63)))
            s.part(m, C, OUT, base=.6)
        s.part(s.poly([(40, 71), (58, 71), (58, 74), (40, 74)], False), XANH, OUT, base=.6)
        s.fill(s.stroke([(41, 56), (58.4, 74)], 4.6), OUT)
        s.part(s.stroke([(41.4, 56.4), (58, 73.6)], 2.8), NAU, None, base=.72)
        s.part(s.ell(47.4, 62.6, 2.5, 2.5), DONG, OUT, base=.66, round_=1)
        s.dots([(47, 62), (48, 63)], '#5a3521')
        tui(s, 41, 84, 4)
        s.part(s.poly([(55, 80), (59.6, 80), (60.6, 91), (56, 91)], False), KEM, OUT, base=.66)  # cuộn giấy, lông chim
        net(s, [(55.4, 84), (60, 84)], '#357a76', 1.2)
        net(s, [(58, 92), (59.4, 97)], '#5ba39a', 1.8, None, .8)
    elif p == 'quy-tong':
        for g in G2:
            lua(s, 49 + g * 8.6, 72, .95, g=g)
            net(s, _q(g)((6, 56), (7.6, 60), (6, 63)), MA[0], 1)
        net(s, [(45, 70), (47.6, 66.6), (50, 64), (51, 60)], MA[0], 1.1)
        for x, y in ((42, 81), (45, 82.4)):
            s.part(s.ell(x, y, 1.8, 2), DONG, OUT, base=.66, round_=.8)
        tui(s, 40.6, 88, 3, LONG)
        s.part(s.ell(60, 84, 2.8, 2.8), NGOC, OUT, base=.7, round_=1)
        s.dots([(59.6, 84), (60.4, 84)], OUT)
    elif p == 'ngu-doc':
        for x in (43, 49, 55):
            bo_canh(s, x, 75.8)
        for x, h in ((40.4, 7), (44, 6)):  # lọ độc
            s.part(s.poly([(x - 1, 80), (x + 1, 80), (x + 2, 83), (x + 2, 81 + h), (x - 2, 81 + h), (x - 2, 83)]), ramp('#33683a', '#5fae5a', '#a6e88c', '#e6ffd8'), OUT, base=.68)
            net(s, [(x - .8, 80), (x + .8, 80)], '#c08c5e', 1.4)
        tui(s, 57, 84, 3.4, ramp('#38254f', '#5a3f7c', '#7d5ea4', '#a486c8'))
        tua(s, 53, 82, 10, ramp('#33683a', '#4f9450', '#7cc070'))
    elif p == 'khoi-loi':
        for g in G2:
            net(s, _q(g)((10.6, 56), (9.6, 66), (9.6, 72)), OUT, 3)
            net(s, _q(g)((10.6, 56), (9.6, 66), (9.6, 72)), '#7a5032', 1.6)
        for x in (43.6, 54.4):  # bánh răng trên đai
            m = s.ell(x, 75.8, 2.1, 2.1)
            for a in range(0, 360, 60):
                m |= s.ell(x + 2.6 * math.cos(math.radians(a)), 75.8 + 2.6 * math.sin(math.radians(a)), .8, .8)
            s.part(m, DONG, OUT, base=.6, round_=1)
            s.dots([(x, 75.8)], OUT)
        for y, m in ((82, ramp('#6e1c1a', '#a32e28', '#cf5044')), (88, ramp('#8d8272', '#bdb29e', '#e4dccb'))):  # cuộn chỉ
            s.part(s.poly([(38, y - 1.8), (43.4, y - 1.8), (43.4, y + 1.8), (38, y + 1.8)], False), m, OUT, base=.64)
            for x in (37.4, 44):
                net(s, [(x, y - 2.2), (x, y + 2.2)], '#a67746', 1.4)
        tui(s, 57, 84, 3.8)
    elif p == 'thuong-hoi':
        for g in G2:  # hai dải vàng thẳng
            q = _q(g)
            m = s.stroke(q((7.6, 52.6), (8.4, 62), (7.6, 72.4)), 4)
            s.fill(dilate(m), OUT)
            s.part(m, DONG, None, base=.6)
            for y in (57, 62, 67):
                s.dots([(49 + g * 8.2, y), (49 + g * 8.2, y + 1), (49 + g * 7, y + 2)], '#8f6420')
        s.part(s.poly([(46, 75.8), (49, 73), (52, 75.8), (49, 78.6)], False), ramp('#8f6420', '#f0cf6e', '#fff0b8'), OUT, base=.7)
        s.part(s.poly([(37.8, 81, 1), (45, 81, 1), (45, 91, 1), (37.8, 91, 1)], False), GO, OUT, base=.5)  # bàn tính
        for x in (39.6, 41.4, 43.2):
            for y in (83, 85, 88, 89.6):
                s.dots([(x, y)], '#f0cf6e')
        net(s, [(38.6, 86.4), (44.6, 86.4)], '#5a3b22')
        s.part(s.ell(54, 83, 2.2, 2.2), NGOC, OUT, base=.7, round_=1)
        tua(s, 54, 86, 7, ramp('#8f6420', '#c99838', '#f0cf6e'))
        tui(s, 59, 86, 3.4, DONG)
    elif p == 'yeu':
        for x, y in ((56, 58), (55.4, 62), (54.6, 66), (53.4, 70)):  # dây da khâu ngực
            net(s, [(x - 1.4, y), (x + 1.4, y + 1)], '#c9a97a', 1)
        tui(s, 57.4, 83, 3.4)
        net(s, [(42, 79), (41, 88)], OUT, 2.6)
        net(s, [(42, 79), (41, 88)], '#c9a97a', 1.1)
        s.part(s.poly([(39.4, 87), (42.6, 87), (41, 93, 1)], False), CREAM, OUT, base=.7)  # nanh thú
    elif p == 'vu-toc':
        for g in G2:  # tà lông vũ dưới đai
            q = _q(g)
            for a, ln in ((9, 9), (6, 11), (3, 13)):
                m = s.poly(q((a - 1.6, 78), (a + 1.8, 78), (a + 2.8, 78 + ln * .7), (a + 1.4, 78 + ln, 1), (a - 1, 78 + ln * .7)))
                s.part(m, VU, OUT, base=.68)
                net(s, q((a + 1.2, 78 + ln * .7), (a + 1.4, 77.4 + ln)), '#7397bb', 1.6)
        s.part(s.stroke([(43, 75), (49, 76.4), (55, 75)], 2.4) | s.ell(49, 76, 2.6, 2.6), VU, OUT, base=.78, round_=1)
        for g in G2:
            s.part(s.stroke([(49, 78), (49 + g * 2.4, 90)], 2.2, 2.8), VU, OUT, base=.72)
    elif p == 'quy':  # áo ngoài khoác hờ
        for g in G2:
            q = _q(g)
            m = s.poly(q((7, 53, 1), (13, 56), (13.4, 64), (10.4, 75, 1), (5.8, 75, 1), (8, 63)))
            s.part(m, C, None, base=.62)
            net(s, q((7.2, 53), (8, 63), (5.8, 75)), '#ced9ec', 1.1)
    elif p == 'ban-yeu':
        for a, ln in ((-1.6, 14), (2, 11)):
            s.part(s.stroke([(52, 77), (52 + a, 77 + ln)], 2.4, 3.4), T, OUT, base=.66)
        s.part(s.ell(49.4, 76, 3.2, 2.1) | s.ell(54.8, 76, 3.2, 2.1), T, OUT, base=.78, round_=1.2)
        s.part(s.ell(52, 76.2, 1.5, 1.7), T, OUT, base=.6, round_=.8)


def long_xep(s, g, P, ln, C, ngon=None):
    """Hàng lông vũ xếp ngói theo các gốc P, chĩa xuống và ra ngoài."""
    for x, y, a in P:
        r = math.radians(a)
        c, e = math.cos(r) * g, math.sin(r)
        m = s.stroke([(49 + g * x, y), (49 + g * x + c * ln, y + e * ln)], 4, 2)
        s.fill(dilate(m), OUT)
        s.part(m, C, None, base=.7, round_=1)
        if ngon:
            net(s, [(49 + g * x + c * ln * .6, y + e * ln * .6), (49 + g * x + c * ln, y + e * ln)], ngon, 2.4, None, 1.4)


def vai_ngoai(s, d, sau=False):
    """Món phủ lên vai, đè cả ống tay; sau: nhìn từ lưng thì bỏ đồ đeo trước ngực."""
    if rieng('lung_vai' if sau else 'vai_ngoai', s, d):
        return
    p = d['phai']
    C, T, U, G = MAU[p]
    if p == 'tran-tong':  # giáp vai bạc hai tầng, khuy thoi có tua
        for g in G2:
            q = _q(g)
            for m in (s.poly(q((13, 62, 1), (21, 62.4), (23.6, 71, 1), (19, 73), (13.4, 72, 1))), s.poly(q((12, 59, 1), (20.6, 59), (22.6, 66, 1), (17.6, 68), (12.4, 67, 1)))):
                s.part(m, BAC, OUT, base=.56)
            m = s.poly(q((6, 53, 1), (12, 51.6), (18.4, 54), (21.6, 61, 1), (15, 63.6), (9.4, 61.4), (6.6, 57.4)))
            s.part(m, BAC, OUT, base=.62)
            net(s, q((9, 59), (14.6, 61.4), (20, 59.6)), '#6c7282', 1, erode(m))
            net(s, q((12.4, 57.6), (14, 55.4), (16.4, 56.4), (15.4, 58.4)), '#6c7282', 1, erode(m))
            tua(s, 49 + g * 9.4, 64, 6)
            s.part(s.poly(q((9.4, 58.8, 1), (12, 62, 1), (9.4, 65.2, 1), (6.8, 62, 1)), False), BAC, OUT, base=.76)
    elif p == 'ngu-thu':  # giáp da hai tầng viền lông xanh
        tay_ngan(s, C, '#b98059')
        for g in G2:
            q = _q(g)
            long_ria(s, q((12, 65), (15, 66), (18, 65.4), (20.6, 63.6)), 4.4, XANH, g)
            s.part(s.poly(q((11, 59, 1), (18.6, 58), (21, 63.6, 1), (16, 66), (11.4, 65, 1))), NAU, OUT, base=.58)
            long_ria(s, q((8, 60), (11, 61.4), (14, 61.4), (17, 60), (19, 57.6)), 3.6, XANH, g)
            m = s.poly(q((6, 53, 1), (12, 51.4), (17.6, 53.6), (19.4, 57.6, 1), (14, 60.8), (8, 59.6, 1)))
            s.part(m, NAU, OUT, base=.64)
            net(s, q((8.6, 58), (13.6, 59), (17.8, 56.6)), '#c08c5e', 1, erode(m))
    elif p == 'quy-tong':  # cổ lông đen xù, tay ngắn cháy lửa xanh
        if sau:  # cổ lông liền qua gáy
            s.part(s.poly([(37, 52), (61, 52), (61, 60, 1), (57.4, 59, 1), (55.4, 64, 1), (52, 60.4, 1), (49, 66, 1), (46, 60.4, 1), (42.6, 64, 1), (40.6, 59, 1), (37, 60, 1)], False), LONG, OUT, base=.6, round_=2)
            for x in (43, 48, 53, 57):
                net(s, [(x, 54), (x + .6, 59)], '#716b7c', 1, None, .6)
        for g, m in zip(G2, tay_ngan(s, C, None, 1.6, 2, True)):
            lua(s, 49 + g * 15, 75, .95, erode(m), g)
            lua(s, 49 + g * 20, 74, .8, erode(m), g)
        for g in G2:
            q = _q(g)
            m = s.poly(q((5, 50.6, 1), (8, 48.6, 1), (10, 50, 1), (13.6, 48.6, 1), (15, 51, 1), (19, 51, 1), (18.6, 54, 1), (22.4, 56, 1), (20.6, 58, 1), (23, 62, 1), (19.4, 61.4, 1), (18.6, 65.4, 1), (15.6, 61.8, 1), (13, 65, 1), (11.4, 60.6, 1), (8, 62.4, 1), (7.6, 57, 1)), False)
            s.part(m, LONG, OUT, base=.6, round_=2)
            for a in (((9, 52), (10.6, 57)), ((13, 52), (15, 58)), ((16.6, 54), (18.6, 59))):
                net(s, q(*a), '#716b7c', 1, erode(m), .6)
    elif p == 'ngu-doc':  # tay ngắn viền xanh, kiềng bạc đính ngọc, bọ cạp bạc
        tay_ngan(s, C, '#4f9450')
        if sau:  # chỉ thấy vòng kiềng ôm gáy
            for w, c in ((5, OUT), (3, '#b9bfca'), (1, '#dfe3ea')):
                net(s, [(39.4, 53.4), (44, 56.4), (49, 57.4), (54, 56.4), (58.6, 53.4)], c, w)
            return
        P = [(49 - math.cos(a) * 9, 53.6 + math.sin(a) * 8.6) for a in [math.pi * (.02 + .96 * i / 8) for i in range(9)]]
        for x, y in (P[2], P[3], P[5], P[6]):
            net(s, [(x, y + 1), (x, y + 5)], OUT, 2.4)
            net(s, [(x, y + 1), (x, y + 4.6)], '#86cf98', 1.1)
        net(s, [(45.6, 52.6), (49, 58.4), (52.4, 52.6)], '#4f9450', 1.2)
        for w, c in ((5, OUT), (3.2, None)):
            m = s.stroke(P[:5], w * .6, w) | s.stroke(P[4:], w, w * .6)
            s.part(m, BAC, None, base=.62, round_=1.2) if c is None else s.fill(m, c)
        for i in (2, 4, 6):
            s.dots([P[i], (P[i][0] + 1, P[i][1])], '#4b9c6c')
        m = s.ell(49, 66, 2, 1.8) | s.ell(49, 68.6, 1.4, 1.6) | s.stroke([(49, 69), (49.4, 72), (52, 72.4), (52.4, 70)], 1.6, 1)
        for g in G2:
            m |= s.stroke(_q(g)((1.6, 65), (4, 63.6), (3.4, 61.8)), 1.3)
        s.fill(dilate(m), OUT)
        s.part(m, BAC, None, base=.8, round_=1)
    elif p == 'khoi-loi':  # tay ngắn, giáp vai da có đinh, chuỗi hạt gỗ dài
        tay_ngan(s, C, '#534b43', -.4)
        for g in G2:
            q = _q(g)
            s.part(s.poly(q((12, 57, 1), (18, 56.6), (20.4, 63, 1), (14, 64.6, 1))), NAU, OUT, base=.52)
            m = s.poly(q((7.4, 53, 1), (15, 52, 1), (17.6, 60, 1), (9.4, 61.6, 1)), False)
            s.part(m, NAU, OUT, base=.68)
            net(s, q((9.4, 60), (16.4, 58.6)), '#5a3521', 1, erode(m))
            for x, y in ((10, 55), (14.4, 54.2), (11, 59), (15.4, 57.8)):
                s.dots([(49 + g * x - (g < 0), y)], '#f0cf6e')
        if sau:  # chuỗi hạt vòng qua gáy
            for x, y in ((40.6, 53.4), (43, 55), (45.8, 56), (49, 56.4), (52.2, 56), (55, 55), (57.4, 53.4)):
                s.part(s.ell(x, y, 1.5, 1.5), GO, OUT, base=.68, round_=.8)
            return
        P = [(49 - 7.6 * math.cos(a), 52.4 + 15.4 * math.sin(a)) for a in [math.pi * i / 12 for i in range(13)]]
        for i, (x, y) in enumerate(P):
            if i != 6:
                s.part(s.ell(x, y, 1.5, 1.5), GO, OUT, base=.68, round_=.8)
        s.part(s.poly([(47, 67, 1), (51, 67, 1), (51, 71), (49, 73.6, 1), (47, 71)]), GO, OUT, base=.72)
        s.dots([(49, 69), (49, 70)], '#5a3b22')
    elif p == 'thuong-hoi':  # vai viền vàng
        for g in G2:
            q = _q(g)
            m = s.poly(q((9.6, 53.4, 1), (14, 54.4), (18, 60, 1), (15.4, 66, 1), (12.6, 64), (10.6, 58)))
            s.part(m, C, OUT, base=.66)
            net(s, q((14, 54.6), (17.4, 60), (15, 65)), '#eccb72', 1.8, m)
            net(s, q((11.4, 56.4), (13.6, 58), (12.4, 60.4), (14.2, 62)), '#bf9234', 1, erode(m))
    elif p == 'yeu':  # vai áo rách, tay cộc xanh rêu
        for g in G2:
            s.part(s.poly(_q(g)((5.4, 54), (12, 53), (12.6, 63), (10, 72, 1), (7.4, 72, 1), (7, 62)), False), C, None, base=.6)
        tay_ngan(s, ramp('#23291c', '#343c29', '#495239', '#646d4e', '#848c68'), None, -1.4, -2, True)
        for g in G2:
            q = _q(g)
            s.part(s.poly(q((7, 53, 1), (12, 53), (18, 56, 1), (17, 58.4, 1), (18.4, 61, 1), (15, 61, 1), (14.4, 65, 1), (12, 62, 1), (10.4, 58))), C, OUT, base=.64)
            m = s.stroke(q((17.4, 73.4), (15.6, 77)), 8.4, 7.6)  # cổ tay lông
            for x, y in ((21, 72), (21, 75.6), (12, 74), (11.6, 77)):
                m |= s.poly(q((x - 1.6, y - 1.6), (x + 1.6, y - 1.6), (x + (1.6 if x > 16 else -1.6), y + 2, 1)), False)
            s.part(m, NAU, OUT, base=.6, round_=1.4)
    elif p == 'vu-toc':  # áo choàng vai bằng lông vũ
        for g in G2:
            long_xep(s, g, ((19, 63, 64), (15.4, 65, 76), (12, 65, 88)), 8, VU, '#7397bb')
            long_xep(s, g, ((17.4, 58.6, 50), (14, 60, 66), (10.6, 60, 82)), 7, VU, '#a3c0da')
            s.part(s.poly(_q(g)((6.4, 53, 1), (12, 53), (17, 56), (18, 60), (13, 61.6), (8.6, 60))), VU, OUT, base=.74)
            net(s, _q(g)((10, 57.6), (13, 59), (16, 57.6)), '#a3c0da', 1)
    elif p == 'quy':  # tay áo ngoài viền sáng
        for m in tay_ngan(s, C, '#ced9ec', 1.6, 3):
            pass
    elif p == 'ban-yeu':
        tay_ngan(s, C, '#f0b692')


# ---------- lưng và ngang của Ngự thú tông, Vũ tộc; các áo khác ở ao_huong.py. Ảnh mẫu chỉ vẽ mặt trước, phần khuất suy ra từ đó ----------
def lung_vay(s, d, ins, T):
    """Thêu, may trên vạt áo nhìn từ lưng."""
    p = d['phai']
    if rieng('lung_vay', s, d, ins, T):
        return
    if p == 'ngu-thu':
        net(s, [(49, 82), (49, 98)], '#3f2216', 1, ins)
        for g in G2:
            net(s, _q(g)((12, 97), (8.6, 92), (10, 88), (7, 90)), '#b98059', .9, ins)
    elif p == 'vu-toc':
        hoa_van(s, d, ins, T)
        for g in G2:  # đường xẻ lộ váy lót
            net(s, _q(g)((2, 80), (4, 96), (6, 113)), '#a3c0da', 1.1, ins)


def lung_phu_kien(s, d):
    """Đai và đồ đeo nhìn từ lưng. Gọi khi đang soi gương, nên toạ độ vẫn ghi theo mặt trước."""
    p = d['phai']
    if rieng('lung_phu', s, d):
        return
    if p == 'ngu-thu':
        s.part(s.poly([(40, 71), (58, 71), (58, 74), (40, 74)], False), XANH, OUT, base=.6)
        s.fill(s.stroke([(41, 56), (58.4, 74)], 4.6), OUT)
        s.part(s.stroke([(41.4, 56.4), (58, 73.6)], 2.8), NAU, None, base=.72)
        tui(s, 39.6, 84, 3.4)
        s.part(s.poly([(56.6, 80), (60.4, 80), (61.2, 89), (57.6, 89)], False), KEM, OUT, base=.66)
        net(s, [(57.4, 84), (60.8, 84)], '#357a76', 1.2)
        net(s, [(59.4, 90), (60.4, 95)], '#5ba39a', 1.8, None, .8)
    elif p == 'vu-toc':
        ta_long(s, G2)
        for g in G2:  # nơ thả sau lưng
            s.part(s.stroke([(49, 77), (49 + g * 3, 92)], 2.4, 3), VU, '#5476a3', base=.72)
        s.part(s.ell(46, 76, 3.2, 2.2) | s.ell(52, 76, 3.2, 2.2), VU, OUT, base=.78, round_=1)


def ta_long(s, ben):
    for g in ben:
        q = _q(g)
        for a, ln in ((9, 9), (6, 11), (3, 13)):
            m = s.poly(q((a - 1.6, 78), (a + 1.8, 78), (a + 2.8, 78 + ln * .7), (a + 1.4, 78 + ln, 1), (a - 1, 78 + ln * .7)))
            s.part(m, VU, '#5476a3', base=.68)
            net(s, q((a + 1.2, 78 + ln * .7), (a + 1.4, 77.4 + ln)), '#7397bb', 1.6)


def ngang_sau_chan(s, d, b, L, hem):
    """Tà sau nhìn ngang (quay phải), vẽ trước chân."""
    if rieng('ngang_sau', s, d, b, L, hem):
        return
    if d['phai'] == 'ngu-thu':
        m = s.poly([(39 + L * .5, 76 + b, 1), (52 + L * .5, 76 + b, 1), (50, 94), (46 - hem * .4, 108, 1), (38 - hem * 1.1, 112, 1), (31 - hem * 1.5, 107, 1), (35 - hem * .6, 92)])
        s.part(m, XANH, OUT, base=.54, folds=[(s.stroke([(43, 82 + b), (39 - hem, 108)], 1.2), -.22, .5)])
        net(s, [(31 - hem * 1.5, 105.4), (38 - hem * 1.1, 110.4), (46 - hem * .4, 106.6)], '#5ba39a', 1.2, erode(m))


def ngang_than(s, d, b, L, hem, ins):
    """Vạt trước áo khoác, đai, đồ đeo nhìn ngang."""
    p = d['phai']
    if rieng('ngang_than', s, d, b, L, hem, ins):
        return
    M = lambda *P: [(x + L * .5, y + b, *r) for x, y, *r in P]
    N = lambda *P: [(x + L, y + b, *r) for x, y, *r in P]
    C, T, U, G = MAU[p]
    if p == 'ngu-thu':
        m = s.poly(N((41, 53.6, 1), (49, 54), (52, 61), (51.4, 73, 1), (40.8, 73, 1), (38.6, 64), (39, 57)))  # thân áo khoác, hở ngực phía trước
        s.part(m, C, OUT, base=.6, folds=[(s.stroke(N((45, 60), (45, 72)), 1.2), -.2, .6)])
        s.part(s.poly(M((40.6, 71), (59, 71), (59, 74), (40.4, 74)), False), XANH, OUT, base=.6)
        s.part(s.poly(M((40.6, 74), (59, 74), (59, 78.6), (40.4, 78.6)), False), NAU, OUT, base=.6)
        s.part(s.poly(M((53.6, 73.6), (57.4, 73.6), (57.4, 78.8), (53.6, 78.8)), False), DONG, OUT, base=.7)
        tui(s, 46.4 + L * .5 - hem * .15, 84 + b, 4)
        net(s, [(42 - hem * .3, 92), (45 - hem * .3, 88), (43, 85), (41, 88)], '#b98059', .9, ins)
    elif p == 'vu-toc':
        for x, ln in ((56, 9), (52, 11), (48, 12.4), (43.6, 11)):
            x += L * .5
            m = s.poly([(x - 2, 77.6 + b), (x + 2, 77.6 + b), (x + 1.4 - hem * .2, 78 + b + ln * .7), (x - .8 - hem * .3, 78 + b + ln, 1), (x - 2.6 - hem * .2, 78 + b + ln * .7)])
            s.part(m, VU, '#5476a3', base=.68)
            net(s, [(x - .6 - hem * .2, 78 + b + ln * .7), (x - .8 - hem * .3, 77.4 + b + ln)], '#7397bb', 1.6)
        s.part(s.stroke(M((41.6, 75.4), (50, 76.4), (58, 75)), 2.4), VU, OUT, base=.78, round_=1)
        for x, a in ((39, -1), (45, -.4), (52, .4)):
            net(s, [(x - hem * .5, 109), (x + a, 101)], '#a3c0da', 1.6, ins, .6)


def ngang_vai(s, d, b, L, el):
    """Món phủ vai gần người xem, vẽ sau ống tay. el: khuỷu tay gần."""
    p = d['phai']
    if rieng('ngang_vai', s, d, b, L, el):
        return
    N = lambda *P: [(x + L, y + b, *r) for x, y, *r in P]
    C = MAU[p][0]
    ng = (el[0] - 40) * .35  # tay vung thì vạt vai đưa theo
    if p == 'ngu-thu':
        m = s.poly(N((38, 56, 1), (50, 56, 1), (50.6 + ng, 68), (49.4 + ng, 71.6, 1), (42.6 + ng, 73), (35.8 + ng, 71, 1), (36.4, 63)))
        s.part(m, C, OUT, base=.62, folds=[(s.stroke(N((44, 60), (43 + ng, 71)), 1.2), -.22, .6)])
        net(s, N((36 + ng, 69.4), (43 + ng, 71.2), (49.4 + ng, 70)), '#b98059', 1.5, erode(m))
        for y, w, ln in ((66, 6.4, 4), (60.6, 7, 3.6)):
            P = N(*((43.6 + w * (i / 3 - 1), y + 1.6 * math.sin(math.pi * i / 6) - .8) for i in range(7)))
            m = s.stroke(P, 3)
            for i, (x, yy) in enumerate(P):
                m |= s.poly([(x - 1.7, yy - 1, 1), (x + 1.7, yy - 1, 1), (x + (i % 2) - .5, yy + ln, 1)], False)
            s.part(m, XANH, OUT, base=.6, round_=1)
            q = s.poly(N((43.6 - w, y - .6, 1), (43.6 - w * .8, y - 6), (43.6, y - 8.6), (43.6 + w * .8, y - 6), (43.6 + w, y - .6, 1), (43.6, y + 1)))
            s.part(q, NAU, OUT, base=.6)
            net(s, N((43.6 - w + 1.4, y - 1.8), (43.6, y - .6), (43.6 + w - 1.4, y - 1.8)), '#c08c5e', 1, erode(q))
    elif p == 'vu-toc':
        for hang, ln, ngon in ((((37.4, 64, 108), (41, 65.4, 98), (45, 65.4, 84), (48.6, 64, 74)), 8, '#7397bb'), (((38, 59.6, 112), (42, 60.6, 98), (46, 60.4, 82), (49.4, 59, 68)), 7, '#a3c0da')):
            for x, y, a in hang:
                c, e = math.cos(math.radians(a)), math.sin(math.radians(a))
                (x0, y0), = N((x, y))
                m = s.stroke([(x0, y0), (x0 + c * ln, y0 + e * ln)], 4.2, 2)
                s.fill(dilate(m), OUT)
                s.part(m, VU, None, base=.7, round_=1)
                net(s, [(x0 + c * ln * .6, y0 + e * ln * .6), (x0 + c * ln, y0 + e * ln)], ngon, 2.4, None, 1.4)
        s.part(s.poly(N((38, 58), (41, 53.6), (46, 53), (49.6, 57), (49.6, 61), (44, 62.6), (38, 61.4))), VU, OUT, base=.74)
        net(s, N((40.6, 58.6), (44, 60), (47.4, 58.4)), '#a3c0da', 1)
