"""Đồ vật riêng của Kiếm tông: đá núi, tùng, mây, cổng sơn môn, tường viền đá, hành lang, kiếm cắm, kiếm đá khổng lồ, đỉnh hương.
Chạy thử: python3 do_kiem.py -> /tmp/cheo/dk.png"""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../lang/ma-ve')]
from nha_cheo import *
from nha_lang import moc_nhan_cheo, chum_cheo, cui_cheo, phoi_ao
NUI = ramp('#1e1f38', '#2d3052', '#40456c', '#575e86', '#7279a0', '#959cba', '#bcc3d4'); VIEND = ramp('#3d3c52', '#57576c', '#767688', '#9796a4', '#b8b4bc', '#d8d3d2'); RONG = ramp('#1c3a34', '#2a5238', '#3f703c', '#5f9244', '#8cb452', '#bcd473')
TUNG = ramp('#10202e', '#17333e', '#21494c', '#33645a', '#578a70', '#a6cbb0'); MAY = ramp('#7f8cc0', '#98a4d2', '#b2bde2', '#cbd4ef', '#e2e8f8', '#f6f8ff'); THEP = ramp('#3a4256', '#5d6880', '#8893a8', '#b4bdca', '#dde4ea', '#ffffff')
NGOI['tong'] = ramp('#0f2c3a', '#174453', '#22616e', '#358490', '#62aaae', '#a6d6d0'); LA['do-quyen'] = ramp('#4c2350', '#7c3a76', '#ad5a9c', '#d683bc', '#f0b2d6', '#ffdcee'); LA['reu'] = ramp('#1a3432', '#264c36', '#376a3a', '#548c40', '#83b04c', '#bcd66c')
d_phang = lambda b=.58, **o: vl('phang', VIEND, b, nhieu=.24, **o)


def mau_hoa(v, m, rp, px): px[m, :3] = rp[np.clip((v[m] * len(rp)).astype(int), 0, len(rp) - 1)]; px[m, 3] = 255


def da_nui(w, h, sd, co=.5, sam=0.):
    """Cụm đá núi dựng đứng nhiều trụ, đỉnh phủ cỏ (co: tỉ lệ đỉnh có cỏ). Gốc giữa chân."""
    r = np.random.default_rng(sd); V = Image.new('F', (w, h), -9.); d = ImageDraw.Draw(V); T = Image.new('L', (w, h)); e = ImageDraw.Draw(T); cw = max(24, min(w * .30, 62)); n = max(3, int(w / cw * 2.4)); ds = []
    for i in range(n):
        x = w * (.12 + .76 * (i + .5) / n) + r.uniform(-.3, .3) * cw; q = 1 - abs(2 * x / w - 1) ** 1.7; ds.append((h - 5 - r.uniform(0, .20) * h * q, x, cw * r.uniform(.75, 1.2), max(.22, q) * r.uniform(.55, 1.)))
    for b, x, c, k in sorted(ds):
        t = max(c * .32 + 3, b - (b - c * .3) * k); j = lambda: r.uniform(-.06, .06) * c; A, B, C, D = (x - c * .5, t + j()), (x - c * .12 + j(), t - c * .24), (x + c * .5, t - c * .06 + j()), (x + c * .12 + j(), t + c * .24); x0, x2 = x - c * .56, x + c * .56; m = r.uniform(-.04, .06); g = (x + c * .16, b + 4)
        d.polygon([A, D, g, (x0, b)], fill=.27 + m); d.polygon([D, C, (x2, b - 2), g], fill=.52 + m); d.polygon([A, B, C, D], fill=.80 + m); e.polygon([A, D, g, (x0, b), (x2, b - 2), C], fill=0); e.polygon([A, B, C, D], fill=255 if r.uniform() < co else 90)
        s = r.uniform(.3, .7); p = (x - c * .5 + c * .6 * s, t + c * .24 * s); d.line([p, (p[0] + j() * 2, (p[1] + b) / 2), (p[0] + j() * 3, b - 6)], fill=.10, width=1); y = t + (b - t) * r.uniform(.35, .7); d.line([D, g], fill=.70 + m, width=2); d.line([(x + c * .12, y), (x + c * .53, y - c * .12)], fill=.30, width=1); d.line([(x - c * .53, y - c * .1), (x + c * .12, y + c * .14)], fill=.14, width=1)
        d.line([A, D, C], fill=.93, width=1); d.line([A, (x0, b)], fill=.04, width=2)
    v = np.array(V); m = v > -1; px = np.zeros((h, w, 4), np.uint8); y = np.mgrid[:h, :w][0] / h; n1, n2 = noise(w, h, 14, 18, sd + 1, 3) - .5, noise(w, h, 4, 5, sd + 2, 2) - .5; v = v + n1 * .34 + n2 * .16 - np.clip(y - .72, 0, 1) * .5 - sam; mau_hoa(v, m, NUI, px)
    t = np.array(T); n3 = noise(w, h, 7, 5, sd + 3, 2) - .5; c = m & (((t > 200) & (n3 > -.22)) | ((t > 60) & (n3 > .12))); tua = c.copy()
    for i in range(1, 9): tua |= shift(c, 0, i) & (noise(w, h, 3, 9, sd + 5, 1) > .30 + i * .075) & m
    mau_hoa(.40 + n3 * .8 + n2 * .7 + np.where(c, .16, -.10) - sam, tua, RONG, px); vien = han(m) & ~m; px[vien] = (*rgb('#17162c'), 255); return Image.fromarray(px), (w / 2, h - 7)


