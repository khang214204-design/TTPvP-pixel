"""Ma đạo: nam ma tu (kiếm lửa tím, giáp vai, áo choàng) và nữ ma tu (đoản kiếm, ma châu), vẽ mới theo bảng trang phục Khang gửi.
Phần hình dùng chung cho cả ba hướng, cộng hai hàm vẽ hướng ngang và bảng động tác hướng ngang."""
import math
import random
import nhanvat as nv
import nhanvat2 as n2
from nhanvat import W, H, OX, OY, NO, OUT, SKIN, sleeve, fist
from pix import Sprite, ramp, erode, dilate

HUYET = ramp('#451320', '#661b2a', '#8a2938', '#ab4048', '#c8635e')
THAN = ramp('#1b1a24', '#2b2a36', '#403e4c', '#595666', '#77738a')
BAC = ramp('#4c4a56', '#7b7885', '#b0acb6', '#e6e2e6')
TIA = ramp('#2f1c44', '#4a2b66', '#6a438c', '#9066b4', '#b892d6')
DEN = ramp('#1b1824', '#292533', '#3b3548', '#544c64', '#746a88')
MA = ('#5a2a9a', '#a45cf0', '#f0dcff')


# ---------- món đồ ----------
def kiem_ma(s, x, y, ang, ln=43):
    """Trường kiếm đen bọc lửa tím."""
    a = math.radians(ang)
    c, d = math.cos(a), math.sin(a)
    P = lambda t, n=0: (x + c * t - d * n, y + d * t + c * n)
    r = random.Random(round(x * 7 + y * 13 + ang))
    for j in range(max(2, int((ln - 8) / 5))):  # lưỡi lửa liếm dọc sống kiếm, luôn bốc lên trên
        t = 8 + j * 5 + r.uniform(-1, 1)
        q = P(t)
        h = r.uniform(5, 9.5)
        m = [(q[0] - c * 3, q[1] - d * 3), (q[0] + r.uniform(-1.5, 1.5) - c * 3, q[1] - h * .6 - d * 3), (q[0] - c * 5 + r.uniform(-1, 1), q[1] - h)]
        s.fill(s.stroke(m, 4.6, .8), MA[0])
        s.fill(s.stroke(m[:2], 2, .8), MA[1])
    s.fill(s.poly([P(3, -3.4), P(ln - 5, -3), P(ln + 3), P(ln - 5, 3), P(3, 3.4)], False), MA[0])
    s.fill(s.poly([P(4, -2.2), P(ln - 5, -2), P(ln + 1), P(ln - 5, 2), P(4, 2.2)], False), '#241a38')
    s.fill(s.poly([P(5, -1.3), P(ln - 5, -1.1), P(ln), P(ln - 5, .2), P(5, .2)], False), MA[2])
    s.fill(s.poly([P(5, .2), P(ln - 5, .2), P(ln - 5, 1.2), P(5, 1.2)], False), MA[1])
    s.fill(s.stroke([P(-8), P(4)], 3), OUT)
    s.fill(s.stroke([P(-7), P(3)], 1.2), '#595666')
    s.fill(s.stroke([P(5.4, -5), P(3, 0), P(5.4, 5)], 3.4), OUT)
    s.fill(s.stroke([P(5.2, -4.6), P(3, 0), P(5.2, 4.6)], 1.6), '#b0acb6')
    s.dots([P(3.4)], MA[1])


