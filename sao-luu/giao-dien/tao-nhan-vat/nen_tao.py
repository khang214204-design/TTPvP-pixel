"""Nền màn Tạo nhân vật: đài đá trên đỉnh núi đêm trăng, mặt sàn dẹt 0,48 như trận 1v1. python3 nen_tao.py <png>"""
import sys
import numpy as np
from PIL import Image
from pix import Sprite, ramp, noise, dilate, erode

W, H, CX, CY = 360, 256, 180, 186  # chân nhân vật đặt ở (CX, CY)


def main(tep):
    s = Sprite(W, H)
    yy, xx = np.mgrid[:H, :W]
    r = np.random.default_rng(4)
    # trời: dải màu từ xanh đêm xuống xanh ngọc mờ
    troi = ramp('#0c1230', '#101a3e', '#16254e', '#1d335e', '#28466c', '#38607a', '#527d88')
    v = yy / 150 + (noise(W, H, 90, 14, 3) - .5) * .5
    b = (xx + yy) % 2 * .5 - .25
    s.px[..., :3] = troi[np.clip((v * 7 + b * .7).astype(int), 0, 6)]
    s.px[..., 3] = 255
    for _ in range(70):
        x, y = r.integers(0, W), r.integers(0, 80)
        s.px[y, x, :3] = (190, 208, 226) if r.random() < .3 else (92, 116, 156)
    # trăng
    mx, my = 238, 52
    d = np.hypot(xx - mx, yy - my)
    for rr, c in ((44, '#1d335e'), (36, '#28466c')):
        m = (d < rr) & ((xx + yy) % 2 == 0)
        s.fill(m, c)
    s.part(d < 27, ramp('#b9c4c4', '#d9dccb', '#f3ecd0', '#fff8e2'), None, base=.72, vol=1.2, tex=(noise(W, H, 16, 12, 9) - .5) * .7)
    # ba lớp núi
    for k, (y0, cao, bx, c) in enumerate(((128, 62, 70, ('#24406a', '#2c4d74', '#38607a')), (150, 58, 46, ('#182c50', '#1e385c', '#274a68')), (172, 44, 34, ('#101d3a', '#152745', '#1c3450')))):
        n = noise(W, 4, bx, 4, 20 + k, 4)[1]
        n = (n - n.min()) / (n.max() - n.min())
        vung = np.clip(np.abs(np.arange(W) - CX) / 130, .25, 1.1)  # giữa thấp để hở người
        dinh = y0 - (n ** 1.3) * cao * vung
        m = yy >= dinh[None]
        sau = (yy - dinh[None]) / 26 + (noise(W, H, 7, 16, 30 + k) - .5) * 1.1
        s.px[m, :3] = ramp(*c)[np.clip(((1 - sau) * 3).astype(int), 0, 2)][m]
        # mây vắt ngang chân núi
        w = noise(W, H, 60, 5, 40 + k) - np.abs(yy - (y0 - 4 + k * 3)) / 16
        for ng, mau in ((.36, '#38607a'), (.46, '#527d88'), (.56, '#7fa5a6')):
            s.fill(w > ng, mau) if k < 2 else None
    # nền đỉnh núi
    dat = yy > 168 + np.abs(xx - CX) / 14 + (noise(W, H, 12, 40, 50) - .5) * 8
    s.part(dat, ramp('#0f1a30', '#16243c', '#1f3148', '#2a4054'), None, base=.5, tex=(noise(W, H, 14, 5, 51) - .5) * .9)
    # đài đá tròn, dẹt 0,48
    da = ramp('#3a4058', '#4c546c', '#626b80', '#7c8596', '#99a1ab')
    e = lambda R, dy=0: ((xx + .5 - CX) / R) ** 2 + ((yy + .5 - CY - dy) / (R * .48)) ** 2 <= 1
    for R, dy in ((92, 13), (78, 5)):
        day = np.zeros((H, W), bool)
        for i in range(8):
            day |= e(R, dy + i)
        s.part(day, da[:3], '#141a2c', base=.34, tex=(noise(W, H, 3, 30, 60) - .5) * .8)
        mat = e(R, dy)
        s.part(mat, da, '#141a2c', base=.56, tex=(noise(W, H, 9, 5, 61) - .5) * .5 + (112 - np.hypot(xx - 210, yy - 176)) / 420)
    s.fill(e(64, 5) & ~e(62, 5), '#4c546c')
    s.fill(e(48, 5) & ~e(45, 5), '#5cc4a4')
    a = np.degrees(np.arctan2((yy - CY - 5) / .48, xx - CX)) % 45
    s.fill(e(60, 5) & ~e(51, 5) & (np.abs(a - 22) < 3.4), '#3a8f7c')
    # hai trụ đèn đá
    for g in (-1, 1):
        x = CX + g * 96
        y = 182
        q = (np.hypot(xx - x, yy - y + 49) < 26) & ((xx + yy) % 2 == 0)
        s.px[q, :3] = np.clip(s.px[q, :3].astype(int) + (52, 26, 4), 0, 255)
        s.part(s.poly([(x - 6, y - 40), (x + 6, y - 40), (x + 7, y + 6), (x - 7, y + 6)], False), da[:4], '#141a2c', base=.5)
        s.part(s.poly([(x - 10, y + 2), (x + 10, y + 2), (x + 12, y + 10), (x - 12, y + 10)], False), da[:4], '#141a2c', base=.5)
        s.part(s.poly([(x - 9, y - 58), (x + 9, y - 58), (x + 9, y - 40), (x - 9, y - 40)], False), da[:4], '#141a2c', base=.5)
        s.part(s.poly([(x - 5, y - 55), (x + 5, y - 55), (x + 5, y - 43), (x - 5, y - 43)], False), ramp('#c9702a', '#f0a848', '#ffe49a', '#fff6d0'), '#5a2c18', base=.7)
        s.part(s.poly([(x - 14, y - 57), (x - 7, y - 65), (x + 7, y - 65), (x + 14, y - 57)], False), da[:4], '#141a2c', base=.55)
    # thông hai bên, che mép
    la = ramp('#0b1626', '#10222e', '#173438', '#22494a')
    for x, y, k in ((22, 214, 1.25), (334, 216, 1.35), (56, 224, .8), (304, 226, .75)):
        s.fill(s.stroke([(x, y), (x + 2, y - 90 * k)], 5 * k, 2), '#1a1620')
        for i in range(6):
            w = (30 - i * 4) * k
            yt = y - (24 + i * 13) * k
            s.part(s.poly([(x - w, yt, 1), (x - w * .4, yt - 9 * k), (x + 1, yt - 16 * k), (x + w * .4, yt - 9 * k), (x + w, yt, 1), (x + w * .4, yt + 3 * k), (x - w * .4, yt + 3 * k)]), la, '#08101c', base=.5, tex=(noise(W, H, 4, 3, 70 + i) - .5) * .8)
    Image.fromarray(s.px[..., :3]).quantize(64, dither=0).save(tep)


main(sys.argv[1])
