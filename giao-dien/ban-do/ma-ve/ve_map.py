"""Vẽ map Trung Châu theo ảnh mẫu của Khang (mau/anh-mau.webp) và map Thiên hạ cùng nét, 9 vùng đúng hướng đã duyệt.
python3 ve_map.py -> nhiem-vu/trang/hinh/bd-trung-chau.webp, bd-thien-ha.webp
Toạ độ khu theo bố cục 9 khu đã duyệt (640 x 372, bỏ mép trái 60). U: số điểm ảnh cho một đơn vị."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from art import nha, thap, cong, cay, thuyen, tuong, vien, new, hx, MAI, mai, dao, cot, san
from nen import Nen, P, CO, LUA, MA, DAT, NUOC, TOI

RA = Path(__file__).resolve().parent / '../../nhiem-vu/trang/hinh'
U, LX = 1.75, 60
DA_XAM = P('4a4c55 666a70 85867f a8a48f')
rong = lambda v: int(round(v * U))


class Map(Nen):  # Nen, nhưng nhận toạ độ theo đơn vị của bản đồ vùng
    def __init__(s, w, h, pal, seed=4, lech=0):
        super().__init__(rong(w), rong(h), pal, seed)
        s.lech = lech

    def q(s, x, y):
        return (x - s.lech) * U, y * U

    def duong_(s, pts, r, pal=DAT):
        s.duong([s.q(*p) for p in pts], r * U, pal)

    def nuoc_(s, pts, r, pal=NUOC):
        s.nuoc([s.q(*p) for p in pts], r * U, pal)

    def oval_(s, x, y, a, b, pal, v=.6):
        s.oval(*s.q(x, y), a * U, b * U, pal, v)

    def hop_(s, x, y, w, h, pal, v=.55):
        s.hop(*s.q(x, y), w * U, h * U, pal, v)

    def dat_(s, im, x, y):
        X, Y = s.q(x, y)
        s.dat(im, rong(x - s.lech), rong(y))

    def cay_(s, kind, n, x0, y0, x1, y1, c, tranh=(), seed=0):
        r = np.random.default_rng(s.seed + n + x0 + seed)
        for _ in range(n):
            x, y = r.uniform(x0, x1), r.uniform(y0, y1)
            if any(abs(x - a) < w and abs(y - b) < h for a, b, w, h in tranh):
                continue
            s.dat_(cay(kind, int(r.integers(*c) * U * .8), r), x, y)


# ---- hình nhỏ mới theo ảnh mẫu
def nha_tranh(w, lat=False):
    """Nhà mái tranh nhìn chếch: mái rạ xiên, tường đất, cửa gỗ."""
    h = int(w * .82)
    im, d = new(w + 2, h)
    m, cao = int(w * .52), int(h * .52)
    r = np.random.default_rng(w)
    d.rectangle([3, cao - 2, w - 3, h - 1], fill=hx('d9c09a'))
    d.rectangle([3, cao - 2, int(w * .36), h - 1], fill=hx('efdcb8'))
    d.line([(3, h - 1), (w - 3, h - 1)], fill=hx('7a5a40'))
    for x in (3, int(w * .36), w - 3):
        d.line([(x, cao - 2), (x, h - 1)], fill=hx('6b4630'))
    d.rectangle([int(w * .5), h - int(h * .3), int(w * .5) + max(3, w // 7), h - 1], fill=hx('4d2f22'))
    d.rectangle([int(w * .76), h - int(h * .27), int(w * .76) + max(2, w // 11), h - int(h * .14)], fill=hx('4d2f22'))
    d.rectangle([int(w * .15), h - int(h * .27), int(w * .15) + max(2, w // 11), h - int(h * .14)], fill=hx('4d2f22'))
    mau = [hx(x) for x in ('7c5524', 'a8792f', 'cba046', 'e6c56c')]
    for y in range(cao):
        t = y / cao
        a, b = int(w * .3 * (1 - t)), int(w * (.82 + .2 * t))
        for x in range(a, b + 1):
            ben = x < w * .3 * (1 - t) + w * .36 * t
            k = (1 if ben else 2) + (1 if r.random() < .32 else 0) - (1 if r.random() < .28 else 0) - (1 if y >= cao - 2 else 0)
            d.point((x, y), fill=mau[int(np.clip(k, 0, 3))])
    im = vien(im)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if lat else im


def rom(s):
    im, d = new(s, int(s * .8))
    d.ellipse([0, 0, s - 1, int(s * .8) - 1], fill=hx('cba046'))
    d.ellipse([1, 0, int(s * .6), int(s * .5)], fill=hx('e6c56c'))
    return vien(im)


def coc(h):
    im, d = new(2, h)
    d.rectangle([0, 0, 1, h - 1], fill=hx('8d5a34'))
    d.line([(0, 0), (0, h - 1)], fill=hx('c08a52'))
    return vien(im, hx('3a2418'))


def sap(w, mau, soc=None):
    """Sạp chợ có mái vải, hàng bày bên dưới."""
    h = int(w * .72)
    im, d = new(w + 2, h)
    a, b = hx(mau[0]), hx(mau[1])
    for x in (2, w - 2):
        d.line([(x, h // 3), (x, h - 1)], fill=hx('6b4630'))
    d.rectangle([3, int(h * .66), w - 3, h - 2], fill=hx('8d5a34'))
    d.line([(3, int(h * .66)), (w - 3, int(h * .66))], fill=hx('c08a52'))
    r = np.random.default_rng(w)
    for x in range(4, w - 4, 3):
        d.rectangle([x, int(h * .66) - 2, x + 1, int(h * .66) - 1], fill=hx(['d85a4a', 'e6c56c', '7bbf6a', 'c77ac0'][int(r.integers(4))]))
    n = int(h * .46)
    for y in range(n):
        le = int(2 * (1 - y / n) + .5)
        for x in range(le, w + 1 - le):
            c = a if y < n * .3 else b
            if soc and (x // 3) % 2:
                c = hx(soc)
            d.point((x, y), fill=c)
    for x in range(0, w + 1, 4):
        d.rectangle([x, n, min(w, x + 1), n], fill=b)
    return vien(im)


def xe(w):
    im, d = new(w, int(w * .72))
    h = im.height
    d.rectangle([int(w * .1), h // 3, int(w * .7), h - 5], fill=hx('8d5a34'))
    d.rectangle([int(w * .06), 0, int(w * .74), h // 3 + 1], fill=hx('cdb58c'))
    d.line([(int(w * .06), 0), (int(w * .74), 0)], fill=hx('f0e0bd'))
    d.line([(int(w * .7), h - 6), (w - 1, h - 3)], fill=hx('6b4630'))
    x, y, r = int(w * .4), h - 5, 4
    d.ellipse([x - r, y - r, x + r, y + r], fill=hx('5a3a26'), outline=hx('2a1a14'))
    d.point((x, y), fill=hx('c08a52'))
    return vien(im)


def nha_dau(w, h, m, t='d9c09a'):
    """Nhà nhìn từ đầu hồi: mái tam giác."""
    im, d = new(w, h)
    c = [hx(x) for x in MAI[m]]
    d.rectangle([2, h // 2, w - 3, h - 1], fill=hx(t))
    d.rectangle([w // 2 - 1, h - h // 4, w // 2 + 1, h - 1], fill=hx('5e2b3a'))
    n = int(h * .62)
    for y in range(n):
        r = max(0, min(w / 2 - .5, y * .62 * w / n))
        for x in range(w):
            u = x - (w - 1) / 2
            if abs(u) <= r and y >= abs(u) * .9 * n / w * .6:
                d.point((x, y), fill=c[1 if u > 0 else 2 if (y + x) % 4 else 3])
    return vien(im)


def thap_canh(w, h):
    im, d = new(w + 4, h)
    a, b, c = hx('b3b2ac'), hx('8a8a8c'), hx('66676f')
    d.rectangle([3, int(h * .34), w, h - 1], fill=b)
    d.rectangle([3, int(h * .34), w // 2, h - 1], fill=a)
    for y in range(int(h * .34) + 3, h - 1, 5):
        d.line([(3, y), (w, y)], fill=c)
    d.rectangle([4, int(h * .24), w - 1, int(h * .36)], fill=hx('7a3032'))
    d.rectangle([w // 2 - 1, int(h * .26), w // 2 + 2, int(h * .36)], fill=hx('2a1a22'))
    mai(d, 0, w + 3, 1, int(h * .24), [hx(x) for x in ('6e2630', 'a83a36', 'd4573f', 'f08a5c')])
    return vien(im)


def tuong_ngang(w, h, cua=False):
    im, d = new(w, h)
    a, b, c = hx('b3b2ac'), hx('8f8f92'), hx('66676f')
    d.rectangle([0, 3, w - 1, h - 1], fill=b)
    d.rectangle([0, 3, w - 1, 4], fill=a)
    for x in range(0, w, 4):
        d.rectangle([x, 0, x + 2, 3], fill=a)
    r = np.random.default_rng(2)
    for y in range(8, h, 4):
        for x in range(int(r.integers(0, 7)), w, 8):
            d.line([(x, y), (min(w - 1, x + 4), y)], fill=c)
    if cua:
        m = w // 2
        d.rectangle([m - 15, 0, m + 15, h - 1], fill=a)
        d.rectangle([m - 14, 2, m + 14, h - 1], fill=b)
        d.ellipse([m - 7, h - 17, m + 7, h - 3], fill=hx('241a2a'))
        d.rectangle([m - 7, h - 10, m + 7, h - 1], fill=hx('241a2a'))
        mai(d, m - 17, m + 17, 0, 6, [hx(x) for x in ('6e2630', 'a83a36', 'd4573f', 'f08a5c')])
    return vien(im)


def tuong_doc(w, h):
    im, d = new(w, h)
    a, b, c = hx('b3b2ac'), hx('8f8f92'), hx('66676f')
    d.rectangle([0, 0, w - 1, h - 1], fill=b)
    d.rectangle([2, 0, w - 3, h - 1], fill=hx('a3a29f'))
    for y in range(0, h, 4):
        d.rectangle([0, y, 1, y + 2], fill=a)
        d.rectangle([w - 2, y, w - 1, y + 2], fill=c)
    return vien(im)


def nui_da(n, m0):
    """Vân đá xám chéo như ảnh mẫu trên phần núi."""
    r = np.random.default_rng(12)
    ys, xs = np.where(m0)
    for _ in range(420):
        i = int(r.integers(len(ys)))
        x, y, l = xs[i], ys[i], int(r.integers(4, 13))
        c = DA_XAM[int(r.integers(4))] * (.86 if r.random() < .5 else 1.06)
        for k in range(l):
            X, Y = x + k // 2, y - k
            if 0 <= Y < n.h and 0 <= X < n.w and m0[Y, X]:
                n.a[Y, X] = c
                if X + 1 < n.w and m0[Y, X + 1] and k < l * .6:
                    n.a[Y, X + 1] = c * .93


def trung_chau():
    n = Map(542, 372, CO, 4, LX)
    goc = n.a.copy()
    for a in [(320, 34, 120, 46), (505, 44, 110, 52), (60, 14, 90, 26), (640, 20, 60, 60)]:
        n.oval_(*a, DA_XAM, .74)
    m = np.isin(n.a.astype(int).sum(-1), DA_XAM.astype(int).sum(-1))
    nui_da(n, m)
    n.oval_(566, 322, 92, 48, TOI, .7)
    S = [(232, -5), (226, 60), (214, 120), (220, 190), (236, 250), (262, 270), (330, 276), (430, 266), (520, 252), (650, 246)]
    n.nuoc_(S, 9)
    n.oval_(120, 66, 34, 14, NUOC)
    for i, (x, y) in enumerate([(66, 176), (106, 170), (146, 176), (64, 200), (102, 204), (146, 206), (84, 228), (126, 232), (170, 226), (178, 196)]):
        n.hop_(x, y, 36, 22, LUA if i % 2 else MA)
        for k in range(-8, 10, 4):  # luống
            X, Y = n.q(x, y + k)
            y0, x0, x1 = int(Y), int(X - 17 * U), int(X + 17 * U)
            if 0 <= y0 < n.h:
                n.a[y0, max(0, x0):x1] *= .88
    D = [[(130, 296), (120, 250), (180, 214), (222, 205), (262, 205)], [(320, 150), (320, 92)], [(378, 184), (420, 170), (500, 108)], [(262, 166), (250, 160), (180, 130), (130, 104)], [(378, 208), (430, 214), (520, 206)],
         [(320, 250), (322, 268), (326, 330)], [(320, 330), (420, 322), (500, 318)], [(130, 296), (220, 318), (320, 330)], [(120, 250), (108, 180), (118, 110)], [(326, 330), (326, 380)], [(420, 322), (440, 380)], [(120, 215), (-5, 212)], [(320, 92), (262, 60), (262, -5)]]
    for q in D:
        n.duong_(q, 4)
    n.oval_(130, 292, 44, 22, P('5c8a52 7ba656 b59468 d8bc80'), .8)
    for x, y, w, h in [(222, 206, 28, 9), (218, 147, 28, 9)]:
        n.hop_(x, y, w, h, P('7c5a4a b08a55 c79a7c'))
        X, Y = n.q(x, y)
        n.a[int(Y - h * U / 2):int(Y + h * U / 2), int(X - w * U / 2):int(X + w * U / 2):4] *= .72
    n.hop_(323, 270, 11, 26, P('7c5a4a b08a55 c79a7c'))
    X, Y = n.q(323, 270)
    n.a[int(Y - 13 * U):int(Y + 13 * U):4, int(X - 5 * U):int(X + 5 * U)] *= .72
    # cây
    tr = [(320, 200, 72, 58), (320, 80, 52, 46), (505, 90, 54, 48), (130, 86, 62, 46), (130, 296, 62, 40), (520, 205, 52, 34), (326, 332, 66, 34), (550, 322, 100, 54), (120, 204, 96, 46)]
    tr += [(x, y, 14, 12) for q in D for x, y in q] + [(a + (c - a) * t / 8, b + (e - b) * t / 8, 22, 20) for (a, b), (c, e) in zip(S, S[1:]) for t in range(9)]
    tr += [(480, 250, 170, 16), (420, 322, 70, 12), (220, 316, 90, 12), (260, 160, 60, 20), (410, 175, 50, 20), (455, 138, 40, 24), (480, 120, 30, 20), (430, 212, 50, 10), (326, 350, 12, 30), (434, 350, 14, 30)]
    n.cay_('xanh', 170, 64, 120, 600, 368, (11, 18), tr)
    n.cay_('thong', 74, 200, 18, 600, 112, (12, 20), tr + [(232, 60, 20, 70), (262, 30, 14, 60)])
    n.cay_('truc', 60, 64, 46, 212, 132, (15, 22), [(128, 100, 44, 26), (120, 66, 38, 18), (226, 80, 16, 80), (118, 116, 14, 20)])
    n.cay_('chet', 18, 490, 296, 600, 368, (13, 19), [(545, 322, 44, 26)])
    # Kiếm tông, Đạo môn, Nho môn
    n.dat_(nha(62, 2, 'xanh', 'vang', 4), 320, 72), n.dat_(thap(24, 5, 'xanh'), 360, 78), n.dat_(nha(38, 1, 'xanh', 'go', 3), 283, 82), n.dat_(cong(34), 320, 98)
    n.dat_(nha(60, 2, 'xam', 'da', 4), 505, 78), n.dat_(thap(22, 6, 'xam', 'da'), 470, 84), n.dat_(thap(22, 6, 'xam', 'da'), 542, 84), n.dat_(cong(34, 'xam'), 500, 108)
    n.dat_(nha(54, 1, 'xanh', 'go', 3), 90, 92), n.dat_(nha(50, 2, 'tranh', 'go', 3), 152, 92), n.dat_(cong(30, 'tranh'), 124, 112)
    # Thanh Hà thành: tường, tháp canh, nhà trong thành
    T, B, L, R = 160, 244, 262, 378
    n.oval_(320, 206, 56, 40, P('5c8a52 7ba656 9dba58'), 1)
    n.hop_(320, 214, 9, 70, DAT, .8), n.hop_(320, 206, 104, 7, DAT, .8), n.oval_(320, 206, 15, 9, P('8f8aa6 aaa4b8 c6bfca'), .8)
    n.dat_(tuong_ngang(rong(R - L), 24), 320, T + 9)
    for x in (L, R):
        n.dat_(tuong_doc(11, rong(38)), x, 203), n.dat_(tuong_doc(11, rong(40)), x, B - 2)
    for x, y in ((L, T + 12), (R, T + 12), (L, 207), (R, 207), (L, B + 1), (R, B + 1)):
        n.dat_(thap_canh(19, 40), x, y)
    rg = np.random.default_rng(5)
    n.dat_(nha(58, 2, 'do', 'go', 5), 320, 190)
    for x, y, w, mau in ((288, 195, 40, 'xanh'), (352, 195, 40, 'xanh'), (284, 221, 38, 'tranh'), (356, 221, 38, 'do'), (300, 236, 36, 'xanh'), (341, 236, 36, 'tranh')):
        n.dat_(nha(w, 1, mau, 'go', 3), x, y)
    for x, y, mau in ((304, 206, 'tranh'), (336, 206, 'tranh'), (303, 222, 'tranh'), (338, 222, 'do'), (279, 237, 'xanh'), (363, 237, 'xanh'), (276, 208, 'xanh'), (364, 208, 'do')):
        n.dat_(nha_dau(13, 20, mau), x, y)
    for x, y, s in ((276, 183, 17), (366, 183, 17), (286, 180, 13), (308, 197, 9), (332, 197, 9), (294, 222, 8), (347, 222, 8)):
        n.dat_(cay('dao', s, rg), x, y)
    n.dat_(tuong_ngang(rong(R - L), 27, True), 320, B + 6)
    # Vãn Hòa thôn: nhà mái tranh, rào cọc
    for dx, dy, w, lat in ((-36, -9, 25, 0), (-13, -17, 25, 0), (13, -12, 25, 1), (38, -4, 25, 1), (-24, 11, 26, 0), (4, 8, 26, 1), (29, 15, 26, 1)):
        n.dat_(nha_tranh(w, lat), 130 + dx, 292 + dy)
    for t in np.linspace(0, 2 * np.pi, 58, endpoint=False):
        x, y = 131 + 56 * np.cos(t), 291 + 27 * np.sin(t)
        if min(abs(x - 124) + abs(y - 264) * .6, abs(x - 176) + abs(y - 307)) < 13:
            continue
        n.dat_(coc(8), x, y)
    n.dat_(rom(9), 114, 280), n.dat_(rom(8), 118, 303), n.dat_(rom(7), 92, 292), n.dat_(rom(8), 146, 306)
    # Phường thị biên: sạp chợ, xe hàng
    for x, y, w, c, soc in ((296, 324, 30, ('e8694f', 'c03f36'), None), (350, 324, 30, ('f5ead0', 'd9c49a'), None), (300, 349, 28, ('6aa9d8', '3f78b0'), None), (352, 349, 28, ('f5ead0', 'e8dcc0'), 'd4573f')):
        n.dat_(sap(w, c, soc), x, y)
    n.dat_(sap(15, ('6aa9d8', '3f78b0')), 312, 325), n.dat_(sap(15, ('f5ead0', 'd9c49a')), 335, 325), n.dat_(sap(15, ('e6b45a', 'b98639')), 336, 349)
    n.dat_(xe(22), 280, 346), n.dat_(xe(22), 374, 346), n.dat_(rom(7), 280, 325), n.dat_(rom(8), 370, 325)
    # Hang linh thạch
    im0, d0 = new(80, 52)
    d0.polygon([(0, 51), (6, 26), (16, 14), (30, 3), (48, 1), (62, 11), (73, 27), (79, 51)], fill=hx('85867f'))
    d0.polygon([(40, 51), (48, 1), (62, 11), (73, 27), (79, 51)], fill=hx('666a70'))
    d0.polygon([(6, 26), (16, 14), (30, 3), (36, 4), (22, 20), (12, 40)], fill=hx('a8a48f'))
    d0.ellipse([24, 22, 54, 70], fill=hx('17162b'))
    for x, y in [(26, 47), (51, 46), (36, 38), (44, 43), (14, 44), (66, 45)]:
        d0.polygon([(x, y), (x + 2, y - 7), (x + 4, y)], fill=hx('86dcd9')), d0.line([(x + 2, y - 7), (x + 2, y)], fill=hx('d8fff8'))
    n.dat_(vien(im0), 520, 204)
    # Hẻm Phong Ấn
    n.dat_(tuong(50), 520, 326), n.dat_(tuong(50), 580, 326), n.dat_(thap(18, 4, 'ma', 'ma'), 550, 316)
    n.dat_(thuyen(30), 440, 264), n.dat_(thuyen(26), 588, 251)
    return n.xong()


# ---- Thiên hạ: 9 vùng, hàng trên U Minh, Bắc Nguyên, Vân Đảo; giữa Tây Mạc, Trung Châu, Đông Hải; dưới Ma Vực, Nam Cương, Đào Nguyên
TUYET = P('8fa9d0 b9cfe6 dfeaf2 f7fbfb')
CAT = P('c08f52 d9ad66 ecc985 f8e2a8')
MAY = P('b795c4 d3b0cc efcdd2 fff0e2')
MINH = P('1c2344 263054 35456a 4a5f7e')
LUA_DA = P('2c1830 47253a 673541 86484a')
RUNG = P('1f4f45 2b6449 3a7a4c 55934f')
HOA = P('6d8a4c 8aa858 a8c062 c9d47c')


def thien_ha():
    n = Map(542, 372, CO, 6)
    PAL = [MINH, TUYET, MAY, CAT, CO, NUOC, LUA_DA, RUNG, HOA]
    from nen import nhieu
    a, b = nhieu(n.h, n.w, 60, 3) - .5, nhieu(n.h, n.w, 60, 8) - .5
    c, d = nhieu(n.h, n.w, 15, 5) - .5, nhieu(n.h, n.w, 15, 9) - .5
    x, y = n.xx / U + a * 62 + c * 16, n.yy / U + b * 50 + d * 14
    B = np.clip((y / 124).astype(int), 0, 2) * 3 + np.clip(((x - 6) / 177).astype(int), 0, 2)
    for i, p in enumerate(PAL):
        n.to(p, B == i)
    # mép giữa hai vùng tối nhẹ, mép biển có cát và bọt
    ria = np.zeros(B.shape, bool)
    for k in (1, 2):
        ria |= (B != np.roll(B, k, 0)) | (B != np.roll(B, k, 1))
    n.a[ria] *= .8
    bien = B == 5
    v = bien.copy()
    for _ in range(5):
        v = v | np.roll(v, 1, 0) | np.roll(v, -1, 0) | np.roll(v, 1, 1) | np.roll(v, -1, 1)
    n.to(P('d9b46e ecc985 f8e2a8'), v & ~bien & (B != 2))
    t = ~bien
    for _ in range(2):
        t = t | np.roll(t, 1, 0) | np.roll(t, -1, 0) | np.roll(t, 1, 1) | np.roll(t, -1, 1)
    n.a[t & bien] = P('d8f3dc')[0]
    r = np.random.default_rng(3)
    # đường bộ giữa các vùng
    for q in ([(271, 186), (268, 124), (271, 78)], [(271, 186), (190, 194), (92, 190)], [(271, 186), (276, 250), (271, 306)], [(271, 186), (350, 226), (430, 292)], [(92, 190), (84, 250), (92, 306)], [(92, 190), (100, 130), (90, 76)], [(92, 306), (180, 318), (271, 306)], [(271, 306), (360, 318), (440, 306)]):
        n.duong_(q, 3.2)
    # Bắc Nguyên: núi tuyết
    def nui(x, y, w, h):
        im, d = new(rong(w), rong(h))
        W_, H_ = im.size
        L = [hx(v) for v in ('5b6b9c', '8fa2c8', 'cfdded', 'ffffff')]
        g = r.normal(0, 1, W_)
        for X in range(W_):
            u = abs(X - W_ * .46) / (W_ * .54)
            top = int(H_ * min(1, u * .95 + .02 * abs(g[X])))
            for Y in range(top, H_):
                tr_ = X < W_ * .46 - (Y % 7 - 3)
                tuyet_ = Y < H_ * (.42 + .1 * np.sin(X * .7))
                d.point((X, Y), fill=L[(3 if tr_ else 2) if tuyet_ else (1 if tr_ else 0)])
        n.dat_(vien(im), x, y)
    for q in ((206, 38, 44, 32), (244, 30, 50, 34), (300, 32, 54, 38), (338, 46, 40, 28), (222, 62, 34, 22), (330, 84, 34, 22)):
        nui(*q)
    # sông từ núi tuyết qua Trung Châu ra biển
    n.nuoc_([(236, 84), (230, 130), (238, 164), (226, 200), (256, 224), (316, 213), (346, 208)], 4)
    # hồ trong ốc đảo, sông U Minh, khe dung nham
    n.oval_(116, 196, 20, 8, NUOC)
    n.nuoc_([(-5, 88), (40, 74), (86, 92), (130, 84), (176, 100)], 7, P('16204a 1f3a66 2f5a80 5fb0a8'))
    for q in ([(14, 292), (24, 303), (40, 306), (46, 320), (40, 334), (52, 346), (54, 362), (68, 376)], [(116, 274), (128, 280), (130, 294), (140, 304), (134, 318), (128, 330), (138, 342), (150, 350)], [(56, 266), (66, 274), (80, 272), (88, 282)]):
        n.nuoc_(q, 2.2, P('c83a30 f5732e ffb545 fff0a0'))
    # cồn cát
    for _ in range(26):
        X, Y = r.uniform(14, 172), r.uniform(134, 240)
        if B[int(Y * U), int(X * U)] == 3:
            for k in range(-18, 19):
                p, q = int((X * U) + k), int(Y * U - 5 * (1 - (k / 18) ** 2))
                if 0 <= p < n.w and B[q, p] == 3:
                    n.a[q, p] = P('fff3c8')[0]
                    n.a[q + 1:q + 3, p] *= .86
    trong = lambda i: lambda x, y: 4 < x < 538 and 8 < y < 368 and B[int(y * U), int(x * U)] == i
    def rung(i, kind, so, c, tranh):
        k = 0
        while k < so:
            x, y = r.uniform(4, 538), r.uniform(8, 368)
            if not trong(i)(x, y):
                continue
            k += 1
            if any(abs(x - a) < w and abs(y - b) < h for a, b, w, h in tranh):
                continue
            n.dat_(cay(kind, int(r.integers(*c) * U * .72), r), x, y)
    D = [(268, 124, 12, 70), (190, 192, 70, 8), (275, 250, 10, 60), (350, 226, 26, 16), (385, 256, 24, 16), (88, 250, 10, 60), (180, 316, 90, 9), (360, 314, 90, 9), (98, 130, 9, 50)]
    rung(0, 'chet', 40, (13, 20), D + [(90, 62, 44, 34)])
    rung(1, 'thong', 60, (12, 19), D + [(271, 80, 46, 26)])
    rung(4, 'xanh', 50, (12, 18), D + [(271, 186, 60, 36), (236, 190, 14, 60), (310, 215, 70, 10)])
    rung(7, 'truc', 150, (14, 22), D + [(271, 304, 46, 28)])
    rung(8, 'dao', 120, (13, 20), D + [(446, 304, 42, 28)])
    for x, y in ((98, 200), (134, 198), (104, 206), (130, 208)):
        n.dat_(cay('xanh', 20, r), x, y)
    # nhà cửa từng vùng
    n.dat_(nha(58, 2, 'xam', 'da', 4), 88, 66), n.dat_(thap(20, 6, 'xam', 'da'), 124, 68), n.dat_(thuyen(26, False, True), 60, 82), n.dat_(thuyen(24, False, True), 142, 92)
    n.dat_(nha(58, 2, 'bang', 'bang', 4), 271, 82), n.dat_(thap(20, 6, 'bang', 'bang'), 306, 80), n.dat_(nha(34, 1, 'bang', 'bang', 3), 236, 86)
    n.dat_(nha(56, 2, 'tranh', 'vang', 4), 82, 190), n.dat_(nha(34, 1, 'tranh', 'vang', 3), 48, 196), n.dat_(thap(18, 5, 'tranh', 'vang'), 62, 180)
    n.dat_(nha(62, 2, 'do', 'go', 5), 271, 188), n.dat_(nha(38, 1, 'xanh', 'go', 3), 238, 196), n.dat_(nha(38, 1, 'xanh', 'go', 3), 304, 196), n.dat_(nha(34, 1, 'tranh', 'go', 3), 252, 208), n.dat_(nha(34, 1, 'tranh', 'go', 3), 290, 208)
    n.oval_(450, 194, 46, 17, P('d9b46e ecc985 f8e2a8'), .9)
    n.dat_(nha(56, 2, 'san', 'san', 4), 450, 192), n.dat_(nha(34, 1, 'san', 'san', 3), 420, 198), n.dat_(nha(34, 1, 'san', 'san', 3), 480, 198)
    for _ in range(26):
        t = r.uniform(0, 6.28)
        n.dat_(san(int(r.integers(9, 15)), r), 450 + r.uniform(52, 66) * np.cos(t), 196 + r.uniform(22, 30) * np.sin(t))
    n.dat_(thuyen(32), 392, 172), n.dat_(thuyen(28), 516, 158), n.dat_(thuyen(30), 512, 226)
    n.dat_(nha(58, 2, 'ma', 'ma', 4), 92, 306), n.dat_(thap(20, 6, 'ma', 'ma'), 56, 308), n.dat_(thap(20, 6, 'ma', 'ma'), 128, 312)
    n.dat_(nha(56, 2, 'xanh', 'vang', 4), 271, 304), n.dat_(nha(34, 1, 'tranh', 'vang', 3), 240, 312), n.dat_(cot(30, r), 306, 308), n.dat_(cot(24, r), 314, 314)
    n.dat_(nha(58, 2, 'do', 'vang', 4), 446, 304), n.dat_(cong(32, 'do'), 446, 326), n.dat_(nha(34, 1, 'xanh', 'vang', 3), 412, 310)
    # Vân Đảo: đảo đá treo trên biển mây
    def treo(x, y, w, mon):
        s, top = dao(rong(w), r)
        e = Image.new('RGBA', (s.width + 10, s.height + 50))
        e.paste(s, (5, 50), s)
        for o, dx in mon:
            e.alpha_composite(o, (max(0, 5 + s.width // 2 + rong(dx) - o.width // 2), max(0, 50 + top + 3 - o.height)))
        n.dat_(vien(e), x, y)
    treo(450, 104, 78, [(cay('xanh', 22, r), -26), (nha(54, 2, 'xanh', 'vang', 4), 0), (cay('dao', 20, r), 27)])
    treo(504, 66, 38, [(thap(18, 6, 'xanh', 'vang'), 0)])
    treo(398, 62, 34, [(cay('dao', 20, r), 0)])
    treo(512, 118, 26, [(cay('xanh', 18, r), 0)])
    im = n.xong()
    # mây quanh đảo treo, ma trơi ở U Minh
    q = np.asarray(im).astype(float).copy()
    for _ in range(34):
        X, Y = r.uniform(372, 540) * U, r.uniform(20, 124) * U
        if B[int(Y), int(min(X, n.w - 1))] != 2:
            continue
        w = r.uniform(14, 30)
        for k in range(5):
            ox, R_ = X + (k - 2) * w * .5, w * (.42 - .07 * abs(k - 2))
            t = 1 - ((n.xx - ox) / R_) ** 2 - ((n.yy - Y + R_ * .4) / (R_ * .8)) ** 2
            m = (t > 0) & (n.yy < Y) & (B == 2)
            l = -.5 * (n.xx - ox) / R_ - .8 * (n.yy - Y + R_ * .4) / R_
            q[m] = P('d3b0cc efcdd2 fff0e2 ffffff')[np.clip(l[m] * 1.6 + 1.6 + n.d[m], 0, 3).astype(int)]
    for _ in range(26):
        X, Y = int(r.uniform(10, 172) * U), int(r.uniform(60, 118) * U)
        if B[Y, X] == 0:
            t = np.hypot(n.xx - X, n.yy - Y) / 8
            q += np.clip(1 - t + n.d * .4, 0, 1)[..., None] * np.array([40, 130, 120])
            q[Y - 1:Y + 1, X:X + 2] = (215, 255, 240)
    return Image.fromarray(q.clip(0, 255).astype(np.uint8))


if __name__ == '__main__':
    for ten, f in (('trung-chau', trung_chau), ('thien-ha', thien_ha)):
        im = f()
        im.save(RA / f'bd-{ten}.webp', lossless=True, quality=100, method=6)
        im.save(f'/tmp/bd/{ten}.png')
        print(ten, im.size, (RA / f'bd-{ten}.webp').stat().st_size)
