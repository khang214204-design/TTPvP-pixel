"""Mặt trước (xuong) và mặt sau (len) của các nhân vật cho góc nhìn từ trên chếch xuống.
Hướng ngang dùng lại hình trong nhanvat.py. Cùng khung 208x176, điểm chân (104, 144), trục người ở x=49."""
import math
import numpy as np
import nhanvat as nv
from nhanvat import (W, H, OX, OY, NO, OUT, SKIN, HAIR, JADE, TEAL, LEATHER, CREAM, WHITE, SILVER, SLATE, INK, MOON, BLUE, CRIM, sleeve, fist, lerp, sword)
from pix import Sprite, erode, dilate
import nhanvat_huong2 as h2
import nhanvat3 as n3
from nhanvat2 import PINK, WINE, FOX, NAVY, GOLD, AZURE
from nhanvat3 import HUYET, THAN, TIA, DEN

VAI = {'thieu-nien': (JADE, TEAL, CREAM, TEAL, '#8f5b36'), 'lao-gia': (WHITE, SLATE, WHITE, SLATE, '#2c2a33'), 'kiem-khach': (MOON, BLUE, CRIM, MOON[:3], '#36588a'),
       'ho-ly': (PINK, WINE, CREAM, WINE, '#43182c'), 'long-toc': (NAVY, AZURE, CREAM, AZURE, '#a87a2e'),
       'nam-ma-tu': (HUYET, THAN, THAN, THAN, '#1b1a24'), 'nu-ma-tu': (HUYET, TIA, TIA, THAN, '#1b1a24')}
DAI = {'thieu-nien': (LEATHER, LEATHER), 'lao-gia': (SLATE, SLATE), 'kiem-khach': (BLUE, CRIM), 'ho-ly': (WINE, GOLD), 'long-toc': (GOLD, AZURE), 'nam-ma-tu': (THAN, HUYET[1:]), 'nu-ma-tu': (THAN, HUYET[1:])}  # đai, dải buông
TOC = {'thieu-nien': (HAIR, OUT), 'lao-gia': (SILVER, '#5b5058'), 'kiem-khach': (INK, OUT), 'ho-ly': (FOX, '#6a4a50'), 'long-toc': (AZURE, OUT), 'nam-ma-tu': (DEN, OUT), 'nu-ma-tu': (DEN, OUT)}
MAT = {'thieu-nien': ('#3f5b57', '#2b2023', '#40373a'), 'lao-gia': ('#3a3d4a', '#5a4640', None), 'kiem-khach': ('#4a6fa8', '#221a26', '#2b2c40'), 'ho-ly': ('#d8912c', '#2b2028', '#8c6a70'), 'long-toc': ('#e0b23a', '#2b2028', '#20596e'), 'nam-ma-tu': ('#8a3ad0', '#1b1824', '#292533'), 'nu-ma-tu': ('#c0305a', '#1b1824', '#292533')}  # tròng mắt, mi, lông mày
NU = ('kiem-khach', 'ho-ly', 'nu-ma-tu')
MA_TU = ('nam-ma-tu', 'nu-ma-tu')
TOC_XOA = ('lao-gia', 'nam-ma-tu', *NU)  # tóc dài xoã lưng
HOA = {'kiem-khach': ('#dc6a60', '#fbeaa0'), 'ho-ly': ('#fdf1e6', '#d9ae4a')}  # hoa thêu trên váy


def duoc(s, x, y, ang, ln=28):
    """Đuốc của lão giả; đầu đuốc cách tay ln px theo hướng ang."""
    P = lambda t: (x + math.cos(math.radians(ang)) * t, y + math.sin(math.radians(ang)) * t)
    s.fill(s.stroke([P(-9 * ln / 28), P(ln)], 3.6), OUT)
    s.fill(s.stroke([P(-9 * ln / 28), P(ln)], 1.8), '#a86a35')
    s.part(s.stroke([P(ln - 5), P(ln)], 6.6), LEATHER, OUT, base=.75)
    s.fill(s.ell(*P(ln + .6), 2.2, 1.8), '#ffb347')


