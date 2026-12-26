"""Vẽ map Lôi đài sinh tử nhìn từ trên chếch xuống: vực dung nham, đài đá nổi, khán đài vòng cung, cổng và đồ vật.
Mặt đất dẹt theo tỉ lệ K: điểm (x, z) trên sàn vẽ ở (x, z*K). Tâm đài nằm ở (CX, CY) của hai lớp nền.
Chạy: python3 loidai.py <thư mục hình>  (cần font Ma Shan Zheng ở biến FONT_HAN)"""
import math, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pix import Sprite, ramp, noise, erode, dilate, shift, rgb, sheet, blur

OUT = Path(sys.argv[1])
W, H, CX, CY = 2200, 1240, 1100, 650
K = .48            # độ dẹt của mặt đất
R = 410            # bán kính mặt đài, người chơi đi được tới 380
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


# ---------------------------------------------------------------- nền
DEM = ramp('#191a2b', '#262a41', '#363d59', '#495372', '#626d8b', '#8b95ab')      # đá xanh đêm của mặt đài
VACH = ramp('#120d1a', '#1d1526', '#2c2036', '#3f2d47', '#573f57')                # vách đá


def o_voronoi(w, h, co, seed, dep=1.):
    """Ô nứt: trả về (khoảng tới mép ô, số ngẫu nhiên của ô)."""
    r = np.random.default_rng(seed)
    nx, ny = int(w / co) + 3, int(h / (co * dep)) + 3
    px = (np.arange(nx)[None] + r.random((ny, nx)) - 1) * co
    py = (np.arange(ny)[:, None] + r.random((ny, nx)) - 1) * co * dep
    val = r.random((ny, nx)).astype(np.float32)
    x, y = grid(w, h)
    gx, gy = (x / co).astype(int) + 1, (y / co / dep).astype(int) + 1
    d1 = np.full((h, w), 1e9, np.float32); d2 = d1.copy(); v = np.zeros((h, w), np.float32)
    for j in range(-2, 3):
        for i in range(-2, 3):
            a, b = np.clip(gy + j, 0, ny - 1), np.clip(gx + i, 0, nx - 1)
            d = np.hypot(px[a, b] - x, (py[a, b] - y) / dep)
            gan = d < d1
            d2 = np.where(gan, d1, np.minimum(d2, d)); v = np.where(gan, val[a, b], v); d1 = np.where(gan, d, d1)
    return d2 - d1, v


def vuc():
    """Đáy vực: đá tím nứt dung nham, nhìn từ rất cao."""
    x, y = grid(W, H)
    e, v = o_voronoi(W, H, 34, 5, .7)
    n = noise(W, H, 230, 140, 11, 4)
    n2 = noise(W, H, 14, 9, 9, 3) - .5
    a = dai_mau(np.clip(.28 + v * .34 + n2 * .5 + (n - .5) * .5, 0, 1), ['#0d0915', '#150e1f', '#1f152c', '#2b1d39', '#3a2845'])
    nong = n + n2 * .12
    for th, rong_, c in ((.50, 4.4, '#4a1a20'), (.52, 3.4, '#8c2f1c'), (.55, 2.4, '#d9601f'), (.59, 1.4, '#ffae3c')):
        a[(e < rong_) & (nong > th)] = rgb(c)
    ho = nong > .69                                             # hồ dung nham
    a[ho] = dai_mau(np.clip((nong - .69) * 5 + n2 * .8, 0, 1), ['#8c2f1c', '#d9601f', '#f58f2c', '#ffc454'])[ho]
    return img(a)


def mep_khan(x):
    """Mép khán đài phía trên, vòng cung ôm lấy đài (toạ độ màn hình, tâm đài là 0)."""
    q = np.clip((np.abs(x) - 350) / 420, 0, 2)
    return -240 + q ** 1.7 * 330


def vach(s, tren, cao, seed, tan=1.):
    """Vách đá đổ xuống từ mép `tren` (mảng y theo cột), tan dần vào vực."""
    x, y = grid(W, H)
    t = (y - tren) / cao
    m = (t >= 0) & (t < 1)
    cot, val = o_voronoi(W, H, 24, seed, 3.2)
    n = noise(W, H, 7, 30, seed + 1, 3) - .5
    v = .78 - t * .75 + n * .5 + (val - .5) * .32
    mau = VACH[np.clip((v * len(VACH)).astype(int), 0, len(VACH) - 1)]
    b = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5
    m &= b < (1 - t) * 2.4 * tan
    s.px[m, :3], s.px[m, 3] = mau[m], 255
    s.fill(m & (cot < 1.3) & (t < .8), '#0d0915')


