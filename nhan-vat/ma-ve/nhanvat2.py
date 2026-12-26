"""Ba nhân vật theo tài liệu: Hồ tộc huyễn tu (quạt), Cự nhân thể tu (chùy), Long tộc pháp tu hệ lôi (thương).
Cùng khung, điểm chân và bộ tham số với nhanvat.kiem."""
import math
import nhanvat as nv
from pix import Sprite, ramp, erode, dilate
from nhanvat import W, H, OX, OY, NO, OUT, SKIN, LEATHER, CREAM, sleeve, fist, shoes, lerp, turn

PINK = ramp('#7c3350', '#a84a6c', '#cf6f8e', '#e898ae', '#f6c2cc')
WINE = ramp('#43182c', '#64243e', '#873552', '#a94c69')
FOX = ramp('#8c6a70', '#b48d8e', '#d8b6ae', '#f0d8cc', '#fdf1e6')
FUR = ramp('#a24f2c', '#c96f3a', '#e8934f', '#f7b877', '#ffdcab')
NAVY = ramp('#1c2745', '#283860', '#374c80', '#4c66a2', '#6b88c0')
GOLD = ramp('#6b4a1c', '#a87a2e', '#d9ae4a', '#f4d983', '#fff3c4')
AZURE = ramp('#173f52', '#20596e', '#2f7a8e', '#4b9fae', '#7cc6cc')
TAN = ramp('#8a4f38', '#b06c49', '#cf8c62', '#e6ab7f', '#f4c79c')
HIDE = ramp('#3d2a20', '#5a3f2e', '#7a5840', '#9a7556', '#b99570')
RUST = ramp('#32160f', '#4e2418', '#6d3522', '#8d4a2e', '#ab6440')
IRON = ramp('#2c2e38', '#444753', '#62667a', '#8a8fa3', '#c0c5d2')
CLOTH = ramp('#5c2a22', '#7e3a2c', '#a14f38', '#bd6a4a')


# ---------- vũ khí ----------
def quat(s, x, y, ang, r=23):
    """Quạt xếp mở, trục ở bàn tay."""
    P = lambda a, k: (x + math.cos(math.radians(ang + a)) * k, y + math.sin(math.radians(ang + a)) * k)
    arc = [P(a, r) for a in range(-56, 57, 8)]
    leaf = s.poly([P(-56, 9)] + arc + [P(56, 9)] + [P(a, 9) for a in range(40, -41, -16)], False)
    s.fill(dilate(leaf), OUT)
    s.part(leaf, ramp('#d9b7b0', '#f3dcd0', '#fff6ec'), None, base=.75, vol=.5)
    s.fill(s.poly([P(-56, r - 4)] + arc + [P(56, r - 4)] + [P(a, r - 4) for a in range(48, -49, -8)], False), '#cf6f8e')
    for a in range(-56, 57, 16):
        s.fill(s.stroke([P(a, 2), P(a, r - 4)], .9), '#a84a6c')
    s.fill(s.stroke([P(-56, 0), P(-56, r)], 1.7), '#64243e')
    s.fill(s.stroke([P(56, 0), P(56, r)], 1.7), '#64243e')
    f = P(8, r * .62)
    s.dots([(f[0] + a, f[1] + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))], '#e0506e')
    s.dots([f], '#ffe28a')


def chuy(s, x, y, ang, ln=33):
    """Chùy sắt tám múi."""
    P = lambda t, n=0: turn((x, y), (t, n), ang)
    s.fill(s.stroke([P(-11), P(ln)], 4.4), OUT)
    s.fill(s.stroke([P(-10), P(ln)], 2.6), '#7a5840')
    s.fill(s.stroke([P(-10, -.6), P(ln, -.6)], .9), '#b99570')
    s.fill(s.stroke([P(-12, -1.6), P(-12, 1.6)], 3), '#d9ae4a')
    c = P(ln + 5)
    s.fill(s.ell(*c, 12.6, 12.6), OUT)
    s.part(s.ell(*c, 11.4, 11.4), IRON, None, base=.5, vol=2.2, round_=3.4,
           folds=[(s.stroke([P(ln - 5, n), P(ln + 5, n * 1.5), P(ln + 15, n)], 1.1), -.3, .5) for n in (-5.4, 0, 5.4)])
    s.fill(s.stroke([P(ln - 6, -5), P(ln - 6, 5)], 2.4), '#d9ae4a')
    s.dots([P(ln + 2, -6), P(ln + 3, -6)], '#f4f7ff')


def thuong(s, x, y, ang, a=-36, b=46):
    """Thương dài, mũi bạc, tua lam."""
    P = lambda t, n=0: turn((x, y), (t, n), ang)
    s.fill(s.stroke([P(a), P(b - 11)], 3.8), OUT)
    s.fill(s.stroke([P(a + 1), P(b - 11)], 2), '#8c2f3a')
    s.fill(s.stroke([P(a + 1, -.5), P(b - 11, -.5)], .8), '#d06a62')
    s.fill(s.stroke([P(a), P(a + 4)], 2.4), '#d9ae4a')
    e = P(b - 13)
    s.fill(s.stroke([e, (e[0] - 2.4, e[1] + 4), (e[0] - 1.4, e[1] + 9)], 4, 1.6), '#1c2745')
    s.fill(s.stroke([e, (e[0] - 2.4, e[1] + 4), (e[0] - 1.4, e[1] + 8)], 2.2, 1), '#4b9fae')
    s.fill(s.poly([P(b - 13, -2.6), P(b - 7, -4.6), P(b + 3), P(b - 7, 4.6), P(b - 13, 2.6)], False), OUT)
    s.fill(s.poly([P(b - 12, -1.4), P(b - 7, -3), P(b + 1), P(b - 7, 3), P(b - 12, 1.4)], False), '#c0c5d2')
    s.fill(s.poly([P(b - 12, -1.4), P(b - 7, -3), P(b + 1), P(b - 12, 0)], False), '#ffffff')
    s.fill(s.stroke([P(b - 13, -2.4), P(b - 13, 2.4)], 2), '#f4d983')


