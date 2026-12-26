"""Phần riêng của Hồ tộc, Long tộc (dùng khung vẽ chung trong nhanvat_huong.ve) và Cự nhân (ve_cu) khi nhìn từ trên xuống."""
import math
import nhanvat2 as n2
from nhanvat import W, H, OX, OY, NO, OUT, LEATHER, CREAM, fist, lerp
from nhanvat2 import PINK, WINE, FOX, FUR, NAVY, GOLD, AZURE, TAN, HIDE, RUST, CLOTH, ramp
from pix import Sprite, erode, dilate


def vu_khi(s, ten, h, goc, co, cao):
    """Vẽ quạt, chùy hoặc thương ở bàn tay h; co: hệ số ngắn lại vì chĩa về phía người xem hay ra xa."""
    if ten == 'ho-ly':
        n2.quat(s, *h, goc, 19 + 4 * co)
    elif ten == 'cu-nhan':
        n2.chuy(s, *h, goc, max(13, 34 * co))
    else:
        n2.thuong(s, *h, goc, -36 * co if cao > 60 else -24 * co, max(24, 48 * co))


def duoi_cao(s, b, sway, sau):
    """Ba đuôi cáo xoè quanh hông."""
    for a, ln in ((206, 42), (268, 36), (334, 42)) if sau else ((168, 38), (208, 44), (336, 44)):
        r = math.radians(a + sway * 2.4)
        c, d = math.cos(r), math.sin(r)
        o = (49 + c * 3, 87 + b)
        k = 0 if a == 268 else 1
        m1, m2, t = (o[0] + c * ln * .45, o[1] + d * ln * .45 + 5 * k), (o[0] + c * ln * .82, o[1] + d * ln * .82 + k), (o[0] + c * ln, o[1] + d * ln - 6)
        if a == 268:
            m1, m2, t = (o[0] + 4, o[1] - 13), (o[0] - 2 - sway, o[1] - 27), (o[0] + 5 - sway, o[1] - 38)
        than = s.stroke([o, m1, m2], 4, 12) | s.stroke([m2, lerp(m2, t, .5), t], 12, 2)
        s.fill(dilate(than), OUT)
        s.part(than, FUR, None, base=.5, vol=1.5, round_=2.6, folds=[(s.stroke([m1, m2, t], 1.2), -.2, .6)])
        s.part(s.stroke([lerp(m2, t, .25), t], 10, 2) & than, ramp('#e0c4b4', '#f6e6d8', '#fffaf2'), None, base=.75, round_=2)


def duoi_rong(s, b, sway, sau):
    g = 1 if sau else -1
    q = [(49, 90 + b), (49 + g * 5, 107), (49 + g * 19, 112), (49 + g * 31 - sway * .7, 102 - sway * .4)] if sau else [(49, 100), (49 - g * 14, 111), (49 - g * 24, 109), (49 - g * 31 - sway * .7, 99 - sway * .4)]
    than = s.stroke(q, 10, 2.4)
    s.fill(dilate(than), OUT)
    s.part(than, AZURE, None, base=.5, round_=2)
    if sau:
        s.fill(s.stroke([(x, y - 1) for x, y in q[:3]], 1.4, 1), '#7cc6cc')
    x, y = q[-1]
    g = 1 if x > 49 else -1
    s.part(s.stroke([(x - g * 2, y + 1), (x + g * 3, y - 6)], 5, 1), GOLD, OUT, base=.6, round_=1.2)


def set_ao(s, ins, sau):
    """Vân sét trên vạt áo Long tộc."""
    for x0 in (38.4, 45, 53, 60) if sau else (38, 60):
        s.fill(s.stroke([(x0 + 1.4, 93, 1), (x0 - 1.2, 97.4, 1), (x0 + 1.4, 97.6, 1), (x0 - 1.2, 102.6, 1)], 1) & ins, '#f4d983')


def giap_vai(s, L, b):
    for g in (-1, 1):
        x = lambda v: 49 + g * v + L
        s.part(s.poly([(x(16.4), 60 + b), (x(15), 54.6 + b), (x(9.6), 53.4 + b), (x(5.6), 56.4 + b), (x(7), 61 + b), (x(12), 64 + b)]), GOLD, OUT, base=.55)
        s.fill(s.stroke([(x(7.6), 59.6 + b), (x(11.4), 61.6 + b), (x(15), 59.4 + b)], .9), '#6b4a1c')