def doan_kiem(s, x, y, ang, ln=26):
    """Đoản kiếm lưỡi cong của nữ ma tu."""
    a = math.radians(ang)
    c, d = math.cos(a), math.sin(a)
    P = lambda t, n=0: (x + c * t - d * n, y + d * t + c * n)
    k = ln / 26
    q = [P(3, -2.4), P(11 * k, -3.2), P(18 * k, -1.8), (*P(ln + 3, -1.4), 1), P(18 * k, 2.4), P(10 * k, 1.8), P(3, 2.4)]
    m = s.poly(q)
    s.fill(dilate(m), '#241a38')
    s.fill(m, '#b0acb6')
    s.fill(s.stroke([P(4, -1.2), P(12 * k, -1.8), P(ln - 1, -1)], 1.3, .8), '#ffffff')
    s.fill(s.stroke([P(-6), P(3)], 3), OUT)
    s.fill(s.stroke([P(-5), P(2)], 1.2), '#8a2938')
    s.fill(s.stroke([P(3, -3.6), P(3, 3.6)], 2.4), '#7b7885')
    s.dots([P(3)], '#ff5a8a')


def ma_chau(s, x, y, r=5.4, pha=0.):
    """Ma châu lơ lửng trên lòng bàn tay."""
    for j in range(5):  # khói tím quấn quanh
        a = pha + j / 5 * math.tau
        q = [(x + math.cos(a + t) * (r + 2.6 + t), y + math.sin(a + t) * (r + 2.6 + t) * .92) for t in (0, .5, 1.)]
        s.fill(s.stroke(q, 2.6, .8), MA[0])
    s.fill(s.ell(x, y, r + 1.6, r + 1.6), MA[0])
    s.fill(s.ell(x, y, r + .4, r + .4), MA[1])
    s.fill(s.ell(x, y, r - .8, r - .8), '#1b1424')
    s.fill(s.ell(x + 1.2, y + 1.4, r * .5, r * .42), '#4a2b66')
    s.dots([(x - r * .4, y - r * .4), (x - r * .4 + 1, y - r * .4)], '#ffffff')


def so(s, x, y, k=1.):
    """Khoá đai hình sọ có sừng."""
    s.fill(s.stroke([(x - 5.4 * k, y - 4.4 * k), (x - 3.4 * k, y - 2 * k)], 3), OUT)
    s.fill(s.stroke([(x + 5.4 * k, y - 4.4 * k), (x + 3.4 * k, y - 2 * k)], 3), OUT)
    m = s.ell(x, y, 4 * k, 3.6 * k) | s.poly([(x - 2.2 * k, y + 1, 1), (x + 2.2 * k, y + 1, 1), (x + 1.6 * k, y + 5 * k, 1), (x - 1.6 * k, y + 5 * k, 1)], False)
    s.part(m, BAC, OUT, base=.8, round_=1.2)
    s.fill(s.stroke([(x - 5.2 * k, y - 4.2 * k), (x - 3.4 * k, y - 2 * k)], 1.2), '#e6e2e6')
    s.fill(s.stroke([(x + 5.2 * k, y - 4.2 * k), (x + 3.4 * k, y - 2 * k)], 1.2), '#e6e2e6')
    s.dots([(x - 1.6, y), (x + 1.6, y)], '#1b1a24')


def vai_giap(s, P):
    """Giáp vai ba lớp viền bạc; P đổi (ra ngoài, xuống) thành toạ độ."""
    for dy, w in ((8.4, .8), (4.2, .92), (0, 1)):
        q = [P(-1 * w, 2 + dy), P(3, -4 + dy), P(9 * w, -5.4 + dy), (*P(14.4 * w, -4.4 + dy), 1), (*P(13 * w, 3.4 + dy), 1), P(6, 5 + dy)]
        m = s.poly([(*a[:2], *a[2:]) for a in q])
        s.part(m, THAN, OUT, base=.6, round_=2)
        s.fill(s.stroke([P(0, 1.8 + dy), P(6, 3.8 + dy), P(12 * w, 2.4 + dy)], 1.3) & m, '#b0acb6')
    s.fill(s.stroke([P(4, -4), P(9, -5), P(13.6, -4)], 1.2), '#e6e2e6')