# ---------- phần chung của người mặc áo dài ----------
def mat(s, X, eye, blink, brow, lash=False, skin=SKIN):
    face = s.poly(X((49, 32), (62, 31), (63.4, 37.8), (63.2, 42), (64.4, 45), (63, 48), (61, 51.5), (56.8, 52.8), (51, 50.3), (47, 45)))
    s.part(face, skin, '#8a5846', base=.82, vol=1.1)
    s.part(s.ell(*X((47, 46))[0], 2.7, 3.7), skin, '#8a5846', base=.6, round_=1.2)
    if blink:
        s.fill(s.stroke(X((55, 44.6), (57.5, 45.6), (60.4, 44.6)), 1.1), '#2b2028')
    else:
        s.fill(s.poly(X((55.6, 41.6), (60.5, 41.6), (60, 47), (56.2, 47)), False), '#f7efe6')
        s.fill(s.poly(X((57.1, 41.6), (60.2, 41.6), (60.2, 47), (57.1, 47)), False), eye)
        s.fill(s.poly(X((58.2, 42.8), (59.8, 42.8), (59.8, 46), (58.2, 46)), False), '#1b1a22')
        s.dots(X((57.4, 42.8)), '#ffffff')
        s.fill(s.stroke(X((54 if lash else 55.6, 43 if lash else 41.9), (57.4, 41.3), (61, 41.4)), 1.2), '#2b2028')
    s.fill(s.stroke(X((54.6, 37.4), (58, 38), (61.5, 39.2)), 1.1 if lash else 1.5), brow)
    s.dots(X((61, 49.2), (62, 49)), '#b85a55' if lash else '#a5624e')


def ao(s, b, L, hem, sway, feet, near, far, nel, fel, C, T, U, belt, sash, sole, ung=None, lot=None, co=None, rach=False, tay=None, cao=0., ke=None, da=SKIN):
    """Tay xa, giày, váy, thân, đai. C: vải chính, T: viền, U: lớp lót.
    Riêng từng áo: lot là vải trong vạt trước, co là cổ áo, rach là gấu rách, tay là (r1, r2, vải, viền, rủ) hoặc hàm tự vẽ tay xa, cao là nâng đai lên ngực, ke là màu đường chỉ trên gấu, sash None thì không có dây thắt."""
    lot, co = U if lot is None else lot, T if co is None else co
    sh = (57 + L, 60 + b)
    r1, r2, vai, mep, ru = tay if isinstance(tay, tuple) else (5.2, 5.6, C[:4], T, 5)
    if callable(tay):
        tay(sh, fel or lerp(sh, (far[0] - 4, far[1] + 4), .5), far)
    else:
        sleeve(s, sh, fel or lerp(sh, (far[0] - 4, far[1] + 4), .5), (far[0] - 3.3, far[1] + .3), 4.1, r1, r2, vai, OUT, mep, ru)
    fist(s, *far, 3.3)
    shoes(s, 47 + feet[0], 110 + feet[1], 54 + feet[2], 110 + feet[3], T if ung is None else ung, sole)
    s.part(s.poly([(54, 77 - cao + b, 1), (58.6, 77 - cao + b, 1), (62, 95), (66.4 + hem * .8, 111, 1), (55, 111.6, 1)]), lot, OUT, base=.65)
    skirt = s.poly([(41 + L * .5, 73 - cao + b, 1), (57.6 + L * .5, 73 - cao + b, 1), (58.4, 90), (60.4 + hem * .5, 112, 1), (46 + hem * .3, 113), (32 - hem * .9, 111.4, 1), (36.4 - hem * .4, 96), (40.4, 83 + b)])
    if rach:
        for i, x in enumerate((34, 38.6, 43.6, 48.4, 53, 57.6)):
            x += hem * (.4 if x > 50 else -.6)
            skirt = skirt & ~s.poly([(x - 1.9, 116), (x + 1.9, 116), (x + .4, 106.4 + i * 7 % 3)], False)
    s.part(skirt, C, OUT, folds=[(s.stroke([(46, 81 + b), (44, 96), (40.4 - hem * .5, 110)], 1, 2.4), -.25, .7), (s.stroke([(53, 85 + b), (53, 98), (52 + hem * .3, 111)], .8, 1.8), -.2, .7),
                                 (s.stroke([(49.5, 83 + b), (48.5, 98), (47, 108)], 1.4, 2.5), .14, 1)])
    ins = erode(skirt)
    if not rach:
        s.part(s.stroke([(30 - hem, 109.6), (45, 111), (62 + hem * .5, 110)], 3.4) & ins, T, None, base=.6)
        s.fill(s.stroke([(30 - hem, 107), (45, 108.4), (62 + hem * .5, 107.4)], .9) & ins, belt[3] if ke is None else ke)
    torso = s.poly([(43 + L, 53 + b), (53 + L, 52 + b), (59.6 + L, 57 + b), (60 + L * .8, 66 + b), (58.4 + L * .5, 76 - cao + b, 1), (41 + L * .5, 76 - cao + b, 1), (38.4 + L, 64 + b), (38.8 + L, 57 + b)])
    s.part(torso, C, OUT)
    s.part(s.poly([(46 + L, 47 + b), (55 + L, 47 + b), (55 + L, 55 + b), (51 + L, 57 + b), (46 + L, 53 + b)]), da[:3], None, base=.35)
    s.part(s.stroke([(46.4 + L, 52.4 + b), (51 + L, 56.4 + b), (56.6 + L, 67 + b)], 3) & torso, U, None, base=.8)
    s.part(s.stroke([(43.6 + L, 53.6 + b), (49.5 + L, 58.6 + b), (54.8 + L, 72 + b)], 3.6) & torso, co, None, base=.6)
    s.fill(torso & ~erode(torso), OUT)
    s.part(s.poly([(41 + L * .5, 72 - cao + b), (58.8 + L * .5, 72 - cao + b), (58.8 + L * .5, 78.4 - cao + b), (40.6 + L * .5, 78.4 - cao + b)], False), belt, OUT, base=.55)
    if sash is not None:
        s.part(s.poly([(52.4 + L * .5, 78 - cao + b), (56 + L * .5, 78 - cao + b), (57 + hem * .5, 97 + b), (53 + hem * .4, 98 + b)], False), sash, OUT, base=.55)