def dinh_dau(s, ten, X, sau):
    """Tai cáo hoặc sừng rồng, thay cho búi tóc."""
    if ten == 'ho-ly':
        for g in (-1, 1):
            q = lambda *p: X(*[(49 + g * a, y, 1) for a, y in p])
            s.part(s.poly(q((4.4, 23), (12.6, 8.4), (15.8, 28))), FUR, '#5a2c1c', base=.62 if not sau else .5)
            if not sau:
                s.part(s.poly(q((7.4, 22.6), (12, 13), (13.8, 25))), PINK[2:], None, base=.6)
        s.fill(s.stroke(X((35.6, 28.6), (42, 24.6), (49, 23.4), (56, 24.6), (62.4, 28.6)), 2.4), '#64243e')
        s.fill(s.stroke(X((36, 28.4), (42, 24.4), (49, 23.2), (56, 24.4), (62, 28.4)), 1), '#f4d983')
        f = X((49 + (13 if sau else -13), 28))[0]
        s.part(s.ell(*f, 3.2, 3.2), PINK, '#64243e', base=.7, round_=1.2)
        s.dots([f], '#fff3c4')
        return
    for g in (-1, 1):
        q = lambda *p: X(*[(49 + g * a, y) for a, y in p])
        m = s.stroke(q((6, 25), (8.6, 17), (14.4, 11), (18.4, 10)), 5, 1.4) | s.stroke(q((9.6, 15.6), (9, 9.4), (10.6, 5.4)), 3, 1)
        s.fill(dilate(m), '#3f2a14')
        s.part(m, GOLD, None, base=.62, round_=1.4)
    if sau:  # tóc đuôi ngựa buộc cao
        s.part(s.poly(X((44, 24), (54, 24), (58, 36), (57, 50), (55, 62), (52.4, 74, 1), (49.6, 66), (46, 77, 1), (43, 62), (41, 50), (40, 36))), AZURE, OUT, base=.5,
               folds=[(s.stroke(X((49 + d * .5, 28), (49 + d, 46), (49 + d * .7, 64)), 1.3), a, .6) for d, a in ((-5, -.26), (0, .2), (4.6, -.26))])
    s.part(s.stroke(X((44, 25), (49, 23.4), (54, 25)), 4), GOLD, OUT, base=.7, round_=1.2)