def dai():
    """Khán đài vòng cung, cầu đá và mặt đài nổi. Nền trong suốt để mây và vực hiện ở dưới."""
    s = Sprite(W, H)
    x, y = grid(W, H)
    X, Y = x - CX, y - CY
    n, fine = noise(W, H, 40, 24, 21, 4) - .5, noise(W, H, 5, 4, 22, 2) - .5
    # --- khán đài: ba bậc đá theo vòng cung
    mep = mep_khan(X)
    vach(s, mep + CY, 150, 31)
    kd = Y < mep
    sau = mep - Y
    v = .46 + n * .5 + fine * .28 - np.clip(sau / 700, 0, .3)
    bac = np.zeros((H, W), int)
    for k, b in enumerate((44, 74, 104)):                        # mỗi bậc: mặt đứng tối 6 px rồi tới mặt bậc
        bac += sau > b
    ngoi = (np.abs(X) > 170) & kd
    v += np.where(ngoi, bac * -.03, 0)
    o, tone = o_voronoi(W, H, 32, 77, .62)
    v += (tone - .5) * .26
    c = DEM[np.clip((v * len(DEM)).astype(int), 0, len(DEM) - 1)]
    s.px[kd, :3], s.px[kd, 3] = c[kd], 255
    s.fill(kd & (o < 1.2), DEM[0])
    for b in (44, 74, 104):
        dung_ = ngoi & (sau > b) & (sau <= b + 8)
        s.px[dung_, :3] = VACH[np.clip(((.5 + fine) * 3).astype(int), 0, 3)][dung_]
        s.fill(ngoi & (sau > b + 8) & (sau <= b + 9.4), DEM[4])
    s.fill(kd & (sau <= 2), DEM[5]); s.fill(kd & (sau > 2) & (sau <= 3), DEM[1])
    # thảm đường từ cổng xuống cầu
    duong = (np.abs(X) < 54) & kd
    sl = np.floor(sau / 15)
    vd = .56 + n * .4 + fine * .25 + (np.random.default_rng(4).random(80)[np.clip(sl.astype(int), 0, 79)] - .5) * .2
    s.px[duong, :3] = DEM[np.clip((vd * len(DEM)).astype(int), 0, 5)][duong]
    s.fill(duong & ((np.mod(sau, 15) < 1) | (np.abs(np.abs(X) - 52) < 1) | ((np.abs(X - np.where(sl % 2, 18, -18)) < .6))), DEM[0])
    # --- thân đài nổi: vách ngoài rồi khối đá thuôn xuống dưới
    r = np.random.default_rng(8)
    nut = [(math.cos(a) * 428, math.sin(a) * 428) for a in np.radians((36, 144, 216, 324))]
    def trong_dai(X, Y, them=0.):
        m = np.hypot(X, Y / K) < R + them
        for a, b in nut:
            m |= np.hypot(X - a, Y / K - b) < 48 + them
        return m
    mat = trong_dai(X, Y)
    than = np.zeros((H, W), bool)
    for d in range(1, 37):
        than |= trong_dai(X, Y - d)
    than &= ~mat
    # khối đá treo dưới đài
    day_ = np.sqrt(np.clip(1 - (X / R) ** 2, 0, 1)) * R * K      # mép trước của đài theo cột
    dai_da = 215 * np.sqrt(np.clip(1 - (X / R) ** 2, 0, 1)) + (noise(W, H, 26, 900, 41, 3) - .5) * 150
    da = (Y > 0) & (np.abs(X) < R - 6) & (Y - day_ < dai_da) & ~mat & ~than
    cot, val = o_voronoi(W, H, 27, 43, 2.6)
    t = np.clip((Y - day_ - 34) / np.maximum(dai_da - 30, 20), 0, 1)
    vv = .74 - t * .8 + (val - .5) * .36 + (noise(W, H, 8, 30, 44, 3) - .5) * .5 - X / R * .12
    b = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5
    da &= b < (1 - t) * 2.6
    s.px[da, :3], s.px[da, 3] = VACH[np.clip((vv * 5).astype(int), 0, 4)][da], 255
    s.fill(da & (cot < 1.4) & (t < .8), '#0d0915')
    # cầu nối
    cau = (np.abs(X) < 46) & (Y >= -242) & (Y < -R * K + 6) & ~mat
    s.px[cau, :3], s.px[cau, 3] = DEM[np.clip(((.5 + n * .4 + fine * .3) * 6).astype(int), 0, 5)][cau], 255
    s.fill(cau & (np.mod(Y, 12) < 1), DEM[0]); s.fill(cau & (np.abs(X) > 41), DEM[4]); s.fill(cau & (np.abs(X) > 45), LINE)
    # vách xây quanh đài
    vt = np.where(than, .56 + fine * .4 + n * .3 - X / R * .15, 0)
    s.px[than, :3], s.px[than, 3] = VACH[np.clip((vt * 5).astype(int), 0, 4)][than], 255
    gan = than & ~shift(than, 0, 1)
    s.fill(than & shift(mat, 0, 1), LINE)
    for d, c in ((4, DEM[2]), (5, DEM[1]), (27, DEM[1]), (28, LINE)):
        s.fill(than & shift(mat, 0, d) & ~shift(mat, 0, d - 1), c)
    goc = np.degrees(np.arctan2(Y, X))
    for k in range(3, 180, 6):                                   # ô phù văn trên vách
        a = math.radians(k); px, py = math.cos(a) * R + CX, math.sin(a) * R * K + CY + 16
        w = max(1.5, abs(math.sin(a)) * 9)
        s.fill(s.poly([(px - w, py - 5), (px + w, py - 5), (px + w, py + 5), (px - w, py + 5)], False) & than, '#120d1a')
        s.fill(s.poly([(px - w * .5, py - 2), (px + w * .5, py - 2), (px + w * .5, py + 2), (px - w * .5, py + 2)], False) & than, '#7c2a28')
    # --- mặt đài: lát đá theo vòng, trận đồ khắc chìm
    d = np.hypot(X, Y / K)
    a = np.arctan2(Y / K, X)
    vong = [0, 100, 186, 200, 246, 294, 342, 390, 700]
    k = np.digitize(d, vong) - 1
    so = np.array([1, 16, 1, 26, 32, 36, 42, 60])[np.clip(k, 0, 7)]
    fa = (a / math.tau + .5 + (k % 2) * .5 / so) * so
    vien = np.floor(fa).astype(int) % 60
    tone = np.random.default_rng(3).random((9, 61))[np.clip(k, 0, 8), vien]
    v = .50 + (tone - .5) * .26 + n * .42 + fine * .24 - np.clip(d / R, 0, 1) ** 3 * .05 - Y / 1500
    v += np.where((k == 2) | (k == 7), .10, 0)
    s.px[mat, :3], s.px[mat, 3] = DEM[np.clip((v * 6).astype(int), 0, 5)][mat], 255
    f = fa - np.floor(fa)
    be = np.maximum(d, 1) / so * math.tau                         # bề rộng viên tính bằng px
    dy = np.abs(np.sin(a)) * (1 / K - 1) + 1                      # bù độ dẹt để mạch đá đều 1 px
    mach = ((f * be < 1.15) | ((1 - f) * be < .25)) & (so > 1) & (k > 0)
    for q in vong[1:-1]:
        mach |= np.abs(d - q) < .62 * dy
    mach &= mat & (d < R)
    s.fill(shift(mach, 1, 1) & mat & ~mach & (n > -.08), DEM[4]); s.fill(mach, DEM[0])
    # bốn bệ tròn đặt đỉnh lửa
    for bx, by in nut:
        q = np.hypot(X - bx, Y / K - by)
        m = q < 48
        s.px[m, :3] = DEM[np.clip(((.56 + n * .4 + fine * .3) * 6).astype(int), 0, 5)][m]
        s.fill(m & (np.abs(q - 39) < 1), DEM[0]); s.fill(m & (np.abs(q - 37.4) < .9), DEM[4])
    # trận đồ
    tr = np.zeros((H, W), bool)
    YY = Y / K
    for q, th in ((96, 1.5), (176, 1.4), (304, 1.8), (316, .9)):
        tr |= np.abs(d - q) < th * dy
    kq = np.floor((a + math.pi / 8 + math.pi) / (math.pi / 4)).astype(int) % 8
    fq = np.mod(a + math.pi / 8 + math.pi, math.pi / 4) / (math.pi / 4) - .5
    ngang_ = fq * d * math.pi / 4                                # lệch ngang so với trục quẻ
    hao = np.floor((d - 114) / 18).astype(int)
    lien = ((np.array([7, 3, 5, 1, 0, 4, 2, 6])[kq] >> np.clip(hao, 0, 2)) & 1) == 1
    tr |= (d >= 114) & (d < 164) & (np.mod(d - 114, 18) < 10) & (np.abs(ngang_) < 25) & (lien | (np.abs(ngang_) > 4))
    for i in range(8):                                           # tia nối vòng trong với vòng ngoài
        g = (i + .5) * math.pi / 4
        tr |= (np.abs(np.sin(a - g) * d) < 1.5 * dy) & (np.cos(a - g) > 0) & (d > 316) & (d < 388)
    tr &= mat
    # thái cực giữa đài
    c1, c2 = np.hypot(X, YY + 46), np.hypot(X, YY - 46)
    am = ((X < 0) | (c1 < 46)) & ~(c2 < 46)
    tc = d < 92
    s.px[tc & am, :3] = ramp('#14101c', '#1f1826', '#2c2233')[np.clip(((.5 + n + fine) * 3).astype(int), 0, 2)][tc & am]
    s.px[tc & ~am, :3] = ramp('#6d7690', '#8b95ab', '#a9b0bf')[np.clip(((.45 + n + fine) * 3).astype(int), 0, 2)][tc & ~am]
    s.fill(tc & (c1 < 13), '#1f1826'); s.fill(tc & (c2 < 13), '#8b95ab')
    s.fill(np.abs(d - 92) < 1.1 * dy, LINE)
    s.fill(tr, '#7a2028'); s.fill(tr & ~shift(tr, 0, 1), '#3a1018')
    # nứt nẻ, máu khô
    for _ in range(90):
        g, q = r.uniform(0, math.tau), r.uniform(30, 385)
        px, py, h = CX + math.cos(g) * q, CY + math.sin(g) * q * K, r.uniform(0, math.tau)
        pts = [(px, py, 1)]
        for _ in range(int(r.integers(3, 7))):
            h += r.uniform(-.7, .7); px += math.cos(h) * r.uniform(4, 11); py += math.sin(h) * r.uniform(3, 7); pts.append((px, py, 1))
        m = s.stroke(pts, 1.3, .6) & mat
        s.fill(shift(m, 0, 1) & mat, DEM[4]); s.fill(m, '#12101c')
    for bx, by, bw, bh, sd in ((-196, 66, 62, 24, 1), (160, -92, 72, 22, 2), (50, 158, 50, 19, 3), (-100, -160, 40, 14, 4), (282, 58, 40, 17, 5), (-316, -30, 30, 14, 6)):
        nn = noise(W, H, 19, 12, 60 + sd, 3) - .5
        e = np.hypot((X - bx) / bw, (Y - by) / bh) + nn * 1.7
        for th, c in ((1., '#40202e'), (.72, '#561d28'), (.4, '#35131d')):
            s.fill((e < th) & mat & ~mach, c)
        for _ in range(9):
            s.dots([(CX + bx + r.uniform(-bw, bw) * 1.7, CY + by + r.uniform(-bh, bh) * 1.7)], '#561d28')
    vien_ = mat & ~erode(erode(mat))
    s.fill(vien_, DEM[5]); s.fill(erode(erode(mat)) & ~erode(erode(erode(mat))), DEM[1])
    # phần trận để phát sáng lúc chạy
    g = np.zeros((H, W, 4), np.uint8)
    g[tr] = (255, 84, 54, 255)
    y0, y1 = int(CY - R * K) - 2, int(CY + R * K) + 2
    return s.image(), Image.fromarray(g, 'RGBA').crop((CX - R, y0, CX + R, y1))