def ho(bob=0., sway=0., hem=0., near=(49, 78), far=(61, 76), nel=None, fel=None, feet=(0, 0, 0, 0), blink=False, lean=0., ang=-40., yell=False, xf=NO):
    """Hồ tộc: tai cáo, ba đuôi, áo hồng, quạt."""
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    X = lambda *p: [(q[0] + L * 1.3, q[1] + b, *q[2:]) for q in p]
    nam = xf[0] < -50  # lúc nằm thì đuôi duỗi dọc theo chân
    for j, (a, ln) in enumerate(((158, 40), (196, 44), (228, 40))):
        a = math.radians((97 - j * 13 if nam else a) + sway * (2.2 if not nam else 0))
        c, d = math.cos(a), math.sin(a)
        o = (43, 86 + b)
        up = -7 if not nam else 2
        m1 = (o[0] + c * ln * .45, o[1] + d * ln * .45 + 5 * (0 if nam else 1))
        m2 = (o[0] + c * ln * .82, o[1] + d * ln * .82 + (1 if not nam else 0))
        t = (o[0] + c * ln, o[1] + d * ln + up)
        body = s.stroke([o, m1, m2], 4, 12) | s.stroke([m2, lerp(m2, t, .5), t], 12, 2)
        s.fill(dilate(body), OUT)
        s.part(body, FUR, None, base=.5, vol=1.5, round_=2.6, folds=[(s.stroke([m1, m2, t], 1.2), -.2, .6)])
        s.part(s.stroke([lerp(m2, t, .25), t], 10, 2) & body, ramp('#e0c4b4', '#f6e6d8', '#fffaf2'), None, base=.75, round_=2)
    back = s.poly([(37 + L, 36 + b), (47 + L, 45 + b), (45 + L, 60 + b), (42 - sway * .4, 74 + b), (39 - sway * 1.1, 84 + b, 1), (36 - sway, 78 + b), (32 - sway * 1.3, 80 + b, 1), (32.6 - sway * .7, 64 + b), (31 + L * .6, 50 + b)])
    s.part(back, FOX, '#6a4a50', base=.5, folds=[(s.stroke([(40 + L, 46 + b), (38, 60 + b), (36 - sway, 74 + b)], 1.3), -.28, .6), (s.stroke([(43 + L, 50 + b), (41, 66 + b), (39 - sway, 78 + b)], 1.2), -.22, .6)])
    ao(s, b, L, hem, sway, feet, near, far, nel, fel, PINK, WINE, CREAM, WINE, GOLD, '#43182c')
    for fx, fy in ((38.6, 101), (43.4, 96), (54.4, 102), (47.4, 103)):
        s.dots([(fx + p, fy + q) for p, q in ((1, 0), (-1, 0), (0, 1), (0, -1))], '#fdf1e6')
        s.dots([(fx, fy)], '#d9ae4a')
    mat(s, X, '#d8912c', blink, '#8c6a70', True)
    s.dots(X((57, 48.2), (57, 34.4), (57, 33.4), (56, 33.8), (58, 33.8)), '#d8455a')
    cap = s.poly(X((48, 21), (56.4, 21.8), (63, 26.4), (65.8, 33.4), (65.2, 41), (63.6, 45, 1), (62.8, 37), (59.6, 31.4), (55, 34), (52.6, 41), (52.4, 50), (50.6, 60, 1), (47.6, 52), (45, 55), (40, 56.4, 1), (35.6, 53),
                   (31.4, 51, 1), (31.6, 43), (32.4, 33), (39, 24)))
    s.part(cap, FOX, '#6a4a50', base=.6, folds=[(s.stroke(X((57, 24), (45, 28.6), (35, 40)), 1, 1.7), -.3, .55), (s.stroke(X((52, 30), (44, 37), (38, 51)), 1, 1.5), -.28, .55), (s.stroke(X((58, 26), (62, 31), (63.8, 38)), 1), -.2, .55),
                                               (s.stroke(X((56, 27), (52.6, 33), (50.6, 42), (50.6, 54)), 1), -.28, .55)])
    s.part(s.stroke(X((61, 26), (59, 30), (59, 35.4)), 2.8, 1), FOX, None, base=.62)
    s.part(s.stroke(X((52.8, 32), (51.2, 43), (52.6, 62 + sway * .3)), 3.4, 1.2), FOX, None, base=.7)
    s.fill(s.stroke(X((54.6, 33), (53, 43), (53.8, 61 + sway * .3)), .9), '#6a4a50')
    for pts, inn in ((((52, 25, 1), (57.4, 9.6, 1), (62.4, 26, 1)), ((55, 23.4, 1), (57.6, 14, 1), (60, 23.4, 1))), (((36.4, 27, 1), (39.6, 8.6, 1), (48.6, 23, 1)), ((39.4, 24, 1), (41, 13.6, 1), (45.6, 22.6, 1)))):
        s.part(s.poly(X(*pts)), FUR, '#5a2c1c', base=.62)
        s.part(s.poly(X(*inn)), PINK[2:], None, base=.6)
    s.fill(s.stroke(X((40, 26.6), (44, 25), (49, 24.2)), 2.4), '#64243e')
    s.fill(s.stroke(X((40, 26.4), (44, 24.8), (49, 24)), 1), '#f4d983')
    fs = X((41, 29))[0]
    s.part(s.ell(*fs, 3, 3), PINK, '#64243e', base=.7, round_=1.2)
    s.dots([fs], '#fff3c4')
    sh = (44 + L, 59.5 + b)
    quat(s, *near, ang)
    sleeve(s, sh, nel or (40 + L * .5, 71 + b), (near[0] - (2.3 if near[0] > 44 else -1), near[1] + .5), 5, 6.4, 6.6, PINK, OUT, WINE, 6)
    fist(s, *near, 3.2)
    s.outline(OUT)
    return s


