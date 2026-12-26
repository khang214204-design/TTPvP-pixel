"""Vẽ hình chiêu thức, biểu tượng nút bấm và chữ tựa.
Chạy: python3 chieu.py <thư mục hình>  (FONT_TUA: font Protest Revolution)"""
import math, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pix import Sprite, ramp, noise, erode, dilate, shift, rgb, sheet

OUT = Path(sys.argv[1])
KIEM = ['#26346e', '#4a78d0', '#8fc4fa', '#d6eeff', '#ffffff']
LUC = ['#4a6a1c', '#8fc43c', '#d8f07a', '#fff6b8', '#ffffff']
LINE = '#1c1218'
TAU = math.tau
DO_TRANG = ['#8c1420', '#ff3b38', '#ffb0a0', '#ffffff']


def vien_sang(s, m, cs, th=(1, 1, 1)):
    """Tô một mảng từ mép ngoài vào trong: đậm, sáng, trắng."""
    k = m
    for c, t in zip(cs, (*th, 0)):
        s.fill(k, c)
        for _ in range(t):
            k = erode(k)


def kiem_quang(i, n=8):
    """Cột sáng vàng lục của Kiếm Quang, 84x230, đáy y=222. Khung 0 loé mảnh, 1-3 bung to, sau đó tan thành sợi."""
    s = Sprite(84, 230)
    x, y = np.meshgrid(np.arange(84) + .5, np.arange(230) + .5)
    w = [10, 30, 26, 22, 16, 11, 6, 3][i]
    dx = np.abs(x - 42)
    day = np.hypot((x - 42) / 38, (y - 212) / 13)              # vệt sáng loang trên sàn
    for k, c in zip((1, .74, .5), LUC[1:4]):
        s.fill(day < k * min(1, .5 + i * .3) * (1 if i < 6 else .6), c)
    soc = noise(84, 230, 5, 60, 11 + i, 2) if i > 2 else np.ones((230, 84))
    than = (y < 214) & (soc > (.18 + i * .055 if i > 2 else 0))
    for k, c in zip((1, .78, .52, .28), LUC[1:]):
        s.fill((dx < w * k * (.94 + .06 * np.sin(y * .16 + i * 2))) & than, c)
    for j in range(16):                                        # tàn sáng bốc lên
        p = (j * .37 + i * .09) % 1
        s.dots([(42 + math.sin(j * 2.4) * (14 + i * 3), 214 - p * 190), (42 + math.sin(j * 2.4) * (14 + i * 3), 215 - p * 190)], LUC[3 if j % 2 else 2])
    return s


def phi_kiem():
    """Phi kiếm quay phải, 70x15."""
    s = Sprite(70, 15)
    s.fill(s.poly([(14, 4), (58, 4.4), (69, 7.5), (58, 10.6), (14, 11)], False), KIEM[1])
    s.fill(s.poly([(14, 5), (58, 5.4), (67, 7.5), (58, 9.6), (14, 10)], False), KIEM[3])
    s.fill(s.poly([(14, 6.4), (62, 6.8), (62, 8.2), (14, 8.4)], False), KIEM[4])
    s.fill(s.stroke([(13, 1), (13, 14)], 3), '#c08a2c')
    s.fill(s.stroke([(3, 7.5), (12, 7.5)], 3.4), '#26346e')
    s.dots([(2, 7), (1, 7)], '#dc6a60')
    return s


def no(i, cs, n=7, w=96):
    """Nổ sáng, 96x96."""
    s = Sprite(w, w)
    c, p = w / 2, (i + 1) / n
    r = 42 * (1 - (1 - p) ** 2.4)
    th = 11 * (1 - p) + .6
    for d, q in ((0, 1), (1, 2), (3, 3)):
        s.fill(s.ell(c, c, r - d, r - d) & ~s.ell(c, c, r - th + d * .6, r - th + d * .6), cs[q])
    for k in range(14):
        a = k / 14 * TAU + (k % 2) * .2
        r0, r1 = r * .5, min(47, r * (1.12 if k % 2 else .82) + 4)
        if p < .9:
            s.fill(s.stroke([(c + math.cos(a) * r0, c + math.sin(a) * r0), (c + math.cos(a) * r1, c + math.sin(a) * r1)], 3.4 * (1 - p) + .8, .8), cs[4 if k % 3 else 3])
    if p < .5:
        s.fill(s.ell(c, c, 22 * (1 - p * 1.8), 22 * (1 - p * 1.8)), cs[4])
    return s