def tung(w, h, sd):
    """Tùng cổ thân uốn, tán lá xếp tầng, ngọn sương trắng. Gốc giữa chân."""
    r = np.random.default_rng(sd); s = Sprite(w, h); g = 1 if sd % 2 else -1; c = w / 2; b = h - 7; t = max(5, w * .045); P = [(c, b), (c + g * w * .10, b - h * .20), (c - g * w * .04, b - h * .42), (c + g * w * .07, b - h * .64), (c + g * w * .01, h * .16)]; tex = (noise(w, h, 4, 18, sd, 3) - .5) * .9
    s.part(s.stroke(P, t * 2.5, t * .7) | s.poly([(c - t * 2.4, b + 3), (c - t, b - t * 3), (c + t, b - t * 3), (c + t * 2.4, b + 3)]), GOTOI, VIEN, base=.52, vol=2., tex=tex)
    TANG = [(.90, .30, -g), (.74, .42, g), (.58, .44, -g), (.42, .40, g), (.27, .30, -g), (.13, .22, 0)]; x, y = grid(w, h); e, val = o_voronoi(w, h, 5.5, sd + 1, .8); kim = noise(w, h, 2, 7, sd + 2, 2) - .5; q = np.array(curve(P, False)); PX = s.px
    for i, (cy, rx, k) in enumerate(TANG):
        yy = 14 + (h * .70) * cy; j = np.argmin(np.abs(q[:, 1] - yy)); xt = q[j, 0]; X = xt + k * w * (.20 + .06 * r.uniform()); R = w * rx * r.uniform(.50, .60)
        if k: s.part(s.stroke([(xt, yy + 14), (X, yy + 5), (X + k * R * .5, yy)], t * .9, t * .4), GOTOI, VIEN, base=.42)
        for a, dy, z in sorted([(X + u * R * .78, yy + (abs(u) ** 1.5 * 9) + r.uniform(-5, 5), R * (.52 - .16 * abs(u))) for u in np.linspace(-1, 1, 7)], key=lambda p: p[1]):
            u, v = (x - a) / z, (y - dy) / (z * .66); D = np.hypot(u, v) + (val - .5) * .30 + kim * .42; m = D < 1; L = .40 + .15 * u - .36 * v + (val - .5) * .22 + kim * .5 - np.where(v > .45, .10, 0); mau_hoa(L, m, TUNG, PX); PX[m & (D > .86) & (v > .1), :3] = TUNG[0]; k2 = m & (v < -.42) & (kim > .10); PX[k2, :3] = rgb('#e4f0ee')
    s.outline('#0e1626'); return s.image(), (c, b)