def longt(bob=0., sway=0., hem=0., near=(65, 76), far=(56, 80), nel=None, fel=None, feet=(0, 0, 0, 0), blink=False, lean=0., ang=-86., yell=False, xf=NO):
    """Long tộc: sừng vàng, vảy ở má, áo lam viền kim, thương."""
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    X = lambda *p: [(q[0] + L * 1.3, q[1] + b, *q[2:]) for q in p]
    # đuôi rồng ngắn thò dưới áo
    nam = xf[0] < -50
    o = (46, 100) if nam else (40, 98)
    tip = (47, 126) if nam else (18 - sway * .7, 104 - sway)
    mid = (43, 114) if nam else ((o[0] + tip[0]) / 2 - 1, max(o[1], tip[1]) + 5)
    tl = s.stroke([o, mid, tip], 9, 2)
    s.fill(dilate(tl), OUT)
    s.part(tl, AZURE, None, base=.5, round_=2)
    s.part(s.stroke([(tip[0] + 2, tip[1] + 1), (tip[0] - 3, tip[1] - 6)], 5, 1), GOLD, OUT, base=.6, round_=1.2)
    # tóc đuôi ngựa cao
    s.part(s.poly([(36 + L, 24 + b), (43 + L, 26 + b), (38 + L, 40 + b), (37 - sway * .5, 56 + b), (31 - sway * 1.3, 74 + b, 1), (30 - sway, 64 + b), (24 - sway * 1.4, 64 + b, 1), (27 - sway * .6, 48 + b), (29 + L, 33 + b)]), AZURE, OUT, base=.46,
           folds=[(s.stroke([(38 + L, 28 + b), (33, 44 + b), (30 - sway, 62 + b)], 1.4), .2, .7), (s.stroke([(34 + L, 30 + b), (30, 46 + b), (27 - sway, 58 + b)], 1.2), -.26, .6)])
    ao(s, b, L, hem, sway, feet, near, far, nel, fel, NAVY, AZURE, CREAM, GOLD, AZURE, '#a87a2e')
    # vân sét trên vạt áo, giáp vai
    for x0 in (37.6, 45, 54):
        m = s.stroke([(x0 + 2, 94, 1), (x0 - .6, 98.4, 1), (x0 + 2, 98.6, 1), (x0 - .6, 103.6, 1)], 1)
        s.fill(m, '#f4d983')
    mat(s, X, '#e0b23a', blink, '#20596e')
    s.dots(X((54, 47), (56, 47.8), (55, 49), (53.4, 49)), '#4b9fae')
    s.dots(X((55, 47), (54.4, 48.2)), '#7cc6cc')
    cap = s.poly(X((48, 21), (57, 22), (63.4, 26.6), (66, 34), (65.4, 41), (63.6, 45, 1), (62.8, 37), (60, 31.4), (55, 34), (52.6, 40), (52.4, 49), (51, 55, 1), (49, 46), (46.4, 41.6), (43.6, 44), (44, 51), (41.6, 53, 1),
                   (37, 49.6), (34.6, 48, 1), (33.6, 42), (31.4, 40.6, 1), (32.4, 33), (39, 24)))
    s.part(cap, AZURE, OUT, base=.5, folds=[(s.stroke(X((58, 25), (47, 28), (36, 34)), 1, 1.8), -.28, .55), (s.stroke(X((52, 31), (44, 35), (35, 42)), 1, 1.6), -.28, .55), (s.stroke(X((52, 24), (43, 27), (36, 31)), 2, 1.2), .24, .8),
                                           (s.stroke(X((58, 27), (62, 31), (64, 37)), 1.6, 1), .2, .7)])
    s.part(s.stroke(X((61, 26), (57.6, 31), (57.4, 36)), 2.6, 1), AZURE, None, base=.45)
    s.part(s.stroke(X((52.6, 32), (51.4, 42), (52.8, 56 + sway * .3)), 3.2, 1.2), AZURE, None, base=.5)
    s.fill(s.stroke(X((54.4, 33), (53.2, 42), (53.8, 55 + sway * .3)), 1), OUT)
    # sừng rồng chẻ nhánh
    for dx, dy in ((9, 1.4), (0, 0)):
        h = s.stroke(X((47 + dx, 25 + dy), (43 + dx, 17 + dy), (36 + dx, 11 + dy), (32 + dx, 11.4 + dy)), 5, 1.4) | s.stroke(X((41.6 + dx, 15.6 + dy), (41.6 + dx, 10 + dy), (39.4 + dx, 6 + dy)), 3, 1)
        s.fill(dilate(h), '#3f2a14')
        s.part(h, GOLD, None, base=.62, round_=1.4)
    s.part(s.stroke(X((33, 25.6), (37, 23.4), (41, 24.4)), 4), GOLD, OUT, base=.7, round_=1.2)
    sh = (44 + L, 59.5 + b)
    thuong(s, *near, ang)
    sleeve(s, sh, nel or (41 + L * .5, 71 + b), (near[0] - (2.3 if near[0] > 44 else -1), near[1] + .5), 5.2, 6.2, 6, NAVY, OUT, AZURE, 4.5)
    pd = s.poly([(38 + L, 58 + b), (41 + L, 53.4 + b), (47 + L, 53.6 + b), (50 + L, 58 + b), (48 + L, 63 + b), (43 + L, 65.4 + b), (38.4 + L, 63 + b)])
    s.part(pd, GOLD, OUT, base=.55)
    s.fill(s.stroke([(40 + L, 60 + b), (44 + L, 62 + b), (48.4 + L, 60 + b)], .9), '#6b4a1c')
    fist(s, *near, 3.3)
    s.outline(OUT)
    return s


def tay_tran(s, sh, el, ha, r, rp):
    """Cánh tay trần cuồn cuộn, bao cổ tay bằng da."""
    m = s.stroke([sh, el], r * 2, r * 1.6) | s.stroke([el, ha], r * 1.6, r * 1.35)
    s.fill(dilate(m), OUT)
    s.part(m, rp, None, base=.55, vol=1.8, round_=2.8, folds=[(s.stroke([lerp(sh, el, .35), lerp(sh, el, .9)], 1.2), -.2, .7)])
    c = s.stroke([lerp(el, ha, .3), lerp(el, ha, .85)], r * 1.75, r * 1.6)
    s.part(c, HIDE, OUT, base=.5, round_=2)
    for q in (.42, .7):
        p = lerp(el, ha, q)
        d = (ha[0] - el[0], ha[1] - el[1])
        k = math.hypot(*d) or 1
        n = (-d[1] / k * r * .7, d[0] / k * r * .7)
        s.fill(s.stroke([(p[0] - n[0], p[1] - n[1]), (p[0] + n[0], p[1] + n[1])], 1), '#d9ae4a')


