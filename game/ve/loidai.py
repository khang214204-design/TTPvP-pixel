"""Vẽ map Lôi đài sinh tử: trời trăng máu, núi, cổng đài, khán đài, mặt đài, đồ vật.
Mọi lớp cao 300 px, canh đáy. Mép sau mặt đài y=212, chân nhân vật y=248, mép trước y=276.
Chạy: python3 loidai.py <thư mục hình>  (cần font Ma Shan Zheng ở biến FONT_HAN)"""
import math, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pix import Sprite, ramp, noise, erode, dilate, shift, rgb, sheet, blur

OUT = Path(sys.argv[1])
H = 300
W = 860            # bề rộng mặt đài
SAU, CHAN, TRUOC = 212, 248, 276
FONT_HAN = os.environ.get('FONT_HAN', 'MaShanZheng-Regular.ttf')

LINE = '#1c1218'
DA = ramp('#2a2027', '#3a2c33', '#4c3a3f', '#61494a', '#785c57', '#927266')     # đá mặt đài
DATOI = ramp('#1d161e', '#281e28', '#352833', '#443440', '#55424b')
NGOI = ramp('#17202a', '#20303a', '#2c444c', '#3d5c60', '#568078')             # ngói xanh rêu
COT = ramp('#3a1218', '#571a1e', '#782625', '#9c3a2e', '#bf573c')
DONG = ramp('#3a2418', '#5e3b20', '#8a5a2a', '#b88439', '#e2b95a', '#fbe79a')
GO = ramp('#24151a', '#382022', '#50302a', '#6c4534')
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47


def grid(w, h):
    y, x = np.mgrid[:h, :w]
    return x.astype(np.float32), y.astype(np.float32)