def may(w, h, sd):
    """Một đám mây dưới chân núi. Gốc giữa chân."""
    r = np.random.default_rng(sd); x, y = grid(w, h); px = np.zeros((h, w, 4), np.uint8); B = [(h * .70 - (1 - abs(2 * t - 1) ** 1.6) * h * .34 * r.uniform(.6, 1.1), w * (.16 + .68 * t), h * r.uniform(.24, .34) * (1.15 - .75 * abs(2 * t - 1))) for t in np.linspace(0, 1, 11)] + [(h * .76, w * (.13 + .74 * t), h * .19) for t in np.linspace(0, 1, 9)]; n = noise(w, h, 30, 16, sd, 3) - .5; f = noise(w, h, 5, 4, sd + 1, 2) - .5
    for by, bx, br in sorted(B):
        u, v = (x - bx) / (br * 1.35), (y - by) / br; D = np.hypot(u, v) + n * .30 + f * .10; m = D < 1; s = .62 + .16 * u - .30 * v + n * .5 + f * .10 - np.clip(y / h - .62, 0, 1) * .5; mau_hoa(s, m, MAY, px)
    return Image.fromarray(px), (w / 2, h * .9)


def tuong_vien(du, dv, cuoi=False, cao=30):
    """Tường viền đá thấp từ (0, 0) tới (du, dv), trụ ở đầu đoạn (và cuối nếu cuoi)."""
    X, Y = du - dv, (du + dv) / 2; k = Khoi(int(abs(X) + 80), int(abs(Y) + 130)); k.ox = 40 + max(0, int(-X)); k.oy = 90 + max(0, int(-Y)); k.thanh((0, 0, 0), (du, dv, 0), 13, cao - 7, vl('gach', VIEND, .50, h=12, l=32)); k.thanh((0, 0, cao - 7), (du, dv, cao - 7), 18, 8, d_phang(.62))
    for u, v in [(0, 0)] + ([(du, dv)] if cuoi else []): k.hop(u - 11, v - 11, 0, u + 11, v + 11, cao + 10, vl('gach', VIEND, .54, h=20, l=40), d_phang(.62)); k.hop(u - 14, v - 14, cao + 10, u + 14, v + 14, cao + 17, d_phang(.60))
    L = math.hypot(du, dv); n = np.array([-dv, du]) / L * 9; a, c = np.array([0, 0.]), np.array([du, dv]); k.sat = [[tuple(a - n), tuple(c - n), tuple(c + n), tuple(a + n)]]; return k
def tru_den():
    """Trụ đá đội đèn, đứng ở đầu bậc và cửa sân."""
    k = Khoi(120, 220, 60, 170); k.hop(-17, -17, 0, 17, 17, 48, vl('gach', VIEND, .54, h=16, l=34), d_phang()); k.hop(-20, -20, 48, 20, 20, 56, d_phang(.60)); k.hop(-12, -12, 56, 12, 12, 82, vl('cua', DENG, .78, w=24, h=26, o=9)); k.hop(-20, -20, 82, 20, 20, 89, d_phang(.50)); k.hop(-13, -13, 89, 13, 13, 97, d_phang(.52)); k.hop(-5, -5, 97, 5, 5, 108, d_phang(.6)); k.dn.append((*k.P((12, 12, 70))[:2], 190, .75)); k.sat = [hv(-18, -18, 18, 18)]; return k


def cong_mon():
    """Cổng sơn môn ba gian: cột son trên bệ đá, mái ngói, gian giữa cao hơn. Trải theo u, gốc giữa lối đi."""
    k = Khoi(880, 900, 440, 620); a, b = 124, 262; son = lambda q=.54: vl('go', SON, q, doc=1); xa = lambda q=.50: vl('go', SON, q); vg = vl('phang', VANG, .62)
    for u, z in ((-b, 214), (-a, 286), (a, 286), (b, 214)):
        for v in (-24, 24): k.hop(u - 11, v - 11, 40, u + 11, v + 11, z, son())
        k.hop(u - 30, -46, 0, u + 30, 46, 14, vl('gach', VIEND, .50, h=14, l=40), d_phang(.62)); k.hop(u - 23, -39, 14, u + 23, 39, 44, vl('gach', VIEND, .56, h=15, l=36), d_phang(.66)); k.hop(u - 14, -28, 44, u + 14, 28, 52, vg)
    for x0, x1, z in ((-a, a, 236), (-b, -a, 170), (a, b, 170)):
        for v in (-24, 24): k.thanh((x0, v, z), (x1, v, z), 12, 20, xa()); k.thanh((x0, v, z + 34), (x1, v, z + 34), 12, 12, xa(.44))
        for u in np.linspace(x0, x1, 7 if x1 - x0 > 200 else 5)[1:-1]: k.hop(u - 4, 18, z + 20, u + 4, 30, z + 34, vg)
    k.moi(); k.hop(-46, 30, 218, 46, 36, 268, vl('phang', VANG, .55)); k.hop(-40, 36, 224, 40, 38, 262, vl('phang', ramp('#10233c', '#183453', '#24486c'), .5)); k.hop(-26, 38, 241, 24, 39.5, 246, vl('phang', THEP, .8, nhieu=0)); k.hop(-20, 38, 236, -16, 40, 251, vg); k.hop(-32, 38, 241, -22, 40, 246, vg)   # hoành phi: một thanh kiếm, không chữ
    for s in (-1, 1): x0, x1 = sorted((s * (a + 14), s * b)); mai_cong(k, x0, -26, x1, 26, 218, 58, 34, mai('tong'), rg=.55, nhac=20, vach=vl('vua', SON, .5), bo=DA)
    mai_cong(k, -a, -28, a, 28, 290, 74, 42, mai('tong'), rg=.55, nhac=26, vach=vl('vua', SON, .5), bo=DA)
    for s in (-1, 1): treo(k, (s * 78, 30, 236), 'do', 1.25, 1, 230, .85); treo(k, (s * 193, 30, 170), 'do', 1.05, 1, 180, .8)
    k.sat = [hv(u - 30, -46, u + 30, 46) for u in (-b, -a, a, b)]; k.xep = [hv(-b - 30, -28, b + 30, 28)]; return k