def cu(bob=0., sway=0., hem=0., near=(44, 76), far=(72, 74), nel=None, fel=None, feet=(0, 0, 0, 0), blink=False, lean=0., ang=40., yell=False, xf=NO):
    """Cự nhân: vai rộng, tay trần, áo da thú, chùy sắt."""
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    X = lambda *p: [(q[0] + L * 1.3 + 2, q[1] + b - 9, *q[2:]) for q in p]
    s.part(s.poly([(34 + L, 34 + b), (45 + L, 40 + b), (38 + L, 54 + b), (33 - sway * .6, 62 + b, 1), (31 - sway * .4, 56 + b), (27 - sway * .8, 56 + b, 1), (29 + L, 44 + b)]), RUST, OUT, base=.45)
    sh = (66 + L, 54 + b)
    tay_tran(s, sh, fel or ((sh[0] + far[0]) / 2 + 2, max(sh[1] + 9, (sh[1] + far[1]) / 2 + 2)), far, 6.6, TAN[:4])
    fist(s, *far, 4.6)
    # hai chân to, ống quần buộc, ủng da
    for i, x0 in ((1, 59), (0, 39)):
        x, y = x0 + feet[i * 2], 118 + feet[i * 2 + 1]
        hip = (x0 * .6 + 20, 86 + b)
        s.part(s.poly([(hip[0] - 9, hip[1], 1), (hip[0] + 9, hip[1], 1), (x + 8, y - 13), (x + 7, y - 9, 1), (x - 7, y - 9, 1), (x - 8.6, y - 14)]), CLOTH if i == 0 else CLOTH[:3], OUT, base=.5)
        s.part(s.poly([(x - 7, y - 12, 1), (x + 6.4, y - 12, 1), (x + 7, y - 5), (x + 12, y - 2.4), (x + 11.6, y + 1.4, 1), (x - 7.4, y + 1.4, 1)]), HIDE if i == 0 else HIDE[:4], OUT, base=.5)
        s.fill(s.stroke([(x - 6, y - 9), (x + 6, y - 9)], 1.2), '#b99570')
    # váy da thú tả tơi
    sk = s.poly([(33 + L * .5, 74 + b, 1), (66 + L * .5, 74 + b, 1), (68, 86 + b), (71 + hem, 97, 1), (65 + hem * .6, 95), (62 + hem * .5, 101, 1), (56, 96), (51, 103, 1), (46, 97), (40 - hem * .3, 102, 1), (37 - hem * .5, 96), (28 - hem, 98, 1), (31, 86 + b)])
    s.part(sk, HIDE, OUT, base=.55, folds=[(s.stroke([(x, 80 + b), (x - 1, 96)], 1.2), -.22, .6) for x in (38, 47, 56, 63)])
    torso = s.poly([(35 + L, 45 + b), (48 + L, 42 + b), (61 + L, 43 + b), (71 + L, 50 + b), (72 + L * .9, 60 + b), (67 + L * .6, 77 + b, 1), (32 + L * .5, 77 + b, 1), (28 + L * .9, 62 + b), (28 + L, 51 + b)])
    s.part(torso, TAN, OUT, base=.55, vol=2, round_=4, folds=[(s.stroke([(52 + L, 60 + b), (58 + L, 62.6 + b), (67 + L, 60 + b)], 1.3), -.3, .7), (s.stroke([(59 + L, 50 + b), (59 + L, 74 + b)], 1.1), -.22, .6),
                                                               (s.stroke([(54 + L, 68 + b), (66 + L, 68 + b)], 1.1), -.2, .6)])
    # da thú vắt chéo vai, hình xăm
    fur = s.poly([(29 + L, 50 + b), (35 + L, 43 + b), (46 + L, 42 + b), (56 + L, 56 + b, 1), (52 + L, 57 + b), (60 + L * .6, 72 + b, 1), (56 + L * .6, 78 + b, 1), (31 + L * .5, 78 + b, 1), (27.6 + L, 62 + b)]) & torso
    s.part(fur, HIDE, OUT, base=.6, folds=[(s.stroke([(36 + L, 50 + b), (44 + L, 62 + b), (48 + L * .5, 76 + b)], 1.4), -.26, .7), (s.stroke([(32 + L, 58 + b), (37 + L, 70 + b)], 1.4), .18, .8)])
    for q in ((63, 51), (66, 52), (63, 55), (67, 56)):
        s.fill(s.stroke([(q[0] + L, q[1] + b), (q[0] + 2 + L, q[1] + 1.6 + b)], 1.1), '#a14f38')
    s.fill(torso & ~erode(torso), OUT)
    s.part(s.poly([(31.6 + L * .5, 74 + b), (67.6 + L * .5, 74 + b), (68 + L * .5, 82 + b), (31 + L * .5, 82 + b)], False), LEATHER, OUT, base=.5)
    s.part(s.ell(57 + L * .5, 78 + b, 5.4, 5.4), GOLD, OUT, base=.6, round_=1.6)
    s.dots([(55 + L * .5, 77 + b), (59 + L * .5, 77 + b)], '#3f2a14')
    s.fill(s.stroke([(55 + L * .5, 80 + b), (59 + L * .5, 80 + b)], 1), '#3f2a14')
    # đầu: tóc bờm, băng trán, râu quai nón
    s.part(s.poly(X((44, 46), (58, 46), (62, 56), (40, 56))), TAN[:3], None, base=.35)
    mat(s, X, '#6a4a2a', blink, '#4e2418', skin=TAN)
    s.fill(s.stroke(X((54, 38), (58, 38.6), (62, 40)), 2.4), '#4e2418')
    s.fill(s.stroke(X((60.6, 34), (62, 37), (61.4, 41)), .9), '#8a3a30')
    beard = s.poly(X((49, 44), (52.4, 47), (58, 47.4), (63.6, 47.4), (65.4, 51), (63.4, 57), (59, 61, 1), (57, 57.6), (53.6, 60, 1), (51, 54), (48.4, 51)))
    s.part(beard, RUST, OUT, base=.55, folds=[(s.stroke(X((54, 49), (56, 56)), 1), -.24, .5), (s.stroke(X((60, 49), (60, 57)), 1), -.24, .5)])
    s.fill(s.stroke(X((60, 50), (63, 50)), 1.8 if yell else .9), '#7a2f28')
    cap = s.poly(X((46, 21), (51, 18, 1), (54, 21.4), (60, 20, 1), (62.4, 25), (67, 26, 1), (66, 33), (64.6, 36.6, 1), (61, 32.6), (55, 34), (52.4, 39), (51.6, 46), (49.6, 51, 1), (47, 43), (44, 44), (44.4, 51), (41, 55, 1), (37.6, 50),
                   (32, 51, 1), (33.4, 44), (28.4, 42, 1), (32, 37), (28.6, 32, 1), (34, 29), (34, 23.4, 1), (40, 24)))
    s.part(cap, RUST, OUT, base=.52, folds=[(s.stroke(X((58, 24), (46, 28), (35, 36)), 1, 1.8), -.28, .55), (s.stroke(X((52, 31), (43, 36), (34, 44)), 1, 1.6), -.28, .55), (s.stroke(X((52, 23.4), (42, 27), (36, 32)), 2, 1.2), .22, .8)])
    s.part(s.stroke(X((37, 37), (49, 32.6), (65, 32)), 3.6), CLOTH, OUT, base=.75, round_=1.2)
    s.part(s.poly(X((36, 34, 1), (39, 38, 1), (28 - sway, 42, 1), (30 - sway, 36, 1)), False), CLOTH, OUT, base=.5)
    s.part(s.poly(X((61, 30, 1), (64.6, 30, 1), (63, 37, 1)), False), CREAM, OUT, base=.8)
    # tay gần cầm chùy
    sh = (35 + L, 53 + b)
    chuy(s, *near, ang)
    tay_tran(s, sh, nel or (31 + L * .5, 67 + b), near, 7.4, TAN)
    s.part(s.poly([(25 + L, 52 + b), (29 + L, 45 + b), (38 + L, 43.6 + b), (45 + L, 49 + b), (44 + L, 56 + b, 1), (40 + L, 54.6 + b), (37 + L, 59 + b, 1), (33 + L, 55.4 + b), (28 + L, 59.6 + b, 1)]), HIDE, OUT, base=.66)
    fist(s, *near, 4.8)
    s.outline(OUT)
    return s