# ---------- Cự nhân ----------
def ve_cu(chieu, huong_vk, loe, ngang_len, sau=False, bob=0., sway=0., hem=0., tay=(22, 4, 2), phu=(23, 0, 2), vk=(70, -50), feet=(0, 0, 0, 0), blink=False, lean=0., xf=NO):
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    X = lambda *p: [(q[0] + L * 1.2, q[1] + b - 9, *q[2:]) for q in p]
    B = lambda *p: [(q[0] + L, q[1] + b, *q[2:]) for q in p]
    ben = 1 if sau else -1

    def canh_tay(h3, phia, vukhi):
        h3 = loe(sau, h3, vk[0] if vukhi else 0, 27)
        x, y = chieu(sau, h3[0] * (1 if vukhi else -1), h3[1], h3[2])
        h = (x + L * .5, y + b)
        if vukhi:
            v = ngang_len(sau, h3, vk)
            vu_khi(s, 'cu-nhan', h, *huong_vk(sau, *v), v[1])
        sh = (49 + phia * 18.5 + L, 54 + b)
        d = max(0, 1 - math.hypot(h[0] - sh[0], h[1] - sh[1]) / 36)
        el = lerp(sh, h, .5)
        n2.tay_tran(s, sh, (el[0] + phia * (3.5 + 8 * d), el[1] + 1 + 3 * d), h, 7., TAN)
        fist(s, *h, 4.7 + (0 if sau else max(0, h3[1] - 14) * .1))

    khuat = lambda h: h[1] > 5 if sau else h[1] < -9
    hai = sorted(((phu, -ben, False), (tay, ben, True)), key=lambda q: -q[0][1] if sau else q[0][1])
    for q in hai:
        if khuat(q[0]):
            canh_tay(*q)
    # chân, ủng
    for i, x0 in ((0, 39.4), (1, 58.6)):
        x, y = x0 + feet[i * 2], 118 + feet[i * 2 + 1]
        hx = x0 * .7 + 14.7
        s.part(s.poly([(hx - 8.6, 86 + b, 1), (hx + 8.6, 86 + b, 1), (x + 8, y - 13), (x + 7, y - 9, 1), (x - 7, y - 9, 1), (x - 8, y - 13)]), CLOTH, OUT, base=.5)
        s.part(s.poly([(x - 7.4, y - 12, 1), (x + 7.4, y - 12, 1), (x + 7.6, y - 5), (x + 8.6, y - 1.6), (x + 7, y + 1.8, 1), (x - 7, y + 1.8, 1), (x - 8.6, y - 1.6), (x - 7.6, y - 5)]), HIDE, OUT, base=.5 if not sau else .4)
        s.fill(s.stroke([(x - 6.6, y - 9), (x + 6.6, y - 9)], 1.2), '#b99570')
    sk = s.poly([(32 + L * .6, 74 + b, 1), (66 + L * .6, 74 + b, 1), (69, 86 + b), (71 + hem, 98, 1), (65 + hem * .5, 96), (61, 102, 1), (55, 97), (49, 104, 1), (43, 97), (37, 102, 1), (33 - hem * .5, 96), (27 - hem, 98, 1), (29, 86 + b)])
    s.part(sk, HIDE, OUT, base=.55, folds=[(s.stroke([(x, 80 + b), (x + (x - 49) * .1, 97)], 1.2), -.22, .6) for x in (36, 44, 54, 62)])
    than = s.poly(B((33, 45), (42, 42), (56, 42), (65, 45), (71, 51), (70, 62), (66, 77, 1), (32, 77, 1), (28, 62), (27, 51)))
    if sau:
        fd = [(s.stroke(B((49, 48), (49, 74)), 1.4), -.28, .7), (s.stroke(B((36, 60), (42, 64), (47, 61)), 1.3), -.22, .7), (s.stroke(B((62, 60), (56, 64), (51, 61)), 1.3), -.22, .7)]
        da = s.poly(B((26, 44), (72, 44), (70, 62), (60, 66), (55, 72, 1), (49, 67), (43, 73, 1), (37, 66), (28, 63))) & than  # áo da phủ lưng trên
    else:
        fd = [(s.stroke(B((38, 60), (44, 62.6), (49, 60), (54, 62.6), (60, 60)), 1.3), -.3, .7), (s.stroke(B((49, 50), (49, 74)), 1.1), -.24, .6), (s.stroke(B((42, 68), (56, 68)), 1.1), -.2, .6)]
        da = s.poly(B((26, 46), (36, 42), (43, 42), (54, 58, 1), (52, 59), (64, 74, 1), (60, 78, 1), (28, 78, 1), (26, 60))) & than  # tấm da vắt chéo vai
    s.part(than, TAN, OUT, base=.55, vol=2, round_=4, folds=fd)
    s.part(da, HIDE, None, base=.6, folds=[(s.stroke(B((34, 50), (43, 62), (50, 76)), 1.4), -.26, .7)] if not sau else [(s.stroke(B((49, 46), (49, 66)), 1.4), -.24, .7)])
    s.fill(da & ~erode(da), OUT)
    if not sau:
        for x, y in ((59, 50), (62, 51), (59, 54), (63, 55)):
            s.fill(s.stroke(B((x, y), (x + 2, y + 1.6)), 1.1), '#a14f38')
    s.fill(than & ~erode(than), OUT)
    s.part(s.poly([(31 + L * .6, 74 + b), (67 + L * .6, 74 + b), (67.4 + L * .6, 82 + b), (30.6 + L * .6, 82 + b)], False), LEATHER, OUT, base=.5)
    if not sau:
        x = 49 + L * .6
        s.part(s.ell(x, 78 + b, 5.4, 5.4), GOLD, OUT, base=.6, round_=1.6)
        s.dots([(x - 2, 77 + b), (x + 2, 77 + b)], '#3f2a14')
        s.fill(s.stroke([(x - 2, 80 + b), (x + 2, 80 + b)], 1), '#3f2a14')
    if sau:
        for q in hai:
            if not khuat(q[0]):
                canh_tay(*q)
        vai(s, L, b)
        dau_cu_sau(s, X, sway)
    else:
        dau_cu(s, X, sway, blink)
        for q in hai:
            if not khuat(q[0]):
                canh_tay(*q)
        vai(s, L, b, (-1,))
    s.outline(OUT)
    return s


def vai(s, L, b, phia=(-1, 1)):
    """Lông thú phủ vai."""
    for g in phia:
        q = lambda *p: [(49 + g * a[0] + L, a[1] + b, *a[2:]) for a in p]
        s.part(s.poly(q((25, 52), (22, 45), (13, 43), (6, 48), (8, 55, 1), (11, 53.6), (14, 58.6, 1), (17.6, 55), (23, 59, 1))), HIDE, OUT, base=.66)


