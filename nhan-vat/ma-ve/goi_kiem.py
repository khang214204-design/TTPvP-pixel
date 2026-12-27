"""Clip thử ba kiểu gọi và thu phi kiếm. python3 goi_kiem.py <kiểu 1|2|3> <tệp ra> [ảnh nền] ; có biến môi trường ANH thì lưu thêm vài khung."""
import math
import os
import random
import subprocess
import sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
import di_map
import phi_kiem as pk
import tuy_bien as tb

W, H, S, FP = 480, 270, 3, 30
CX, CY = 208, 190  # chỗ đứng trên màn hình lúc đầu
LAM, SANG, VANG = (110, 205, 255), (225, 247, 255), (255, 226, 150)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
KIEM = pk.kiem('ngang', 0).crop((24, 126, 184, 166))  # tâm lưỡi (104,146) nằm ở (80,20)
DOC = pk.kiem('xuong', 0).crop((84, 100, 124, 176))
muot = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u)))
doan = lambda t, a, b: min(1, max(0, (t - a) / (b - a)))
tron = lambda a, b, u: a + (b - a) * u


def dang(ten):
    """Các tư thế dùng thêm, vẽ một lần."""
    d, o = dict(toc_mau='huyen', mieng='') | di_map.NGUOI[ten], {}
    N = lambda **q: tb.ve_ngang(d, dict(co_vk=False, ang=0) | q).image()
    T = lambda sau=False, **q: tb.ve(d, sau, dict(vk=None) | q).image()
    dung = di_map.bang('xuong')['dung']
    o['dung'] = [T(**q) for q in dung]
    o['an'] = [T(tay=(8, -13, 6), phu=(5, 13, 24 + i), sway=2 + i * 2, hem=1 + i, bob=0) for i in range(2)]
    o['chi'] = [T(tay=(9, -10, 6), phu=(17, 4, 44 + i * 2), sway=1 + i * 2, hem=1 + i, bob=0) for i in range(2)]
    o['hai'] = [T(tay=(4.6, 13, 20 + i), phu=(4.6, 13, 24 + i), sway=(-3, 3)[i], hem=2.4 + i * 1.6, bob=0) for i in range(2)]
    nh = dict(hem=4.6, feet=(-4, -7, 6, -3), bob=0)
    o['nhay-ngang'] = [N(near=(34, 64), nel=(36, 60), far=(69, 58), fel=(62, 64), lean=2, sway=8, **nh)]
    f2 = dict(tay=(20, -4, 16), phu=(20, -4, 16), hem=4, feet=(-2, -6, 2, -3), sway=5)
    o['nhay-xuong'], o['nhay-len'] = [T(**f2)], [T(True, **f2)]
    o['dap'] = [N(near=(36, 74), nel=(35, 66), far=(68, 78), fel=(62, 72), lean=3, sway=6, hem=5, bob=b, feet=(-6, 0, 7, 0)) for b in (7, 5, 2)]
    o['ha'] = [T(tay=(20, 2, 12), phu=(16, 8, 4), hem=4, bob=b, feet=(-3, 0, 3, 0), sway=2) for b in (7, 4, 1)]
    o['bay'] = [tb.ve_ngang(d, q).image() for q in pk.the('ngang')]
    return o