def dai_mau(v, stops, dith=1.):
    """Dải màu có chấm lưới Bayer; v 0..1."""
    c = np.array([rgb(s) for s in stops], np.uint8)
    h, w = v.shape
    b = np.tile(BAY, (h // 4 + 1, w // 4 + 1))[:h, :w] * dith
    return c[np.clip(np.round(v * (len(c) - 1) + b), 0, len(c) - 1).astype(int)]


def img(a, alpha=None):
    if alpha is None:
        alpha = np.full(a.shape[:2], 255, np.uint8)
    return Image.fromarray(np.dstack([a, alpha.astype(np.uint8)]), 'RGBA')


def dan(nen, im, x, y):
    nen.alpha_composite(im, (max(0, int(x)), max(0, int(y))), (max(0, -int(x)), max(0, -int(y))))


def chu(txt, size, col, vien=None):
    """Chữ Hán cọ, cạnh pixel cứng."""
    f = ImageFont.truetype(FONT_HAN, size)
    b = f.getbbox(txt)
    m = Image.new('L', (b[2] - b[0] + 4, b[3] - b[1] + 4))
    ImageDraw.Draw(m).text((2 - b[0], 2 - b[1]), txt, font=f, fill=255)
    a = np.asarray(m) > 110
    o = np.zeros((*a.shape, 4), np.uint8)
    if vien:
        o[dilate(a)] = (*rgb(vien), 255)
    o[a] = (*rgb(col), 255)
    return Image.fromarray(o, 'RGBA')


# ---------------------------------------------------------------- trời
def troi(w=700):
    x, y = grid(w, H)
    n = noise(w, H, 120, 14, 3, 4) - .5
    v = np.clip((y - 10) / 205, 0, 1) ** 1.15 + n * .16
    a = dai_mau(v, ['#140f22', '#1c1430', '#2a1a3c', '#3f2142', '#5b2a42', '#7c353c', '#a14a38', '#c56a3c', '#e08f4c'])
    r = np.random.default_rng(4)
    for _ in range(90):
        i, j = int(r.integers(0, w)), int(r.integers(0, 110))
        a[j, i] = rgb('#d9b7a0' if r.random() < .3 else '#8b6a86')
    # mây ngang bị trăng hắt đỏ
    m = noise(w, H, 150, 7, 8, 4) + noise(w, H, 40, 4, 9, 3) * .35 - .12 * np.abs(y - 105) / 60
    for th, c in ((.70, '#4a2340'), (.75, '#6b2f42'), (.80, '#93443f')):
        a[(m > th) & (y < 190)] = rgb(c)
    return img(a)


def trang(r=88):
    s = 2 * r + 60
    x, y = grid(s, s)
    c = s / 2
    d = np.hypot(x - c, y - c)
    o = np.zeros((s, s, 4), np.uint8)
    n = noise(s, s, 44, 36, 5, 5)
    v = .86 - (n - .5) * 1.1 - np.clip(d / r, 0, 1) ** 4 * .3 - (x - c + y - c) / r * .10
    col = dai_mau(np.clip(v, 0, 1), ['#8f2f2a', '#b9452f', '#dc6a3c', '#f29a57', '#fbc884', '#ffe9bd'], .8)
    m = d <= r
    o[m, :3], o[m, 3] = col[m], 255
    for k, al in ((r + 5, 70), (r + 13, 40), (r + 25, 20)):
        q = (d <= k) & (o[..., 3] == 0)
        o[q] = (232, 110, 62, al)
    return Image.fromarray(o, 'RGBA')


# ---------------------------------------------------------------- núi
def cung_dien(s, x, y, k=1., den='#ffb95e', c=('#1d1426', '#2a1c33')):
    """Điện nhỏ trên núi xa."""
    for i in range(2):
        w = (15 - i * 4) * k
        yy = y - i * 9 * k
        s.fill(s.poly([(x - w * .7, yy - 6 * k), (x + w * .7, yy - 6 * k), (x + w * .7, yy), (x - w * .7, yy)], False), c[1])
        s.fill(s.poly([(x - w - 3, yy - 4.4 * k), (x - w * .5, yy - 9.6 * k), (x + w * .5, yy - 9.6 * k), (x + w + 3, yy - 4.4 * k), (x, yy - 6 * k)], False), c[0])
        s.dots([(x + j * 4 * k, yy - 3 * k) for j in (-1, 0, 1)], den)


def nui(w, seed, cao, day, mau, den=True):
    """Núi cột kiểu tiên hiệp: vách dựng đứng, chân chìm trong mây."""
    r = np.random.default_rng(seed)
    s = Sprite(w, H)
    rp = ramp(*mau)
    x = -20.
    peaks = []
    while x < w + 20:
        pw = r.uniform(34, 74)
        ph = r.uniform(*cao)
        peaks.append((x + pw / 2, pw, ph))
        x += pw * r.uniform(.62, 1.15)
    order = r.permutation(len(peaks))
    tx = noise(w, H, 6, 26, seed, 3) - .5
    for i in order:
        cx, pw, ph = peaks[i]
        top = day - ph
        L = [(cx - pw * .5, H, 1)]
        for t in (.25, .5, .72, .88):
            L.append((cx - pw * (.5 - .34 * t ** 2.2) + r.uniform(-3, 3), H - (H - top) * t, 1))
        R = []
        for t in (.9, .74, .5, .22):
            R.append((cx + pw * (.5 - .32 * t ** 2.2) + r.uniform(-3, 3), H - (H - top) * t, 1))
        m = s.poly(L + [(cx - pw * .1, top), (cx + pw * .07, top + 2)] + R + [(cx + pw * .5, H, 1)])
        s.part(m, rp, None, base=.42, vol=1.3, round_=5, light=(.2, -.8), tex=tx * .8)
        if den and ph > (cao[0] + cao[1]) / 2 and r.random() < .75:
            cung_dien(s, cx, top + 3, r.uniform(.8, 1.1))
    return s


def suong(im, y0, y1, col, amt=1.):
    """Chân núi tan vào sương, hoà theo lưới chấm."""
    a = np.array(im)
    h, w = a.shape[:2]
    x, y = grid(w, h)
    n = noise(w, h, 60, 9, 6, 3) - .5
    t = np.clip((y - y0) / (y1 - y0) + n * .5, 0, 1) * amt
    b = np.tile(BAY, (h // 4 + 1, w // 4 + 1))[:h, :w] * .25
    t = np.clip(np.round((t + b) * 6) / 6, 0, 1)[..., None]
    a[..., :3] = (a[..., :3] * (1 - t) + np.array(rgb(col)) * t).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')


def may(w=640, h=74, seed=12, cols=('#5a2c44', '#7d3c48', '#a9574a', '#d98458')):
    """Biển mây ghép nối ngang được."""
    s = Sprite(w, h)
    r = np.random.default_rng(seed)
    x, y = grid(w, h)
    for layer, base in enumerate((20, 34, 50)):
        m = np.zeros((h, w), bool)
        hi = np.zeros((h, w), bool)
        for _ in range(30):
            cx, rr = r.uniform(0, w), r.uniform(10, 24)
            cy = base + r.uniform(0, 8) + rr * .35
            for q in (-w, 0, w):
                e = ((x - cx - q) / (rr * 1.9)) ** 2 + ((y - cy) / rr) ** 2
                m |= e <= 1
        m |= y > base + 18
        s.fill(m, cols[layer])
        top = m & ~shift(m, 0, 1)
        s.fill(top | (shift(top, 0, 1) & m), cols[layer + 1])
    return s


# ---------------------------------------------------------------- cổng đài
def mai(s, cx, y, w, h, rp=NGOI):
    """Mái cong hai đầu hất lên, có hàng ngói và diềm vàng."""
    m = s.poly([(cx - w * .32, y - h, 1), (cx + w * .32, y - h, 1), (cx + w * .40, y - h * .45), (cx + w * .5, y - h * .28), (cx + w * .54, y - h * .72, 1),
                (cx + w * .53, y - 1), (cx + w * .47, y + 2), (cx, y + 1), (cx - w * .47, y + 2), (cx - w * .53, y - 1), (cx - w * .54, y - h * .72, 1), (cx - w * .5, y - h * .28), (cx - w * .40, y - h * .45)])
    x, yy = grid(s.w, s.h)
    tex = np.where(((x - cx - s.ox) * (1 - (y - yy) / h * .25)) % 6 < 2, -.24, .08) + (yy - y + h) / h * -.18
    s.part(m, rp, LINE, base=.62, vol=.6, tex=tex)
    s.fill(s.stroke([(cx - w * .33, y - h, 1), (cx + w * .33, y - h, 1)], 3.4), LINE)
    s.fill(s.stroke([(cx - w * .33, y - h - .4, 1), (cx + w * .33, y - h - .4, 1)], 1.6), DONG[2])
    for d in (-1, 1):
        s.fill(s.stroke([(cx + d * w * .33, y - h - 1), (cx + d * w * .37, y - h - 5)], 2.6, 1), DONG[2])
        s.fill(s.stroke([(cx + d * w * .47, y - h * .3), (cx + d * w * .535, y - h * .74)], 1.2, 1), DONG[3])
    s.fill(s.stroke([(cx - w * .5, y + 1), (cx, y), (cx + w * .5, y + 1)], 1), DONG[1])


def cong():
    """Cổng đài ba gian treo biển 生死台. Khung 260x190, đáy y=186."""
    w, h = 260, 190
    s = Sprite(w, h)
    c, b = w / 2, 186
    st = (noise(w, h, 12, 5, 3, 3) - .5) * .4
    s.part(s.poly([(4, b - 12), (w - 4, b - 12), (w, b), (0, b)], False), DATOI, LINE, base=.55, vol=.7, tex=st)
    s.part(s.poly([(12, b - 21), (w - 12, b - 21), (w - 8, b - 11), (8, b - 11)], False), DATOI, LINE, base=.72, vol=.7, tex=st)
    # khoảng tối sau cổng
    s.fill(s.poly([(82, 62), (178, 62), (178, b - 21), (82, b - 21)], False), '#1a0f1b')
    x, y = grid(w, h)
    g = np.clip(1 - np.hypot((x - c) / 44, (y - 150) / 62), 0, 1)
    inn = s.poly([(82, 62), (178, 62), (178, b - 21), (82, b - 21)], False)
    s.px[inn, :3] = dai_mau(g, ['#1a0f1b', '#2b131f', '#481a22', '#702a26', '#a5462c'], 1)[inn]
    # cột
    for cx, top in ((82, 58), (178, 58), (32, 92), (228, 92)):
        cw = 7 if top < 70 else 5.6
        t = (x - cx) / cw
        m = s.poly([(cx - cw, top), (cx + cw, top), (cx + cw, b - 21), (cx - cw, b - 21)], False)
        s.part(m, COT, LINE, base=.2, vol=0, tex=np.clip(1 - np.abs(t + .25) * 1.2, 0, 1) * .6 + (noise(w, h, 3, 40, 7, 2) - .5) * .35)
        s.part(s.poly([(cx - cw - 3, b - 30), (cx + cw + 3, b - 30), (cx + cw + 4, b - 20), (cx - cw - 4, b - 20)], False), DATOI, LINE, base=.7, vol=.6)
        for yy in (top + 22, top + 25):
            s.fill(s.poly([(cx - cw, yy), (cx + cw, yy), (cx + cw, yy + 1.2), (cx - cw, yy + 1.2)], False) & m, DONG[3])
    # xà ngang
    for y0, x0, x1 in ((106, 26, 82), (106, 178, 234), (66, 74, 186), (84, 82, 178)):
        s.part(s.poly([(x0, y0), (x1, y0), (x1, y0 + 9), (x0, y0 + 9)], False), GO, LINE, base=.6, vol=.7)
        for xx in range(int(x0) + 5, int(x1) - 3, 9):
            s.dots([(xx, y0 + 4), (xx + 1, y0 + 4), (xx + 2, y0 + 4), (xx + 1, y0 + 3), (xx + 1, y0 + 5)], '#8a5a2a')
    mai(s, 48, 98, 86, 22)
    mai(s, 212, 98, 86, 22)
    mai(s, c, 56, 150, 27)
    s.part(s.poly([(102, 18), (158, 18), (158, 31), (102, 31)], False), GO, LINE, base=.4, vol=.6)
    mai(s, c, 22, 84, 15)
    # biển
    s.part(s.poly([(91, 58), (169, 58), (166, 92), (94, 92)], False), DONG, LINE, base=.5, vol=.9)
    s.part(s.poly([(95, 62), (165, 62), (162.4, 88), (97.6, 88)], False), ramp('#12090f', '#1d0d14', '#2a121a'), '#3a2418', base=.5, vol=.2)
    im = s.image()
    t = chu('生死台', 24, '#ffcf6a')
    im.alpha_composite(t, (int(c - t.width / 2), 75 - t.height // 2))
    return im


def den_long(i, n=6):
    """Đèn lồng đỏ, khung 22x44, treo ở đỉnh."""
    s = Sprite(22, 44)
    d = math.sin(i / n * math.tau) * 1.6
    s.fill(s.stroke([(11, 0), (11 + d * .4, 9)], 1), LINE)
    cx = 11 + d * .8
    s.part(s.ell(cx, 18, 8, 8.4), ramp('#8c1f1c', '#c23a22', '#ef6a2c', '#ffa94a', '#ffe08a'), LINE, base=.62, vol=1.4)
    for k in (-3.4, 0, 3.4):
        s.fill(s.stroke([(cx + k * .6, 10.4), (cx + k, 18), (cx + k * .6, 25.6)], .8), '#a42c1e')
    for y in (9.6, 26.4):
        s.fill(s.stroke([(cx - 4, y), (cx + 4, y)], 2), DONG[3])
    s.fill(s.stroke([(cx, 28), (cx + d * .6, 40)], 2.2, 1), '#c23a22')
    return s


# ---------------------------------------------------------------- khán đài
def khan_dai(w=1000):
    """Khán đài đá ba bậc hai bên cổng, y bậc: 150, 170, 190."""
    s = Sprite(w, H)
    x, y = grid(w, H)
    t = (noise(w, H, 16, 5, 13, 3) - .5) * .5
    for k, (yy, b) in enumerate(((138, .30), (160, .42), (182, .54))):
        m = (y >= yy) & (y < SAU + 14)
        joint = ((x + k * 23) % 46 < 1) & (y > yy + 4) & (y < yy + 14)
        s.part(m, DATOI, None, base=b, vol=0, tex=t - (y - yy) / 60)
        s.fill(joint & m, DATOI[0])
        s.fill((y == yy) | (y == yy + 1), DATOI[4] if k else DATOI[3])
        s.fill(y == yy + 3, DATOI[0])
    return s


def nguoi_xem(k, gio):
    """Đệ tử xem đấu, 24x34, chân ở y=33. k: kiểu áo; gio: giơ tay reo."""
    r = np.random.default_rng(100 + k)
    ao = [('#33505a', '#456a70', '#5c8886'), ('#5a2b38', '#7c3d46', '#a0565a'), ('#5d5666', '#7d7484', '#a097a0'), ('#5b4a2c', '#7a653a', '#9a834e'),
          ('#2f3a5c', '#435180', '#5f70a0'), ('#4a3558', '#664a78', '#846496')][k % 6]
    toc = '#1b1420' if k % 5 else '#8d8490'
    s = Sprite(24, 34)
    b = -1 if gio else 0
    s.part(s.poly([(7, 18 + b), (17, 18 + b), (20, 34), (4, 34)]), ramp(*ao), LINE, base=.6, vol=1)
    s.fill(s.stroke([(12, 18 + b), (11.6, 33)], 1), LINE)
    if gio:
        for d in (-1, 1) if k % 3 else (1,):
            s.part(s.stroke([(12 + d * 4, 20), (12 + d * 7.6, 13)], 4), ramp(*ao), LINE)
            s.fill(s.ell(12 + d * 8.4, 10.4, 1.7, 1.7), '#d29a78')
    s.part(s.ell(12, 12 + b, 5, 5.4), ramp('#9c6a55', '#c48c6e', '#dba685'), LINE, base=.6)
    s.fill(s.poly([(6.6, 12 + b), (7.4, 7 + b), (12, 5.4 + b), (16.6, 7 + b), (17.4, 12 + b), (14.6, 10 + b), (9.4, 10 + b)]), toc)
    s.fill(s.ell(12, 4.6 + b, 2.4, 2.2), toc)
    s.dots([(10, 13 + b), (13, 13 + b)], '#1c1218')
    if gio:
        s.dots([(11, 15 + b), (12, 15 + b)], '#6b2324')
    if k % 4 == 1:  # tóc dài
        s.fill(s.stroke([(7, 10 + b), (6.4, 19 + b)], 2), toc)
        s.fill(s.stroke([(17, 10 + b), (17.6, 19 + b)], 2), toc)
    s.px[..., :3] = (s.px[..., :3] * np.array([.62, .54, .62]) + np.array([14, 6, 16])).astype(np.uint8)   # lùi vào bóng tối
    return s


def co(i, mau, chu_han, n=8):
    """Cờ dài treo cột, khung 46x130, chân cột y=129."""
    s = Sprite(46, 130)
    t = i / n * math.tau
    s.fill(s.poly([(5, 6), (9, 6), (9, 130), (5, 130)], False), LINE)
    s.fill(s.poly([(6, 6), (8, 6), (8, 130), (6, 130)], False), GO[3])
    s.part(s.ell(7, 5, 3, 3), DONG, LINE)
    s.fill(s.stroke([(6, 12), (41, 12)], 2.6), LINE)
    f = lambda y: math.sin(t - y * .06) * 3.4 * (y - 13) / 90
    L = [(11 + f(y), y) for y in range(13, 100, 8)]
    R = [(38 + f(y + 6), y) for y in range(13, 94, 8)]
    m = s.poly([(*L[0], 1)] + L[1:] + [(24 + f(96), 88, 1)] + R[::-1][:-1] + [(*R[0], 1)])
    x, y = grid(46, 130)
    s.part(m, ramp(*mau), LINE, base=.55, vol=.5, tex=np.sin(x * .5 - y * .07 + t) * .16 - y / 130 * .18)
    im = s.image()
    g = chu(chu_han, 23, '#f0c987')
    a = np.array(im)
    q = np.asarray(g)
    for yy in range(q.shape[0]):   # chữ lượn theo vải
        dx = int(round(f(32 + yy)))
        xs = np.nonzero(q[yy, :, 3])[0]
        X, Y = 25 - q.shape[1] // 2 + xs + dx, 34 + yy
        ok = (X >= 0) & (X < 46)
        a[Y, X[ok]] = q[yy, xs[ok]]
    return Image.fromarray(a, 'RGBA')


def trong():
    """Trống trận trên giá, 60x66, đáy y=64."""
    s = Sprite(60, 66)
    for a, b in (((14, 64), (24, 34)), ((46, 64), (36, 34)), ((12, 54), (48, 54))):
        s.fill(s.stroke([a, b], 5), LINE)
        s.fill(s.stroke([a, b], 2.6), GO[3])
    s.part(s.ell(30, 26, 23, 24), COT, LINE, base=.55, vol=1.4)
    s.part(s.ell(30, 26, 18.4, 19.4), ramp('#8f6a4c', '#b48b62', '#d6b083', '#ecd0a2'), LINE, base=.66, vol=.6, tex=(noise(60, 66, 14, 14, 3, 3) - .5) * .6)
    s.dots([(30 + math.cos(a) * 20.8, 26 + math.sin(a) * 21.8) for a in np.linspace(0, math.tau, 17)], '#e2b95a')
    s.fill(s.ell(30, 26, 7, 7.4) & ~s.ell(30, 26, 5.6, 6), '#8c2733')
    return s


# ---------------------------------------------------------------- mặt đài
def mat_dai():
    s = Sprite(W, H)
    x, y = grid(W, H)
    cx = W / 2
    vis = (y >= SAU) & (y < TRUOC)
    p = (y - SAU) / (TRUOC - SAU)                      # 0 mép sau, 1 mép trước
    q = 1 / (1.75 - p * .75)                           # phối cảnh
    u = (x - cx) / (.72 + .42 * p)                     # toạ độ ngang trên sàn
    row_e = np.array([0, .12, .27, .46, .70, 1.01])
    row = np.digitize(p, row_e) - 1
    col = np.floor((u + (row % 2) * 31) / 62)
    rnd = np.random.default_rng(3).random((8, 60))
    tone = rnd[np.clip(row, 0, 7), np.clip(col.astype(int) + 30, 0, 59)]
    n = noise(W, H, 34, 7, 21, 4) - .5
    fine = noise(W, H, 5, 3, 22, 2) - .5
    v = .40 + (tone - .5) * .20 + n * .5 + fine * .22 + p * .12
    # sáng ấm giữa đài, tối dần hai đầu
    v += .10 * np.exp(-((x - cx) / 250) ** 2) - .10 * np.clip(np.abs(x - cx) / 430, 0, 1) ** 3
    i = np.clip((v * len(DA)).astype(int), 0, len(DA) - 1)
    s.px[vis, :3], s.px[vis, 3] = DA[i][vis], 255
    joint = np.zeros((H, W), bool)
    for e in row_e[1:-1]:
        yy = int(round(SAU + e * (TRUOC - SAU)))
        joint[yy] = True
    f = np.mod(u + (row % 2) * 31, 62)
    joint |= f < 1.1 / (.72 + .42 * p)
    joint &= vis
    s.fill(shift(joint, 0, 1) & vis & ~joint & (n > -.1), DA[4])
    s.fill(joint, DA[0])
    # vòng trận khắc chìm: hai vòng, thái cực, tám quẻ
    ex, ey = (x - cx), (y - (SAU + 32))
    d = np.hypot(ex / 1., ey / .152)
    ring = np.zeros((H, W), bool)
    for r0, th in ((186, 5), (172, 3), (96, 4)):
        ring |= (np.abs(d - r0) < th) & vis
    a = np.arctan2(ey / .152, ex)
    que = (d > 112) & (d < 160)
    k = np.floor((a + math.pi) / (math.pi / 4)).astype(int) % 8
    fa = np.mod(a + math.pi, math.pi / 4) / (math.pi / 4)
    bar = np.floor((d - 112) / 16).astype(int)
    solid = ((np.array([7, 3, 5, 1, 6, 2, 4, 0])[k] >> np.clip(bar, 0, 2)) & 1) == 1
    ring |= que & (np.mod(d - 112, 16) < 9) & (np.abs(fa - .5) < .27) & (solid | (np.abs(fa - .5) > .045)) & vis
    # đường chữ S của thái cực
    yy2 = ey / .152
    s1 = np.abs(np.hypot(ex + 46, yy2) - 46) < 4
    s2 = np.abs(np.hypot(ex - 46, yy2) - 46) < 4
    ring |= ((s1 & (yy2 < 0)) | (s2 & (yy2 >= 0))) & (d < 96) & vis
    ring |= ((np.hypot(ex + 46, yy2) < 13) | (np.hypot(ex - 46, yy2) < 13)) & vis
    s.fill(ring, '#4a1c22')
    s.fill(ring & ~shift(ring, 0, 1), '#2a1016')
    tran = ring.copy()
    # nứt
    r = np.random.default_rng(15)
    for _ in range(34):
        px, py = r.uniform(10, W - 10), r.uniform(SAU + 6, TRUOC - 4)
        pts, dd = [(px, py, 1)], r.choice([-1, 1])
        for _ in range(int(r.integers(3, 7))):
            px += dd * r.uniform(4, 11)
            py = min(TRUOC - 2, max(SAU + 2, py + r.uniform(-2.4, 2.8)))
            pts.append((px, py, 1))
        m = s.stroke(pts, 1.3, .7) & vis
        s.fill(shift(m, 0, 1) & vis, DA[4])
        s.fill(m, '#1f171d')
    # máu khô: vệt loang và vệt kéo
    for bx, by, bw, bh, sd in ((250, 236, 46, 8, 1), (590, 258, 60, 9, 2), (470, 228, 30, 5, 3), (120, 262, 40, 7, 4), (742, 232, 34, 6, 5), (360, 265, 26, 5, 6)):
        nn = noise(W, H, 12, 4, 60 + sd, 3) - .5
        e = np.hypot((x - bx) / bw, (y - by) / bh) + nn * 1.5
        for th, c in ((1., '#4b2027'), (.72, '#5f1f26'), (.4, '#3e141c')):
            mm = (e < th) & vis & ~joint
            s.fill(mm, c)
        for _ in range(8):
            s.dots([(bx + r.uniform(-bw, bw) * 1.6, by + r.uniform(-bh, bh) * 1.5)], '#5f1f26')
    # mép trước: gờ sáng, mặt đứng chạm đầu thú và chữ
    front = y >= TRUOC
    s.part(front, DATOI, None, base=.46, vol=0, tex=(noise(W, H, 12, 8, 33, 3) - .5) * .5 - (y - TRUOC) / 40)
    s.fill((y == TRUOC - 1) | (y == TRUOC), DA[5])
    s.fill((y == TRUOC) & (np.mod(x * 7 + noise(W, H, 9, 9, 2) * 90, 31) < 4), DA[3])
    s.fill(y == TRUOC + 1, DA[3])
    s.fill((y == TRUOC + 5), DATOI[0])
    s.fill((np.mod(x, 70) < 1) & (y > TRUOC + 5), DATOI[0])
    s.fill((np.mod(x, 70) >= 1) & (np.mod(x, 70) < 2) & (y > TRUOC + 5), DATOI[4])
    for xx in range(35, W, 70):  # hồi văn
        c = xx
        for q0, q1 in (((c - 22, 285), (c + 22, 285)), ((c - 22, 297), (c + 22, 297)), ((c - 22, 285), (c - 22, 297)), ((c + 22, 285), (c + 22, 297)),
                       ((c - 14, 291), (c - 4, 291)), ((c + 4, 291), (c + 14, 291)), ((c - 14, 288), (c - 14, 294)), ((c + 14, 288), (c + 14, 294))):
            s.fill(s.stroke([(*q0, 1), (*q1, 1)], 1), DATOI[0])
            s.fill(s.stroke([(q0[0], q0[1] + 1, 1), (q1[0], q1[1] + 1, 1)], .8), DATOI[4])
        s.fill(s.ell(c, 291, 2.4, 2.4), '#7c2a28')
    # phần trận để phát sáng lúc chạy
    g = np.zeros((H, W, 4), np.uint8)
    g[tran] = (255, 84, 54, 255)
    return s.image(), Image.fromarray(g, 'RGBA').crop((cx - 200, SAU, cx + 200, TRUOC))


# ---------------------------------------------------------------- đồ vật
def bia(chu_han, sang):
    """Bia đá khắc chữ Sinh / Tử, 48x92, đáy y=90."""
    w, h = 48, 92
    s = Sprite(w, h)
    t = (noise(w, h, 9, 14, 17 + len(sang), 3) - .5) * .55
    s.part(s.poly([(3, 78), (45, 78), (47, 91), (1, 91)], False), DATOI, LINE, base=.6, vol=.8, tex=t)
    m = s.poly([(8, 80, 1), (7, 20), (11, 9), (17, 5, 1), (24, 7, 1), (33, 3), (39, 11), (41, 26), (40, 80, 1)])
    s.part(m, DATOI, LINE, base=.62, vol=1.2, tex=t)
    s.fill(s.stroke([(36, 8, 1), (32, 18, 1), (35, 27, 1), (31, 34, 1)], 1.2, .8), DATOI[0])
    for a, b in (((12, 22), (12, 74)), ((36, 38), (36, 74)), ((12, 74), (36, 74))):
        s.fill(s.stroke([(*a, 1), (*b, 1)], .9), DATOI[1])
    im = s.image()
    g = chu(chu_han, 31, sang)
    k = np.asarray(g).copy()
    k[k[..., 3] > 0, :3] = rgb('#140d14')
    im.alpha_composite(Image.fromarray(k), (24 - g.width // 2, 49 - g.height // 2))
    glow = Image.new('RGBA', (w, h))
    glow.alpha_composite(g, (24 - g.width // 2, 50 - g.height // 2))
    return im, glow


def dinh():
    """Đỉnh đồng ba chân đựng lửa, 44x50, miệng y=12, đáy y=48."""
    s = Sprite(44, 50)
    for a, b in (((12, 34), (8, 48)), ((32, 34), (36, 48)), ((22, 36), (22, 49))):
        s.part(s.stroke([a, b], 6, 4.4), DONG[:5], LINE, base=.4)
    m = s.poly([(5, 14, 1), (39, 14, 1), (38, 28), (31, 37), (13, 37), (6, 28)])
    s.part(m, DONG[:5], LINE, base=.44, vol=1.5, tex=(noise(44, 50, 6, 6, 4, 2) - .5) * .3)
    s.part(s.poly([(2, 10), (42, 10), (42, 16), (2, 16)], False), DONG[:5], LINE, base=.66, vol=1)
    for d in (-1, 1):
        s.fill(s.stroke([(22 + d * 18, 10), (22 + d * 20, 3), (22 + d * 13, 3), (22 + d * 13, 10)], 3), LINE)
        s.fill(s.stroke([(22 + d * 18, 10), (22 + d * 20, 3), (22 + d * 13, 3), (22 + d * 13, 10)], 1.3), DONG[3])
    s.fill(s.stroke([(10, 23), (15, 20), (19, 24), (25, 24), (29, 20), (34, 23)], 1.2), DONG[1])
    s.dots([(17, 28), (18, 28), (26, 28), (27, 28)], '#ff8a3c')
    s.fill(s.poly([(7, 11), (37, 11), (35, 14), (9, 14)], False), '#ffb347')
    return s


def lua_lon(i, n=8, w=40, h=52):
    """Lửa đỉnh, gốc (20, 48)."""
    s = Sprite(w, h)
    x, y = grid(w, h)
    x, y = x + .5, y + .5
    t = i / n * math.tau
    u = (48 - y) / 42
    v = np.full((h, w), -9.)
    for ox, hh, wd, ph in ((0, 1., 11, 0), (-8, .62, 6.4, 2.1), (8, .7, 6.8, 4.)):
        q = u / hh
        sw = np.sin(t - q * 4 + ph) * 3.2 * np.clip(q, 0, 1) + np.sin(2 * t - q * 7 + ph) * 1.4 * np.clip(q, 0, 1)
        ww = wd * np.sqrt(np.clip(1 - q, 0, 1)) * np.clip((q + .2) * 3, 0, 1)
        v = np.maximum(v, (1 - np.abs(x - 20 - ox - sw) / np.maximum(ww, .01)) * np.maximum(1.15 - q * .8, .05))
    for k, c in zip((.02, .24, .46, .68, .92), ('#9c2a18', '#d9541c', '#f79329', '#ffd257', '#fff6c2')):
        s.fill((v > k) & (u > -.05), c)
    for j in range(4):
        p = (i / n + j / 4) % 1
        s.dots([(20 + math.sin(j * 2.4 + p * 5) * 11, 22 - p * 21)], '#ffd257' if p < .5 else '#d9541c')
    return s


def kiem_gay(k):
    """Binh khí cắm trên đài, 30x50, đáy y=48."""
    s = Sprite(30, 50)
    ang = (-14, 10, 22, -24)[k % 4]
    a = math.radians(-90 + ang)
    L = (38, 30, 41, 34)[k % 4]
    P = lambda t, n=0: (15 + math.cos(a) * t - math.sin(a) * n, 47 + math.sin(a) * t + math.cos(a) * n)
    s.fill(s.poly([P(0, -2.2), P(L - 12, -2.2), P(L - 12, 2.2), P(0, 2.2)], False), LINE)
    s.fill(s.poly([P(0, -1.1), P(L - 12, -1.1), P(L - 12, 1.1), P(0, 1.1)], False), ('#8d8c98', '#7b6d6c', '#a49a9a', '#86737a')[k % 4])
    s.fill(s.stroke([P(3, .6), P(L - 13, .6)], .8), '#5a5562')
    s.fill(s.stroke([P(L - 12, -4.6), P(L - 12, 4.6)], 3.4), LINE)
    s.fill(s.stroke([P(L - 12, -4), P(L - 12, 4)], 1.4), DONG[2])
    s.fill(s.stroke([P(L - 11), P(L)], 3.6), LINE)
    s.fill(s.stroke([P(L - 11), P(L - 1)], 1.6), ('#5e1a24', '#26385c', '#4a2c1d', '#2c5450')[k % 4])
    s.fill(s.stroke([P(L - 1), (P(L)[0] - 4, P(L)[1] + 6), (P(L)[0] - 3, P(L)[1] + 12)], 1.6, 1), '#8c2733')
    s.fill(s.ell(15, 48, 6, 1.6), '#1f171d')
    return s


def tru_xich():
    """Trụ đá buộc xích ở tiền cảnh, tối màu, 54x150, đáy y=149."""
    s = Sprite(54, 150)
    rp = ramp('#0e0a11', '#150f18', '#1d1520', '#281c29')
    s.part(s.poly([(13, 22), (41, 22), (44, 150), (10, 150)], False), rp, '#08060a', base=.5, vol=1.2, tex=(noise(54, 150, 8, 14, 5, 3) - .5) * .5)
    s.part(s.poly([(8, 14), (46, 14), (43, 27), (11, 27)], False), rp, '#08060a', base=.7, vol=1)
    s.part(s.poly([(17, 14, 1), (16, 4), (22, 0, 1), (27, 3), (33, 0, 1), (38, 5), (37, 14, 1)]), rp, '#08060a', base=.6)
    s.dots([(22, 7), (23, 7), (31, 7), (32, 7)], '#a5342a')
    return s


def luu(im, ten):
    (im.image() if isinstance(im, Sprite) else im).save(OUT / f'{ten}.png')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    luu(troi(), 'troi')
    luu(trang(), 'trang')
    luu(suong(nui(760, 5, (70, 130), 205, ('#33203f', '#432747', '#57304c', '#6f3c4e')).image(), 150, 225, '#a8564a', .8), 'nui-xa')
    luu(suong(nui(860, 11, (44, 104), 210, ('#1c1328', '#281a34', '#382340', '#4d2f48')).image(), 160, 235, '#7a3b48', .8), 'nui-gan')
    luu(may(), 'may')
    luu(cong(), 'cong')
    luu(khan_dai(), 'khan-dai')
    luu(sheet([nguoi_xem(k, g).image() for g in (0, 1) for k in range(12)]), 'nguoi-xem')
    luu(sheet([co(i, ('#3e1119', '#5e1a24', '#86272f', '#ab3c3a'), '死') for i in range(8)]), 'co-tu')
    luu(sheet([co(i, ('#16302f', '#1f4743', '#2d625a', '#458274'), '生') for i in range(8)]), 'co-sinh')
    luu(trong(), 'trong')
    luu(sheet([den_long(i).image() for i in range(6)]), 'den-long')
    m, t = mat_dai()
    luu(m, 'mat-dai')
    luu(t, 'tran')
    for ten, c, col in (('bia-sinh', '生', '#7ff0c0'), ('bia-tu', '死', '#ff5a44')):
        a, b = bia(c, col)
        luu(sheet([a, b]), ten)
    luu(dinh(), 'dinh')
    luu(sheet([lua_lon(i).image() for i in range(8)]), 'lua-lon')
    luu(sheet([kiem_gay(k).image() for k in range(4)]), 'binh-khi')
    luu(tru_xich(), 'tru-xich')