def hanh_lang(L):
    """Hành lang cột son lợp ngói chạy theo u, đi qua dưới mái được."""
    k = Khoi(int(L + 260), int(L / 2 + 330), 120, 200); n = max(1, round(L / 84)); k.hop(-6, -34, 0, L + 6, 34, 7, vl('gach', VIEND, .52, h=7, l=34), vl('gach', VIEND, .66, h=34, l=52)); D = []
    for i in range(n + 1):
        u = i * L / n
        for v in (-26, 26): k.hop(u - 5, v - 5, 7, u + 5, v + 5, 112, vl('go', SON, .54, doc=1)); D.append(hv(u - 7, v - 7, u + 7, v + 7))
        if i < n: treo(k, (u + L / n / 2, 30, 106), 'vang', .85, 1, 150, .6)
    for v in (-26, 26): k.thanh((0, v, 100), (L, v, 100), 8, 12, vl('go', SON, .48))
    mai_cong(k, 0, -26, L, 26, 110, 44, 20, mai('tong'), rg=1, nhac=6, vach=vl('vua', SON, .5), bo=DA); k.sat = D; k.xep = [hv(-6, -34, L + 6, 34)]; return k


def kiem_cam(cao=96, sd=0, gay=False):
    """Kiếm cũ cắm trong đá, hơi nghiêng. Gốc ở mũi cắm."""
    r = np.random.default_rng(sd); w = 60; h = cao + 16; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); n = np.array([r.uniform(-.13, .13), -1.]); n /= np.hypot(*n); q = np.array([-n[1], n[0]]); o = np.array([w / 2, h - 5.]); f = lambda a, b: tuple(o + n * a + q * b); g = cao * .62; m = ['#4a5268', '#7d879c', '#b6bfcc'] if sd % 3 else ['#5a4a44', '#8a7468', '#b8a48c']; ch = ['#5a3a2a', '#2c3e5c', '#5a2430'][sd % 3]
    d.polygon([f(0, -4.6), f(g, -4.6), f(g, 0), f(0, 0)], fill=m[2]); d.polygon([f(0, 0), f(g, 0), f(g, 4.6), f(0, 4.6)], fill=m[1]); d.line([f(0, 0), f(g, 0)], fill=m[0]); d.polygon([f(g, -13), f(g + 6, -14), f(g + 6, 14), f(g, 13)], fill='#b08a4a'); d.line([f(g + 5, -13), f(g + 5, 13)], fill='#e6c680'); d.polygon([f(g + 6, -2.6), f(cao - 7, -2.6), f(cao - 7, 2.6), f(g + 6, 2.6)], fill=ch); x, y = f(cao - 4, 0); d.ellipse([x - 4, y - 4, x + 4, y + 4], fill='#c89a52')
    a = np.array(im); a[..., 3] = np.where(a[..., 3] > 127, 255, 0); s = Sprite(w, h); s.px = a; s.outline('#17162c')
    for i in range(5): x = w / 2 + (i - 2) * 6; m_ = s.ell(x, h - 4 + (i % 2), 5, 3.4); s.fill(m_, tuple(int(c) for c in NUI[2 + i % 3]))
    return s.image(), (w / 2, h - 5)


