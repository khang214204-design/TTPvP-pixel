"""Nền màn Tạo nhân vật bản 2: đồng cỏ trên núi, trời sáng, biển mây và núi đá xa. python3 nen_ngay.py <png>"""
import sys
import numpy as np
from PIL import Image
from pix import Sprite, ramp, noise, dilate, erode

W, H, CX, CY = 400, 330, 200, 232  # chân nhân vật đặt ở (CX, CY)


def main(tep):
    s = Sprite(W, H)
    yy, xx = np.mgrid[:H, :W]
    r = np.random.default_rng(11)
    # trời
    troi = ramp('#5f9cc4', '#74aed0', '#8cc0d8', '#a6d0de', '#c0dfe2', '#d8ebe4')
    v = yy / 190 * 6 + (noise(W, H, 120, 10, 3) - .5) * 1.1 + ((xx + yy) % 2 * .5 - .25) * .5
    s.px[..., :3] = troi[np.clip(v.astype(int), 0, 5)]
    s.px[..., 3] = 255
    may = ramp('#a9c6d6', '#c6dbe2', '#e0ecec', '#f3f6ef', '#fffdf4')

    def cum(ds, day, sd):  # một đám mây ghép từ nhiều khối tròn, đáy phẳng
        m = np.zeros((H, W), bool)
        for x, y, a in ds:
            m |= (xx - x) ** 2 + ((yy - y) * 1.08) ** 2 <= a * a
        m &= yy < day + (noise(W, H, 22, 40, sd) - .5) * 5
        vo = np.zeros((H, W))
        for x, y, a in ds:  # mỗi khối sáng ở góc trên phải
            t = np.clip(1 - np.hypot(xx - x - a * .3, yy - y + a * .4) / (a * 1.15), 0, 1)
            vo = np.maximum(vo, t)
        i = np.clip((vo * 3.6 + 1 + (noise(W, H, 9, 5, sd + 1) - .5) * 1.1).astype(int), 0, 4)
        s.px[m, :3] = may[i][m]
    cum([(262, 92, 26), (290, 74, 34), (322, 88, 30), (350, 106, 24), (238, 108, 18), (300, 110, 34), (270, 58, 20), (296, 42, 22)], 128, 5)
    cum([(60, 70, 18), (84, 58, 24), (112, 68, 20), (134, 78, 13), (40, 80, 12)], 88, 8)
    cum([(170, 30, 9), (184, 26, 12), (200, 31, 9)], 37, 12)
    # núi đá dựng đứng nhô khỏi biển mây
    def nui(x, y0, cao, rong, c, sd, cay=True):
        n = noise(4, H, 4, 9, sd, 2)[:, 1]
        t = np.clip((yy - (y0 - cao)) / cao, 0, 1)
        nua = rong * (.3 + .7 * t ** .55) * (.86 + .28 * n[:, None])
        giua = x + (noise(4, H, 4, 26, sd + 1, 2)[:, 1][:, None] - .5) * rong * .5
        m = (np.abs(xx - giua) < nua) & (yy > y0 - cao) & (yy < y0)
        tex = (noise(W, H, 3, 24, sd + 2) - .5) * .8 + (xx - giua) / np.maximum(nua, 1) * .22
        s.part(m, ramp(*c), None, base=.5, tex=tex)
        if cay:  # rêu và cây trên đỉnh
            top = m & (yy < y0 - cao + rong * .42 + (noise(W, H, 5, 4, sd + 3) - .5) * 14)
            s.part(top, ramp('#4d8a78', '#69a588', '#8dc09a'), None, base=.55, tex=(noise(W, H, 4, 3, sd + 4) - .5) * .9)
    xa = ('#8fb6c6', '#a2c5cf', '#b5d2d7')
    for x, y, c, w, sd in ((118, 176, 66, 13, 21), (146, 176, 44, 10, 24), (268, 176, 58, 12, 27), (330, 176, 40, 12, 30)):
        nui(x, y, c, w, xa, sd, False)
    gan = ('#5b8596', '#7499a4', '#92b1b5', '#b2c9c6')
    nui(88, 184, 108, 19, gan, 33)
    nui(306, 184, 84, 18, gan, 37)
    nui(284, 184, 52, 11, gan, 41)
    nui(60, 184, 60, 13, gan, 45)
    # thác nước nhỏ trên núi trái
    m = (np.abs(xx - 94 - (yy - 110) * .03) < 1.6) & (yy > 104) & (yy < 180)
    s.fill(m, '#dff1f1')
    s.fill(m & ((yy + xx * 3) % 7 < 2), '#ffffff')
    # biển mây dưới chân núi
    for y0, sd, day in ((170, 50, 7), (178, 53, 9), (186, 56, 9)):
        n = noise(W, 4, 20, 4, sd, 3)[1]
        t = y0 - (n - .4) * 26
        m = (yy > t[None]) & (yy < 206)
        sau = (yy - t[None]) / day
        s.px[m, :3] = may[np.clip((4.6 - sau * 1.7).astype(int), 1, 4)][m]
    # đồi cỏ
    co = ramp('#4c8a4e', '#62a055', '#7db45c', '#9bc766', '#bcd878')
    for y0, k, sd, b in ((190, .00012, 60, .78), (199, -.00008, 63, .66), (210, .00004, 66, .6)):
        dinh = y0 + (xx - CX) ** 2 * k + (noise(W, 4, 60, 4, sd)[1][None] - .5) * 9
        m = yy > dinh
        tex = (noise(W, H, 34, 5, sd + 1) - .5) * .9 - (yy - y0) / 240 + ((xx * 7 + yy * 3) % 5 == 0) * .06
        i = np.clip(((b + tex) * 5).astype(int), 0, 4)
        s.px[m, :3] = co[i][m]
        s.fill(m & (yy < dinh + 1.2), '#c9e08a')
    # đường mòn đất nhạt tới chân nhân vật
    x0 = CX + 34 * np.sin((yy - 200) / 30) * (1 - np.clip((yy - 196) / 36, 0, 1))
    m = (np.abs(xx - x0) < 2 + np.clip(yy - 200, 0, 60) * .24 + (noise(W, H, 5, 3, 70) - .5) * 5) & (yy > 203) & (yy < 275)
    s.px[m, :3] = ramp('#a8b36a', '#c0c27c', '#d6d294')[np.clip(((noise(W, H, 7, 3, 71)) * 3).astype(int), 0, 2)][m]
    # bia đá cổ cắm kiếm, có rêu
    da = ramp('#5f6a6c', '#7a8685', '#98a39e', '#b6beb4', '#d3d7c8')
    t = lambda *p: s.poly(list(p))
    s.fill((((xx - 142) / 34) ** 2 + ((yy - 229) / 7) ** 2) <= 1, '#4c8a4e')
    m = t((118, 228, 1), (116, 200), (122, 176), (136, 166), (152, 170), (164, 188), (168, 210), (169, 228, 1))
    s.part(m, da, '#3c4546', base=.6, vol=1.9, tex=(noise(W, H, 8, 14, 80) - .5) * .7, folds=[(s.stroke([(128, 184), (134, 202), (130, 224)], 1.6), -.3, .6), (s.stroke([(150, 176), (146, 196), (154, 220)], 1.4), -.26, .6)])
    s.part(m & (yy < 178 + (noise(W, H, 6, 5, 81) - .5) * 18), ramp('#4c8a4e', '#6aa556', '#92c066'), None, base=.55, tex=(noise(W, H, 4, 3, 82) - .5))
    s.fill((m & ~erode(m)), '#3c4546')
    m = t((106, 230, 1), (107, 218), (114, 211), (124, 214), (129, 230, 1))
    s.part(m, da, '#3c4546', base=.6, vol=1.8)
    # thanh kiếm cũ cắm trên bia
    s.fill(s.stroke([(143, 171), (147, 140)], 4.4), '#3c4546')
    s.part(s.stroke([(143, 170), (146.4, 143)], 2.4), ramp('#8fa4ae', '#c6d6da', '#f4fbfa'), None, base=.6)
    s.fill(s.stroke([(140.4, 141.4), (153.4, 143)], 4), '#3c4546')
    s.fill(s.stroke([(141, 141.4), (152.6, 142.8)], 1.8), '#d9ae4a')
    s.fill(s.stroke([(147, 139), (148.4, 128)], 4), '#3c4546')
    s.fill(s.stroke([(147, 139), (148.3, 129)], 1.8), '#9a4a3c')
    s.fill(s.stroke([(148.6, 127), (153, 131), (152, 138)], 1.2), '#c8473c')
    # cây đào bên phải
    s.fill((((xx - 284) / 24) ** 2 + ((yy - 237) / 5) ** 2) <= 1, '#4c8a4e')
    than = ramp('#3f2a2a', '#5a3d38', '#78534a', '#946a5a')
    for p, a, b in (([(280, 236), (274, 210), (282, 184), (274, 158)], 11, 6), ([(280, 190), (296, 170), (308, 160)], 6, 3), ([(277, 172), (262, 156), (250, 152)], 5, 2.4), ([(275, 160), (276, 140), (286, 128)], 5, 2.4)):
        m = s.stroke(p, a, b)
        s.fill(dilate(m), '#2e2022')
        s.part(m, than, None, base=.55, tex=(noise(W, H, 3, 9, 90) - .5) * .7)
    hoa = ramp('#b8607c', '#d9849a', '#f0a9b4', '#fbcdd0', '#fff0ea')
    for i, (x, y, a) in enumerate(((250, 150, 15), (268, 134, 20), (292, 126, 22), (314, 146, 20), (300, 156, 14), (278, 116, 15), (262, 158, 9), (330, 158, 12))):
        g = np.hypot(xx - x, (yy - y) * 1.25) < a + (noise(W, H, 5, 4, 100 + i) - .5) * 12
        s.fill(dilate(g) & ~g, '#8a4460')
        s.part(g, hoa, None, base=.58, vol=2.4, tex=(noise(W, H, 4, 3, 110 + i) - .5) * 1.1)
    # hoa cỏ
    for _ in range(90):
        x, y = r.integers(4, W - 4), r.integers(206, 262)
        if abs(x - CX) < 26 and y > 214:
            continue
        c = ('#f7a9b4', '#fff3d6', '#f4d06a')[r.integers(0, 3)]
        s.px[y, x, :3] = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
        s.px[y + 1, x, :3] = (62, 122, 66)
    for _ in range(26):  # cánh hoa bay
        x, y = r.integers(60, 340), r.integers(60, 236)
        s.fill((yy == y) & (np.abs(xx - x) < 1.2), '#f7b9c2')
    # cỏ cao phía trước
    for y0, cao, sd, c in ((268, 20, 1, ramp('#3c7a4a', '#4f9150', '#69a85a')), (292, 30, 2, ramp('#2f6844', '#3d7c4a', '#549350')), (322, 40, 3, ramp('#22523a', '#2d6542', '#3f7a4a'))):
        q = np.random.default_rng(sd)
        bo = y0 - cao * .3 + (noise(W, 4, 6, 4, 120 + sd)[1][None] - .5) * cao * .7
        s.px[yy > bo, :3] = c[0]
        for x in range(-6, W + 6, 5):
            h = cao * q.uniform(.55, 1.25)
            d = q.uniform(-9, 9)
            m = s.poly([(x - 3.4, y0 + 70, 1), (x + d * .4 - 1, y0 - h * .55), (x + d, y0 - h, 1), (x + d * .4 + 2.2, y0 - h * .5), (x + 3.4, y0 + 70, 1)])
            s.fill(m, tuple(int(v) for v in c[q.integers(0, 3)]))
    Image.fromarray(s.px[..., :3]).quantize(96, dither=0).save(tep)


main(sys.argv[1])