def ao_choang(s, tren, duoi, sway):
    """Áo choàng đen rách gấu: tren là hai điểm mép trên, duoi là danh sách điểm gấu áo."""
    m = s.poly([(*tren[0], 1), (*tren[1], 1)] + [(x - sway * k, y, 1) for x, y, k in duoi])
    s.part(m, THAN, OUT, base=.45, vol=1.8, folds=[(s.stroke([((tren[0][0] + tren[1][0]) / 2, tren[0][1] + 4), ((duoi[1][0] + duoi[-2][0]) / 2 - sway * .6, (duoi[1][1] + duoi[-2][1]) / 2)], 1.4), .24, .7)])


def tram(s, X, sau=False, nu=False, cx=49, dy=0):
    """Mão bạc của nam, trâm xương nhiều nhánh có chuỗi rủ của nữ."""
    if nu:
        for g in (-1, 1):
            for x1, y1 in ((15.4, 14.4), (18, 23.4)):
                q = X((cx + g * 5, 19.6 + dy), (cx + g * x1, y1 + dy))
                s.fill(s.stroke(q, 3), OUT)
                s.fill(s.stroke(q, 1.2), '#e6e2e6')
                s.fill(s.ell(*q[1], 1.8, 1.8), '#b0acb6')
            for k in (3, 5.4, 7.8):
                s.dots(X((cx + g * 18, 23.4 + dy + k)), '#e6e2e6')
    else:
        q = X((cx - 13, 19 + dy), (cx + 13, 18.4 + dy))
        s.fill(s.stroke(q, 2.8), OUT)
        s.fill(s.stroke(q, 1.1), '#e6e2e6')
    s.part(s.poly(X((cx - 6.6, 21.8 + dy), (cx - 7.2, 16.6 + dy), (cx - 4, 12.6 + dy), (cx + 4, 12.6 + dy), (cx + 7.2, 16.6 + dy), (cx + 6.6, 21.8 + dy), (cx, 24 + dy))), DEN, OUT, base=.55, folds=[(s.stroke(X((cx - 4, 16 + dy), (cx + 2, 14.6 + dy)), 1.4), .24, .6)])
    m = s.poly(X((cx - 6, 23.4 + dy, 1), (cx - 6.4, 18.4 + dy, 1), (cx - 3, 20 + dy, 1), (cx, 15.4 + dy, 1), (cx + 3, 20 + dy, 1), (cx + 6.4, 18.4 + dy, 1), (cx + 6, 23.4 + dy, 1)), False)
    if not sau:
        s.part(m, BAC, OUT, base=.75, round_=1.2)
        s.dots(X((cx, 20.4 + dy), (cx, 21.4 + dy)), '#a45cf0' if not nu else '#ff5a8a')
    else:
        s.part(s.stroke(X((cx - 5.6, 22.4 + dy), (cx, 24 + dy), (cx + 5.6, 22.4 + dy)), 3), BAC, OUT, base=.7, round_=1)
        if nu:
            for k in range(6):
                s.dots(X((cx, 27 + k * 2.6 + dy), (cx, 28 + k * 2.6 + dy)), '#e6e2e6')


# ---------- mặt trước, mặt sau: các lớp gắn thêm vào nhanvat_huong.ve ----------
def lop_sau_cung(s, ten, b, L, sway, hem, sau):
    """Vẽ trước tiên, nằm sau thân (chỉ khi nhìn mặt trước)."""
    if ten == 'nam-ma-tu':
        ao_choang(s, ((52 + L, 56 + b), (64 + L, 57 + b)), [(70, 76, .4), (77 + hem, 92, 1), (79 + hem, 104, 1.3), (74 + hem, 99, 1.2), (72 + hem, 110, 1.3), (67, 102, 1), (62, 106, 1), (54, 96, .6)], sway)
    else:
        dai_lua(s, b, sway, hem)