def may(k):
    """Cụm mây vực nhìn từ trên, 300x140, viền sáng phía trên."""
    s = Sprite(300, 140)
    r = np.random.default_rng(50 + k)
    x, y = grid(300, 140)
    f = np.zeros((140, 300), np.float32)
    for _ in range(18):
        cx, cy, q = r.uniform(56, 244), r.uniform(48, 96), r.uniform(18, 40)
        f = np.maximum(f, 1 - np.hypot((x - cx) / (q * 1.35), (y - cy) / (q * .8)))
    n = noise(300, 140, 26, 14, 51 + k, 3) - .5
    v = f + n * .3
    b = np.tile(BAY, (35, 75)) + .5
    m = v > .06 + b * .16
    mau = dai_mau(np.clip(.25 + v * .55 + (70 - y) / 190 + n * .5, 0, 1), ['#2b1a36', '#43284a', '#63384f', '#8a4d52'], .7)
    s.px[m, :3], s.px[m, 3] = mau[m], 255
    return s


# ---------------------------------------------------------------- đồ vật
def cot_den():
    """Cột gỗ treo đèn lồng, 40x96, chân (14, 93), đèn treo ở (28, 22)."""
    s = Sprite(40, 96)
    s.part(s.poly([(6, 86), (22, 86), (24, 95), (4, 95)], False), DATOI, LINE, base=.7, vol=.8)
    s.part(s.poly([(11, 8), (17, 8), (17, 87), (11, 87)], False), GO, LINE, base=.55, vol=1)
    s.part(s.poly([(6, 11), (32, 11), (32, 15), (6, 15)], False), GO, LINE, base=.7)
    s.fill(s.stroke([(16, 27), (24, 15)], 2), GO[1])
    s.part(s.poly([(2, 9), (14, 2, 1), (36, 9), (33, 12), (5, 12)]), NGOI, LINE, base=.6)
    s.fill(s.stroke([(28, 14), (28, 22)], 1), LINE)
    return s