def giay(s, feet, rp, sole, sau):
    for i, x in ((0, 42.5), (1, 55.5)):
        dx, dy = feet[i * 2], feet[i * 2 + 1]
        x, y = x + dx, 119 + dy
        s.part(s.poly([(x - 4, 105, 1), (x + 4, 105, 1), (x + 4.6, y - 4), (x + 5, y - 1), (x + 3.4, y + .6), (x - 3.4, y + .6), (x - 5, y - 1), (x - 4.6, y - 4)]), rp, OUT, base=.5 if sau else .62)
        s.fill(s.stroke([(x - 3, y - .6), (x + 3, y - .6)], 1.1), sole)


KY = .7  # một px tiến về phía trước mặt đổi thành 0,7 px dọc màn hình


def chieu(sau, u, v, z):
    """Điểm trong hệ của người (u: sang bên tay cầm vũ khí, v: ra trước mặt, z: lên cao) -> toạ độ hình."""
    return (49 + u, 80 - z - v * KY) if sau else (49 - u, 80 - z + v * KY)


def loe(sau, h, ngang=0, xa=21):
    """Nhìn từ lưng, tay vươn ra trước (vũ khí không quét sang bên kia) thì đưa ra ngoài cho khỏi khuất sau người."""
    u, v, z = h
    k = max(0, min(1, (ngang + 45) / 25)) * max(0, min(1, (v - 8) / 9)) if sau else 0
    return u + max(0, xa - u) * k, v, z


def ngang_len(sau, h, vk):
    """Nhìn từ lưng, vũ khí đang chỉ thẳng ra trước thì không chúc xuống, kẻo bị người che hết."""
    return (max(vk[0], 0), max(vk[1], 0)) if sau and h[1] > 12 and abs(vk[0]) < 30 else vk


def huong_vk(sau, ngang, cao):
    """Hướng vũ khí (độ): ngang 0 là chỉ thẳng ra trước, dương là lệch về bên tay cầm; cao là góc ngẩng. Trả về góc trên hình và độ dài sau khi co."""
    f, e = math.radians(ngang), math.radians(cao)
    x0, y0 = chieu(sau, 0, 0, 0)
    x1, y1 = chieu(sau, math.cos(e) * math.sin(f), math.cos(e) * math.cos(f), math.sin(e))
    return math.degrees(math.atan2(y1 - y0, x1 - x0)), math.hypot(x1 - x0, y1 - y0)