def dai_lua(s, b, sway, hem):
    """Hai dải lụa tím bay hai bên hông nữ ma tu."""
    for g, ln in ((-1, 0), (1, 4)):
        q = [(49 + g * 8, 77 + b), (49 + g * 17, 84 + b), (49 + g * (19 + hem) - sway, 95), (49 + g * (24 + hem) - sway * 1.4, 103 - ln)]
        s.fill(s.stroke(q, 5.4, 3.6), OUT)
        s.fill(s.stroke(q, 3.2, 1.8), '#6a438c')
        s.fill(s.stroke(q[:3], 1.1, .8), '#9066b4')


def lop_lung(s, ten, b, L, sway, hem):
    """Nhìn lưng: xương sống bạc và áo choàng lệch vai của nam; vỏ kiếm và bùa của nữ."""
    if ten == 'nam-ma-tu':
        ao_choang(s, ((34 + L, 55 + b), (48 + L, 55 + b)), [(46, 78, .4), (45, 92, .8), (41, 97, 1), (38, 91, 1), (33 - hem, 105, 1.2), (30 - hem, 97, 1.2), (22 - hem, 103, 1.3), (25 - hem, 88, 1), (31, 70, .4)], sway)
        return
    q = [(56 + L * .5, 77 + b), (64, 81 + b), (62, 84 + b), (54 + L * .5, 80 + b)]
    s.part(s.poly([(50.6, 79 + b, 1), (56, 79 + b, 1), (57.4 + hem * .3, 101, 1), (54 + hem * .3, 98.6, 1), (51 + hem * .3, 101.4, 1)], False), TIA, OUT, base=.45)
    for y in (84, 89, 94):
        s.fill(s.stroke([(52.6, y + b * .5), (55, y + b * .5)], 1), '#b892d6')
    a = [(61, 74 + b), (39, 96 + b * .5)]
    s.fill(s.stroke(a, 6), OUT)
    s.fill(s.stroke(a, 3.6), '#403e4c')
    s.fill(s.stroke([(60.4, 74 + b), (39.6, 94.8 + b * .5)], 1), '#77738a')
    s.fill(s.stroke([(42, 93 + b * .5), (39, 96 + b * .5)], 3.6), '#b0acb6')
    s.fill(s.stroke([(61, 74 + b), (58, 77 + b)], 3.6), '#b0acb6')


def lop_vai(s, ten, b, L, sau):
    """Vẽ sau tay áo."""
    for g in (-1, 1):
        if ten == 'nam-ma-tu':
            vai_giap(s, lambda u, v: (49 + g * (8 + u) + L, 56 + v + b))
        else:  # vai trần, vòng bắp tay bằng xương
            s.part(s.ell(49 + g * 11.6 + L, 57.6 + b, 4.4, 4), SKIN, OUT, base=.7, round_=1.8)
            q = [(49 + g * 8.6 + L, 62.6 + b), (49 + g * 12.4 + L, 62 + b), (49 + g * 16.4 + L, 59.4 + b)]
            s.fill(s.stroke(q, 3.8), OUT)
            s.fill(s.stroke(q, 2), '#b0acb6')
            s.dots([(49 + g * 16.4 + L, 59 + b), (49 + g * 12.4 + L, 61.6 + b)], '#ffffff')


def lop_truoc(s, ten, b, L):
    """Mặt trước, sau khi vẽ thân: khoá sọ, vòng cổ, bùa."""
    x = 49 + L * .6
    if ten == 'nu-ma-tu':
        for g in (-1, 1):
            s.fill(s.stroke([(49 + g * 6 + L, 53.4 + b), (49 + L, 57.4 + b)], 1.8), '#b0acb6')
        s.fill(s.stroke([(49 + L, 57 + b), (49 + L, 60.6 + b)], 2, 1), '#e6e2e6')
        for dx, ln in ((8, 11), (11, 8)):
            s.part(s.poly([(49 + dx, 79 + b, 1), (52 + dx, 79 + b, 1), (52.6 + dx, 80 + ln + b, 1), (49.4 + dx, 80.6 + ln + b, 1)], False), ramp('#8a6a3a', '#c8a660', '#ecd79a'), OUT, base=.7)
            s.dots([(50.6 + dx, 82 + b), (50.8 + dx, 84 + b), (50.8 + dx, 86 + b)], '#8a2938')
    else:
        for y in (90, 95, 100, 104):  # văn ma tím trên tà trước
            s.fill(s.stroke([(x - 1.6, y - 1.6), (x, y), (x + 1.6, y - 1.6)], 1), '#a45cf0' if y > 92 else '#6a438c')
    so(s, x, 75 + b, 1 if ten == 'nam-ma-tu' else .9)