def kiem_linh(kieu, H=170):
    """Ba thanh kiếm chọn chủ trên bệ đá: 'sang' (tự sáng), 'gay' (mẻ, gãy mũi), 'gi' (gỉ sét). Gốc giữa chân bệ."""
    w, h = 190, H + 76; be, _ = da_nui(170, 74, {'sang': 31, 'gay': 32, 'gi': 33}[kieu], co=0); s = Sprite(w, h); s.px[h - 74:, 10:180] = np.array(be); im = s.image(); L = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(L); M = dict(sang=['#3aa0e8', '#a8ecff', '#ffffff', '#6ad0ff', '#d8f8ff'], gay=['#7a7c88', '#aeb0b6', '#dcdcd8', '#8a8680', '#c8c4ba'], gi=['#6a3418', '#a8602a', '#d89244', '#7a4220', '#d0a050'])[kieu]
    n = np.array(dict(sang=(0, -1), gay=(-.24, -1), gi=(.16, -1))[kieu], float); n /= np.hypot(*n); q = np.array([-n[1], n[0]]); o = np.array([w / 2, h - 50.]); f = lambda a, b: tuple(o + n * a + q * b); g = H * (.60 if kieu != 'gay' else .52); b = 11
    d.polygon([f(-14, -b), f(g, -b), f(g, 0), f(-14, 0)], fill=M[2]); d.polygon([f(-14, 0), f(g, 0), f(g, b), f(-14, b)], fill=M[1]); d.line([f(-14, 0), f(g, 0)], fill=M[0], width=2); d.polygon([f(g, -30), f(g + 5, -34), f(g + 13, -26), f(g + 13, 26), f(g + 5, 34), f(g, 30)], fill=M[3]); d.line([f(g + 10, -25), f(g + 10, 25)], fill=M[4], width=3); d.polygon([f(g + 13, -5), f(g + 50, -5), f(g + 50, 5), f(g + 13, 5)], fill=M[0])
    for i in range(4): d.line([f(g + 18 + i * 9, -5), f(g + 22 + i * 9, 5)], fill=M[4], width=2)
    x, y = f(g + 56, 0); d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=M[3]); d.ellipse([x - 4, y - 5, x + 4, y + 2], fill=M[4]); a = np.array(L); a[..., 3] = np.where(a[..., 3] > 127, 255, 0)
    if kieu != 'sang':       # vết mẻ, vết gỉ
        z = noise(w, h, 7, 9, 5, 2); m = (a[..., 3] > 0) & (z > .62); a[m, :3] = (a[m, :3] * .62).astype(np.uint8)
        if kieu == 'gay': d2 = ImageDraw.Draw(k := Image.new('L', (w, h))); d2.polygon([f(g * .42, b + 2), f(g * .56, b + 2), f(g * .48, 2)], fill=1); d2.polygon([f(g * .76, -b - 2), f(g * .84, -b - 2), f(g * .80, -4)], fill=1); a[np.array(k) > 0] = 0
    K = Sprite(w, h); K.px = a; K.outline('#17162c' if kieu != 'sang' else '#1c4c8c'); im.alpha_composite(K.image()); d3 = ImageDraw.Draw(im)
    for i in range(6): x = w / 2 + (i - 2.5) * 9; d3.ellipse([x - 8, h - 47 + i % 2 * 3, x + 8, h - 37 + i % 2 * 3], fill=tuple(int(c) for c in NUI[2 + i % 3]) + (255,))
    im.sang = None
    if kieu == 'sang':
        sg = K.image(); e = ImageDraw.Draw(sg); r = np.random.default_rng(2)
        for i in range(9): x, y = w / 2 + (i - 4) * 12, h - 40 + r.uniform(-4, 6); c = r.uniform(9, 22); P = [(x - 4, y), (x + (i - 4) * 1.6, y - c), (x + 4, y)]; e.polygon(P, fill='#8ce4ff', outline='#2f79cc'); d3.polygon(P, fill='#8ce4ff', outline='#2f79cc')
        im.sang = sg; im.den = [(0, -100, 380, 1, )]
    return im, (w / 2, h - 12)