def ve(ten, sau=False, bob=0., sway=0., hem=0., tay=(14, 0, 0), phu=(14, 0, 0), vk=None, feet=(0, 0, 0, 0), blink=False, lean=0., xf=NO, chau=True):
    """tay: tay cầm vũ khí, phu: tay kia, cùng dạng (sang bên của chính tay đó, ra trước, lên cao); vk: (ngang, cao) của vũ khí."""
    if ten == 'cu-nhan':
        return h2.ve_cu(chieu, huong_vk, loe, ngang_len, sau, bob, sway, hem, tay, phu, vk, feet, blink, lean, xf)
    s = Sprite(W, H, OX, OY)
    s.xf = xf
    b, L = bob, lean
    C, T, U, G, sole = VAI[ten]
    toc, line = TOC[ten]
    X = lambda *p: [(q[0] + L * 1.2, q[1] + b, *q[2:]) for q in p]
    B = lambda *p: [(q[0] + L, q[1] + b, *q[2:]) for q in p]
    ben = 1 if sau else -1  # phía màn hình của tay cầm vũ khí

    def canh_tay(h3, phia, vu_khi):
        """Một cánh tay; phia -1 là bên trái màn hình."""
        h3 = loe(sau, h3, vk[0] if vu_khi and vk else 0)
        if sau and vk is None:
            h3 = (*h3[:2], h3[2] - max(0, h3[1] - 16) * .65)
        x, y = chieu(sau, h3[0] * (1 if vu_khi else -1), h3[1], h3[2])
        h = (x + L * .5, y + b)
        guong = phia > 0
        m = (lambda p: (98 - p[0], p[1])) if guong else (lambda p: p)
        if vu_khi and vk is not None:
            v = ngang_len(sau, h3, vk)
            goc, co = huong_vk(sau, *v)
            if ten == 'kiem-khach':
                sword(s, *h, goc, max(16, 45 * co))
            elif ten == 'lao-gia':
                duoc(s, *h, goc, max(12, 28 * co))
            elif ten == 'nam-ma-tu':
                n3.kiem_ma(s, *h, goc, max(16, 45 * co))
            elif ten == 'nu-ma-tu':
                n3.doan_kiem(s, *h, goc, max(14, 27 * co))
            else:
                h2.vu_khi(s, ten, h, goc, co, v[1])
        s.guong = guong
        q = m(h)
        sh = (39 - L * phia * -1 if not guong else 39 - L, 59 + b)
        d = max(0, 1 - math.hypot(q[0] - sh[0], q[1] - sh[1]) / 34)
        el = lerp(sh, q, .5)
        el = (el[0] - 3 - 7 * d, el[1] + 2 + 3 * d)
        k = math.hypot(q[0] - el[0], q[1] - el[1]) or 1
        w = (q[0] - (q[0] - el[0]) / k * 2.6, q[1] - (q[1] - el[1]) / k * 2.6)
        sleeve(s, sh, el, w, 4.8, 5.8, 6.6 if ten == 'lao-gia' else 5.8, C, OUT, T, 2.4)
        s.guong = False
        if ten == 'nu-ma-tu' and not vu_khi and chau:
            n3.ma_chau(s, h[0], h[1] - 11, pha=sway)
        fist(s, *h, 3.3 + (0 if sau else max(0, h3[1] - 14) * .11))  # bàn tay vươn về phía người xem thì to ra

    khuat = lambda h: h[1] > 5 if sau else h[1] < -9  # tay nằm sau thân người
    hai_tay = sorted(((phu, -ben, False), (tay, ben, True)), key=lambda q: -q[0][1] if sau else q[0][1])
    if not sau and ten in DUOI:
        DUOI[ten](s, b, sway, False)
    if ten in MA_TU and not sau:
        n3.lop_sau_cung(s, ten, b, L, sway, hem, sau)
    for q in hai_tay:
        if khuat(q[0]):
            canh_tay(*q)
    # tóc dài phía sau (nhìn mặt trước)
    if not sau and ten not in ('thieu-nien', 'long-toc'):
        y1 = 88 if ten in NU else 86
        s.part(s.poly(B((34, 36), (64, 36), (66.5, 56), (65 - sway, 74), (63 - sway * 1.4, y1, 1), (58 - sway, y1 - 7), (49, y1 - 6), (41 - sway, y1 - 7), (35 - sway * 1.4, y1, 1), (33 - sway, 74), (31.5, 56))), toc, line, base=.36)
    elif not sau:
        s.part(s.poly(B((56, 48), (62, 50), (64 - sway * .6, 60), (62 - sway * 1.4, 68, 1), (58 - sway, 62))), toc, OUT, base=.4)
    giay(s, feet, G, sole, sau)
    # váy áo
    lx, rx = 33 - hem * .8, 65 + hem * .8
    skirt = s.poly([(41 + L * .6, 74 + b, 1), (57 + L * .6, 74 + b, 1), (60.5, 88 + b * .5), (rx - 1.4, 101), (rx, 111, 1), (57, 113), (49, 113.4), (41, 113), (lx, 111, 1), (lx + 1.4, 101), (37.5, 88 + b * .5)])
    fd = [(s.stroke([(44, 80 + b), (41.6, 96), (39 - hem * .5, 111)], 1, 2.2), -.24, .7), (s.stroke([(54.4, 80 + b), (57, 96), (59.4 + hem * .5, 111)], 1, 2.2), -.24, .7),
          (s.stroke([(47, 82 + b), (45.6, 98), (44.4, 110)], 1.4, 2.4), .13, 1)]
    if sau:
        fd.append((s.stroke([(49, 80 + b), (49.4, 96), (49, 112)], 1, 2), -.22, .7))
    if ten == 'nam-ma-tu':  # gấu áo rách
        rach = [(lx - 1, 107), (lx + 1.4, 114.4), (lx + 6, 109), (41, 115), (45, 110), (49, 115.6), (53, 110), (58, 115), (rx - 6, 109), (rx - 1.4, 114.4), (rx + 1, 107)]
        skirt = s.poly([(41 + L * .6, 74 + b, 1), (57 + L * .6, 74 + b, 1), (60.5, 88 + b * .5), (rx - 1.4, 101, 1)] + [(*p, 1) for p in rach[::-1]] + [(lx + 1.4, 101, 1), (37.5, 88 + b * .5)])
    s.part(skirt, C, OUT, base=.6, folds=fd)
    ins = erode(skirt)
    if not sau:  # vạt trước mở, hé lớp trong
        o = s.poly([(47 + L * .6, 78 + b, 1), (51 + L * .6, 78 + b, 1), (54.6, 96), (57.4 + hem * .3, 114, 1), (42.6 - hem * .3, 114, 1), (44.6, 96)]) & ins
        s.part(o, WHITE if ten == 'lao-gia' else BLUE if ten == 'kiem-khach' else U if ten in MA_TU else CREAM, None, base=.68 if ten not in MA_TU else .5)
        for sg in (-1, 1):
            e = s.stroke([(49 + sg * 2.4 + L * .6, 78 + b), (49 + sg * 5, 96), (49 + sg * (7.6 + hem * .3), 113)], 3 if ten == 'lao-gia' else 1.8) & ins
            s.part(e, T, None, base=.55) if ten != 'thieu-nien' else s.fill(e, '#3f6a5c')
        if ten == 'lao-gia':
            for pts in ([(45, 108), (47.6, 101), (49.4, 105), (51.6, 98), (54, 107)], [(46, 110), (53, 110)]):
                s.fill(s.stroke(pts, .9) & o, '#8f868d')
    if ten == 'thieu-nien':
        band = [(35, 1), (43, 1), (51, 1), (59, 1)] if sau else [(34.6, 1), (56.4, 1)]
        for x0, _ in band:
            s.fill((s.stroke([(x0 - 1, 107.5), (x0 + 1.5, 104.4), (x0 + 4, 106), (x0 + 3, 107.6), (x0 + 1.6, 106.6)], .9) | s.stroke([(x0 + 4, 107.5), (x0 + 7, 107.7)], .9)) & erode(ins), '#dcebd2')
    else:
        yb = s.stroke([(lx - 2, 109.4), (49, 111.6), (rx + 2, 109.4)], 3) & ins
        if sau or ten != 'lao-gia':
            s.part(yb, T, None, base=.62)
    if ten == 'long-toc':
        h2.set_ao(s, ins, sau)
    if ten in HOA:
        for fx, fy in ((38.4, 100), (60, 100), (42, 95), (56.4, 95)) + (((49, 101),) if sau else ()):
            s.dots([(fx - 1, fy), (fx + 1, fy), (fx, fy - 1), (fx, fy + 1)], HOA[ten][0])
            s.dots([(fx, fy)], HOA[ten][1])
    s.fill(skirt & ~ins, OUT)
    # thân áo
    torso = s.poly(B((43, 53), (49, 52.4), (55, 53), (61, 56.4), (62, 63), (58.6, 76, 1), (39.4, 76, 1), (36, 63), (37, 56.4)))
    s.part(torso, C, OUT, base=.62, folds=[(s.stroke(B((42, 66), (45, 73)), 1.3), -.2, .7), (s.stroke(B((56, 66), (53, 73)), 1.3), -.2, .7)] + ([(s.stroke(B((49, 58), (49, 74)), 1.2), -.2, .7)] if sau else []))
    if not sau:  # cổ áo chéo
        s.part(s.poly(B((44.6, 47), (53.4, 47), (53.4, 54), (49, 59), (44.6, 54))), SKIN[:3], None, base=.38)
        for q, c, w in (([(53.6, 52.4), (51.4, 57), (49, 61)], U, 2.6), ([(44.4, 52.4), (48, 58.4), (51, 63)], U, 2.6), ([(55.6, 52.6), (53.4, 58), (50.6, 63)], T, 3.2), ([(42.4, 52.6), (47, 60.6), (55, 74)], T, 3.4)):
            s.part(s.stroke(B(*q), w) & torso, c, None, base=.68)
    else:
        s.part(s.stroke(B((42, 53.6), (49, 55.4), (56, 53.6)), 3) & torso, T, None, base=.6)
    s.fill(torso & ~erode(torso), OUT)
    # đai
    D, dai = DAI[ten]
    s.part(s.poly([(40 + L * .6, 72.4 + b), (58 + L * .6, 72.4 + b), (58.4 + L * .6, 79 + b), (39.6 + L * .6, 79 + b)], False), D, OUT, base=.55)
    if ten == 'kiem-khach':
        s.fill(s.stroke([(41 + L * .6, 75.8 + b), (57 + L * .6, 75.8 + b)], 1.1), '#dc6a60')
    if ten == 'thieu-nien' and not sau:
        s.part(s.poly([(46.4 + L * .6, 72.4 + b), (51.6 + L * .6, 72.4 + b), (51.6 + L * .6, 79 + b), (46.4 + L * .6, 79 + b)], False), LEATHER, '#4a2c1d', base=.85)
        s.fill(s.stroke([(42, 79 + b), (42 + hem * .1, 84 + b)], .9), '#d8c27a')
        s.part(s.ell(42.5, 86.6 + b, 2.6, 2.6), nv.ramp('#4fa28a', '#8fdcbc', '#d8fbe6'), '#24564c', round_=1.2)
        s.fill(s.stroke([(42.5, 89.6 + b), (42.5 - sway * .3, 94 + b)], 1.6, .8), '#c8553d')
    for x0, ln in ((47.2, 16), (50.8, 13)) if not sau else ((47, 14), (51, 17)):
        s.part(s.poly([(x0 - 1.8 + L * .6, 78.4 + b), (x0 + 1.8 + L * .6, 78.4 + b), (x0 + 2 + hem * .2, 78 + ln + b), (x0 - 1.6 + hem * .2, 79 + ln + b)], False), dai, OUT, base=.5)
    if ten in MA_TU:
        if sau:
            if ten == 'nam-ma-tu':
                n3.xuong_song(s, b, L)
        else:
            n3.lop_truoc(s, ten, b, L)
    if sau:
        s.part(s.ell(49 + L * .6, 76 + b, 3.4, 2.8), dai, OUT, base=.7, round_=1.4)
    if sau:
        for q in hai_tay:
            if not khuat(q[0]):
                canh_tay(*q)
        if ten == 'long-toc':
            h2.giap_vai(s, L, b)
            h2.duoi_rong(s, b, sway, True)
        if ten in MA_TU:
            n3.lop_vai(s, ten, b, L, True)
            n3.lop_lung(s, ten, b, L, sway, hem)
    (dau_sau if sau else dau_truoc)(s, ten, X, B, sway, blink, toc, line)
    if sau and ten == 'ho-ly':
        h2.duoi_cao(s, b, sway, True)
    if not sau:
        for q in hai_tay:
            if not khuat(q[0]):
                canh_tay(*q)
        if ten == 'long-toc':
            h2.giap_vai(s, L, b)
        if ten in MA_TU:
            n3.lop_vai(s, ten, b, L, False)
    s.outline(OUT)
    return s