def xuong_song(s, b, L):
    for k in range(5):
        y = 58 + k * 3.4 + b
        s.fill(s.stroke([(46.6 + L, y), (51.4 + L, y)], 1.6), '#7b7885')
        s.fill(s.ell(49 + L, y, 1.5, 1.4), '#e6e2e6')


# ---------- hướng ngang ----------
def _toc_dai(s, L, b, sway, dai=92):
    back = s.poly([(36 + L, 34 + b), (47 + L, 44 + b), (44.5 + L, 58 + b), (43 - sway * .4, 74 + b), (39 - sway * 1.2, dai + b, 1), (37 - sway * 1.1, dai - 6 + b), (32 - sway * 1.5, dai - 4 + b, 1), (33 - sway, 77 + b), (28 - sway * 1.4, 75 + b, 1), (31 - sway * .7, 63 + b), (31 + L * .6, 50 + b)])
    s.part(back, DEN, OUT, base=.48, folds=[(s.stroke([(40 + L, 44 + b), (38, 60 + b), (36.5 - sway, 80 + b)], 1.3), -.26, .6), (s.stroke([(36 + L, 42 + b), (34.4, 58 + b), (33.4 - sway, 72 + b)], 1.5), .24, .6), (s.stroke([(43 + L, 48 + b), (41.6, 64 + b), (40 - sway, 80 + b)], 1.2), .18, .6)])


def _cap(s, X, sway, nu):
    cap = s.poly(X((48, 21), (56, 21.6), (62.6, 26), (65.4, 33), (65, 41), (63.4, 45, 1), (62.6, 37), (60, 31), (55, 33.4), (52.6, 40), (52.2, 50), (50.4, 58, 1), (47.4, 50), (46, 42), (43.4, 44), (43.6, 54), (38, 55), (32.4, 52), (31.4, 43), (32.4, 33), (39, 24)))
    s.part(cap, DEN, OUT, base=.48, folds=[(s.stroke(X((57, 24), (45, 28), (35, 40)), 1, 1.8), -.26, .55), (s.stroke(X((52, 30), (44, 36), (38, 50)), 1, 1.6), -.24, .55), (s.stroke(X((52, 23.6), (42, 28), (35, 36)), 2.4, 1.4), .3, .8), (s.stroke(X((58, 26), (62, 31), (63.6, 38)), 1.6, 1), .2, .6)])
    s.part(s.stroke(X((61, 26), (59.6 if nu else 58, 30), (59.6 if nu else 57.4, 35)), 2.6, 1), DEN, None, base=.44)
    s.part(s.stroke(X((52.8, 32), (51.2, 43), (52.4, 61 + sway * .3)), 3.4, 1.2), DEN, None, base=.5)
    s.fill(s.stroke(X((54.6, 33), (53, 43), (53.6, 60 + sway * .3)), 1), OUT)


