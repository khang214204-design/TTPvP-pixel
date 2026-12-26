"""Ba nhân vật: thiếu niên áo ngọc, lão giả tóc bạc, nữ kiếm khách. Quay phải, chân ở y=120.

Mọi khung 208x176, điểm chân (104, 144). Toạ độ trong hàm vẽ lấy chân ở (49, 120), Sprite tự dời (55, 24).
"""
import math
import random
from pix import Sprite, ramp, erode, dilate

W, H, OX, OY = 208, 176, 55, 24
NO = (0, 0, 0, 0, 0)
OUT = '#2b2320'
SKIN = ramp('#c08a6c', '#dcab88', '#f0cba6', '#fbe0c0')
HAIR = ramp('#2f2828', '#40373a', '#54494a', '#6b5d5b', '#84746e')
JADE = ramp('#3f6a5c', '#5a8a76', '#78a88f', '#96c2a6', '#b2d6ba')
TEAL = ramp('#1f3d3c', '#2c5450', '#3a6a62')
LEATHER = ramp('#4a2c1d', '#6e4329', '#8f5b36', '#b17a48')
CREAM = ramp('#b9b39c', '#dcd6be', '#f3eedb')
WHITE = ramp('#8b8088', '#aba0a3', '#cbc1bf', '#e4dcd6', '#f6f1ea')
SILVER = ramp('#85797c', '#a89c9c', '#c9bfbb', '#e6dfd8', '#fbf8f2')
INK = ramp('#1f1f2e', '#2b2c40', '#3a3d56', '#4f5472', '#6f7796')
MOON = ramp('#7e88a4', '#a3aec4', '#c6cfdd', '#e2e7ee', '#f8f9fb')
BLUE = ramp('#26385c', '#365184', '#4a6fa8', '#6d95c8')
CRIM = ramp('#5e1a24', '#8c2733', '#b83c43', '#dc6a60')
SLATE = ramp('#36333f', '#474452', '#5b5766', '#726d7b')


def turn(o, v, deg):
    c, d = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return o[0] + v[0] * c - v[1] * d, o[1] + v[0] * d + v[1] * c