def kiem_da(H=720):
    """Kiếm đá khổng lồ cắm cạnh cổng: chuôi vòng, chắn hình cánh, lưỡi phủ rêu. Gốc giữa bệ."""
    w = 400; h = H + 30; s = Sprite(w, h); c = w / 2; DA_ = ramp('#5c5650', '#7f776c', '#a29a8c', '#c0b9aa', '#dad4c4', '#efebdf'); x, y = grid(w, h); v = noise(w, h, 40, 60, 3, 4) - .5; f = noise(w, h, 5, 6, 4, 2) - .5; nut_ = np.abs(noise(w, h, 46, 70, 8, 3) - .5) < .006; tex = v * .5 + f * .22 - nut_ * .4; g = 212; B = 47
    def mang(m, base=.58, vol=1.5, rd=5.): s.part(m, DA_, '#3a332f', base=base, vol=vol, round_=rd, tex=tex)
    luoi = s.poly([(c - B, g), (c + B, g), (c + B - 6, h - 40), (c, h - 20), (c - B + 6, h - 40)], False); s.part(luoi & (x < c), DA_, None, base=.72, vol=.4, tex=tex); s.part(luoi & (x >= c), DA_, None, base=.52, vol=.4, tex=tex); q = luoi & (np.abs(x - c) < 13); s.part(q, DA_, None, base=.44, vol=1., round_=4, tex=tex); s.fill(luoi & ~erode(erode(luoi)), '#3a332f'); s.fill(q & ~erode(q) & (y < h - 60), '#5c5650')
    mang(s.poly([(c - 20, 92), (c + 20, 92), (c + 24, 200), (c - 24, 200)], False), .56)                      # chuôi quấn dây
    for i in range(6): s.fill(s.stroke([(c - 21, 102 + i * 17), (c + 22, 112 + i * 17)], 3), '#6e665c')
    vong = s.ell(c, 52, 44, 46) & ~s.ell(c, 52, 22, 24); mang(vong, .62, 1.8, 4); mang(s.poly([(c - 30, 88), (c + 30, 88), (c + 24, 106), (c - 24, 106)], False), .66)
    for d in (-1, 1):         # chắn kiếm hình cánh chim, ba lớp lông
        for i, (a, b_, l) in enumerate(((168, 176, 60), (140, 196, 52), (108, 214, 44))): mang(s.poly([(c + d * 18, 196 + i * 8), (c + d * a * .6, b_ - 14), (c + d * a, b_ - 30 + i * 6, 1), (c + d * (a - 14), b_ + 10), (c + d * a * .5, 230 + i * 7), (c + d * 14, 240)]), .60 + i * .05, 1.8, 3)
    mang(s.poly([(c - 34, 192), (c + 34, 192), (c + 30, 236), (c, 262), (c - 30, 236)], False), .70, 1.6, 4); mang(s.ell(c, 220, 15, 15), .50, 2., 3); m = s.px[..., 3] > 0
    reu = m & (noise(w, h, 26, 22, 12, 3) + f * .3 > .60 - np.clip((y - 420) / 1300, 0, .3)) & (y > 200); s.px[reu, :3] = LA['reu'][np.clip(((.42 + f + v * .6) * 6).astype(int), 0, 5)][reu]; s.outline('#17162c')
    im = s.image()
    for i, (a, b_, W_, H_) in enumerate(((c - 92, 0, 170, 116), (c + 86, 2, 180, 104), (c, 10, 210, 84), (c - 128, 16, 120, 66), (c + 120, 16, 130, 62))): t, _ = da_nui(W_, H_, 50 + i, co=.4); im.alpha_composite(t, (int(min(max(a - W_ / 2, 0), w - W_)), int(h - H_ - 16 + b_)))
    im.sang = None; return im, (c, h - 24)