def manam(bob=0., sway=0., hem=0., near=(48.5, 80), far=(61, 76), nel=None, fel=None, feet=(0, 0, 0, 0), blink=False, lean=0., ang=28., yell=False, xf=NO):
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    X = lambda *p: [(q[0] + L * 1.3, q[1] + b, *q[2:]) for q in p]
    nam = xf[0] < -50
    k = .4 if nam else 1
    ao_choang(s, ((38 + L, 55 + b), (50 + L, 55 + b)), [(46, 80, .3), (42, 100, .6), (36 - hem * k, 98, .8), (30 - hem * k, 107, 1.2), (28 - hem * k, 99, 1.2), (21 - hem * k, 102, 1.5), (26 - hem * k, 86, 1), (33, 68, .4)], sway * (1.3 if not nam else .3))
    _toc_dai(s, L, b, sway, 88)
    n2.ao(s, b, L, hem, sway, feet, near, far, nel, fel, HUYET, THAN, THAN, THAN, HUYET[1:], '#1b1a24')
    for x0, y0 in ((36, 104), (42, 99), (50, 103)):  # vệt cháy tím ở gấu
        s.fill(s.stroke([(x0, y0 + 3), (x0 + 1, y0), (x0 + 2.4, y0 - 3)], 1.1), '#6a438c')
    so(s, 55.6 + L * .5, 75 + b, .9)
    n2.mat(s, X, '#8a3ad0', blink, '#292533')
    _cap(s, X, sway, False)
    s2 = lambda *p: X(*[(q[0] - 4.4, q[1], *q[2:]) for q in p])
    tram(s, s2)
    sh = (44 + L, 59.5 + b)
    kiem_ma(s, *near, ang)
    sleeve(s, sh, nel or (41 + L * .5, 71 + b), (near[0] - (2.2 if near[0] > 44 else -1), near[1] + .5), 5.2, 6.4, 5.6, HUYET, OUT, THAN, 4)
    vai_giap(s, lambda u, v: (48.4 - u + L, 56 + v + b))
    fist(s, *near, 3.3)
    s.outline(OUT)
    return s


def manu(bob=0., sway=0., hem=0., near=(48.5, 80), far=(63, 72), nel=None, fel=None, feet=(0, 0, 0, 0), blink=False, lean=0., ang=28., yell=False, xf=NO, chau=True):
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    X = lambda *p: [(q[0] + L * 1.3, q[1] + b, *q[2:]) for q in p]
    k = .3 if xf[0] < -50 else 1
    for x1, y1 in ((22, 92), (26, 103)):  # dải lụa bay sau
        q = [(42, 77 + b), (34 - hem * k, 82 + b), (x1 + 4 - sway * k, y1 - 4), (x1 - 4 - sway * 1.5 * k, y1)]
        s.fill(s.stroke(q, 5.4, 3.6), OUT)
        s.fill(s.stroke(q, 3.2, 1.8), '#6a438c')
    _toc_dai(s, L, b, sway, 94)
    n2.ao(s, b, L, hem, sway, feet, near, far, nel, fel, HUYET, TIA, TIA, THAN, HUYET[1:], '#1b1a24', THAN)
    if chau:
        ma_chau(s, far[0] + 1, far[1] - 11, pha=sway)
    for x0, y0 in ((37, 103), (44, 98), (51, 104)):
        s.fill(s.stroke([(x0, y0 + 2), (x0 + 1.4, y0), (x0, y0 - 2), (x0 + 1.6, y0 - 4)], 1), '#c8635e')
    so(s, 55 + L * .5, 75 + b, .85)
    n2.mat(s, X, '#c0305a', blink, '#292533', True)
    s.dots(X((57, 34), (57, 35), (56, 34), (58, 34)), '#e6e2e6')
    _cap(s, X, sway, True)
    s2 = lambda *p: X(*[(49 + (q[0] - 49) * .72 - 5.4, q[1], *q[2:]) for q in p])
    tram(s, s2, nu=True)
    for g in (0, 1):
        s.fill(s.stroke([(46 + g * 4 + L, 54.4 + b), (52 + g * 2 + L, 57.4 + b)], 1.4), '#b0acb6')
    sh = (44 + L, 59.5 + b)
    doan_kiem(s, *near, ang)
    sleeve(s, sh, nel or (40 + L * .5, 71 + b), (near[0] - (2.3 if near[0] > 44 else -1), near[1] + .5), 5, 6.6, 7, HUYET, OUT, TIA, 7)
    s.part(s.ell(43.6 + L, 57.4 + b, 4.6, 4), SKIN, OUT, base=.7, round_=1.8)
    s.fill(s.stroke([(38.6 + L, 61 + b), (43 + L, 63 + b), (48.4 + L, 61 + b)], 3.8), OUT)
    s.fill(s.stroke([(38.6 + L, 61 + b), (43 + L, 63 + b), (48.4 + L, 61 + b)], 2), '#b0acb6')
    fist(s, *near, 3.2)
    s.outline(OUT)
    return s