DUOI = {'ho-ly': h2.duoi_cao, 'long-toc': h2.duoi_rong}


def dau_truoc(s, ten, X, B, sway, blink, toc, line):
    nu, gia = ten in NU, ten == 'lao-gia'
    for x in (37.6, 60.4):
        s.part(s.ell(*X((x, 44.6))[0], 2.2, 3.4), SKIN, '#8a5846', base=.6, round_=1.2)
    face = s.poly(X((39.4, 32), (58.6, 32), (60, 41), (58.4, 47.4), (53.6, 52), (49, 53.6), (44.4, 52), (39.6, 47.4), (38, 41)))
    s.part(face, SKIN, '#8a5846', base=.84, vol=1.1)
    mau, vien, may = MAT[ten]
    for g in (-1, 1):
        ex = 49 + g * 5.4
        if blink:
            s.fill(s.stroke(X((ex - 2.4, 44.4), (ex, 45.4), (ex + 2.4, 44.4)), 1.1), vien)
        else:
            y1 = 45.4 if gia else 47
            s.fill(s.poly(X((ex - 2.4, 41.8), (ex + 2.4, 41.8), (ex + 2, y1), (ex - 2, y1)), False), '#f7efe6')
            s.fill(s.poly(X((ex - 1.5, 41.8), (ex + 1.5, 41.8), (ex + 1.5, y1), (ex - 1.5, y1)), False), mau)
            s.fill(s.poly(X((ex - .9, 43), (ex + 1, 43), (ex + 1, y1 - 1), (ex - .9, y1 - 1)), False), '#1b1d26')
            s.dots(X((ex - 1, 42.8)), '#eefaff')
            s.fill(s.stroke(X((ex - 2.8, 42.2 if g > 0 else 43 if nu else 42.2), (ex, 41.2), (ex + 2.8, 43 if nu and g > 0 else 42.2)), 1.15), vien)
        if not gia:
            s.fill(s.stroke(X((ex - g * 2.6, 39.2), (ex, 38.2), (ex + g * 3, 38)), 1 if nu else 1.5), may)
    s.dots(X((49, 48)), '#d09a78')
    if nu:
        s.dots(X((48, 50.6), (49, 50.8), (50, 50.6)), '#c4454a')
        s.dots(X((42, 48.4), (43, 48.6), (55, 48.6), (56, 48.4)), '#eeb092')
    elif not gia:
        s.fill(s.stroke(X((47.6, 50.8), (50.4, 50.8)), .9), '#a5624e')
    if gia:
        bd = s.poly(X((40.6, 47), (45, 49), (49, 48.6), (53, 49), (57.4, 47), (57, 55)) + B((55 - sway * .2, 65), (51 - sway * .5, 76, 1), (48 - sway * .4, 72), (45.4 - sway * .3, 75, 1), (43 - sway * .1, 64)) + X((41, 55)))
        s.part(bd, SILVER, line, base=.74, folds=[(s.stroke(X((46, 54), (47, 70)), 1), -.24, .5), (s.stroke(X((52, 54), (51.4, 70)), 1), -.22, .5)])
        s.fill(s.stroke(X((49, 48.8), (45, 49.4), (42.4, 53), (42, 58)), 2, 1), '#fbf8f2')
        s.fill(s.stroke(X((49, 48.8), (53, 49.4), (55.6, 53), (56, 58)), 2, 1), '#fbf8f2')
        s.dots(X((48, 51), (49, 51), (50, 51)), '#a86a58')
        for g in (-1, 1):
            s.fill(s.stroke(X((49 + g * 2.6, 39.6), (49 + g * 6, 38.4), (49 + g * 9.4, 41), (49 + g * 10, 45.6)), 2, 1), '#fbf8f2')
    if ten == 'nu-ma-tu':
        s.dots(X((49, 34), (49, 35), (49, 36), (48, 35), (50, 35)), '#e6e2e6')
    if ten == 'ho-ly':  # hoa điền giữa trán
        s.dots(X((49, 35), (49, 36), (49, 34), (48, 35), (50, 35)), '#d8455a')
    if ten == 'long-toc':  # vảy ở má
        for g in (-1, 1):
            s.dots(X((49 + g * 8, 47.6), (49 + g * 7, 48.6), (49 + g * 9, 49), (49 + g * 6, 50)), '#4b9fae')
    y1 = 52 if not (nu or gia) else 56
    cap = s.poly(X((49, 20.6), (57.4, 22.6), (63.6, 28.6), (66, 37), (65.4, 46), (62.6, y1, 1), (61, 44), (59.6, 37), (56, 33), (51.4, 30.4), (49, 29.6, 1), (46.6, 30.4), (42, 33), (38.4, 37), (37, 44), (35.4, y1, 1), (32.6, 46), (32, 37), (34.4, 28.6), (40.6, 22.6)))
    s.part(cap, toc, line, base=.52 if ten not in ('lao-gia', 'ho-ly') else .64, folds=[(s.stroke(X((47.6, 22), (41, 28), (35.4, 40)), 1, 1.6), -.28, .55), (s.stroke(X((50.4, 22), (57, 28), (62.6, 40)), 1, 1.6), -.28, .55), (s.stroke(X((45, 24), (38.6, 30), (34.6, 38)), 2, 1), .2, .8),
                                                              (s.stroke(X((54, 24), (60, 30), (64, 38)), 2, 1), .2, .8), (s.stroke(X((49, 21), (49, 29)), 1), -.3, .5)])
    # mái và lọn hai bên
    if not gia:
        for g, (a, c, d) in ((-1, ((47.4, 28), (43.6, 32), (42.6, 38))), (1, ((50.6, 28), (54.4, 32), (55.6, 37)))):
            s.part(s.stroke(X(a, c, d), 3.6, 1), toc, None, base=.5)
            s.fill(s.stroke(X((a[0] - g * .6, a[1] + 2.4), (c[0] - g * 1.8, c[1] + 1), (d[0] - g * .4, d[1] + .6)), .9), line)
        if nu:
            s.part(s.stroke(X((48.6, 27), (48.4, 32), (50, 36.4)), 2.8, 1), toc, None, base=.46)
    for g in (-1, 1):
        ln = 62 if nu or gia else 52
        s.part(s.stroke(X((49 + g * 13, 36), (49 + g * 13.6, 46), (49 + g * 12.6, ln)), 3.4, 1.2), toc, None, base=.52 if not gia else .72)
        s.fill(s.stroke(X((49 + g * 11.2, 38), (49 + g * 11.8, 46), (49 + g * 11.4, ln - 1)), .9), line)
    bui_toc(s, ten, X, toc, line, 0, sway)