def dau_cu(s, X, sway, blink):
    s.part(s.poly(X((32, 34), (66, 34), (68, 48), (66, 58, 1), (61, 54), (57, 61, 1), (41, 61, 1), (37, 54), (32, 58, 1), (30, 48))), RUST, OUT, base=.4)
    for x in (37, 61):
        s.part(s.ell(*X((x, 44.6))[0], 2.4, 3.6), TAN, '#8a5846', base=.6, round_=1.2)
    s.part(s.poly(X((39, 31), (59, 31), (60.6, 41), (59, 50), (53, 55), (45, 55), (39, 50), (37.4, 41))), TAN, '#8a5846', base=.82, vol=1.1)
    for g in (-1, 1):
        ex = 49 + g * 5.4
        if blink:
            s.fill(s.stroke(X((ex - 2.4, 43.8), (ex, 44.6), (ex + 2.4, 43.8)), 1.1), '#2b2028')
        else:
            s.fill(s.poly(X((ex - 2.4, 41.6), (ex + 2.4, 41.6), (ex + 2, 45.8), (ex - 2, 45.8)), False), '#f7efe6')
            s.fill(s.poly(X((ex - 1.4, 41.6), (ex + 1.4, 41.6), (ex + 1.4, 45.8), (ex - 1.4, 45.8)), False), '#6a4a2a')
            s.fill(s.poly(X((ex - .8, 42.6), (ex + .9, 42.6), (ex + .9, 45), (ex - .8, 45)), False), '#1b1a22')
            s.dots(X((ex - 1, 42.6)), '#ffffff')
        s.fill(s.stroke(X((ex - g * 3, 40.6), (ex + g * 3.4, 38.4)), 2.4), '#4e2418')
    s.fill(s.stroke(X((57.6, 35), (58.6, 38), (57.8, 46)), .9), '#8a3a30')
    s.part(s.ell(*X((49, 46.6))[0], 2.2, 1.7), TAN, None, base=.7, round_=1)
    s.dots(X((48, 48.2), (50, 48.2)), '#8a4f38')
    r = s.poly(X((37.6, 44), (41, 48.6), (45, 49.4), (49, 48.8), (53, 49.4), (57, 48.6), (60.4, 44), (60.6, 53), (57, 60, 1), (54, 57.4), (49, 64, 1), (44, 57.4), (41, 60, 1), (37.4, 53)))
    s.part(r, RUST, OUT, base=.55, folds=[(s.stroke(X((x, 51), (x, 59)), 1), -.24, .5) for x in (43, 49, 55)])
    s.fill(s.stroke(X((46.4, 52), (51.6, 52)), 1.1), '#7a2f28')
    cap = s.poly(X((49, 18, 1), (53, 21), (59, 18.6, 1), (60.6, 23), (66, 24, 1), (65, 29), (69, 34, 1), (66, 37), (68, 44, 1), (63, 44), (62, 50, 1), (60, 40), (57, 33), (49, 31.4), (41, 33), (38, 40), (36, 50, 1), (35, 44), (30, 44, 1), (32, 37), (29, 34, 1), (33, 29), (32, 24, 1), (37.4, 23), (39, 18.6, 1), (45, 21)))
    s.part(cap, RUST, OUT, base=.52, folds=[(s.stroke(X((49 + g * a, 22), (49 + g * c, 30), (49 + g * d, 40)), 1, 1.7), -.28, .55) for g in (-1, 1) for a, c, d in ((3, 8, 11.6), (8, 14, 16))] + [(s.stroke(X((42, 24), (37, 29), (35, 35)), 2, 1), .2, .8)])
    s.part(s.stroke(X((35, 35), (42, 32.6), (49, 32), (56, 32.6), (63, 35)), 3.6), CLOTH, OUT, base=.75, round_=1.2)
    s.part(s.poly(X((47, 32.6, 1), (51, 32.6, 1), (49, 39, 1)), False), CREAM, OUT, base=.8)


def dau_cu_sau(s, X, sway):
    m = s.poly(X((49, 18, 1), (53, 21), (59, 18.6, 1), (60.6, 23), (66, 24, 1), (65, 29), (69, 34, 1), (66.6, 38), (69, 46, 1), (66, 48), (67, 57, 1), (62, 55), (59 - sway * .5, 65, 1), (55, 59), (50 - sway * .6, 69, 1), (45, 60), (40 - sway * .5, 66, 1), (37, 56), (31, 58, 1), (32, 48),
                    (29, 46, 1), (31.4, 38), (29, 34, 1), (33, 29), (32, 24, 1), (37.4, 23), (39, 18.6, 1), (45, 21)))
    s.part(m, RUST, OUT, base=.5, folds=[(s.stroke(X((49 + d * .4, 22), (49 + d, 38), (49 + d * .9 - sway * .4, 58)), 1.1, 1.6), a, .55) for d, a in ((-13, -.26), (-7, -.28), (0, -.28), (7, -.28), (13, -.26), (-10, .18), (3.6, .18), (10, .16))])
    s.part(s.stroke(X((33, 36), (41, 38), (49, 38.6), (57, 38), (65, 36)), 3.8), CLOTH, OUT, base=.7, round_=1.2)
    for g in (-1, 1):
        s.part(s.poly(X((49, 38, 1), (49 + g * 3.4, 38, 1), (49 + g * 7 - sway, 52, 1), (49 + g * 2.6 - sway, 50, 1)), False), CLOTH, OUT, base=.5)
    s.part(s.ell(*X((49, 38.6))[0], 3, 2.8), CLOTH, OUT, base=.75, round_=1.2)