def cham(i, w=72):
    """Tia va chạm khi trúng đòn, 72x72, 5 khung."""
    s = Sprite(w, w)
    c, p = w / 2, i / 5
    r = np.random.default_rng(7)
    for k in range(9):
        a = k / 9 * TAU + r.uniform(-.2, .2)
        L = r.uniform(16, 34)
        a0, a1 = L * (p ** .6) * .9, L * (.45 + p * .55)
        if a1 > a0 + 1:
            s.fill(s.stroke([(c + math.cos(a) * a0, c + math.sin(a) * a0), (c + math.cos(a) * a1, c + math.sin(a) * a1)], 4.6 * (1 - p) + .6, .8), '#ffffff' if k % 2 else '#ffe6a6')
    if i < 2:
        s.fill(s.ell(c, c, 12 - i * 5, 12 - i * 5), '#ffffff')
    return s


# ---------------------------------------------------------------- biểu tượng 28x28
def bt(ten):
    s = Sprite(28, 28)
    S = lambda pts, w, c, w2=None: s.fill(s.stroke(pts, w, w2), c)
    if ten == 'kiem':
        S([(6, 22), (22, 6)], 5, KIEM[1], 2); S([(7, 21), (22, 6)], 2.6, KIEM[4], 1); S([(5, 15), (13, 23)], 2.6, '#e2b95a'); S([(3, 25), (7, 21)], 3, '#c08a2c')
    elif ten == 'hu-chieu':
        S([(6, 22), (22, 6)], 7, '#5a2a9c', 4); S([(6, 22), (22, 6)], 4.4, '#b06cff', 2); S([(8, 20), (21, 7)], 1.6, '#f0dcff'); S([(5, 15), (13, 23)], 2.6, '#e2b95a'); S([(3, 25), (7, 21)], 3, '#c08a2c')
    elif ten == 'tram-nguyet':
        a = s.ell(8, 14, 15, 13) & ~s.ell(2, 14, 15, 16)
        vien_sang(s, a, DO_TRANG, (1, 1, 1))
    elif ten == 'hoi-phong':                               # hai cánh gió đỏ cuộn quanh tâm
        for q in (0, math.pi):
            for w, c in ((6.5, DO_TRANG[0]), (4.4, DO_TRANG[1]), (1.8, DO_TRANG[3])):
                S([(14 + math.cos(q + u) * (12 - u * 2.1), 14 + math.sin(q + u) * (12 - u * 2.1)) for u in np.linspace(0, 3.4, 12)], w, c, 1)
    elif ten == 'kiem-quang':                              # kiếm cắm xuống giữa vòng sáng
        for a, c in ((12, LUC[1]), (9, LUC[2])):
            s.fill(s.ell(14, 22, a, a * .38) & ~s.ell(14, 22, a - 1.6, a * .38 - 1.2), c)
        S([(14, 0), (14, 20)], 8, LUC[1]); S([(14, 0), (14, 20)], 5, LUC[2])
        S([(14, 6), (14, 23)], 3.6, KIEM[1], 1.4); S([(14, 6), (14, 22)], 1.6, KIEM[4], 1); S([(9.6, 7), (18.4, 7)], 2.2, '#c08a2c'); S([(14, 2), (14, 6)], 2.4, '#26346e')
    elif ten == 'van-kiem':
        for x, y in ((7, 3), (14, 8), (21, 3), (10, 14), (18, 14)):
            S([(x, y - 2), (x, y + 10)], 3.6, KIEM[1], 1.4); S([(x, y - 1), (x, y + 9)], 1.4, KIEM[4]); S([(x - 2.6, y), (x + 2.6, y)], 1.6, '#e2b95a')
    elif ten in ('do', 'ne'):                              # hai biểu tượng 24x24 lấy từ bộ giao diện chung
        s.px[2:26, 2:26] = np.asarray(Image.open(Path(__file__).parent / 'bieu-tuong' / f'{ten}.png').convert('RGBA'))
    elif ten == 'vong-dat':
        for a, c in ((13, '#5fffc0'), (8, '#5fffc0')):
            s.fill(s.ell(14, 14, a, a * .66) & ~s.ell(14, 14, a - 1.8, a * .66 - 1.6), c)
        s.fill(s.ell(14, 14, 3.4, 2.4), '#d8fff0')
    elif ten == 'thien-kiep':
        for w, c in ((7, '#6a4fd0'), (4.4, '#c9b8ff'), (2, '#ffffff')):
            S([(17, 1), (9, 13), (17, 14), (10, 27)], w, c, 1)
    elif ten == 'dot-mach':
        m = s.poly([(14, 1, 1), (19, 10), (22, 17), (20, 24), (14, 27), (8, 24), (6, 17), (9, 10)])
        vien_sang(s, m, ['#5e1a24', '#b3262c', '#e8433a'], (1, 2))
        s.fill(s.poly([(14, 10, 1), (17, 16), (18, 20), (14, 24), (10, 20), (11.4, 17), (13, 18)]), '#ffb347'); s.fill(s.ell(14, 21, 2, 2.4), '#fff6c8')
    return s