def dinh_huong():
    """Đỉnh hương đồng ba chân trước chính điện."""
    k = Khoi(220, 260, 110, 190); D_ = ramp('#2e2414', '#54431f', '#80682c', '#ab8c3c', '#d2b458', '#f2dc8c'); m = vl('vua', D_, .56); e = vl('phang', D_, .60)
    k.tru(0, 0, 0, 10, 66, vl('gach', VIEND, .54, h=10, l=26), nap=d_phang(.66))
    for a in (.3, 2.4, 4.5): u, v = math.cos(a) * 30, math.sin(a) * 30; k.thanh((u * 1.25, v * 1.25, 10), (u, v, 40), 11, 8, vl('phang', D_, .42))
    k.tru(0, 0, 34, 84, 56, m, lambda t: .62 + .50 * math.sin(math.pi * (.14 + t * .66)), n=18); k.tru(0, 0, 82, 90, 60, e, n=18, nap=vl('phang', ramp('#4a4038', '#6e6256', '#94887a'), .5, nhieu=.5))
    for s in (-1, 1): k.hop(s * 28 - 5, -s * 28 - 5, 86, s * 28 + 5, -s * 28 + 5, 114, e)
    for u, v in ((-8, 4), (8, -2), (2, 12)): k.hop(u - 1.5, v - 1.5, 88, u + 1.5, v + 1.5, 118, vl('phang', SON, .6))
    k.khoi = [(0, 0, 122)]; k.sat = [[(48 * math.cos(a), 48 * math.sin(a)) for a in np.linspace(0, math.tau, 13)[:-1]]]; return k
def gia_kiem():
    """Giá gỗ dựng kiếm trước nhà."""
    k = Khoi(220, 230, 110, 170); g = g_go
    for u in (-52, 52): k.hop(u - 4, -4, 0, u + 4, 4, 82, g(.54, doc=1)); k.thanh((u, -16, 0), (u, 16, 0), 7, 6, g(.46))
    for z in (18, 70): k.thanh((-56, 0, z), (56, 0, z), 7, 6, g(.56))
    for i, u in enumerate((-36, -18, 0, 18, 36)): k.hop(u - 3, 3, 14, u + 3, 6, 64, vl('phang', THEP, .72)); k.hop(u - 9, 2, 64, u + 9, 7, 69, vl('phang', VANG, .6)); k.hop(u - 2, 3, 69, u + 2, 6, 88, vl('go', SON if i % 2 else GO, .5, doc=1))
    k.sat = [hv(-56, -16, 56, 16)]; return k
def tung_chau(sd=0):
    """Cây tùng nhỏ trồng trong bồn đá trên sân."""
    im, (a, b) = tung(200, 190, 40 + sd); w, h = 220, 216; o = Image.new('RGBA', (w, h)); s = Sprite(w, h)
    for ry, c in ((0, VIEND[2]), (-7, VIEND[4]), (-9, GOTOI[2])): s.fill(s.ell(w / 2, h - 26 + ry, 62 if c is not GOTOI[2] else 53, 24 if c is not GOTOI[2] else 18), tuple(int(q) for q in c))
    s.outline(VIEN); o = s.image(); o.alpha_composite(im, (10, h - 190 - 28)); im2 = bui(90, 40, 'reu', 4); o.alpha_composite(im2, (64, h - 62)); o.sang = None; return o, (w / 2, h - 24)


if __name__ == '__main__':
    import time; t0 = time.time(); q = Image.new('RGBA', (2300, 1900), '#6c8a58'); X = Y = hh = 0; K = lambda k: k.ve()
    for f in (lambda: cong_mon().ve(), lambda: kiem_da()[0], lambda: hanh_lang(260).ve(), lambda: lau(176, 112, 'tong', cot=SON, da=True, cao2=74, gian=(4, 2)).ve(), lambda: lau(92, 66, 'tong', tang=1, cot=SON, da=True, san=20, cao1=112, ra=42).ve(), lambda: da_nui(300, 330, 1)[0], lambda: da_nui(170, 120, 2)[0], lambda: da_nui(90, 60, 3)[0], lambda: tung(230, 270, 1)[0], lambda: tung(170, 200, 2)[0], lambda: may(420, 190, 1)[0], lambda: kiem_linh('sang')[0], lambda: kiem_linh('gay')[0], lambda: kiem_linh('gi')[0], lambda: kiem_cam(96, 1)[0], lambda: kiem_cam(84, 3)[0], lambda: dinh_huong().ve(), lambda: gia_kiem().ve(), lambda: tru_den().ve(), lambda: tuong_vien(120, 0).ve(), lambda: tuong_vien(0, 120).ve(), lambda: tung_chau()[0], lambda: ren('tong').ve(), lambda: bui(110, 74, 'do-quyen', 3)):
        g = f(); g = g.crop(g.getbbox())
        if X + g.width > 2300: X, Y, hh = 0, Y + hh + 10, 0
        q.alpha_composite(g, (X, Y)); X += g.width + 12; hh = max(hh, g.height)
    q.convert('RGB').save('/tmp/cheo/dk.png'); print(Y + hh, time.time() - t0)