def bui_toc(s, ten, X, toc, line, sau, sway):
    if ten in MA_TU:
        return n3.tram(s, X, sau, ten == 'nu-ma-tu')
    if ten in DUOI:
        return h2.dinh_dau(s, ten, X, sau)
    nu, gia = ten in NU, ten == 'lao-gia'
    dy = -1 if gia else 0
    if nu:
        for g in (-1, 1):  # dây lụa đỏ
            q = X((54, 22), (58.6 + g, 26), (60 + g * 1.8 - sway * .4, 32 + g), (59.4 + g * 2.4 - sway, 38 + g * 3)) if not sau else X((49 + g * 3, 23), (49 + g * 5 - sway * .3, 34), (49 + g * 5 - sway, 48))
            s.fill(s.stroke(q, 2.4, 1.4), '#5e1a24')
            s.fill(s.stroke(q, 1.1, .8), '#dc6a60')
    else:
        s.fill(s.stroke(X((36, 18.6 + dy), (62, 18.6 + dy)), 2.8), line)
        s.fill(s.stroke(X((36.6, 18.6 + dy), (61.4, 18.6 + dy)), 1.1), '#8fdcbc' if gia else '#c98a4a')
    bun = s.poly(X((42.4, 21.6 + dy), (41.6, 16.6 + dy), (45, 13 + dy), (53, 13 + dy), (56.4, 16.6 + dy), (55.6, 21.6 + dy), (49, 23.8 + dy)))
    s.part(bun, toc, line if gia else OUT, base=.55 if not gia else .68, folds=[(s.stroke(X((44, 18.8 + dy), (49, 15.4 + dy), (54, 18.8 + dy)), 1), -.3, .5), (s.stroke(X((46, 15.4 + dy), (51, 14.6 + dy)), 1.4), .2, .6)])
    s.fill(s.stroke(X((43, 22 + dy), (49, 23.8 + dy), (55, 22 + dy)), 1.8), '#b83c43' if nu else '#5b5766' if gia else '#4f9a82')
    if nu:
        g = 1 if sau else -1
        s.part(s.ell(*X((49 + g * 7.6, 19.6))[0], 3.3, 3.3), CRIM, OUT, base=.75, round_=1.4)
        s.dots(X((49 + g * 7.6, 19.6)), '#fbeaa0')
        s.fill(s.stroke(X((49 + g * 10, 18.4), (49 + g * 14.6, 16)), 2.6), OUT)
        s.fill(s.stroke(X((49 + g * 10, 18.4), (49 + g * 14, 16.2)), 1), '#e2e7ee')