# thứ tự này phải khớp với BTS trong js/main.js
BT = ['kiem', 'hu-chieu', 'do', 'ne', 'tram-nguyet', 'hoi-phong', 'kiem-quang', 'van-kiem', 'dot-mach', 'vong-dat', 'thien-kiep']


def tua(txt, size, ten):
    """Chữ tựa cọ: tô vàng xuống đỏ, viền tối."""
    f = ImageFont.truetype(os.environ.get('FONT_TUA', 'ProtestRevolution-Regular.ttf'), size)
    b = f.getbbox(txt)
    w, h = b[2] - b[0] + 10, b[3] - b[1] + 10
    m = Image.new('L', (w, h))
    ImageDraw.Draw(m).text((5 - b[0], 4 - b[1]), txt, font=f, fill=255)
    a = np.asarray(m) > 120
    o = np.zeros((h, w, 4), np.uint8)
    v = dilate(dilate(a))
    o[v | shift(v, 0, 2)] = (*rgb('#1a0a10'), 255)
    o[shift(a, 0, 2) | shift(a, 0, 1)] = (*rgb('#7d1f1c'), 255)
    c = np.array([rgb(q) for q in ('#fff3c4', '#ffdf8a', '#ffbe55', '#f58f38', '#dd5a2a')], np.uint8)
    y = np.repeat(np.arange(h)[:, None], w, 1)
    i = np.clip((y / h * 5 + ((y + np.arange(w)) % 2) * .3 - .15).astype(int), 0, 4)
    o[a, :3] = c[i][a]
    Image.fromarray(o, 'RGBA').save(OUT / f'{ten}.png')


def luu(fr, ten):
    sheet([f.image() for f in fr]).save(OUT / f'{ten}.png')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    luu([kiem_quang(i) for i in range(8)], 'kiem-quang')
    luu([phi_kiem()], 'phi-kiem')
    luu([no(i, KIEM) for i in range(7)], 'no-kiem')
    luu([cham(i) for i in range(5)], 'cham')
    luu([bt(t) for t in BT], 'bieu-tuong')
    tua('Sinh Tử  Đài', 62, 'tua')
    tua('Sinh Tử  Chiến', 46, 'chu-chien')
    tua('Thắng', 58, 'chu-thang')
    tua('Bại', 58, 'chu-bai')