nv.NHANVAT.update({'nam-ma-tu': manam, 'nu-ma-tu': manu})
F_NU = (63, 72)
nv.TAY.update({'nam-ma-tu': dict(near=(48.5, 80), far=(60.5, 76)),
               'nu-ma-tu': dict(near=(48.5, 80), far=F_NU, do=dict(near=(65, 74), nel=(52, 71), far=(66, 60), wp=-70))})


def _nam():
    A = nv.anims_kiem()
    A['danh3'] = A.pop('danh')
    A['phep'] = nv.kiem_phep()
    return A


def _nu():
    A = nv.anims_kiem((48.5, 80), F_NU)
    A['danh3'] = A.pop('danh')
    # tay phụ nâng ma châu, tụ khí rồi đẩy tới
    A['phep'] = nv.don('kiem-khach', [((48, 79), 34, 0, 0, 0, 0, (62, 68), None), ((46, 78), 40, -1.4, -1, -1, 1, (59, 60), None), ((45, 77), 44, -2, -2, -1, 1, (58, 55), None), ((44, 78), 60, 2.6, 4, 5, 1, (70, 60), None),
                                      ((42, 78), 80, 4, 7, 7, 2, (76, 64), None), ((42, 78), 80, 3.8, 5, 7, 2, (76, 64), None), ((45, 79), 50, 2, 2, 4, 1, (70, 68), None), ((48, 80), 32, .6, 1, 2, 0, F_NU, None)])
    for i in (4, 5, 6):
        A['phep'][i]['chau'] = False
    return A


nv.RIENG.update({'nam-ma-tu': _nam, 'nu-ma-tu': _nu})
for k in ('danh1', 'danh2', 'dam', 'tuyet'):
    nv.DON['nam-ma-tu', k] = nv.DON['kiem-khach', k]
for k in ('danh1', 'danh2'):
    nv.DON['nu-ma-tu', k] = [(*r[:6], r[6] or F_NU, r[7]) for r in nv.DON['kiem-khach', k]]
nv.DON['nu-ma-tu', 'tuyet'] = [((47, 78), 34, 0, 0, 0, 1, (60, 66), None), ((46, 74), 20, -.6, -2, -1, 0, (59, 50), None), ((46, 72), 10, -1, -4, -1, 0, (58, 42), None), ((46, 72), 10, -1, -5, -1, 0, (58, 42), None),
                               ((45, 74), 30, -2.6, -3, -2, 1, (54, 44), None), ((44, 77), 60, 3, 7, 7, 1, (70, 50), None), ((42, 78), 90, 5.4, 11, 11, 4, (77, 72), None), ((42, 78), 90, 5.4, 9, 11, 4, (77, 74), None),
                               ((43, 79), 80, 4, 4, 9, 3, (75, 74), None), ((48, 80), 34, 1, 1, 3, 1, F_NU, None)]
for (n, k), v in list(nv.CHAM.items()):
    if n == 'kiem-khach':
        nv.CHAM['nam-ma-tu', k] = v
        if k != 'dam':
            nv.CHAM['nu-ma-tu', k] = (v[0], v[1] - 16 if k != 'tuyet' else 76)
nv.PHONG.update({'nam-ma-tu': (4, [152, 66]), 'nu-ma-tu': (4, [122, 56])})