def tru_xich():
    """Trụ đá nổi giữa vực giữ đầu xích, 60x120, chân tan vào mây; móc xích ở (30, 26)."""
    s = Sprite(60, 120)
    t = (noise(60, 120, 7, 16, 5, 3) - .5) * .6
    y = grid(60, 120)[1]
    m = s.poly([(14, 20), (46, 20), (50, 60), (42, 96), (30, 119, 1), (18, 96), (10, 60)])
    s.part(m, VACH, LINE, base=.62, vol=1.3, tex=t - y / 260)
    s.part(s.ell(30, 20, 19, 10), DEM, LINE, base=.6, vol=.7, tex=t)
    s.part(s.poly([(22, 20), (38, 20), (36, 3), (30, 0, 1), (24, 3)]), DATOI, LINE, base=.6, vol=1.2, tex=t)
    s.dots([(29, 9), (30, 9), (31, 9), (30, 10), (30, 11), (30, 12)], '#d8433a')
    return s


def xich():
    """Một mắt xích, 9x6, xếp nối nhau lúc chạy."""
    s = Sprite(9, 6)
    s.fill(s.ell(4.5, 3, 4.5, 3), LINE)
    s.fill(s.ell(4.5, 3, 3.5, 2), '#77707c')
    s.fill(s.ell(4.5, 3.2, 2, .9), LINE)
    s.dots([(3, 1), (4, 1), (5, 1)], '#b5adb4')
    return s