# ---------- động tác ----------
HOA, DA, LOI = ('#7a2a6a', '#f07ab8', '#fff0fa'), ('#5a3f2e', '#d8a868', '#fff0d0'), ('#5a3fb8', '#c9a8ff', '#fffbe0')
nv.NHANVAT.update({'ho-ly': ho, 'cu-nhan': cu, 'long-toc': longt})
nv.TAY.update({
    'ho-ly': dict(near=(49, 78), far=(61, 76), do=dict(near=(61, 66), nel=(50, 68), far=(66, 72), wp=-14),
                  goc=dict(do_nua=-40, nhay=(-30, -20, -40, -70), ne=(-30, -50, -60, -50, -30, -36), trung=(-60, -76, -40, -36), nga=(-60, -76, -70, -30, 40, 30, 60, 60))),
    'cu-nhan': dict(near=(44, 76), far=(72, 74), chay=(33, 74), do=dict(near=(62, 70), nel=(47, 70), far=(76, 60), wp=-66),
                    goc=dict(do_nua=-10, ne=(34, 6, -6, 0, 20, 34), nga=(-6, -20, -40, -40, 50, 44, 70, 70))),
    'long-toc': dict(near=(65, 76), far=(56, 80), chay=(52, 76), do=dict(near=(64, 72), nel=(51, 70), far=(68, 60), wp=-62),
                     goc=dict(do_nua=-76, chay=(4,) * 8, nhay=(-80, -84, -60, -40), ne=(-82, -70, -62, -66, -78, -84), trung=(-48, -36, -66, -80),
                              nga=(-48, -30, 14, 0, 70, 64, 84, 84))),
})


def _don(bang, xf={}):
    q = nv.don('kiem-khach', bang)
    for i, v in xf.items():
        q[i]['xf'] = (*v, 49, 118)
    return q


def _ho():
    A = nv.anims_kiem((49, 78), (61, 76), -40, -36)
    A['danh3'] = A.pop('danh')
    A['phep'] = _don([((46, 74), -60, 0, 0, 0, 0, None, (39, 69)), ((40, 62), -120, -1.6, -1, -1, 1, (66, 66), (34, 66)), ((38, 60), -132, -2.2, -2, -1, 1, (68, 64), (33, 65)),
                      ((64, 58), -40, 2.6, 4, 5, 0, None, (52, 60)), ((73, 65), 6, 3.8, 7, 7, 1, None, (60, 62)), ((71, 70), 22, 3.6, 5, 7, 1, None, (58, 66)),
                      ((62, 74), 0, 2, 2, 4, 1, None, (50, 69)), ((53, 77), -28, .6, 1, 2, 0, None, (43, 71))])
    return A


def _long():
    A = nv.anims_kiem((65, 76), (56, 80), -86, -84)
    A.pop('danh')
    for q in A['di']:
        q['far'] = (q['far'][0] - 2, 78)
    A['danh3'] = _don([((60, 70), -84, 0, 0, 0, 0, None, (48, 68)), ((42, 57), -128, -2, -1, -1, 1, (60, 60), (36, 62)), ((40, 55), -138, -2.4, -2, -1, 1, (60, 58), (35, 62)),
                       ((62, 51), -50, 2.4, 5, 5, 0, (54, 66), (51, 55)), ((74, 65), 8, 4.4, 7, 9, 2, (52, 74), (60, 62)), ((69, 77), 34, 4.4, 6, 9, 2, (50, 76), (57, 70)),
                       ((66, 77), 30, 2.6, 3, 5, 1, None, (54, 70)), ((65, 75), -60, 1, 1, 2, 0, None, (52, 70))])
    A['phep'] = _don([((60, 72), -70, 0, 0, 0, 0, None, (48, 69)), ((44, 72), -10, -1.6, -1, -1, 1, (66, 64), (37, 66)), ((41, 71), -6, -2.2, -1, -1, 2, (69, 62), (35, 65)),
                      ((66, 66), -2, 3, 6, 6, 1, (52, 74), (54, 64)), ((75, 64), 0, 4.4, 8, 8, 2, (50, 76), (61, 61)), ((75, 64), 0, 4.2, 6, 8, 2, (50, 76), (61, 61)),
                      ((68, 70), -20, 2.4, 3, 5, 1, None, (55, 67)), ((65, 75), -66, .8, 1, 2, 0, None, (52, 70))])
    return A