def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def sleeve(s, sh, el, ha, r0, r1, r2, rp, line, trim=None, drop=0.):
    """Tay áo rộng: vai -> khuỷu -> cổ tay, miệng áo r2 rủ xuống thêm drop."""
    def nrm(a, b):
        d = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
        return -(b[1] - a[1]) / d, (b[0] - a[0]) / d
    n1, n2 = nrm(sh, el), nrm(el, ha)
    nm = ((n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2)
    A = (sh[0] - n1[0] * r0, sh[1] - n1[1] * r0)
    B = (el[0] - nm[0] * r1, el[1] - nm[1] * r1)
    C = (ha[0] - n2[0] * r2 * .75, ha[1] - n2[1] * r2 * .75, 1)
    D = (ha[0] + n2[0] * r2, ha[1] + n2[1] * r2 + drop, 1)
    E = (el[0] + nm[0] * r1, el[1] + nm[1] * r1 + drop * .55)
    F = (sh[0] + n1[0] * r0, sh[1] + n1[1] * r0)
    top = (sh[0] - (el[0] - sh[0]) * .15, sh[1] - r0 * .8)
    m = s.poly([A, B, C, D, E, F, top])
    f1 = s.stroke([lerp(E, el, .3), lerp(el, D, .55)], 1.6, 1)
    f2 = s.stroke([lerp(sh, el, .55), lerp(el, C, .5)], 1.4, 1)
    s.part(m, rp, line, folds=[(f1, -.3, .7), (f2, .16, .8)])
    if trim is not None:
        d = (C[0] - el[0], C[1] - el[1])
        k = math.hypot(*d) or 1
        u = (d[0] / k * 3.4, d[1] / k * 3.4)
        t = s.poly([(C[0] + 1, C[1]), (D[0] + 1, D[1] + 1), (D[0] - u[0], D[1] - u[1] + .5), (C[0] - u[0], C[1] - u[1])], False) & m
        s.part(t, trim, None)
        s.fill(m & ~erode(m), line)


def fist(s, x, y, r=3.4):
    m = s.ell(x, y, r, r)
    s.part(m, SKIN, '#7a4c3c', base=.72, round_=1.4, vol=1.2)
    s.dots([(x + .8, y + .8), (x - 1, y + 1.2)], '#c08a6c')


def shoes(s, ax, ay, bx, by, rp, sole):
    """a: chân gần, b: chân xa."""
    for x, y in ((bx, by), (ax, ay)):
        leg = s.poly([(x - 4.5, 106, 1), (x + 4, 106, 1), (x + 4, y + 4, 1), (x + 7.5, y + 6), (x + 7.5, y + 9, 1), (x - 5, y + 9, 1)])
        s.part(leg, rp, OUT)
        s.fill(s.poly([(x - 4, y + 6.9), (x + 6.6, y + 6.9), (x + 6.6, y + 8.1), (x - 4, y + 8.1)], False), sole)


def young(bob=0., sway=0., hem=0., near=(48.5, 78), far=(70, 64), nel=None, fel=None, feet=(0, 0, 0, 0),
          blink=False, lean=0., xf=NO):
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    # đuôi tóc buộc sau lưng + dải lụa
    s.part(s.poly([(39 + L, 47 + b), (44 + L, 50 + b), (42 + L - sway * .5, 58 + b), (39.5 - sway, 68 + b, 1), (36 - sway, 62 + b), (35 + L, 53 + b)]), HAIR, OUT)
    # tay xa
    sh = (57 + L, 60 + b)
    sleeve(s, sh, fel or lerp(sh, (far[0] - 4, far[1] + 4), .5), (far[0] - 3.4, far[1] + .3), 4.2, 5.4, 5.6, JADE[:4], OUT, TEAL, 5)
    fist(s, *far)
    shoes(s, 47 + feet[0], 110 + feet[1], 54 + feet[2], 110 + feet[3], TEAL, '#8f5b36')
    # áo lót trắng hé ở vạt trước, rồi vạt áo ngoài
    s.part(s.poly([(54, 78 + b, 1), (59, 78 + b, 1), (62, 95), (66 + hem * .7, 111, 1), (55, 111.5, 1)]), CREAM, OUT)
    skirt = s.poly([(41 + L * .5, 74 + b, 1), (58 + L * .5, 74 + b, 1), (58.5, 90), (60 + hem * .5, 112, 1), (46 + hem * .3, 112.8), (32.5 - hem * .8, 111.5, 1), (36.5 - hem * .4, 96), (40, 84 + b)])
    folds = [(s.stroke([(46, 82 + b), (44, 96), (41 - hem * .5, 110)], 1, 2.4), -.26, .7),
             (s.stroke([(53, 86 + b), (53, 98), (52 + hem * .3, 111)], .8, 1.8), -.2, .7),
             (s.stroke([(49.5, 84 + b), (48.5, 98), (47, 108)], 1.4, 2.5), .14, 1)]
    s.part(skirt, JADE, OUT, folds=folds)
    # hoa văn mây dọc gấu áo
    yy = 107
    inside = erode(erode(skirt))
    for x0 in (36, 45, 54):
        x0 += hem * .2
        for m in (s.stroke([(x0 - 1, yy + .5), (x0 + 1.5, yy - 2.6), (x0 + 4, yy - 1), (x0 + 3, yy + .6), (x0 + 1.6, yy - .4)], .9),
                  s.stroke([(x0 + 4, yy + .5), (x0 + 8, yy + .5)], .9)):
            s.fill(m & inside, '#dcebd2')
    # thân áo
    torso = s.poly([(43 + L, 53 + b), (53 + L, 52 + b), (60 + L, 57 + b), (60 + L * .8, 66 + b), (59 + L * .5, 76 + b, 1), (41 + L * .5, 76 + b, 1), (38 + L, 64 + b), (38.5 + L, 57 + b)])
    s.part(torso, JADE, OUT, folds=[(s.stroke([(55 + L, 68 + b), (50 + L, 74 + b)], 1.4), -.22, .7)])
    # cổ, cổ áo chéo
    s.part(s.poly([(46 + L, 47 + b), (55 + L, 47 + b), (55 + L, 55 + b), (51 + L, 57 + b), (46 + L, 53 + b)]), SKIN[:3], None, base=.35)
    s.part(s.stroke([(46 + L, 52 + b), (51 + L, 56 + b), (57 + L, 67 + b)], 3.4) & torso, CREAM, None, base=.8)
    s.part(s.stroke([(43.5 + L, 53.5 + b), (49.5 + L, 58.5 + b), (55 + L, 72 + b)], 3.6) & torso, TEAL, None, base=.6)
    s.fill(s.stroke([(59 + L, 58 + b), (57 + L, 66 + b), (54 + L, 73 + b)], 1.3) & torso, '#1f3d3c')
    s.fill(torso & ~erode(torso), OUT)
    # đai lưng, dải thắt, ngọc bội
    belt = s.poly([(41 + L * .5, 73 + b), (59.5 + L * .5, 73 + b), (59.5 + L * .5, 79 + b), (40.5 + L * .5, 79 + b)], False)
    s.part(belt, LEATHER, '#3a2218', base=.55)
    s.part(s.poly([(53 + L * .5, 78 + b), (57 + L * .5, 78 + b), (57.5 + hem * .4, 95 + b), (53.5 + hem * .3, 96 + b)], False), LEATHER, '#3a2218', base=.5)
    s.part(s.poly([(57 + L * .5, 78 + b), (59.8 + L * .5, 78 + b), (62 + hem * .5, 91 + b), (59 + hem * .5, 92 + b)], False), LEATHER[:3], '#3a2218', base=.4)
    s.part(s.poly([(53 + L * .5, 73 + b), (58 + L * .5, 73 + b), (58 + L * .5, 79 + b), (53 + L * .5, 79 + b)], False), LEATHER, '#4a2c1d', base=.85)
    jx, jy = 46 + hem * .3, 87 + b
    s.fill(s.stroke([(46 + L * .5, 79 + b), (jx, jy - 2)], .9), '#d8c27a')
    s.part(s.ell(jx + .5, jy, 2.6, 2.6), ramp('#4fa28a', '#8fdcbc', '#d8fbe6'), '#24564c', round_=1.2)
    s.fill(s.stroke([(jx + .5, jy + 3), (jx + .5 - sway * .3, jy + 7)], 1.6, .8), '#c8553d')
    head_young(s, L * 1.3, b, sway, blink)
    # tay gần
    sh = (44 + L, 59.5 + b)
    sleeve(s, sh, nel or (39.5 + L * .5, 71 + b), (near[0] - 2.4, near[1] + .5), 5.4, 6.6, 6.2, JADE, OUT, TEAL, 4.5)
    fist(s, *near)
    s.outline(OUT)
    return s


def head_young(s, L, b, sway, blink):
    X = lambda *p: [(q[0] + L, q[1] + b, *q[2:]) for q in p]
    # mặt nghiêng 3/4
    face = s.poly(X((49, 32), (62, 31), (63.6, 38), (63.4, 42), (64.6, 45), (63.4, 48), (61.5, 51.6), (57, 53), (51, 50.5), (47, 45)))
    s.part(face, SKIN, '#8a5846', base=.8, vol=1.1)
    ear = s.ell(47 + L, 46 + b, 2.7, 3.7)
    s.part(ear, SKIN, '#8a5846', base=.6, round_=1.2)
    # mắt: mi trên đậm, tròng có đốm sáng
    if blink:
        s.fill(s.stroke(X((55.5, 45), (57.5, 45.8), (60, 45)), 1), '#3a2a28')
    else:
        s.fill(s.poly(X((55.6, 41.6), (60.4, 41.6), (60, 47), (56.2, 47)), False), '#f7efe6')
        s.fill(s.poly(X((57.2, 41.6), (60.2, 41.6), (60.2, 47), (57.2, 47)), False), '#3f5b57')
        s.fill(s.poly(X((58, 43), (60, 43), (60, 46), (58, 46)), False), '#1d2423')
        s.dots(X((57.6, 42.6)), '#e9fff4')
        s.fill(s.stroke(X((55.6, 41.9), (58, 41.3), (61, 41.5)), 1.1), '#2b2023')
        s.dots(X((57, 47.4), (58, 47.4), (59, 47.4)), '#c08a6c')
    s.fill(s.stroke(X((54.6, 37.4), (58, 38), (61.6, 39.2)), 1.5), '#40373a')
    s.dots(X((62, 49), (61, 49.2)), '#a5624e')
    s.dots(X((55, 48.6), (56, 48.8)), '#eeb092')
    # tóc: mảng chính vuốt ra sau, có đuôi tóc xù
    cap = s.poly(X((49, 21.5), (57, 22.5), (63.5, 27), (66, 34), (65.4, 41), (63.6, 44.5, 1), (63, 37), (60, 31.5), (55, 34), (52.6, 40), (52.4, 48), (51, 53.5, 1), (49, 46),
                   (46.4, 41.6), (43.6, 44), (44.4, 50), (43, 53.5, 1), (37.5, 50.5), (35, 47.4), (30.5 - sway * .4, 46, 1), (33, 42.6), (29.5 - sway * .5, 40, 1), (32.6, 36), (31.5 - sway * .3, 32.4, 1), (36, 28.4), (41.5, 23.4)))
    fl = [(s.stroke(X((58, 25), (47, 29), (35, 38)), 1, 1.8), -.3, .55),
          (s.stroke(X((52, 31), (44, 36), (35, 43)), 1, 1.6), -.3, .55),
          (s.stroke(X((50, 38), (43, 41), (38, 47)), 1, 1.4), -.28, .55),
          (s.stroke(X((52, 24), (43, 27.6), (36, 33)), 2, 1.2), .2, .8),
          (s.stroke(X((50, 33.6), (42, 38), (36, 41)), 1.6, 1), .15, .7),
          (s.stroke(X((58, 27), (62, 31), (64, 37)), 1.6, 1), .18, .7),
          (s.stroke(X((56, 27.4), (52.8, 33), (50.6, 40), (50.6, 48)), 1, 1), -.24, .55)]
    s.part(cap, HAIR, OUT, base=.52, folds=fl)
    # lọn mái trước trán, lọn dài trước tai
    s.part(s.stroke(X((60, 27), (57.6, 31), (57.4, 35.6)), 2.6, 1), HAIR, None, base=.45)
    s.fill(s.stroke(X((61.6, 27), (59.2, 31), (58.8, 35)), 1), OUT)
    s.part(s.stroke(X((52.6, 32), (51.4, 42), (52.6, 55 + sway * .3)), 3.2, 1.2), HAIR, None, base=.5)
    s.fill(s.stroke(X((54.4, 33), (53.2, 42), (53.6, 54 + sway * .3)), 1), OUT)
    # búi tóc, trâm gỗ, dây buộc
    s.fill(s.stroke(X((33.5, 19.6), (58, 21.4)), 2.8), OUT)
    s.fill(s.stroke(X((34, 19.6), (57.4, 21.3)), 1.1), '#c98a4a')
    bun = s.poly(X((41, 21.5), (40.4, 16.5), (44, 13.2), (50, 13), (54, 16.4), (53.4, 21.5), (47, 23.6)))
    s.part(bun, HAIR, OUT, base=.55, folds=[(s.stroke(X((43, 18.6), (47, 15.8), (52, 17.4)), 1), -.3, .5), (s.stroke(X((44, 16), (49, 14.6)), 1.4), .2, .6)])
    s.fill(s.stroke(X((41.6, 21.8), (47, 23.4), (53, 21.8)), 1.8), '#4f9a82')


def elder(bob=0., sway=0., hem=0., near=(47.5, 85), far=(63, 79), nel=None, fel=None, feet=(0, 0, 0, 0),
          blink=False, lean=0., tang=0., xf=NO):
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    X = lambda *p: [(q[0] + L, q[1] + b, *q[2:]) for q in p]
    LINE = '#5b5058'
    # tóc dài xoã sau lưng
    back = s.poly([(38 + L, 38 + b), (46 + L, 46 + b), (43 + L, 60 + b), (40 - sway * .5, 76 + b), (36 - sway, 92 + b, 1), (33.5 - sway, 84 + b), (29.5 - sway * 1.2, 81 + b, 1), (31 - sway, 73 + b), (28 - sway, 67 + b, 1), (31 - sway * .4, 58 + b), (31 + L, 46 + b)])
    s.part(back, SILVER, LINE, folds=[(s.stroke([(40 + L, 46 + b), (36, 62 + b), (33 - sway, 78 + b)], 1.3), -.3, .6), (s.stroke([(42 + L, 50 + b), (39.5, 66 + b), (36.5 - sway, 84 + b)], 1.2), -.25, .6), (s.stroke([(37 + L, 46 + b), (33.6, 60 + b), (31 - sway, 70 + b)], 1.4), .16, .7)])
    # tay xa
    sh = (57 + L, 62 + b)
    sleeve(s, sh, fel or lerp(sh, (far[0] - 3, far[1] + 5), .5), (far[0] - 3, far[1] + .6), 4.2, 5.4, 5.8, WHITE[:4], OUT, SLATE, 4)
    shoes(s, 47 + feet[0], 110 + feet[1], 54 + feet[2], 110 + feet[3], SLATE, '#2c2a33')
    # vạt trong có tranh núi mây, vạt ngoài viền đậm
    s.part(s.poly([(48, 78 + b, 1), (59, 78 + b, 1), (62, 96), (65 + hem * .7, 112.5, 1), (45, 113, 1)]), WHITE, OUT, base=.72)
    ink = '#8f868d'
    for pts, w in (([(49, 108), (52, 100), (54, 104), (57, 97), (61, 107)], 1), ([(51, 109.6), (56, 109), (61, 109.6)], .9), ([(52, 93), (55, 92), (57, 93.4)], .9)):
        s.fill(s.stroke([(p[0] + hem * .4, p[1]) for p in pts], w), ink)
    rim = s.poly([(58, 79 + b, 1), (60.6, 79 + b, 1), (64, 96), (67.5 + hem * .8, 112.6, 1), (62.6 + hem * .7, 113, 1), (60.4, 96)])
    s.part(rim, SLATE, OUT)
    skirt = s.poly([(40.5 + L * .5, 74 + b, 1), (52 + L * .5, 74 + b, 1), (50.5, 92), (46 + hem * .2, 113.4, 1), (31 - hem * .8, 112, 1), (35.5 - hem * .4, 96), (39.5, 84 + b)])
    s.part(skirt, WHITE, OUT, folds=[(s.stroke([(43, 84 + b), (40.5, 98), (36.5 - hem * .5, 111)], 1, 2.2), -.24, .7)])
    s.part(s.poly([(49.5 + L * .5, 76 + b, 1), (53.4 + L * .5, 76 + b, 1), (51.8, 94), (47.4 + hem * .2, 113.4, 1), (41.6, 113.2, 1), (46.6, 94)]), SLATE, OUT)
    torso = s.poly([(43 + L, 54 + b), (53 + L, 53 + b), (60 + L, 58 + b), (60.4 + L * .8, 67 + b), (59.5 + L * .5, 77 + b, 1), (40.5 + L * .5, 77 + b, 1), (37.5 + L, 65 + b), (38.5 + L, 58 + b)])
    s.part(torso, WHITE, OUT)
    s.part(s.stroke([(44 + L, 54 + b), (50.5 + L, 61 + b), (55.5 + L, 74 + b)], 5) & torso, SLATE, '#36333f', base=.62)
    s.fill(torso & ~erode(torso), OUT)
    belt = s.poly([(40.5 + L * .5, 74 + b), (60 + L * .5, 74 + b), (60 + L * .5, 80.6 + b), (40.5 + L * .5, 80.6 + b)], False)
    s.part(belt, SLATE, '#2c2a33', base=.6)
    s.fill(s.stroke([(43, 77.4 + b), (58, 77.4 + b)], .9), '#36333f')
    s.part(s.poly([(53.6 + L * .5, 80 + b), (57 + L * .5, 80 + b), (57 + hem * .4, 98 + b), (53.6 + hem * .3, 98 + b)], False), SLATE, '#2c2a33')
    # đầu
    s.part(s.poly(X((46, 47), (54, 47), (54, 56), (47, 55))), SKIN[:3], None, base=.3)
    face = s.poly(X((49, 31), (61.5, 30.5), (63.2, 37), (63, 41), (64.8, 45), (63, 47.6), (61.6, 51), (56, 52.5), (50, 49), (47, 44)))
    s.part(face, SKIN, '#8a5846', base=.8, vol=1.1)
    s.part(s.ell(46.6 + L, 45 + b, 2.7, 3.9), SKIN, '#8a5846', base=.6, round_=1.2)
    if blink:
        s.fill(s.stroke(X((55, 43.4), (57.5, 44.2), (60.6, 43.4)), 1), '#5a4640')
    else:
        s.fill(s.poly(X((56, 42), (61, 42), (60.6, 45.2), (56.4, 45.2)), False), '#f7efe6')
        s.fill(s.poly(X((58, 42), (60.4, 42), (60.4, 45.2), (58, 45.2)), False), '#3a3d4a')
        s.fill(s.stroke(X((55, 42.6), (58, 41.2), (61.4, 42)), 1), '#5a4640')
        s.dots(X((57, 46.6), (59, 46.8)), '#c08a6c')
    s.dots(X((54, 44), (53.6, 45.6)), '#c08a6c')
    # chòm râu dài, ria, lông mày rủ
    beard = s.poly(X((53, 49.4), (57, 48.4), (62.4, 48), (64, 52)) + [(63.4 + L + sway * .1, 60 + b), (61.4 + L - sway * .3, 70 + b), (58.6 - sway * .5 + L, 76 + b, 1), (56 + L - sway * .2, 66 + b), (53 + L, 57 + b)])
    s.part(beard, SILVER, LINE, base=.72, folds=[(s.stroke(X((57, 52), (58, 62), (58.4, 72)), 1), -.24, .5), (s.stroke(X((61, 52), (61, 61), (60, 68)), .9), -.18, .5)])
    s.fill(s.stroke(X((63.6, 48.4), (59, 48.8), (55.4, 51.6), (54.4, 56)), 2, 1), '#fbf8f2')
    s.dots(X((60, 50.6), (61, 50.6), (62, 50.6)), '#a86a58')
    s.fill(s.stroke(X((62.6, 38), (58, 37.6), (54.6, 39.6), (53.4, 44)), 1.9, 1), '#fbf8f2')
    s.fill(s.stroke(X((61.6, 39.6), (58, 39.4), (55.8, 41)), .8), '#a89c9c')
    cap = s.poly(X((49, 20.5), (57, 21.5), (63, 26), (65.6, 33), (65.8, 42), (64.4, 47, 1), (62.8, 38), (60, 31), (55, 33), (52, 40), (51.6, 52), (50, 58, 1), (48.6, 48),
                   (46.4, 41), (43.4, 43), (44, 50), (41, 56), (37, 53), (32.5, 50, 1), (33, 44), (29.6, 41, 1), (32.4, 35), (34.6, 28), (41, 22.6)))
    s.part(cap, SILVER, LINE, base=.62, folds=[(s.stroke(X((58, 24), (46, 28), (35, 38)), 1, 1.6), -.32, .55), (s.stroke(X((52, 30), (44, 35), (35, 44)), 1, 1.6), -.32, .55), (s.stroke(X((49, 38), (43, 40), (38, 50)), 1, 1.4), -.28, .55), (s.stroke(X((56, 26.4), (52.4, 33), (50, 41), (50, 52)), 1), -.28, .55), (s.stroke(X((58, 26), (62, 31), (64, 40)), 1), -.2, .55)])
    s.part(s.stroke(X((47.4, 49), (45.6, 55), (43, 62 + sway * .3)), 5, 2), SILVER, None, base=.5)
    s.part(s.stroke(X((51.6, 40), (50.6, 52), (51.4, 63 + sway * .3)), 3.2, 1.4), SILVER, None, base=.75)
    s.fill(s.stroke(X((53.4, 40), (52.6, 52), (52.8, 62)), .9), LINE)
    s.fill(s.stroke(X((34, 18.4), (58, 20.4)), 2.8), LINE)
    s.fill(s.stroke(X((34.6, 18.4), (57.4, 20.3)), 1.1), '#8fdcbc')
    s.part(s.poly(X((41, 20.5), (40.4, 15.5), (44, 12), (50, 11.8), (54, 15.4), (53.4, 20.5), (47, 22.6))), SILVER, LINE, base=.66, folds=[(s.stroke(X((43, 17.4), (47, 14.8), (52, 16.4)), 1), -.3, .5)])
    s.fill(s.stroke(X((41.6, 20.8), (47, 22.4), (53, 20.8)), 1.8), '#5b5766')
    # cán đuốc, đầu đuốc ở torch_tip
    a, c = turn(far, (-3, 9), tang), turn(far, (7.4, -27), tang)
    s.fill(s.stroke([a, c], 3.6), OUT)
    s.fill(s.stroke([a, c], 1.8), '#a86a35')
    s.fill(s.stroke([(a[0] + .6, a[1]), (c[0] + .6, c[1])], .8), '#d0924e')
    s.part(s.stroke([lerp(a, c, .86), c], 6.6), LEATHER, OUT, base=.75)
    s.fill(s.ell(c[0], c[1] - 1, 2.2, 1.6), '#ffb347')
    fist(s, *far)
    sh = (44 + L, 61 + b)
    sleeve(s, sh, nel or (38.5 + L * .5, 75 + b), (near[0] - 2.4, near[1] + .5), 5.4, 7.2, 7, WHITE, OUT, SLATE, 6)
    fist(s, *near)
    s.outline(OUT)
    return s


def torch_tip(p):
    """Đầu đuốc trong khung hình (đã tính nghiêng người), p là bộ tham số của khung."""
    s = Sprite(1, 1, OX, OY)
    s.xf = p.get('xf', NO)
    return s.tp(*turn(p['far'], (7.4, -27), p.get('tang', 0)))


def sword(s, x, y, ang, ln=43):
    """Trường kiếm mảnh cầm ở (x, y), ang tính bằng độ, 0 là chỉ sang phải."""
    a = math.radians(ang)
    c, d = math.cos(a), math.sin(a)
    P = lambda t, n=0: (x + c * t - d * n, y + d * t + c * n)
    s.fill(s.poly([P(4, -2.1), P(ln - 5, -1.9), P(ln + 1), P(ln - 5, 1.9), P(4, 2.1)], False), '#39415c')
    s.fill(s.poly([P(5, -1.1), P(ln - 5, -1), P(ln - 1), P(ln - 5, 1), P(5, 1.1)], False), '#eef4fb')
    s.fill(s.poly([P(5, .1), P(ln - 5, .1), P(ln - 5, 1.1), P(5, 1.1)], False), '#a5b6d0')
    s.fill(s.stroke([P(-7), P(4)], 2.8), '#3a2218')
    s.fill(s.stroke([P(-6), P(3)], 1.2), '#9a6a3c')
    s.fill(s.stroke([P(4, -3.6), P(4, 3.6)], 2.2), '#e6c462')
    e = P(-7)
    s.fill(s.stroke([e, (e[0] - 2, e[1] + 4), (e[0] - 1.4, e[1] + 9)], 1.8, 1), '#b83c43')


def kiem(bob=0., sway=0., hem=0., near=(48.5, 80), far=(61, 76), nel=None, fel=None, feet=(0, 0, 0, 0),
         blink=False, lean=0., ang=28., yell=False, xf=NO, blade=True):
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    X = lambda *p: [(q[0] + L * 1.3, q[1] + b, *q[2:]) for q in p]
    G = lambda y: L * max(0, 1 - (y - 50) / 50)
    # tóc đen dài tới thắt lưng, đuôi bay theo sway
    back = s.poly([(36 + L, 34 + b), (47 + L, 44 + b), (44.5 + L, 58 + b), (43 - sway * .4, 74 + b), (40 - sway * 1.2, 92 + b, 1), (38 - sway * 1.1, 86 + b), (34 - sway * 1.5, 88 + b, 1), (34 - sway, 78 + b), (30 - sway * 1.3, 77 + b, 1), (31.6 - sway * .7, 64 + b), (31 + L * .6, 50 + b)])
    s.part(back, INK, OUT, base=.46, folds=[(s.stroke([(40 + L, 44 + b), (38, 60 + b), (36.5 - sway, 80 + b)], 1.3), -.26, .6), (s.stroke([(36 + L, 42 + b), (34.4, 58 + b), (33.4 - sway, 72 + b)], 1.5), .24, .6), (s.stroke([(43 + L, 48 + b), (41.6, 64 + b), (40 - sway, 82 + b)], 1.2), .18, .6)])
    # dây lụa đỏ buộc tóc
    for dx, ln in ((0, 24), (3, 17)):
        s.fill(s.stroke([(35 + dx + L, 27 + b), (31 + dx * .4 - sway * .5, 38 + b), (30.5 + dx - sway * 1.6, (30 + ln) + b)], 2.4, 1.4), '#5e1a24')
        s.fill(s.stroke([(35 + dx + L, 27 + b), (31 + dx * .4 - sway * .5, 38 + b), (30.5 + dx - sway * 1.6, (29 + ln) + b)], 1.1, .8), '#dc6a60')
    sh = (56 + L, 60 + b)
    sleeve(s, sh, fel or lerp(sh, (far[0] - 4, far[1] + 4), .5), (far[0] - 3.2, far[1] + .3), 3.9, 4.8, 5.4, MOON[:4], OUT, BLUE, 5)
    fist(s, *far, 3.1)
    shoes(s, 47 + feet[0], 110 + feet[1], 54 + feet[2], 110 + feet[3], MOON[:3], '#36588a')
    s.part(s.poly([(53, 76 + b, 1), (57.6, 76 + b, 1), (61, 94), (65.4 + hem * .8, 111, 1), (54, 111.6, 1)]), BLUE, OUT, base=.6)
    skirt = s.poly([(42 + G(74), 72 + b, 1), (56.6 + G(74), 72 + b, 1), (57.6, 88), (59.6 + hem * .5, 112, 1), (46 + hem * .3, 113), (32 - hem, 111.4, 1), (36.4 - hem * .5, 97), (41, 82 + b)])
    folds = [(s.stroke([(46, 80 + b), (44, 95), (40 - hem * .6, 110)], 1, 2.4), -.24, .7), (s.stroke([(52.6, 82 + b), (52.6, 98), (52 + hem * .3, 111)], .8, 1.8), -.2, .7), (s.stroke([(49, 82 + b), (48, 98), (47, 109)], 1.4, 2.5), .12, 1)]
    s.part(skirt, MOON, OUT, base=.68, folds=folds)
    # gấu váy loang xanh, điểm hoa mai
    ins = erode(skirt)
    s.fill(s.stroke([(31 - hem, 108.4), (45, 110), (61 + hem * .5, 109)], 3.4) & ins, '#6d95c8')
    s.fill(s.stroke([(31 - hem, 105.8), (45, 107.4), (61 + hem * .5, 106.4)], .9) & ins, '#a3aec4')
    for fx, fy in ((39, 101), (43.6, 97), (54.6, 102)):
        fx += hem * .1
        s.dots([(fx - 1, fy), (fx + 1, fy), (fx, fy - 1), (fx, fy + 1)], '#dc6a60')
        s.dots([(fx, fy)], '#fbeaa0')
    torso = s.poly([(43.6 + L, 53 + b), (52.6 + L, 52 + b), (58.6 + L, 56.4 + b), (59.4 + L * .8, 64 + b), (57 + L * .5, 75 + b, 1), (42 + L * .5, 75 + b, 1), (39.6 + L, 64 + b), (39.4 + L, 57 + b)])
    s.part(torso, MOON, OUT, base=.68)
    s.part(s.poly([(46 + L, 47 + b), (54.6 + L, 47 + b), (54.6 + L, 55 + b), (51 + L, 57 + b), (46 + L, 53 + b)]), SKIN[:3], None, base=.35)
    s.part(s.stroke([(46.5 + L, 52.6 + b), (51 + L, 56.6 + b), (56 + L, 66 + b)], 2.6) & torso, CRIM, None, base=.7)
    s.part(s.stroke([(44 + L, 53.6 + b), (49.5 + L, 58.8 + b), (54.4 + L, 71 + b)], 3.4) & torso, BLUE, None, base=.6)
    s.fill(torso & ~erode(torso), OUT)
    s.part(s.poly([(41.6 + L * .5, 70.6 + b), (57.8 + L * .5, 70.6 + b), (57.6 + L * .5, 77.4 + b), (41.4 + L * .5, 77.4 + b)], False), BLUE, '#1d2a47', base=.5)
    s.fill(s.stroke([(43 + L * .5, 74 + b), (56 + L * .5, 74 + b)], 1.1), '#dc6a60')
    s.part(s.poly([(51.6 + L * .5, 77 + b), (55 + L * .5, 77 + b), (56 + hem * .5, 97 + b), (52.4 + hem * .4, 98 + b)], False), CRIM, '#3f1119', base=.55)
    # mặt
    face = s.poly(X((49, 32), (61.6, 31), (63, 37.6), (62.8, 42), (64, 45), (62.6, 48), (60.6, 51.4), (56.6, 52.6), (51, 50), (47, 45)))
    s.part(face, SKIN, '#8a5846', base=.86, vol=1.1)
    if blink:
        s.fill(s.stroke(X((55, 44.6), (57.4, 45.6), (60.4, 44.6)), 1.1), '#2b2028')
    else:
        s.fill(s.poly(X((55.6, 41.4), (60.6, 41.4), (60, 47), (56.2, 47)), False), '#f7efe6')
        s.fill(s.poly(X((57, 41.6), (60.2, 41.6), (60.2, 47), (57, 47)), False), '#4a6fa8')
        s.fill(s.poly(X((58, 42.6), (60, 42.6), (60, 45.6), (58, 45.6)), False), '#1c2236')
        s.dots(X((57.4, 42.8)), '#eaf6ff')
        s.fill(s.stroke(X((54, 43.4), (56.4, 41.4), (61, 41.2)), 1.3), '#221a26')
        s.dots(X((54, 42.4)), '#221a26')
    s.fill(s.stroke(X((54.8, 37.6), (58, 38), (61.2, 39.2)), 1.1), '#2b2c40')
    s.dots(X((60.4, 49.2), (61.4, 49)) + (X((60.6, 50.2), (61.4, 50)) if yell else []), '#c4454a')
    s.dots(X((55, 48.4), (56, 48.6), (57, 48.4)), '#eeb092')
    cap = s.poly(X((48, 21), (56, 21.6), (62.6, 26), (65.4, 33), (65, 41), (63.4, 45, 1), (62.6, 37), (60, 31), (55, 33.4), (52.6, 40), (52.2, 50), (50.4, 58, 1), (47.4, 52), (44, 56), (38, 56), (32.4, 52), (31.4, 43), (32.4, 33), (39, 24)))
    s.part(cap, INK, OUT, base=.46, folds=[(s.stroke(X((57, 24), (45, 28), (35, 40)), 1, 1.8), -.26, .55), (s.stroke(X((52, 30), (44, 37), (38, 52)), 1, 1.6), -.24, .55), (s.stroke(X((52, 23.6), (42, 28), (35, 36)), 2.4, 1.4), .3, .8), (s.stroke(X((50, 33), (43, 40), (41, 50)), 1.6, 1), .18, .7), (s.stroke(X((58, 26), (62, 31), (63.6, 38)), 1.6, 1), .2, .6)])
    s.part(s.stroke(X((61, 26), (60, 30), (60.4, 34)), 2.8, 1), INK, None, base=.42)
    s.part(s.stroke(X((52.8, 32), (51.2, 43), (52.4, 60 + sway * .3)), 3.4, 1.2), INK, None, base=.5)
    s.fill(s.stroke(X((54.6, 33), (53, 43), (53.6, 59 + sway * .3)), 1), OUT)
    # búi nhỏ, trâm bạc hoa đỏ có chuỗi rủ
    bun = s.poly(X((36, 24.6), (35.6, 18.6), (40, 15), (46, 15.4), (49, 19), (47.6, 24), (41, 26.6)))
    s.part(bun, INK, OUT, base=.5, folds=[(s.stroke(X((38, 20.6), (42, 18), (47, 19.6)), 1), -.3, .5), (s.stroke(X((39, 18), (43.6, 16.8)), 1.4), .24, .6)])
    s.fill(s.stroke(X((37, 24.4), (42, 26), (48, 24)), 1.6), '#b83c43')
    s.fill(s.stroke(X((46, 21), (54, 17.6)), 2.8), OUT)
    s.fill(s.stroke(X((46, 21), (53.6, 17.8)), 1.1), '#e2e7ee')
    s.part(s.ell(49 + L * 1.3, 21 + b, 3.4, 3.4), CRIM, OUT, base=.75, round_=1.4)
    s.dots(X((49, 21)), '#fbeaa0')
    # tay gần cầm kiếm
    sh = (44.6 + L, 59.5 + b)
    if blade:
        sword(s, *near, ang)
    sleeve(s, sh, nel or (41 + L * .5, 71 + b), (near[0] - (2.2 if near[0] > 44 else -1), near[1] + .5), 4.8, 5.8, 6, MOON, OUT, BLUE, 5)
    fist(s, *near, 3.2)
    s.outline(OUT)
    return s


def vet_chem(a0, a1, fade, cols=('#4a6fa8', '#9cc4f0', '#ffffff'), cx=53, cy=65, R=58, sy=.92):
    """Vệt kiếm hình lưỡi liềm từ góc a0 tới a1, tách riêng để chồng sáng lên khung chém."""
    s = Sprite(W, H, OX, OY)
    for r1, th, c in ((R, 17, cols[0]), (R - 1, 12, cols[1]), (R - 1.6, 6.5, cols[2])):
        th *= fade
        out, inn = [], []
        for k in range(25):
            u = k / 24
            a = math.radians(a0 + (a1 - a0) * u)
            w = th * math.sin(math.pi * min(1, u * .55 + .02)) ** 1.5 * (1 if u < .92 else (1 - u) / .08)
            out.append((cx + math.cos(a) * r1, cy + math.sin(a) * r1 * sy))
            inn.append((cx + math.cos(a) * (r1 - w), cy + math.sin(a) * (r1 - w) * sy))
        s.fill(s.poly(out + inn[::-1], False), c)
    return s


def anims_kiem(n0=(48.5, 80), f0=(60.5, 76), goc=28, goc_di=34):
    o = {'dung': [], 'di': [], 'danh': []}
    for i in range(6):
        t = i / 6 * math.tau
        b = round(.5 - .5 * math.cos(t))
        o['dung'].append(dict(bob=b, sway=math.sin(t - .8) * 1.1, near=(n0[0], n0[1] + b), far=(f0[0], f0[1] + b), blink=i == 4, ang=goc + b))
    for i in range(8):
        t = i / 8 * math.tau
        c, sn = math.cos(t), math.sin(t)
        b = -round(abs(sn) * 1.2)
        lift = lambda v: -max(0, v) * 3
        o['di'].append(dict(bob=b, sway=3 + math.sin(t * 2) * 1.2, hem=1.8 + abs(c) * 1.6, near=(n0[0] - c * 2.6 - 1, n0[1] + b), far=(f0[0] + c * 4.6 + 1, f0[1] + b),
                            lean=1, ang=goc_di + c * 4, feet=(c * 6 + 1, lift(-sn), -c * 6 - 1, lift(sn))))
    #      tay cầm kiếm, khuỷu,     góc,  nghiêng, bay tóc, bước chân
    K = [((44, 74), (37, 70), -20, -.6, 0, 0), ((35, 55), (33, 66), -128, -2, -1, -1), ((34, 52), (32, 64), -138, -2.4, -1, -1),
         ((63, 47), (52, 52), -58, 2.4, 5, 5), ((73, 66), (60, 62), 12, 4.4, 7, 9), ((68, 80), (56, 72), 52, 4.4, 6, 9),
         ((64, 82), (53, 74), 58, 2.6, 3, 5), ((55, 81), (46, 74), 40, 1, 1, 2)]
    for i, (h, e, a, l, sw, st) in enumerate(K):
        o['danh'].append(dict(near=h, nel=e, ang=a, lean=l, sway=sw, hem=max(0, st) * .6, bob=(0, 1, 1, 0, 2, 2, 1, 0)[i],
                              far=(f0[0] - l * 1.6 + 1, f0[1] - 2), feet=(-st * .8, 0, st, 0), yell=i in (3, 4, 5)))
    return o


def anims(fn):
    """Các động tác: đứng (6), đi (8), thi pháp (8)."""
    old = fn is elder
    n0, f0 = ((47.5, 85), (63, 79)) if old else ((48.5, 78), (61.5, 77))
    out = {'dung': [], 'di': [], 'phep': []}
    for i in range(6):
        t = i / 6 * math.tau
        b = round(.5 - .5 * math.cos(t))
        out['dung'].append(dict(bob=b, sway=math.sin(t - .8) * .9, hem=0, near=(n0[0], n0[1] + b), far=(f0[0], f0[1] + b), blink=i == 4))
    for i in range(8):
        t = i / 8 * math.tau
        c, sn = math.cos(t), math.sin(t)
        amp = 4.6 if old else 6.
        b = -round(abs(sn) * 1.2)
        lift = lambda v: -max(0, v) * 3
        near = (n0[0] - c * (3 if old else 6.5), n0[1] + b - abs(c) * .8)
        far = (f0[0] + (0 if old else c * 5.5 + 1), f0[1] + b - (0 if old else abs(c) * 1.2))
        out['di'].append(dict(bob=b, sway=2 + math.sin(t * 2) * .9, hem=1.6 + abs(c) * 1.6, near=near, far=far, lean=.8,
                              nel=(39.5 - c * (1 if old else 2.2), (75 if old else 71) + b),
                              feet=(c * amp + 1, lift(-sn), -c * amp - 1, lift(sn))))
    keys = [(0, 0), (.35, -1), (.7, -1), (1, 0), (1, 1), (1, 1), (.8, .6), (.3, .2)]
    for i, (k, w) in enumerate(keys):
        hi = (69, 58) if old else (71, 61)
        far = (f0[0] + (hi[0] - f0[0]) * k, f0[1] + (hi[1] - f0[1]) * k)
        out['phep'].append(dict(bob=0 if w < 0 else round(w * .6), lean=w * 1.4, sway=w * 3 + .5, hem=k * 1.6 + max(0, w) * 1.4, near=(n0[0] - k * 2, n0[1] - k * 2), far=far))
    return out


def kiem_phep():
    """Kiếm khách tung kiếm khí: rút kiếm về hông rồi đâm thẳng."""
    f0 = (60.5, 76)
    K = [((44, 78), (39, 70), 10, 0, 0, 0, f0), ((37, 74), (33, 66), -4, -1.6, -1, -1, (66, 64)), ((35, 73), (31, 65), -6, -2.2, -1, -1, (69, 62)),
         ((66, 66), (54, 64), -2, 3, 6, 6, (52, 74)), ((74, 64), (61, 61), 0, 4.4, 8, 8, (50, 76)), ((74, 64), (61, 61), 0, 4.2, 6, 8, (50, 76)),
         ((64, 70), (52, 66), 12, 2.4, 3, 5, (56, 76)), ((53, 77), (45, 71), 24, .8, 1, 2, f0)]
    return [dict(near=h, nel=e, ang=a, lean=l, sway=sw, hem=max(0, st) * .5, far=f, feet=(-st * .8, 0, st, 0), yell=i in (3, 4, 5),
                 bob=(0, 1, 2, 1, 2, 2, 1, 0)[i]) for i, (h, e, a, l, sw, st, f) in enumerate(K)]


def danh_lao_gia():
    """Lão giả vung đuốc quét một vòng lửa."""
    K = [((64, 76), -10, 0, 0, 0), ((60, 62), -58, -1.6, -1, -1), ((59, 60), -66, -2, -1, -1), ((68, 56), -8, 1.8, 4, 4),
         ((73, 65), 58, 3.4, 7, 7), ((69, 78), 100, 3.4, 5, 7), ((66, 80), 96, 2.2, 3, 4), ((64, 79), 34, .8, 1, 2)]
    return [dict(far=h, tang=a, lean=l, sway=sw, hem=max(0, st) * .5, near=(47.5 - st * .5, 85), feet=(-st * .6, 0, st, 0), bob=(0, 0, 0, 0, 1, 1, 1, 0)[i])
            for i, (h, a, l, sw, st) in enumerate(K)]


# tay gần, tay xa lúc đứng yên; góc: thay góc vũ khí mặc định theo động tác (mặc định là góc của kiếm)
TAY = {'thieu-nien': dict(near=(48.5, 78), far=(61.5, 77)), 'lao-gia': dict(near=(47.5, 85), far=(63, 79)), 'kiem-khach': dict(near=(48.5, 80), far=(60.5, 76))}


def chung(ten):
    """Động tác chung: chạy, nhảy, né, đỡ, trúng đòn, ngã. xf xoay cả người quanh bàn chân."""
    g, k = ten == 'lao-gia', ten not in ('lao-gia', 'thieu-nien')
    T = TAY[ten]
    n0, f0 = T['near'], T['far']
    nc = T.get('chay', (n0[0] - 7.5, n0[1] - 6))
    P = (49, 118)

    def fr(deg=0, dx=0, dy=0, near=n0, far=f0, wp=None, **o):
        o.update(near=near, far=far, xf=(deg, dx, dy, *P))
        if k:
            o['ang'] = 28 if wp is None else wp
        elif g:
            o['tang'] = 0 if wp is None else wp
        return o
    A = {}
    A['chay'] = []
    for i in range(8):
        t = i / 8 * math.tau
        c, d = math.cos(t), math.sin(t)
        up = -abs(d) * 2.6
        lift = lambda v: -max(0, v) * 6
        A['chay'].append(fr(9, 0, round(up), sway=6 + math.sin(2 * t) * 1.4, hem=2.5 + abs(c) * 2.4, lean=1.4,
                            near=(nc if k else (n0[0] - c * (4 if g else 9), n0[1] - 4 - abs(c) * 2)), nel=None if g else (nc[0] - 4 - c * 1.5, nc[1] - 6) if k else (37 - c * 1.5, 68),
                            far=(f0[0] + (1 if g else c * 8 + 2), f0[1] - 4 - (0 if g else abs(c) * 3)), wp=148 if k else 14,
                            feet=(c * 10 + 1, lift(-d), -c * 10 - 1, lift(d))))
    lo, hi = (n0[0] - 5, n0[1] - 3), (n0[0] - 8, n0[1] - 15)
    A['nhay'] = [fr(4, bob=5, hem=2, near=lo, sway=-1, feet=(-2, 0, 2, 0)),
                 fr(5, near=n0, far=(f0[0] + 5, f0[1] - 12), sway=-3, hem=-1.5, bob=-1, feet=(-3, 1, 2, -4), wp=30 if k else 8),
                 fr(0, near=hi, far=(f0[0] + 7, f0[1] - 14), sway=1, hem=2, feet=(-3, -5, 4, -3), wp=10 if k else 12),
                 fr(-3, near=(hi[0] - 1, hi[1] - 2), far=(f0[0] + 7, f0[1] - 16), sway=5, hem=4, bob=-1, feet=(-3, -1, 4, 0), wp=0 if k else 4)]
    A['ne'] = [fr(5, bob=4, near=lo, hem=1), fr(-10, 0, -3, bob=2, near=(n0[0] + 4, n0[1] - 6), far=(f0[0] + 6, f0[1] - 8), sway=-5, hem=-1, feet=(-4, -2, 6, -1), wp=-10 if k else 10),
               fr(-17, 2, -6, bob=1, near=(n0[0] + 7, n0[1] - 8), far=(f0[0] + 8, f0[1] - 10), sway=-7, hem=-2, feet=(-3, -4, 8, -2), wp=-24 if k else 16),
               fr(-14, 2, -4, bob=1, near=(n0[0] + 6, n0[1] - 7), far=(f0[0] + 7, f0[1] - 9), sway=-6, hem=-1.5, feet=(-4, -2, 7, -1), wp=-16 if k else 14),
               fr(-4, 0, 0, bob=4, near=(n0[0] + 2, n0[1] - 2), sway=3, hem=3, feet=(-5, 0, 6, 0), wp=10 if k else 4), fr(0, bob=1, sway=2, hem=1, feet=(-2, 0, 3, 0))]
    if k:
        G = T.get('do', dict(near=(65, 72), nel=(52, 70), far=(63, 58), wp=-84))
    elif g:
        G = dict(far=(69, 72), near=(58, 76), nel=(46, 72), wp=-14)
    else:
        G = dict(near=(65, 60), nel=(52, 68), far=(71, 66))
    half = {q: (G[q] if q in ('wp',) else lerp(dict(near=n0, far=f0).get(q, G[q]), G[q], .55)) for q in G}
    if k:
        half['wp'] = T.get('goc', {}).get('do_nua', -30)
    A['do'] = [fr(0, bob=1, **half), fr(-3, bob=3, lean=-.6, feet=(-5, 0, 4, 0), hem=2, **G), fr(-3, bob=3, lean=-.6, sway=1, feet=(-5, 0, 4, 0), hem=2, **G),
               fr(-8, -3, 0, bob=4, lean=-1.4, sway=-5, feet=(-6, 0, 5, 0), hem=3, blink=True, **G), fr(0, bob=1, **half)]
    ow = dict(near=(n0[0] + 9, n0[1] - 12), far=(f0[0] + 9, f0[1] - 16))
    A['trung'] = [fr(-9, -2, 0, lean=-2, sway=-7, hem=-1, blink=True, wp=-12 if k else 26, **ow),
                  fr(-16, -3, 0, bob=1, lean=-3, sway=-8, hem=-1.5, blink=True, feet=(-4, 0, 5, -2), wp=-26 if k else 34, **ow),
                  fr(-9, -2, 0, bob=3, lean=-1, sway=-2, hem=2, blink=True, feet=(-5, 0, 4, 0), near=(n0[0] + 5, n0[1] - 4), far=(f0[0] + 3, f0[1] - 6), wp=6 if k else 14),
                  fr(-2, 0, 0, bob=2, sway=3, hem=1.5, feet=(-3, 0, 3, 0))]
    dn = dict(near=(43, 80), far=(64, 70), blink=True)
    A['nga'] = [A['trung'][0], fr(-24, 2, -6, sway=-8, lean=-2, hem=-1, blink=True, feet=(0, -3, 6, -4), wp=-40 if k else 30, **ow),
                fr(-44, 10, -14, sway=-7, lean=-2, blink=True, feet=(2, -2, 7, -5), wp=-60 if k else 40, **ow),
                fr(-68, 24, -19, sway=-4, blink=True, feet=(1, 0, 6, -4), wp=-40 if k else 30, **ow),
                fr(-88, 38, -15, sway=3, feet=(0, 0, 4, -2), wp=60 if k else -8, **dn), fr(-84, 38, -20, sway=1, feet=(1, 0, 5, -4), wp=50 if k else -14, **dn),
                fr(-90, 38, -15, sway=1, feet=(0, 0, 2, 0), wp=78 if k else -10, **dn), fr(-90, 38, -15, sway=1, feet=(0, 0, 2, 0), wp=78 if k else -10, **dn)]
    for m, gs in T.get('goc', {}).items():
        for q, a in zip(A.get(m, ()), gs if m in A else ()):
            q['ang'] = a
    return A


def don(ten, bang):
    """Bảng khung đòn -> tham số. Mỗi dòng: tay chính, góc vũ khí, nghiêng, bay tóc, bước chân, khuỵu, tay phụ, khuỷu."""
    out = []
    for h, a, l, sw, st, b, o, e in bang:
        q = dict(lean=l, sway=sw, hem=max(0, st) * .5, feet=(-st * .8, 0, st, 0), bob=b)
        if ten == 'lao-gia':
            q.update(far=h, tang=a, near=o or (47.5 - st * .5, 85))
        else:
            q.update(near=h, far=o or (60 - l * 1.6, 75), nel=e)
            if ten != 'thieu-nien':
                q['ang'] = a
        out.append(q)
    return out


#   tay chính, góc, nghiêng, bay tóc, bước, khuỵu, tay phụ, khuỷu
DON = {
    ('kiem-khach', 'danh1'): [((40, 74), 150, -1.4, -1, -1, 1, (66, 66), (35, 66)), ((38, 72), 164, -2, -1, -1, 1, (68, 64), (34, 65)),
                              ((66, 66), 24, 3, 5, 5, 1, None, (54, 64)), ((73, 65), -6, 3.8, 7, 7, 2, None, (60, 62)),
                              ((66, 64), -30, 2.6, 4, 5, 1, None, (54, 64)), ((54, 75), 12, 1, 1, 2, 0, None, (45, 71))],
    ('kiem-khach', 'danh2'): [((50, 80), 74, 0, 0, 1, 2, None, (44, 74)), ((44, 85), 108, 1, 0, 2, 4, (62, 72), (39, 74)), ((66, 78), 46, 2.6, 3, 5, 3, None, (54, 72)),
                              ((73, 62), -22, 2.4, 2, 7, 1, None, (60, 62)), ((67, 49), -72, .6, -2, 6, 0, (52, 78), (57, 55)),
                              ((65, 48), -80, 0, -3, 5, 0, (52, 78), (56, 54)), ((56, 72), -10, .4, 1, 2, 0, None, (46, 70))],
    ('kiem-khach', 'dam'): [((40, 72), 0, -1, 0, 0, 2, (68, 64), (35, 64)), ((35, 71), -2, -2, -1, -2, 3, (70, 63), (31, 63)), ((74, 66), 0, 5, 9, 10, 4, (46, 74), (61, 63)),
                            ((78, 66), 0, 5.6, 10, 12, 4, (44, 74), (63, 63)), ((77, 66), 0, 5, 7, 11, 4, (46, 74), (63, 63)), ((62, 73), 14, 2, 2, 5, 2, None, (50, 68))],
    ('kiem-khach', 'tuyet'): [((50, 72), -50, 0, 0, 0, 1, None, (43, 69)), ((58, 56), -84, -.6, -2, -1, 0, (64, 60), (49, 60)), ((57, 52), -90, -1, -4, -1, 0, (63, 56), (48, 57)),
                              ((57, 52), -90, -1, -5, -1, 0, (63, 56), (48, 57)), ((44, 48), -124, -2.4, -3, -2, 0, (60, 58), (38, 60)), ((66, 48), -48, 3, 7, 7, 1, None, (54, 53)),
                              ((75, 68), 18, 5, 10, 11, 4, (46, 76), (61, 64)), ((69, 82), 48, 5, 8, 11, 5, (46, 76), (57, 74)), ((66, 83), 50, 3.6, 4, 9, 4, (50, 76), (55, 75)),
                              ((55, 80), 38, 1, 1, 3, 1, None, (46, 74))],
    ('thieu-nien', 'danh1'): [((41, 75), 0, -1, 0, -1, 1, (66, 68), (36, 67)), ((37, 73), 0, -2, -1, -1, 1, (69, 65), (33, 65)), ((66, 65), 0, 3, 5, 6, 0, (55, 73), (53, 64)),
                              ((76, 63), 0, 4.2, 7, 8, 1, (52, 74), (62, 62)), ((70, 66), 0, 3, 3, 6, 1, (55, 75), (57, 65)), ((54, 76), 0, .8, 1, 2, 0, (61, 77), (45, 71))],
    ('thieu-nien', 'danh2'): [((49, 80), 0, 0, 0, 1, 2, (62, 78), (41, 73)), ((46, 86), 0, 1.4, 0, 2, 5, (62, 74), (40, 76)), ((66, 76), 0, 2.6, 4, 5, 3, (55, 76), (55, 74)),
                              ((73, 58), 0, 2, 0, 7, 0, (52, 78), (62, 62)), ((69, 46), 0, .4, -3, 6, 0, (52, 80), (60, 56)), ((67, 48), 0, 0, -2, 5, 0, (54, 79), (58, 57)),
                              ((54, 72), 0, .4, 1, 2, 0, (61, 77), (45, 69))],
    ('thieu-nien', 'danh3'): [((46, 76), 0, 0, 0, 0, 1, (60, 74), (39, 70)), ((41, 72), 0, -2, -1, -1, 3, (55, 70), (35, 66)), ((39, 71), 0, -2.8, -2, -2, 4, (53, 69), (33, 65)),
                              ((66, 64), 0, 3.4, 6, 7, 1, (72, 58), (53, 64)), ((77, 67), 0, 5, 9, 10, 3, (79, 58), (62, 65)), ((77, 67), 0, 5, 7, 10, 3, (79, 58), (62, 65)),
                              ((68, 71), 0, 3, 3, 6, 2, (71, 64), (55, 68)), ((54, 77), 0, .8, 1, 2, 0, (62, 77), (45, 71))],
    ('thieu-nien', 'tuyet'): [((54, 74), 0, 0, 0, 0, 1, (62, 72), (45, 70)), ((58, 74), 0, 0, -1, 0, 2, (61, 61), (47, 70)), ((57, 76), 0, 0, -3, 0, 2, (62, 58), (46, 71)),
                              ((61, 76), 0, 0, -5, 0, 2, (58, 57), (48, 71)), ((39, 72), 0, -3, -4, -2, 4, (52, 69), (33, 65)), ((66, 65), 0, 3.4, 7, 7, 2, (72, 58), (53, 64)),
                              ((77, 67), 0, 5.4, 11, 11, 4, (79, 58), (62, 65)), ((77, 67), 0, 5.4, 9, 11, 4, (79, 58), (62, 65)), ((76, 67), 0, 5, 6, 11, 4, (78, 59), (61, 65)),
                              ((56, 76), 0, 1, 1, 3, 1, (63, 76), (46, 71))],
    ('lao-gia', 'danh1'): [((62, 74), 30, -1, 0, 0, 1, None, None), ((57, 72), 62, -2, -1, -1, 1, None, None), ((68, 68), 72, 2.4, 4, 5, 1, None, None),
                           ((76, 66), 76, 3.6, 6, 8, 2, None, None), ((71, 69), 70, 2.4, 3, 6, 1, None, None), ((64, 78), 20, .6, 1, 2, 0, None, None)],
    ('lao-gia', 'danh2'): [((62, 83), 70, 0, 0, 1, 1, None, None), ((60, 88), 140, 1, 0, 2, 4, None, None), ((69, 80), 116, 2, 3, 5, 3, None, None),
                           ((74, 66), 56, 2, 2, 6, 0, None, None), ((70, 54), 0, .4, -2, 5, 0, None, None), ((68, 53), -14, 0, -2, 4, 0, None, None), ((65, 70), 4, .4, 1, 2, 0, None, None)],
    ('lao-gia', 'tuyet'): [((64, 70), 0, 0, 0, 0, 1, None, None), ((66, 56), -8, -.6, -2, 0, 0, None, None), ((66, 51), -12, -1, -4, 0, 0, (54, 70), None),
                           ((66, 51), -12, -1, -5, 0, 0, (55, 68), None), ((60, 52), -60, -2.4, -3, -1, 0, None, None), ((70, 54), 0, 3, 6, 6, 0, None, None),
                           ((75, 70), 74, 4.6, 9, 9, 3, None, None), ((70, 82), 106, 4.6, 7, 9, 4, None, None), ((69, 82), 104, 3.6, 4, 8, 4, None, None), ((64, 78), 30, 1, 1, 3, 1, None, None)],
}
NHANVAT = {'thieu-nien': young, 'lao-gia': elder, 'kiem-khach': kiem}
XANH = ('#4a6fa8', '#9cc4f0', '#ffffff')
NGOC = ('#2f7a63', '#8fe6c0', '#f2fff8')
LUA = ('#a8321a', '#f99a2c', '#fff1b0')
KIM = ('#b0762a', '#ffd873', '#fffdf0')


def _c(a0, a1, fade, cols, cx=53, cy=65, R=58, sy=.92):
    return 'cung', a0, a1, fade, cols, cx, cy, R, sy


# vệt của từng đòn: {khung: hình}; 'cung' là lưỡi liềm, 'chuong' là chưởng kình, 'dam' là vệt đâm
VETS = {
    ('kiem-khach', 'danh1'): {2: _c(150, 36, .8, XANH, 56, 72, 58, .34), 3: _c(140, -14, 1, XANH, 56, 72, 60, .34), 4: _c(60, -50, .5, XANH, 56, 72, 60, .34)},
    ('kiem-khach', 'danh2'): {2: _c(112, 48, .7, XANH), 3: _c(108, -22, 1, XANH), 4: _c(60, -80, .9, XANH), 5: _c(0, -88, .4, XANH)},
    ('kiem-khach', 'danh3'): {3: _c(-150, -60, 1, XANH), 4: _c(-140, 14, 1, XANH), 5: _c(-90, 54, .75, XANH), 6: _c(-20, 58, .35, XANH)},
    ('kiem-khach', 'dam'): {2: ('dam', .7, XANH, 66), 3: ('dam', 1, XANH, 66), 4: ('dam', .5, XANH, 66)},
    ('kiem-khach', 'tuyet'): {5: _c(-160, -46, 1.2, KIM, R=61), 6: _c(-150, 24, 1.5, KIM, R=62), 7: _c(-120, 56, 1.2, KIM, R=62), 8: _c(-40, 58, .5, KIM, R=62)},
    ('thieu-nien', 'danh1'): {2: ('chuong', 0, 63, .7), 3: ('chuong', .33, 63, .7), 4: ('chuong', .8, 63, .7)},
    ('thieu-nien', 'danh2'): {2: _c(100, 40, .6, NGOC, 54, 66, 38), 3: _c(96, -20, .9, NGOC, 54, 66, 40), 4: _c(50, -70, .8, NGOC, 54, 66, 42), 5: _c(-10, -80, .4, NGOC, 54, 66, 43)},
    ('thieu-nien', 'danh3'): {3: ('chuong', 0, 62, 1), 4: ('chuong', .33, 62, 1.05), 5: ('chuong', .67, 62, 1.1), 6: ('chuong', 1, 62, 1.1)},
    ('thieu-nien', 'tuyet'): {5: ('chuong', 0, 62, 1.4), 6: ('chuong', .33, 62, 1.7), 7: ('chuong', .67, 62, 1.75), 8: ('chuong', 1, 62, 1.65)},
    ('lao-gia', 'danh1'): {2: ('dam', .6, LUA, 67), 3: ('dam', .9, LUA, 67), 4: ('dam', .4, LUA, 69)},
    ('lao-gia', 'danh2'): {2: _c(112, 46, .7, LUA, 54, 66, 52), 3: _c(104, -14, 1, LUA, 54, 66, 54), 4: _c(50, -62, .8, LUA, 54, 66, 54), 5: _c(-10, -78, .35, LUA, 54, 66, 54)},
    ('lao-gia', 'danh3'): {3: _c(-150, -66, 1, LUA, 54, 66, 54), 4: _c(-130, 6, 1, LUA, 54, 66, 54), 5: _c(-70, 44, .7, LUA, 54, 66, 54), 6: _c(-10, 48, .3, LUA, 54, 66, 54)},
    ('lao-gia', 'tuyet'): {5: _c(-150, -56, 1.2, LUA, 54, 66, 58), 6: _c(-140, 14, 1.5, LUA, 54, 66, 60), 7: _c(-100, 50, 1.2, LUA, 54, 66, 60), 8: _c(-20, 54, .5, LUA, 54, 66, 60)},
}
# khung chạm địch và tầm với (px tính từ chân); khung phóng đạn và điểm phóng trong khung hình
CHAM = {('kiem-khach', 'danh1'): (3, 74), ('kiem-khach', 'danh2'): (3, 72), ('kiem-khach', 'danh3'): (4, 74), ('kiem-khach', 'dam'): (3, 80), ('kiem-khach', 'tuyet'): (6, 80),
        ('thieu-nien', 'danh1'): (3, 48), ('thieu-nien', 'danh2'): (3, 46), ('thieu-nien', 'danh3'): (4, 58), ('thieu-nien', 'tuyet'): (6, 66),
        ('lao-gia', 'danh1'): (3, 62), ('lao-gia', 'danh2'): (3, 62), ('lao-gia', 'danh3'): (4, 62), ('lao-gia', 'tuyet'): (6, 70)}
PHONG = {'thieu-nien': (3, [118, 61]), 'lao-gia': (3, [118, 30]), 'kiem-khach': (4, [152, 66])}


RIENG = {}  # tên -> hàm trả về dung, di, danh3, phep (nhân vật thêm sau)


def tat_ca(ten):
    fn = NHANVAT[ten]
    if ten in RIENG:
        A = RIENG[ten]()
    elif fn is kiem:
        A = anims_kiem()
        A['danh3'] = A.pop('danh')
        A['phep'] = kiem_phep()
    else:
        A = anims(fn)
        if fn is elder:
            A['danh3'] = danh_lao_gia()
    A.update({k: don(ten, v) for (n, k), v in DON.items() if n == ten})
    A.update(chung(ten))
    return A


def vet_don(ten, k, i):
    """Vệt đòn k ở khung i, cùng cỡ khung, chồng lên hình nhân vật."""
    v = VETS.get((ten, k), {}).get(i)
    s = Sprite(W, H, OX, OY)
    if not v:
        return s
    if v[0] == 'cung':
        return vet_chem(*v[1:])
    if v[0] == 'set':  # sét tụ quanh mũi thương giơ cao (long tộc)
        r = random.Random(v[1])
        for k in range(7):
            a, pts = k / 7 * math.tau + v[1], []
            for q in range(5):
                d = 4 + q * 6
                pts.append((62 + math.cos(a) * d + r.uniform(-3, 3), 22 + math.sin(a) * d * .62 + r.uniform(-2, 2), 1))
            s.fill(s.stroke(pts, 2.4, .9), '#5a3fb8')
            s.fill(s.stroke(pts, 1.1, .8), '#fffbe0' if k % 2 else '#c9a8ff')
        return s
    if v[0] == 'dam':  # vệt đâm thẳng, đuôi vuốt nhọn
        _, f, c, y = v
        for w, x0, x1, col in ((7 * f, 48, 128, c[0]), (4.4 * f, 62, 126, c[1]), (2 * f, 78, 124, c[2])):
            s.fill(s.poly([(x0, y), (104, y - w), (x1, y), (104, y + w)], False), col)
        for j, dy in enumerate((-10, 9, -15, 14)):
            s.fill(s.stroke([(70 + j * 6, y + dy * f), (92 + j * 6, y + dy * f)], 1), c[1])
        return s
    _, p, y, z = v  # chưởng kình: vành khuyết toả ra trước lòng bàn tay
    j3 = round(p * 3)
    x, r, w = (76 if j3 == 0 else 86 + p * 8), (6, 15, 19, 21)[j3] * z, (4, 6, 4, 1.6)[j3] * z
    r = min(r, 42)
    for g, dw, c in ((1.5, 0, NGOC[0]), (0, 0, NGOC[1]), (-w * .22, -w * .3, NGOC[2])):
        m = s.ell(x, y, r * .62 + g * .6, r + g) & ~s.ell(x - w - dw, y, max(.5, r * .62 - g * .4), max(.5, r - g * .4))
        s.fill(m, c)
    if j3 < 3:  # lõi sáng ở lòng bàn tay
        s.fill(s.ell(x - r * .3, y, 4.6 * z * (1 - p * .7), 6 * z * (1 - p * .7)), NGOC[1])
        s.fill(s.ell(x - r * .3, y, 2.8 * z * (1 - p * .7), 4 * z * (1 - p * .7)), NGOC[2])
    for j in range(9):
        a = math.radians(-72 + j * 18)
        r0, r1 = r * (.95 + p * .4), r * (1.2 + p * .5) + (j % 2) * 3
        s.fill(s.stroke([(x + math.cos(a) * r0 * .75, y + math.sin(a) * r0), (x + math.cos(a) * r1 * .75, y + math.sin(a) * r1)], 1.8 - p, .8), NGOC[1 + j % 2])
    return s