def coc():
    """Cọc đá thấp quanh mép đài, 14x26, đáy y=24."""
    s = Sprite(14, 26)
    s.part(s.poly([(3, 8), (11, 8), (12, 24), (2, 24)], False), DEM, LINE, base=.5, vol=1)
    s.part(s.ell(7, 6.4, 4.6, 5), DEM, LINE, base=.72, vol=1.2)
    s.dots([(6, 14), (7, 14), (6, 15), (7, 15), (6, 18), (7, 18)], '#8c2733')
    return s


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


def luu(im, ten):
    (im.image() if isinstance(im, Sprite) else im).save(OUT / f'{ten}.png')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    luu(vuc().convert('RGB').quantize(64), 'vuc')
    m, t = dai()
    luu(m, 'dai')
    luu(t, 'tran')
    luu(sheet([may(k).image() for k in range(4)]), 'may')
    luu(cong(), 'cong')
    luu(sheet([nguoi_xem(k, g).image() for g in (0, 1) for k in range(12)]), 'nguoi-xem')
    luu(sheet([co(i, ('#3e1119', '#5e1a24', '#86272f', '#ab3c3a'), '死') for i in range(8)]), 'co-tu')
    luu(sheet([co(i, ('#16302f', '#1f4743', '#2d625a', '#458274'), '生') for i in range(8)]), 'co-sinh')
    luu(trong(), 'trong')
    luu(sheet([den_long(i).image() for i in range(6)]), 'den-long')
    for ten, c, col in (('bia-sinh', '生', '#7ff0c0'), ('bia-tu', '死', '#ff5a44')):
        a, b = bia(c, col)
        luu(sheet([a, b]), ten)
    luu(dinh(), 'dinh')
    luu(sheet([lua_lon(i).image() for i in range(8)]), 'lua-lon')
    luu(sheet([kiem_gay(k).image() for k in range(4)]), 'binh-khi')
    luu(cot_den(), 'cot-den')
    luu(tru_xich(), 'tru-xich')
    luu(xich(), 'xich')
    luu(coc(), 'coc')