def _cu():
    A = nv.anims_kiem((44, 76), (72, 74), 40, 44)
    A.pop('danh')
    A['danh3'] = _don([((40, 72), 0, 0, 0, 0, 1, (72, 70), (32, 66)), ((24, 50), -150, -2, -1, -2, 1, (74, 62), (22, 62)), ((21, 49), -156, -2.8, -2, -2, 1, (75, 60), (20, 61)),
                       ((55, 45), -32, 3, 4, 5, 0, (68, 72), (45, 49)), ((71, 64), 12, 4.8, 7, 9, 2, (62, 74), (54, 58)), ((67, 81), 34, 5, 6, 9, 3, (62, 76), (52, 70)),
                       ((66, 82), 34, 4, 3, 8, 3, (64, 76), (51, 71)), ((52, 78), 38, 1, 1, 3, 1, (70, 74), (39, 69))])
    A['phep'] = _don([((44, 80), 60, 0, 0, 0, 2, (72, 72), (34, 70)), ((34, 76), 130, 0, 0, 1, 4, (75, 66), (27, 71)), ((32, 76), 134, -.6, -1, 1, 5, (76, 65), (26, 71)),
                      ((56, 80), 46, 3, 4, 5, 3, (66, 74), (43, 72)), ((70, 65), -16, 4, 4, 8, 1, (60, 76), (54, 63)), ((64, 53), -38, 2, 0, 7, 0, (60, 78), (50, 54)),
                      ((60, 58), -30, 1, 0, 5, 0, (64, 76), (47, 58)), ((48, 74), 20, .4, 1, 2, 0, (71, 74), (37, 67))])
    return A


nv.RIENG.update({'ho-ly': _ho, 'cu-nhan': _cu, 'long-toc': _long})
for k in ('danh1', 'danh2', 'tuyet'):
    nv.DON['ho-ly', k] = nv.DON['kiem-khach', k]