def dau_sau(s, ten, X, B, sway, blink, toc, line):
    nu, gia = ten in NU, ten == 'lao-gia'
    s.part(s.poly(X((44, 46), (54, 46), (54, 56), (44, 56))), SKIN[:3], None, base=.3)
    for x in (34, 64):
        s.part(s.ell(*X((x, 44.6))[0], 2, 3.2), SKIN, '#8a5846', base=.5, round_=1.2)
    if ten in TOC_XOA:  # tóc xoã phủ lưng
        y1 = {'kiem-khach': 94, 'ho-ly': 80, 'nam-ma-tu': 80, 'nu-ma-tu': 88}.get(ten, 92)
        pts = X((33, 34), (65, 34), (66.4, 48)) + B((64.4 - sway * .3, 62), (62 - sway, 78), (60 - sway * 1.4, y1 - 3, 1), (56 - sway * 1.2, y1 - 9), (52.6 - sway * 1.5, y1, 1), (49 - sway * 1.2, y1 - 8), (45 - sway * 1.5, y1 - 1, 1), (42 - sway * 1.2, y1 - 9), (38 - sway * 1.4, y1 - 4, 1), (36 - sway, 78), (33.6 - sway * .3, 62)) + X((31.6, 48))
        fd = [(s.stroke(X((49 + d * .6, 40)) + B((49 + d - sway * .4, 62), (49 + d * .9 - sway * 1.2, y1 - 9)), 1.3), a, .6) for d, a in ((-11, -.28), (-5, -.26), (0, -.3), (6, -.26), (11.6, -.26), (-8, .16), (3, .16), (9, .14))]
        s.part(s.poly(pts), toc, line, base=.5 if ten in ('kiem-khach', *MA_TU) else .64 if gia else .6, folds=fd)
    elif ten == 'thieu-nien':  # đuôi tóc buộc
        s.part(s.poly(X((44, 46), (54, 46)) + B((54.6, 56), (52.6 - sway * .8, 66), (49.6 - sway * 1.6, 73, 1), (46.4 - sway * .8, 66), (43.6, 56))), toc, OUT, base=.48, folds=[(s.stroke(X((49, 48)) + B((49 - sway, 66)), 1.2), -.26, .6)])
        s.fill(s.stroke(X((44.6, 53), (49, 54.4), (53.4, 53)), 1.8), '#4f9a82')
    cap = s.poly(X((49, 20.6), (57.4, 22.6), (63.6, 28.6), (66, 37), (65.2, 45), (62.4, 51), (57, 54.4, 1), (54, 52.4), (49, 55, 1), (45, 52.4), (41, 54.4, 1), (35.6, 51), (32.8, 45), (32, 37), (34.4, 28.6), (40.6, 22.6)))
    fd = [(s.stroke(X((49 + d * .25, 23), (49 + d * .9, 32), (49 + d, 50)), 1, 1.5), a, .55) for d, a in ((-13, -.26), (-7, -.28), (0, -.28), (7.6, -.28), (13.4, -.24), (-10, .18), (4, .16), (10.6, .16))]
    if ten in TOC_XOA:
        m = cap & ~s.poly(X((30, 47), (68, 47), (68, 60), (30, 60)), False)
        s.part(m, toc, None, base=.54 if ten in ('kiem-khach', *MA_TU) else .68 if gia else .66, folds=fd)
        s.fill(cap & ~erode(cap) & ~s.poly(X((36, 44), (62, 44), (62, 60), (36, 60)), False), line)
    else:
        s.part(cap, toc, OUT, base=.54, folds=fd)
    bui_toc(s, ten, X, toc, line, 1, sway)


def dau_duoc(sau, bob=0., lean=0., tay=(17, 3, 3), vk=(70, 72), xf=NO, dai=28, rong=21, **_):
    """Đầu đuốc (hay đầu vũ khí dài dai) trong khung hình, và có bị người che không."""
    s = Sprite(1, 1, OX, OY)
    s.xf = xf
    h = loe(sau, tay, vk[0], rong)
    x, y = chieu(sau, *h)
    goc, co = huong_vk(sau, *ngang_len(sau, tay, vk))
    d = max(12, dai * co)
    return s.tp(x + lean * .5 + math.cos(math.radians(goc)) * d, y + bob + math.sin(math.radians(goc)) * d), h[1] > 5 if sau else h[1] < -9