class Man:
    """Một khung hình: nền, đồ dưới đất, sau người, người, trước người, rồi cộng ánh sáng."""

    def __init__(s, nen, rung=(0, 0)):
        s.im = nen.copy()
        s.sang = Image.new('RGB', (W, H))
        s.ds = ImageDraw.Draw(s.sang)
        s.d = ImageDraw.Draw(s.im)
        s.rung = rung

    def dan(s, f, x, y):
        s.im.paste(f, (round(x), round(y)), f)

    def nguoi(s, f, x, y, lat=False):
        if lat:
            f = f.transpose(Image.FLIP_LEFT_RIGHT)
        s.dan(f, x - 104, y - 144)

    def bong(s, x, y, k=1., mo=1.):
        q = Image.new('RGBA', (W, H))
        d = ImageDraw.Draw(q)
        d.ellipse((x - 30 * k, y - 9 * k, x + 30 * k, y + 9 * k), fill=(20, 24, 34, int(80 * mo)))
        d.ellipse((x - 21 * k, y - 6 * k, x + 21 * k, y + 6 * k), fill=(20, 24, 34, int(120 * mo)))
        s.dan(q, 0, 0)

    def kiem(s, x, y, goc=0., k=1., ngan=1., trang=0., goc_hinh=None):
        """Kiếm nằm theo góc màn hình, k là cỡ, ngan là độ ngắn lại vì xoay về phía người xem, trang là độ loá."""
        f = goc_hinh or KIEM
        w, h = max(3, round(f.width * k * max(.16, ngan))), max(3, round(f.height * k))
        f = f.resize((w, h), Image.NEAREST if k > .75 else Image.BOX)
        if goc:
            f = f.rotate(-goc, Image.NEAREST, expand=True)
        a = f.getchannel('A').point(lambda v: 255 if v > 110 else 0)
        if trang:
            f = Image.blend(f.convert('RGB'), Image.new('RGB', f.size, SANG), min(1, trang))
        o = (round(x - f.width / 2), round(y - f.height / 2))
        s.im.paste(f.convert('RGB'), o, a)
        s.sang.paste(tuple(int(v * (.06 + .7 * min(1, trang))) for v in LAM), o, a)

    def bong_kiem(s, x, y, goc, k, do, ngan=1., mau=LAM):
        """Kiếm bằng ánh sáng: thân trắng, viền lam."""
        c, q = math.cos(math.radians(goc)), math.sin(math.radians(goc))
        L = 52 * k * ngan
        P = lambda t, n: (x + c * L * t - q * n * k, y + q * L * t + c * n * k)
        m = tuple(int(v * do) for v in mau)
        s.ds.polygon([P(-1, -1.4), P(-.5, -1.8), P(-.48, -5), P(-.36, -5), P(-.36, -3), P(.7, -3), P(1, 0), P(.7, 3), P(-.36, 3), P(-.36, 5), P(-.48, 5), P(-.5, 1.8), P(-1, 1.4)], fill=m)
        s.ds.line([P(-.9, 0), P(.9, 0)], fill=tuple(int(v * do) for v in SANG), width=max(1, round(2 * k)))

    def vet(s, P, mau=LAM, day=4., do=1.):
        for i in range(1, len(P)):
            u = i / len(P)
            s.ds.line((*P[i - 1], *P[i]), fill=tuple(int(v * u * do) for v in mau), width=max(1, round(day * u)))

    def vong(s, x, y, r, do, day=2, mau=SANG, det=.42):
        if do > 0 and r > 1:
            s.ds.ellipse((x - r, y - r * det, x + r, y + r * det), outline=tuple(int(v * do) for v in mau), width=max(1, round(day)))

    def loe(s, x, y, r, do, mau=SANG):
        for k, v in ((1, .3), (.66, .55), (.36, 1)):
            s.ds.ellipse((x - r * k, y - r * k, x + r * k, y + r * k), fill=tuple(int(c * v * do) for c in mau))
        s.ds.line((x - r * 2.6, y, x + r * 2.6, y), fill=tuple(int(c * do) for c in mau))
        s.ds.line((x, y - r * 1.8, x, y + r * 1.8), fill=tuple(int(c * do) for c in mau))

    def hat(s, ds, t):
        """ds: (sinh lúc, sống bao lâu, x, y, vx, vy, trọng lực, màu, cỡ, sáng)"""
        for t0, dai, x, y, vx, vy, g, mau, co, sg in ds:
            u = (t - t0) / dai
            if 0 <= u < 1:
                a = t - t0
                px, py, c = x + vx * a, y + vy * a + g * a * a / 2, co * (1 - u * .6)
                if sg:
                    s.ds.rectangle((px, py, px + max(0, c - 1), py + max(0, c - 1)), fill=tuple(int(v * (1 - u)) for v in mau))
                else:
                    q = Image.new('RGBA', (int(c * 2) + 2,) * 2)
                    ImageDraw.Draw(q).ellipse((0, 0, c * 2, c * 2), fill=(*mau, int(190 * (1 - u))))
                    s.dan(q, px - c, py - c)

    def xong(s, toi=0.):
        if toi:  # trời sầm lại một chút cho ánh kiếm nổi lên
            s.im = Image.blend(s.im, Image.new('RGB', (W, H), (12, 20, 44)), toi)
        mo = s.sang.resize((W // 4, H // 4), Image.BOX).filter(ImageFilter.GaussianBlur(2.4)).resize((W, H), Image.BILINEAR)
        im = ImageChops.add(ImageChops.add(s.im, mo), s.sang)
        return ImageChops.offset(im, *s.rung) if any(s.rung) else im


def no(rd, t0, x, y, n, v, mau=SANG, g=0., dai=.5, det=.45, sang=True, co=2, len_=0.):
    o = []
    for _ in range(n):
        a, k = rd.uniform(0, math.tau), rd.uniform(.35, 1)
        o.append((t0 + rd.uniform(0, .05), dai * rd.uniform(.6, 1.2), x, y, math.cos(a) * v * k, math.sin(a) * v * k * det - len_ * rd.uniform(.4, 1), g, mau, co + rd.random(), sang))
    return o


BUI = (196, 168, 124)
bay = lambda t: 34 + 2 * math.sin(t * 3.2)


def kieu1(D, rd):
    """Kiếm nhỏ bay ra từ tay áo, lượn quanh người rồi lớn dần. Thu: nhảy xuống, kiếm nhỏ lại, lượn một vòng, chui vào tay áo."""
    tay = (CX + 13, CY - 55)
    hat = no(rd, .22, *tay, 16, 90, dai=.4) + no(rd, 1.36, CX, CY - 24, 26, 170, dai=.5) + no(rd, 1.36, CX, CY, 12, 90, BUI, 0, .5, sang=False, co=3)
    X2 = CX + 90
    hat += no(rd, 4.3, X2 + 13, CY - 55, 20, 100, dai=.45) + no(rd, 3.32, X2, CY, 10, 70, BUI, 0, .45, sang=False, co=3)

    def quy_dao(u, x0, vao):  # vị trí trên vòng lượn quanh người; u 0..1
        a = math.pi / 2 + (1 - u if vao else -u) * math.tau * 1.6  # vòng nào cũng qua ngay dưới chân, mũi kiếm hướng phải
        r = tron(16, 62, muot(u * 2.2)) if vao else tron(62, 6, muot((u - .4) / .6))
        y = tron(CY - 56, CY - 43, muot(u)) if vao else tron(CY - 53, CY - 56, u) + math.sin(u * math.pi) * 24
        x0 += 0 if vao else 13 * muot(u)
        return x0 + math.cos(a) * r, y + math.sin(a) * r * .34, a, r

    def luon(M, u, x0, vao, truoc):
        x, y, a, r = quy_dao(u, x0, vao)
        if (math.sin(a) > 0) != truoc:
            return
        x2, y2, *_ = quy_dao(min(1, u + .012), x0, vao)
        g = math.degrees(math.atan2(y2 - y, x2 - x))
        k = tron(.26, 1, muot(u * 1.1)) if vao else tron(1, .22, muot(u))
        M.kiem(x, y, g, k, .35 + .65 * abs(math.sin(a)), .55 * (1 - u) if vao else .15 + u * .7)

    def ve(t, M):
        x = CX + 90 * muot(doan(t, 1.75, 2.75))
        if t < 1.3:
            f = D['dung'][0] if t < .12 else D['an'][int(t * 9) % 2] if t < 1.02 else D['nhay-ngang'][0]
            nh = math.sin(doan(t, 1.02, 1.36) * math.pi * .72) * 46
            M.bong(CX, CY, 1 - nh / 160)
            u = doan(t, .22, 1.2)
            if u > 0:
                M.vet([quy_dao(max(0, u - .22 + i * .02), CX, True)[:2] for i in range(12)], day=5)
                luon(M, u, CX, True, False)
            if t >= 1.2:
                M.kiem(CX, CY - 22, 0, 1, 1, .5)
            M.nguoi(f, CX, CY - nh)
            if u > 0 and t < 1.2:
                luon(M, u, CX, True, True)
            M.loe(*tay, 7, max(0, 1 - abs(t - .25) / .16))
        elif t < 3.0:
            v = t - 1.36
            cao = tron(22, bay(t), muot(doan(t, 1.5, 1.8))) - (9 * math.exp(-v * 7) * math.cos(v * 22) if v > 0 else 0)
            M.bong(x, CY, .86)
            tru = 14 * (1 - doan(t, 1.3, 1.36))
            if 1.8 < t < 2.8:
                M.vet([(x - 150 + i * 12, CY - cao + 2 + math.sin(i + t * 20)) for i in range(9)], day=4, do=.8)
            M.kiem(x, CY - cao + 2, 0, 1, 1, max(0, .7 - v * 2))
            M.nguoi(D['dap'][min(2, int(max(0, v) * 14))] if v < .2 else D['bay'][int(t * 8) % 8], x, CY - cao - tru)
            M.vong(x, CY - 20, 160 * doan(t, 1.36, 1.7), 1 - doan(t, 1.36, 1.7), 3)
        else:
            v = doan(t, 3.0, 3.34)
            nh = tron(34, 0, v) + math.sin(v * math.pi) * 30
            M.bong(X2, CY, 1 - nh / 160)
            xoay = [('nhay-ngang', False), ('nhay-len', False), ('nhay-ngang', True), ('nhay-xuong', False)][min(3, int(v * 4))]
            u = doan(t, 3.1, 4.3)
            if 0 < u < 1:
                M.vet([quy_dao(max(0, u - .2 + i * .018), X2, False)[:2] for i in range(12)], day=5)
                luon(M, u, X2, False, False)
            elif u == 0:
                M.kiem(X2, CY - 30, 0)
            f, lat = (D[xoay[0]][0], xoay[1]) if v < 1 else (D['ha'][min(2, int((t - 3.34) * 11))], False) if t < 3.6 else (D['an'][int(t * 9) % 2], False) if t < 4.45 else (D['dung'][int(t * 6) % 6], False)
            M.nguoi(f, X2, CY - nh, lat)
            if 0 < u < 1:
                luon(M, u, X2, False, True)
            M.loe(X2 + 13, CY - 55, 8, max(0, 1 - abs(t - 4.32) / .18))
            M.vong(X2, CY, 60 * doan(t, 3.34, 3.6), .7 * (1 - doan(t, 3.34, 3.6)), 2, (150, 170, 190))
        M.hat(hat, t)
        return 0
    return ve, 5.0


def kieu2(D, rd):
    """Chỉ tay lên trời, kiếm rơi thẳng xuống cắm vào đất rồi bật ngang ra dưới chân. Thu: kiếm vút thẳng lên trời."""
    CAM, X2 = (CX + 48, CY - 28), CX + 90
    dat = (CX + 48, CY + 4)
    hat = no(rd, .62, *dat, 34, 230, dai=.5) + no(rd, .62, *dat, 22, 130, BUI, 160, .6, sang=False, co=4, len_=70) + no(rd, 1.5, CX, CY - 22, 22, 170) + no(rd, 1.02, *dat, 14, 100, BUI, 200, .5, sang=False, co=3, len_=80)
    hat += no(rd, 3.5, X2 + 36, CY - 34, 26, 170) + no(rd, 3.34, X2, CY, 10, 70, BUI, 0, .45, sang=False, co=3)
    for i in range(26):
        hat.append((3.6 + rd.random() * .5, .9, X2 + 36 + rd.uniform(-44, 44), CY - rd.uniform(60, 170), rd.uniform(-6, 6), rd.uniform(24, 60), 0, SANG if i % 2 else LAM, 2, True))

    def ve(t, M):
        toi = .34 * muot(doan(t, .1, .4)) * (1 - muot(doan(t, .7, 1.2))) + .24 * muot(doan(t, 3.35, 3.5)) * (1 - muot(doan(t, 3.8, 4.3)))
        x = CX + 90 * muot(doan(t, 1.9, 2.8))
        if t < 1.5:
            nh = math.sin(doan(t, 1.14, 1.5) * math.pi * .74) * 48
            M.bong(CX, CY, 1 - nh / 160)
            if .3 < t < .62:  # vệt rơi
                u = (doan(t, .3, .62)) ** 2
                y = tron(-60, CAM[1], u)
                M.ds.rectangle((CAM[0] - 7, 0, CAM[0] + 7, max(0, y)), fill=tuple(int(v * .4) for v in LAM))
                M.ds.rectangle((CAM[0] - 2, 0, CAM[0] + 2, max(0, y)), fill=SANG)
                M.kiem(*(CAM[0], y), 90, 1, 1, .8)
            if t < .62:
                k = muot(doan(t, .1, .6))
                M.vong(*dat, 34 * k, .8 * k, 2, LAM)
                M.vong(*dat, 34 * (1.6 - .6 * k), .5 * k, 1)
            f = D['dung'][0] if t < .1 else D['chi'][int(t * 10) % 2] if t < .62 else D['an'][int(t * 9) % 2] if t < 1.14 else D['nhay-ngang'][0]
            M.nguoi(f, CX, CY - nh)
            if .62 <= t < 1.02:  # cắm xuống đất, rung bần bật
                a = math.exp(-(t - .62) * 7)
                M.ds.rectangle((CAM[0] - 12 * a, 0, CAM[0] + 12 * a, CY), fill=tuple(int(v * a * .8) for v in LAM))
                M.bong(dat[0], dat[1], .55)
                f = KIEM.crop((0, 0, 128, 40))
                M.kiem(CAM[0] + math.sin(t * 90) * 3 * a, CAM[1] - 18, 90 + math.sin(t * 80) * 5 * a, 1, 1, .9 * a, f)
                for g in range(7):  # đất nứt sáng
                    b = g / 7 * math.tau + .3
                    L = 44 * muot(doan(t, .62, .72)) * (.6 + .4 * math.sin(g * 5))
                    P = [(dat[0] + math.cos(b + q * .16 * (-1) ** i) * L * i / 3, dat[1] + math.sin(b + q * .16 * (-1) ** i) * L * .42 * i / 3) for i, q in enumerate((0, 1, 1, 0))]
                    M.ds.line(P, fill=tuple(int(v * (1 - doan(t, .7, 1.1))) for v in SANG), width=2)
            elif 1.02 <= t < 1.5:  # nhổ lên, quay tít rồi nằm ngang dưới chân
                u = muot(doan(t, 1.02, 1.42))
                px, py = tron(CAM[0], CX, u), tron(CAM[1] - 18, CY - 22, u) - math.sin(u * math.pi) * 34
                g = 90 - 450 * u
                for i in range(5):
                    M.bong_kiem(px, py, g + 16 * (i + 1) * (1 - u * .8), 1.2, .5 - i * .09)
                M.kiem(px, py, g, 1, 1, .4)
            M.vong(*dat, 210 * doan(t, .62, .95), 1 - doan(t, .62, .95), 4)
            M.vong(*dat, 130 * doan(t, .66, 1.05), .8 - doan(t, .66, 1.05), 2, LAM)
        elif t < 3.0:
            v = t - 1.5
            cao = tron(22, bay(t), muot(doan(t, 1.65, 1.95))) - 9 * math.exp(-v * 7) * math.cos(v * 22)
            M.bong(x, CY, .86)
            if 1.95 < t < 2.85:
                M.vet([(x - 150 + i * 12, CY - cao + 2 + math.sin(i + t * 20)) for i in range(9)], day=4, do=.8)
            M.kiem(x, CY - cao + 2, 0, 1, 1, max(0, .7 - v * 2))
            M.nguoi(D['dap'][min(2, int(v * 14))] if v < .2 else D['bay'][int(t * 8) % 8], x, CY - cao)
            M.vong(x, CY - 20, 160 * doan(t, 1.5, 1.84), 1 - doan(t, 1.5, 1.84), 3)
        else:
            v = doan(t, 3.0, 3.34)
            nh = tron(34, 0, v) + math.sin(v * math.pi) * 26
            M.bong(X2, CY, 1 - nh / 160)
            if t < 3.5:  # kiếm dựng đứng, mũi chỉ lên trời
                u = muot(doan(t, 3.06, 3.4))
                M.kiem(X2 + 36 * u, CY - 32 - 46 * u, -90 * u, 1, 1, u * .9)
            else:
                u = doan(t, 3.5, 3.78)
                y = CY - 78 - 420 * u * u
                a = 1 - doan(t, 3.55, 4.1)
                M.ds.rectangle((X2 + 36 - 11 * a, 0, X2 + 36 + 11 * a, CY - 30), fill=tuple(int(q * a * .55) for q in LAM))
                M.ds.rectangle((X2 + 36 - 3 * a, 0, X2 + 36 + 3 * a, CY - 40), fill=tuple(int(q * a) for q in SANG))
                if u < 1:
                    M.kiem(X2 + 36, y, -90, 1, 1, .9)
            f = D['nhay-ngang'][0] if v < .5 else D['nhay-xuong'][0] if v < 1 else D['ha'][0] if t < 3.42 else D['chi'][int(t * 10) % 2] if t < 3.95 else D['dung'][int(t * 6) % 6]
            M.nguoi(f, X2, CY - nh)
            M.vong(X2 + 36, CY - 40, 120 * doan(t, 3.5, 3.8), 1 - doan(t, 3.5, 3.8), 3, SANG, .3)
        M.hat(hat, t)
        return toi
    r = lambda t: (round(math.sin(t * 95) * 5 * math.exp(-(t - .62) * 9)), round(math.cos(t * 80) * 4 * math.exp(-(t - .62) * 9))) if t > .62 else (0, 0)
    ve.rung = r
    return ve, 4.8


def kieu3(D, rd):
    """Kiếm trận sáng dưới chân, mười hai bóng kiếm bay vòng quanh rồi nhập thành một. Thu: kiếm tách thành mười hai bóng kiếm, bay toả ra rồi tan."""
    N, X2 = 12, CX + 90
    hat = no(rd, 1.34, CX, CY - 22, 44, 240, dai=.55) + no(rd, 1.34, CX, CY, 12, 90, BUI, 0, .5, sang=False, co=3)
    for i in range(34):
        a = rd.uniform(0, math.tau)
        hat.append((.15 + rd.random() * .8, .7, CX + math.cos(a) * 56, CY + math.sin(a) * 24, 0, -rd.uniform(40, 90), 0, SANG if i % 2 else LAM, 2, True))
    hat += no(rd, 3.36, X2, CY - 34, 40, 200, dai=.6)
    for i in range(N):  # mỗi bóng kiếm tan thành đốm sáng
        a = (i + .5) / N * math.tau
        hat += no(rd, 4.05, X2 + math.cos(a) * 135, CY - 40 + math.sin(a) * 78 - 26, 6, 40, dai=.6, det=1)

    def tran(M, x, y, t, do):
        q = t * 1.3
        M.vong(x, y, 62, do, 2, LAM)
        M.vong(x, y, 54, do * .7, 1)
        M.vong(x, y, 30, do * .8, 1, LAM)
        for k in (0, 1):  # hai hình vuông lồng nhau
            P = [(x + math.cos(q * (1 - 2 * k) + (j + k * .5) * math.pi / 2) * 54, y + math.sin(q * (1 - 2 * k) + (j + k * .5) * math.pi / 2) * 54 * .42) for j in range(5)]
            M.ds.line(P, fill=tuple(int(v * do * .8) for v in LAM))
        for j in range(8):  # tám vạch quẻ quanh vòng
            a = j / 8 * math.tau - q * .6
            for r in (36, 40, 44):
                M.ds.line([(x + math.cos(a + e) * r, y + math.sin(a + e) * r * .42) for e in (-.13, .13)], fill=tuple(int(v * do) for v in SANG))

    def ve(t, M):
        toi = .36 * muot(doan(t, .05, .35)) * (1 - muot(doan(t, 1.34, 1.7))) + .2 * muot(doan(t, 3.3, 3.4)) * (1 - muot(doan(t, 3.8, 4.3)))
        x = CX + 90 * muot(doan(t, 1.75, 2.75))
        if t < 1.34:
            nh = math.sin(doan(t, 1.0, 1.34) * math.pi * .72) * 48
            M.bong(CX, CY, 1 - nh / 160)
            tran(M, CX, CY, t, muot(doan(t, .05, .3)) * (1 - doan(t, 1.2, 1.34)))
            BK = []
            for i in range(N):
                a = i / N * math.tau + 5.2 * max(0, t - .3) ** 1.6
                moc, tu = muot(doan(t, .14 + i * .014, .42 + i * .014)), muot(doan(t, .98, 1.32))
                r = 58 * (1 - tu)
                bx, by = CX + math.cos(a) * r, CY + math.sin(a) * r * .42 - tron(4, 48, moc) + tu * 26
                BK.append((math.sin(a), bx, by, tron(-90, 0 if math.cos(a) < .2 else 180, tu * .98), moc))
            for sau in (True, False):
                for z, bx, by, g, do in sorted(BK):
                    if (z < 0) == sau and do > 0:
                        M.bong_kiem(bx, by, g, .62 + .14 * z, do * (1 if z >= 0 else .65))
                if sau:
                    f = D['dung'][0] if t < .08 else D['hai'][int(t * 9) % 2] if t < 1.0 else D['nhay-ngang'][0]
                    M.nguoi(f, CX, CY - nh)
        elif t < 3.0:
            v = t - 1.34
            cao = tron(22, bay(t), muot(doan(t, 1.5, 1.8))) - 9 * math.exp(-v * 7) * math.cos(v * 22)
            M.bong(x, CY, .86)
            if 1.8 < t < 2.8:
                M.vet([(x - 150 + i * 12, CY - cao + 2 + math.sin(i + t * 20)) for i in range(9)], day=4, do=.8)
            M.kiem(x, CY - cao + 2, 0, 1, 1, max(0, 1.2 - v * 2.6))
            M.nguoi(D['dap'][min(2, int(v * 14))] if v < .2 else D['bay'][int(t * 8) % 8], x, CY - cao)
            M.vong(x, CY - 20, 190 * doan(t, 1.34, 1.7), 1 - doan(t, 1.34, 1.7), 4)
            M.loe(x, CY - 20, 26, max(0, 1 - v * 6))
        else:
            v = doan(t, 3.0, 3.34)
            nh = tron(34, 0, v) + math.sin(v * math.pi) * 28
            M.bong(X2, CY, 1 - nh / 160)
            if t < 3.36:
                M.kiem(X2, CY - 32, 0, 1, 1, doan(t, 3.1, 3.36))
            f, lat = (D[('nhay-ngang', 'nhay-len', 'nhay-ngang', 'nhay-xuong')[min(3, int(v * 4))]][0], int(v * 4) == 2) if v < 1 else (D['ha'][min(2, int((t - 3.34) * 9))], False) if t < 3.66 else (D['dung'][int(t * 6) % 6], False)
            BK = []
            if 3.36 <= t < 4.15:
                u = 1 - (1 - doan(t, 3.36, 4.05)) ** 3
                for i in range(N):
                    a = (i + .5) / N * math.tau
                    BK.append((math.sin(a), X2 + math.cos(a) * 135 * u, CY - 40 + math.sin(a) * 78 * u - 26 * u, math.degrees(math.atan2(math.sin(a) * .6, math.cos(a))), 1 - doan(t, 3.8, 4.15)))
            for sau in (True, False):
                for z, bx, by, g, do in BK:
                    if (z < 0) == sau:
                        M.bong_kiem(bx, by, g, .7, do)
                if sau:
                    M.nguoi(f, X2, CY - nh, lat)
            M.loe(X2, CY - 34, 24, max(0, 1 - abs(t - 3.38) / .14))
            M.vong(X2, CY - 20, 180 * doan(t, 3.36, 3.75), .9 * (1 - doan(t, 3.36, 3.75)), 3)
        M.hat(hat, t)
        return toi
    return ve, 4.9


KIEU = {'1': (kieu1, 'kiem-tong', 'Kiểu 1: kiếm từ tay áo'), '2': (kieu2, 'huyet-sat', 'Kiểu 2: kiếm rơi từ trời'), '3': (kieu3, 'dao-mon', 'Kiểu 3: vạn kiếm hợp nhất')}

if __name__ == '__main__':
    so, ra, nen = sys.argv[1:4]
    ham, ai, ten = KIEU[so]
    NEN = Image.open(nen).convert('RGB').crop((1010, 790, 1010 + W, 790 + H))
    ve, dai = ham(dang(ai), random.Random(int(so)))
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W * S}x{H * S}', '-r', str(FP), '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p', ra], stdin=subprocess.PIPE)
    anh = []
    for cham in (1, 2):  # tốc độ thật, rồi chậm một nửa
        for i in range(int(dai * FP * cham)):
            t = i / FP / cham
            M = Man(NEN, getattr(ve, 'rung', lambda t: (0, 0))(t))
            im = M.xong(ve(t, M)).resize((W * S, H * S), 0)
            chu = ten + (' (chậm)' if cham == 2 else '') + ('' if t < 3 else ', lúc thu')
            ImageDraw.Draw(im).text((W * S // 2, 44), chu, font=F, fill='#fff', anchor='mm', stroke_width=5, stroke_fill='#2b2320')
            if cham == 1 and i % 6 == 0:
                anh.append(im.resize((W, H), Image.BOX))
            p.stdin.write(im.tobytes())
    p.stdin.close()
    assert p.wait() == 0
    T = Image.new('RGB', (W * 5, H * ((len(anh) + 4) // 5)))
    for i, im in enumerate(anh):
        T.paste(im, (i % 5 * W, i // 5 * H))
    T.save(ra[:-4] + '.png')