nv.DON.update({
    ('cu-nhan', 'danh1'): [((30, 76), 150, -2, -1, -2, 2, (74, 66), (25, 66)), ((27, 74), 160, -3, -1, -2, 3, (76, 64), (23, 64)), ((58, 71), 28, 3, 4, 5, 2, (66, 74), (46, 69)),
                           ((71, 65), -2, 4.6, 6, 8, 2, (62, 76), (54, 63)), ((63, 63), -22, 3, 3, 6, 1, (66, 76), (49, 62)), ((49, 74), 24, 1, 1, 2, 0, (71, 74), (37, 67))],
    ('cu-nhan', 'danh2'): [((44, 80), 60, 0, 0, 0, 2, (72, 72), (34, 70)), ((34, 76), 130, 0, 0, 1, 4, (75, 66), (27, 71)), ((56, 80), 46, 3, 4, 5, 3, (66, 74), (43, 72)),
                           ((71, 64), -16, 4, 3, 8, 1, (60, 76), (55, 62)), ((64, 53), -38, 1.6, -1, 7, 0, (60, 78), (50, 54)), ((62, 54), -40, 1, -2, 6, 0, (62, 78), (49, 55)),
                           ((49, 72), 10, .4, 1, 2, 0, (71, 74), (38, 65))],
    ('cu-nhan', 'tuyet'): [((38, 74), 30, 0, 0, 0, 3, (72, 72), (30, 67)), ((24, 52), -150, -2, -1, -2, 4, (74, 62), (22, 63)), ((23, 51), -154, -2.6, -2, -2, 5, (75, 58), (21, 62)),
                           ((23, 51), -154, -2.6, -3, -2, 5, (75, 58), (21, 62)), ((22, 60), -160, -2, -3, 1, 0, (76, 60), (20, 66)), ((56, 60), -30, 3, 2, 5, 0, (68, 72), (45, 59)),
                           ((67, 80), 34, 5.6, 9, 11, 4, (62, 76), (52, 70)), ((67, 80), 34, 5.6, 6, 11, 5, (62, 76), (52, 70)), ((66, 80), 34, 5, 3, 10, 4, (63, 76), (51, 70)),
                           ((52, 78), 38, 1, 1, 3, 1, (70, 74), (39, 69))],
    ('long-toc', 'danh1'): [((52, 73), -30, -1, 0, -1, 1, (62, 70), (43, 68)), ((42, 71), -4, -2, -1, -1, 1, (68, 64), (36, 65)), ((69, 66), -1, 3.6, 5, 6, 1, (54, 74), (56, 63)),
                            ((77, 65), 0, 5, 8, 10, 2, (50, 76), (62, 62)), ((68, 68), -6, 3, 3, 6, 1, None, (55, 66)), ((65, 75), -64, .8, 1, 2, 0, None, (52, 70))],
    ('long-toc', 'danh2'): [((56, 78), 34, 0, 0, 1, 1, None, (45, 71)), ((48, 80), 54, .6, 0, 2, 1, (62, 72), (40, 72)), ((65, 76), 28, 2.4, 3, 5, 1, None, (53, 71)),
                            ((74, 63), -20, 2.6, 2, 7, 0, (52, 76), (61, 62)), ((69, 54), -50, .8, -2, 6, 0, (52, 78), (58, 57)), ((67, 53), -58, 0, -3, 5, 0, (53, 78), (57, 57)),
                            ((65, 73), -78, .4, 1, 2, 0, None, (52, 69))],
    ('long-toc', 'dam'): [((46, 72), -4, -1, 0, 0, 2, (68, 64), (38, 65)), ((39, 71), -2, -2, -1, -2, 3, (70, 63), (33, 64)), ((74, 66), 0, 5, 9, 10, 3, (46, 74), (61, 63)),
                          ((78, 66), 0, 5.6, 10, 12, 3, (44, 74), (63, 63)), ((77, 66), 0, 5, 7, 11, 3, (46, 74), (63, 63)), ((66, 72), -40, 2, 2, 5, 1, None, (53, 68))],
    ('long-toc', 'tuyet'): [((63, 70), -86, 0, 0, 0, 1, None, (51, 68)), ((62, 60), -88, -.6, -2, -1, 0, (54, 66), (50, 60)), ((61, 58), -90, -1, -4, -1, 0, (50, 62), (49, 59)),
                            ((61, 58), -90, -1, -5, -1, 0, (50, 62), (49, 59)), ((44, 64), -20, -2.4, -3, -2, 1, (66, 62), (37, 62)), ((67, 64), -4, 3.4, 7, 7, 1, (52, 72), (55, 62)),
                            ((77, 65), 0, 5.4, 11, 11, 3, (46, 74), (62, 62)), ((77, 65), 0, 5.4, 9, 11, 3, (46, 74), (62, 62)), ((75, 66), 0, 5, 5, 10, 3, (47, 75), (61, 63)),
                            ((66, 74), -56, 1, 1, 3, 1, None, (53, 70))],
})
_c = nv._c
_h = lambda a0, a1, f, R=49, sy=.92: _c(a0, a1, f, HOA, 55, 65, R, sy)
_d = lambda a0, a1, f, R=60, sy=.9: _c(a0, a1, f, DA, 58, 66, R, sy)
_l = lambda a0, a1, f, R=60: _c(a0, a1, f, LOI, 58, 66, R)
nv.VETS.update({
    ('ho-ly', 'danh1'): {2: _c(150, 36, .8, HOA, 56, 72, 49, .36), 3: _c(140, -14, 1, HOA, 56, 72, 51, .36), 4: _c(60, -50, .5, HOA, 56, 72, 51, .36)},
    ('ho-ly', 'danh2'): {2: _h(112, 48, .7), 3: _h(108, -22, 1), 4: _h(60, -80, .9), 5: _h(0, -88, .4)},
    ('ho-ly', 'danh3'): {3: _h(-150, -60, 1), 4: _h(-140, 14, 1), 5: _h(-90, 54, .75), 6: _h(-20, 58, .35)},
    ('ho-ly', 'tuyet'): {5: _h(-160, -46, 1.2, 56), 6: _h(-150, 24, 1.6, 58), 7: _h(-120, 56, 1.3, 58), 8: _h(-40, 58, .6, 58)},
    ('cu-nhan', 'danh1'): {2: _c(150, 36, .9, DA, 58, 72, 60, .36), 3: _c(140, -10, 1.2, DA, 58, 72, 62, .36), 4: _c(60, -44, .6, DA, 58, 72, 62, .36)},
    ('cu-nhan', 'danh2'): {2: _d(108, 44, .8), 3: _d(104, -18, 1.2), 4: _d(50, -52, .9), 5: _d(0, -60, .4)},
    ('cu-nhan', 'danh3'): {3: _d(-150, -44, 1.1), 4: _d(-140, 12, 1.3), 5: _d(-80, 40, 1), 6: _d(-10, 42, .4)},
    ('cu-nhan', 'tuyet'): {5: _d(-150, -30, 1.4), 6: _d(-140, 40, 1.8), 7: _d(-70, 42, 1.1), 8: _d(0, 42, .4)},
    ('long-toc', 'danh1'): {2: ('dam', .6, LOI, 67), 3: ('dam', 1, LOI, 67), 4: ('dam', .4, LOI, 68)},
    ('long-toc', 'danh2'): {2: _l(100, 30, .7), 3: _l(94, -20, 1), 4: _l(40, -58, .8), 5: _l(-10, -64, .35)},
    ('long-toc', 'danh3'): {3: _l(-150, -56, 1), 4: _l(-140, 8, 1.1), 5: _l(-80, 38, .8), 6: _l(-20, 40, .35)},
    ('long-toc', 'dam'): {2: ('dam', .8, LOI, 69), 3: ('dam', 1.2, LOI, 69), 4: ('dam', .5, LOI, 69)},
    ('long-toc', 'tuyet'): {1: ('set', 0), 2: ('set', 1), 3: ('set', 2), 5: ('dam', 1, LOI, 65), 6: ('dam', 1.9, LOI, 68), 7: ('dam', 1.4, LOI, 68), 8: ('dam', .6, LOI, 69)},
})
nv.CHAM.update({('ho-ly', 'danh1'): (3, 52), ('ho-ly', 'danh2'): (3, 52), ('ho-ly', 'danh3'): (4, 54), ('ho-ly', 'tuyet'): (6, 62),
                ('cu-nhan', 'danh1'): (3, 70), ('cu-nhan', 'danh2'): (3, 68), ('cu-nhan', 'danh3'): (4, 70), ('cu-nhan', 'tuyet'): (6, 72),
                ('long-toc', 'danh1'): (3, 76), ('long-toc', 'danh2'): (3, 70), ('long-toc', 'danh3'): (4, 72), ('long-toc', 'dam'): (3, 78), ('long-toc', 'tuyet'): (6, 80)})
nv.PHONG.update({'ho-ly': (4, [136, 66]), 'cu-nhan': (4, [146, 78]), 'long-toc': (4, [160, 66])})
_goc_tat_ca = nv.tat_ca


def tat_ca(ten):
    A = _goc_tat_ca(ten)
    if ten == 'cu-nhan':  # tuyệt kỹ: bật nhảy rồi giáng chùy
        for i, (deg, dy) in {4: (-4, -7), 5: (6, -5)}.items():
            A['tuyet'][i]['xf'] = (deg, 0, dy, 49, 118)
    nang = {'cu-nhan': 5, 'long-toc': 3}.get(ten)
    if nang:  # lưng dày, tóc dài nên nằm cao hơn
        for q in A['nga'][3:]:
            q['xf'] = (*q['xf'][:2], q['xf'][2] - nang, *q['xf'][3:])
        q = A['trung'][1]
        q['xf'] = (*q['xf'][:2], q['xf'][2] - 1, *q['xf'][3:])
    return A
