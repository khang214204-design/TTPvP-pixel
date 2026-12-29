"""Đồ vật khu Làng: nhà, cây, giếng, cổng, sân tập. Cùng bộ công cụ, góc nhìn và cỡ người với lôi đài (người cao ~105 px)."""
import sys, math
sys.argv = [sys.argv[0], 'ra'] + sys.argv[1:]   # loidai.py đọc thư mục ra ở đây
import numpy as np
from PIL import Image, ImageDraw
from pix import Sprite, ramp, noise, erode, dilate, shift, rgb, blur, curve
from loidai import o_voronoi, grid, den_long, dai_mau, BAY
VIEN = '#231824'
GOC = dict(ky=.5, kz=1., thang=False)      # máy nhìn, mặc định góc A chéo 2:1. ham-mo/ma-ve/ham.py đổi sang góc khác. thang: nhìn thẳng (u sang phải, v đi xuống)
def san(u, v):                   # điểm sàn ra màn; chéo và thẳng cùng một tỷ lệ, chỉ xoay 45 độ
    return (u * 2 ** .5, v * 2 ** .5 * GOC['ky']) if GOC['thang'] else (u - v, (u + v) * GOC['ky'])
GO = ramp('#3a2226', '#573229', '#7a4a33', '#9c6640', '#bd8750', '#d9ab6c')
GOTOI = ramp('#271820', '#3d2527', '#59372f', '#77503c', '#946a4a')
SON = ramp('#4a1a24', '#6e2529', '#963a30', '#bb563b', '#d97a4c')
VOI = ramp('#8f7a78', '#b39c8c', '#d3bea2', '#e9d9b8', '#f7ecd0')
DA = ramp('#3b3748', '#555164', '#737082', '#93909c', '#b5b1b2', '#d6d0c6')
NGOI = dict(xam=ramp('#1a2340', '#273759', '#374e74', '#4d688e', '#6d8bab', '#a0b8ca'), xanh=ramp('#142a42', '#1c405c', '#285874', '#39728c', '#5c95a6', '#98c2c8'), go=ramp('#33202a', '#523230', '#75492f', '#996538', '#bd884c', '#dcb06c'),
            cam=ramp('#4a1f1e', '#7a3423', '#a84f2a', '#cc6e35', '#e39250', '#f4bd80'), ngoc=ramp('#12313a', '#1b4b4f', '#286a66', '#3a8a7e', '#62ab98', '#a0d0ba'), lam=ramp('#171d3c', '#243058', '#344878', '#4a6496', '#6e88b4', '#a4b8d2'), den=ramp('#1d1a26', '#2e2a36', '#443e4a', '#5c5460', '#7b717a', '#a49a9c'))
VANG = ramp('#6b3f1c', '#966022', '#c4892e', '#e6b548', '#f7d976', '#fff0b4')      # bờ nóc mạ vàng
TRANH = ramp('#5a3a30', '#7d5639', '#a27a45', '#c49c56', '#debd70', '#f0dc98')
LA = dict(xanh=ramp('#1c3a35', '#27523c', '#377043', '#55904a', '#80b153', '#b3d067'), gia=ramp('#18313a', '#214740', '#2f6147', '#477f4e', '#6b9d56', '#99bd66'),
          vang=ramp('#4b3a2c', '#76552f', '#a87a35', '#d0a242', '#eac65c', '#f9e58c'), dao=ramp('#5b2e4a', '#8a4363', '#bb6483', '#df8ba0', '#f4b4bd', '#ffdcda'), truc=ramp('#1b3f38', '#28603f', '#3c8147', '#62a350', '#93c25f', '#c5dc82'))


def phat(s, m, c=None, dem=None):
    """Đánh dấu phần tự sáng về đêm (cửa sổ, đèn, lửa). Phần nào bị vẽ đè lên sau đó thì tự bỏ."""
    if c is not None: s.fill(m, c)
    if not hasattr(s, 'sgm'): s.sgm = np.zeros((s.h, s.w), bool); s.sgp = np.zeros_like(s.px); s.sge = np.zeros_like(s.px)
    s.sgm |= m; s.sgp[m] = s.px[m]; s.sge[m] = (s.px if dem is None else dem)[m]


def xong(s, goc, den=(), khoi=()):
    """Đóng gói: ảnh, phần tự sáng, đèn [(x, y, bán kính, độ mạnh)] và chỗ khói bay, tính từ gốc."""
    im = s.image(); im.sang = None; im.den = [(a - goc[0], b - goc[1], *q) for a, b, *q in list(den) + getattr(s, 'dn', [])]; im.khoi = [(a - goc[0], b - goc[1]) for a, b in khoi]
    if hasattr(s, 'sgm'):
        m = s.sgm & (s.px == s.sgp).all(-1)
        if m.any(): e = np.zeros_like(s.px); e[m] = s.sge[m]; im.sang = Image.fromarray(e, 'RGBA')
    return im, goc


DEN = dict(do=ramp('#a32a1c', '#d8481f', '#f47a2a', '#ffb14a', '#ffe08a'), vang=ramp('#c8742a', '#eb9f38', '#fcc653', '#ffe284', '#fff6c4'))


def den(s, x, y, mau='vang', r=170, a=.9, to=1.):
    """Đèn lồng treo ở (x, y)."""
    q = to; s.fill(s.stroke([(x, y), (x, y + 7 * q)], 1.6), VIEN); cy = y + 18 * q; b = s.ell(x, cy, 10.5 * q, 11.5 * q); s.fill(b, VIEN)
    m = s.ell(x, cy, 9.2 * q, 10.2 * q); s.part(m, DEN[mau], None, base=.66, vol=1.1)
    for k in (-4.6, 0, 4.6): s.fill(s.stroke([(x + k * .6 * q, cy - 9 * q), (x + k * q, cy), (x + k * .6 * q, cy + 9 * q)], .9), DEN[mau][1])
    phat(s, m); 
    for d in (-1, 1): s.fill(s.stroke([(x - 5 * q, cy + d * 10.5 * q), (x + 5 * q, cy + d * 10.5 * q)], 3.6), VIEN); s.fill(s.stroke([(x - 4.4 * q, cy + d * 10.5 * q), (x + 4.4 * q, cy + d * 10.5 * q)], 1.8), '#d9a441')
    s.fill(s.stroke([(x, cy + 12 * q), (x, cy + 21 * q)], 2.6, 1.2), '#c23a22')
    s.dn = getattr(s, 'dn', []) + [(x, cy, r, a)]


def han(m, d=1):
    for _ in range(d): m = dilate(m)
    return m


# ---------------------------------------------------------------- cây
def tan_la(w, h, mau, seed, n=None, r0=None, cx=None, cy=None, rx=None, ry=None):
    """Tán lá: nhiều chùm chồng nhau, chùm dưới đè chùm trên, lá là ô voronoi nhỏ. Sáng từ trên phải."""
    r = np.random.default_rng(seed); rp = LA[mau]
    x, y = grid(w, h); cx = cx or w / 2; cy = cy or h / 2; rx = rx or w * .5 - 8; ry = ry or h * .5 - 6; r0 = r0 or min(rx, ry) * .42
    n = n or int(rx * ry / r0 ** 2 * 2.6)
    e, val = o_voronoi(w, h, 7.5, seed + 1, .8); e2, val2 = o_voronoi(w, h, 15, seed + 2, .8)
    px = np.zeros((h, w, 4), np.uint8); B = []
    for i in range(n):
        a, q = r.uniform(0, math.tau), math.sqrt(r.uniform(0, 1)) * .86
        B.append((cy + math.sin(a) * q * (ry - r0 * .5), cx + math.cos(a) * q * (rx - r0 * .5), r0 * r.uniform(.72, 1.18)))
    B += [(cy + math.sin(a) * ry * .34, cx + math.cos(a) * rx * .42, r0 * 1.15) for a in np.arange(0, 6.2, .8)] + [(cy, cx, r0 * 1.2)]
    for by, bx, br in sorted(B):
        u, v = (x - bx) / br, (y - by) / (br * .84)
        d = np.hypot(u, v) + (val - .5) * .42 + (val2 - .5) * .22
        m = d < 1
        s = .47 + .20 * ((bx - cx) / rx * .7 - (by - cy) / ry * 1.1) + .27 * u - .40 * v + (val - .5) * .30 - np.where(e < 1.1, .10, 0)
        k = np.clip((s * 6).astype(int), 0, 5)
        px[m, :3] = rp[k][m]; px[m, 3] = 255
        vien = m & (d > .90) & (v > .15); px[vien, :3] = rp[0]
    m = px[..., 3] > 0; ng = han(m) & ~m; px[ng] = (*rgb(VIEN), 255)
    return px


def cay(w, h, mau, seed, than=.36):
    """Cây tán tròn, gốc ở (w/2, h-6)."""
    s = Sprite(w, h); r = np.random.default_rng(seed); c = w / 2; b = h - 7; t = max(7, w * .052); th = int(h * than)
    tex = (noise(w, h, 4, 26, seed, 3) - .5) * .9
    g = [(c - t * 2.1, b + 2, 1), (c - t * 1.05, b - th * .25), (c - t * .8, b - th), (c + t * .8, b - th), (c + t, b - th * .25), (c + t * 2.3, b + 3, 1), (c + t * .7, b), (c, b + 4), (c - t * .8, b)]
    s.part(s.poly(g), GOTOI, VIEN, base=.5, vol=2.2, tex=tex)
    for d in (-1, 1):
        s.part(s.stroke([(c, b - th * .72), (c + d * w * .12, b - th * 1.05), (c + d * w * .2, b - th * 1.45)], t * 1.1, t * .5), GOTOI, VIEN, base=.45, tex=tex)
    hh = int(h - th * .62); la = tan_la(w, hh, mau, seed)
    m = la[..., 3] > 0; s.px[:hh][m] = la[m]
    bong = shift(m, 0, 0)  # bóng tán đổ lên thân
    y0 = np.zeros((h, w), bool); y0[:hh] = m; y1 = np.zeros_like(y0); y1[14:] = y0[:-14]
    q = y1 & ~y0 & (s.px[..., 3] > 0); s.px[q, :3] = (s.px[q, :3] * .62).astype(np.uint8)
    return s.image()


def bui(w, h, mau, seed, hoa=None):
    px = tan_la(w, h, mau, seed, r0=min(w, h) * .27, cy=h * .52)
    if hoa:
        r = np.random.default_rng(seed + 5); ys, xs = np.nonzero(px[..., 3] > 0)
        for i in r.integers(0, len(ys), int(w * h / 210)):
            Y, X = ys[i], xs[i]
            if 2 < X < w - 3 and 2 < Y < h - 3 and px[Y - 2:Y + 3, X - 2:X + 3, 3].all():
                for a, b in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)): px[Y + b, X + a, :3] = rgb(hoa)
                px[Y, X, :3] = rgb('#fff2b0'); px[Y + 2, X, :3] = LA[mau][0]
    return Image.fromarray(px, 'RGBA')


def truc(w, h, seed, n=13):
    """Bụi trúc: thân có đốt, lá thành chùm nhọn rủ."""
    r = np.random.default_rng(seed); s = Sprite(w, h); T = ramp('#2c4a34', '#4a7440', '#74a04c', '#a9c766'); rp = LA['truc']
    X = np.sort(r.uniform(w * .24, w * .76, n)); thu = r.permutation(n)
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    for k in thu:
        x0 = X[k]; ng = (x0 - w / 2) / w * r.uniform(50, 100) + r.uniform(-8, 8); H = h * r.uniform(.68, .95); y0 = h - 8 + r.uniform(-9, 3); f = lambda t: (x0 + ng * t * t, y0 - H * t)
        t = np.linspace(0, 1, 40); P = [f(q) for q in t]
        d.line(P, fill=VIEN, width=7); d.line(P, fill=tuple(T[1]) + (255,), width=5); d.line([(a + 1, b) for a, b in P], fill=tuple(T[2]) + (255,), width=2)
        for q in np.arange(.06, .95, 24 / H):
            a, b = f(q); d.line([(a - 3, b), (a + 3, b)], fill=tuple(T[3]) + (255,)); d.line([(a - 3, b + 1), (a + 3, b + 1)], fill=tuple(T[0]) + (255,))
        for q in np.concatenate([r.uniform(.42, 1, 13), r.uniform(.86, 1.0, 5)]):
            a, b = f(q); g0 = r.choice([-1, 1]); a += g0 * r.uniform(2, 14); b += r.uniform(-4, 6); c = int(np.clip(1 + q * 2.6 + g0 * .5 + r.uniform(-.8, .8), 0, 5))
            for j in range(int(r.integers(4, 7))):
                g = math.radians(r.uniform(5, 85)); L = r.uniform(13, 25); dx, dy = g0 * math.cos(g) * L, math.sin(g) * L; nx, ny = -dy / L * 2.1, dx / L * 2.1
                pl = [(a, b), (a + dx * .4 + nx, b + dy * .4 + ny), (a + dx, b + dy), (a + dx * .4 - nx, b + dy * .4 - ny)]
                d.polygon(pl, fill=tuple(rp[max(0, c - (j % 2))]) + (255,)); d.line([pl[0], pl[2]], fill=tuple(rp[max(0, c - 1)]) + (255,))
    a = np.array(im); a[..., 3] = np.where(a[..., 3] > 127, 255, 0); m = a[..., 3] > 0; a[han(m) & ~m] = (*rgb('#17302f'), 255)
    return Image.fromarray(a, 'RGBA')


# ---------------------------------------------------------------- nhà
def mai_ngoi(s, cx, yE, w, h, rp, noc=.62, bo=None):
    """Mái ngói dốc trước: noc = bề rộng nóc so với diềm; hai góc diềm hất lên."""
    a, n = w / 2, w * noc / 2; ye = yE
    P = [(cx - n, ye - h, 1), (cx + n, ye - h, 1), (cx + n + (a - n) * .30, ye - h * .52), (cx + a * .93, ye - h * .13), (cx + a + 7, ye - 19, 1), (cx + a + 3, ye - 4), (cx + a * .9, ye + 3), (cx + a * .5, ye + 6), (cx, ye + 7),
         (cx - a * .5, ye + 6), (cx - a * .9, ye + 3), (cx - a - 3, ye - 4), (cx - a - 7, ye - 19, 1), (cx - a * .93, ye - h * .13), (cx - n - (a - n) * .30, ye - h * .52)]
    m = s.poly(P); x, y = grid(s.w, s.h); t = np.clip((y - ye + h) / h, 0, 1)
    nua = n + (a - n) * (.30 * np.clip(t / .48, 0, 1) + .63 * np.clip((t - .48) / .39, 0, 1) + .07 * np.clip((t - .87) / .13, 0, 1)); nua = np.maximum(nua, 1)
    u = (x - cx) / a * (a / (n * .75 + a * .25 + (a * .75 - n * .75) * t)); cot = u * a / 13.; f = cot - np.floor(cot)          # hàng ngói ống
    hang = np.mod(y + np.floor(cot) * 0, 11)
    tex = np.where(f < .5, .20 * np.sin(f / .5 * math.pi) + .08 * (f > .22) * (f < .4), -.20) + np.where((hang < 1.6) & (f >= .5), -.16, 0) + np.where((hang < 1.) & (f < .5), -.12, 0)
    tex = tex + (noise(s.w, s.h, 46, 26, 5, 3) - .5) * .42 - t * .06 + (x - cx) / a * .07
    s.part(m, rp, None, base=.46, vol=.5, tex=tex)
    reu = m & (noise(s.w, s.h, 34, 20, 9, 3) > .62) & (f < .5); s.px[reu, :3] = (s.px[reu, :3] * .6 + np.array([94, 128, 70]) * .4).astype(np.uint8)
    # diềm: đầu ngói tròn
    day = m & ~shift(m, 0, -5); s.fill(day, rp[1]); s.fill(day & (f < .5), rp[4]); s.fill(m & ~shift(m, 0, -1), VIEN)
    s.fill(m & ~erode(m), VIEN)
    rp = rp if bo is None else bo
    for d in (-1, 1):      # bờ dải chạy xuống góc
        q = [(cx + d * n, ye - h + 2), (cx + d * (n + (a - n) * .30), ye - h * .52), (cx + d * a * .93, ye - h * .13), (cx + d * (a + 8), ye - 21)]
        s.fill(s.stroke(q, 12, 9), VIEN); s.fill(s.stroke(q, 8.5, 6), rp[2]); s.fill(s.stroke([(p, r - 2) for p, r in q], 3, 2), rp[4])
    q = [(cx - n - 5, ye - h - 2), (cx, ye - h + 1), (cx + n + 5, ye - h - 2)]
    s.fill(s.stroke(q, 17), VIEN); s.fill(s.stroke(q, 13), rp[2]); s.fill(s.stroke([(p, r - 4) for p, r in q], 4), rp[4]); s.fill(s.stroke([(p, r + 4) for p, r in q], 2), rp[1])
    for d in (-1, 1):
        g = [(cx + d * (n + 2), ye - h), (cx + d * (n + 13), ye - h - 6), (cx + d * (n + 13), ye - h - 21)]; s.fill(s.stroke(g, 11, 6), VIEN); s.fill(s.stroke(g, 7.5, 3), rp[3])
    return m


def mai_tranh(s, cx, yE, w, h, seed=3, rp=TRANH):
    """Mái tranh: lớp rơm dày, mép xơ."""
    a = w / 2; n = a * .74; P = [(cx - n, yE - h), (cx - n * .4, yE - h - 7), (cx + n * .4, yE - h - 7), (cx + n, yE - h), (cx + a * .93, yE - h * .36), (cx + a + 3, yE - 4), (cx + a * .86, yE + 8), (cx, yE + 11), (cx - a * .86, yE + 8), (cx - a - 3, yE - 4), (cx - a * .93, yE - h * .36)]
    x, y = grid(s.w, s.h); xo = (noise(s.w, s.h, 3.2, 60, seed, 1) - .5) * 15; t = (y - yE + h) / h
    m0 = s.poly(P); m = np.zeros_like(m0)
    yy = np.clip((y + xo * np.clip(t * 1.4 - .4, 0, 1)).astype(int), 0, s.h - 1); m = m0[yy, x.astype(int)]
    soi = noise(s.w, s.h, 2.2, 34, seed + 1, 2) - .5; lop = np.mod(y + xo * .8 + 6 * np.sin(x * .03), 27) / 27
    s.part(m, rp, VIEN, base=.56, vol=1.1, round_=6, tex=soi * .85 + (lop - .5) * .30 - np.where(lop < .09, .22, 0) + (noise(s.w, s.h, 60, 30, seed + 4, 2) - .5) * .3)
    q = [(cx - n - 2, yE - h - 1), (cx, yE - h - 7), (cx + n + 2, yE - h - 1)]
    s.fill(s.stroke(q, 17), VIEN); r = s.stroke(q, 13); s.part(r, rp, None, base=.66, vol=1.2, tex=soi * .7)
    for k in np.linspace(-n * .92, n * .92, 7):
        for d in (-1, 1): s.fill(s.stroke([(cx + k - d * 6, yE - h + 9), (cx + k + d * 6, yE - h - 15)], 3.4), VIEN); s.fill(s.stroke([(cx + k - d * 6, yE - h + 9), (cx + k + d * 6, yE - h - 15)], 1.7), GO[3])
    return m


def nha(w, hw, gian, mai, hr, noc=.62, seed=1, cot=GO, them=None, kieu={}, mo=False, tang2=None, bo=None, tuong=VOI):
    """Nhà nhìn thẳng mặt trước. Trả (ảnh, chân). Chân = (x giữa, y mép trước thềm)."""
    t2 = tang2 or {}; W = int(w + 150); H = int(hr + hw + 104 + (t2['hw'] + t2['hr'] + 10 if t2 else 0)); s = Sprite(W, H); cx = W / 2; yb = H - 32; y1 = yb - 17; y0 = y1 - hw; L, R = cx - w / 2, cx + w / 2
    hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False); vet = (noise(W, H, 30, 20, seed, 3) - .5); x, y = grid(W, H)
    # thềm đá
    e, val = o_voronoi(W, H, 30, seed + 3, .5); s.part(hop(L - 16, y1, R + 16, yb), DA, VIEN, base=.48, vol=.8, tex=(val - .5) * .3 + vet * .4 - np.where(e < 1.2, .3, 0)); s.fill(hop(L - 15, y1 + 1, R + 15, y1 + 4), DA[5])
    # tường vôi + gỗ
    s.part(hop(L, y0, R, y1), tuong, VIEN, base=.72, vol=.25, tex=vet * .55 - np.clip((y - y1 + 26) / 26, 0, 1) * .22)
    b = w / gian
    for g in range(gian):
        a, c = L + g * b, L + (g + 1) * b; m = (a + c) / 2
        s.part(hop(a, y1 - hw * .30, c, y1), GO, VIEN, base=.42, vol=.5, tex=(noise(W, H, 5, 40, seed + 7, 2) - .5) * .5 - np.where(np.mod(x - a, 15) < 1.2, .28, 0))
        if g == gian // 2:     # cửa hai cánh
            dw = min(b * .42, 44); s.fill(hop(m - dw - 5, y0 + 16, m + dw + 5, y1), VIEN); s.part(hop(m - dw - 3, y0 + 18, m + dw + 3, y1), cot, None, base=.62, vol=.4)
            if mo:              # cửa giữa mở, thấy trong nhà
                o = hop(m - dw, y0 + 25, m + dw, y1); v = -np.abs(x - m) / dw * .3 - np.clip((y - y1 + 30) / 30, 0, 1) * .2
                def trong():       # án thư, tranh treo ở vách sau
                    s.fill(hop(m - 9, y0 + 36, m + 9, y0 + 66), GO[1]); s.fill(hop(m - 7, y0 + 38, m + 7, y0 + 64), '#e8d8b4'); s.fill(s.stroke([(m - 4, y0 + 57), (m, y0 + 46), (m + 4, y0 + 57)], 2), GO[1])
                    s.fill(hop(m - 20, y1 - 30, m + 20, y1 - 25), GO[1]); s.fill(hop(m - 17, y1 - 25, m - 13, y1 - 10), GO[1]); s.fill(hop(m + 13, y1 - 25, m + 17, y1 - 10), GO[1]); s.part(s.ell(m, y1 - 34, 6, 4.4), DA, None, base=.6)
                s.part(o, ramp('#6b3a2a', '#9a5a34', '#cf8a44', '#f2bd62', '#ffe39a'), None, base=.95, vol=0, tex=v); trong(); toi = s.px.copy()
                s.part(o, ramp('#2a1a20', '#3a2426', '#50322c', '#6b4636'), None, base=.8, vol=0, tex=v); trong(); q = s.px[o]; q[:, :3] = (q[:, :3] * .8).astype(np.uint8); s.px[o] = q
                phat(s, o, dem=toi); s.dn = getattr(s, 'dn', []) + [(m, y1 - 20, 210, .8)]
                for d in (-1, 1): p, q = (m - dw - 1, m - dw + 13) if d < 0 else (m + dw - 13, m + dw + 1); s.part(hop(p, y0 + 24, q, y1), GO, VIEN, base=.42, vol=.7)
            for d in () if mo else (-1, 1):
                p, q = (m - dw, m - 1) if d < 0 else (m + 1, m + dw); s.part(hop(p, y0 + 25, q, y1), GO, VIEN, base=.5, vol=.7, tex=(noise(W, H, 4, 50, seed + 8, 2) - .5) * .5)
                phat(s, hop(p + 6, y0 + 32, q - 6, y0 + 32 + hw * .34), '#ffdf94')
                for k in np.arange(p + 6, q - 4, 7): s.fill(hop(k, y0 + 32, k + 2, y0 + 32 + hw * .34), GO[1])
                for k in np.arange(y0 + 32, y0 + 34 + hw * .34, 11): s.fill(hop(p + 6, k, q - 6, k + 2), GO[1])
                s.part(hop(p + 6, y1 - hw * .27, q - 6, y1 - 8), GO, '#573229', base=.6, vol=.9); s.part(s.ell(m + d * 7, y1 - hw * .36, 3, 3.4), ramp('#8a5a2a', '#e2b95a', '#fbe79a'), VIEN)
        elif g in kieu:        # vách treo tỏi, ớt
            s.fill(s.stroke([(a + 14, y0 + 27), (c - 14, y0 + 27)], 3.6), VIEN); s.fill(s.stroke([(a + 14, y0 + 27), (c - 14, y0 + 27)], 1.8), GO[4])
            for i, k in enumerate(np.linspace(a + 22, c - 22, 5)): treo_do(s, k, y0 + 27, kieu[g][i % len(kieu[g])], 34 + (i * 7) % 11)
        else:                  # cửa sổ chấn song
            ww, wh = b * .31, hw * .32; yc = y0 + hw * .41; s.fill(hop(m - ww - 6, yc - wh / 2 - 6, m + ww + 6, yc + wh / 2 + 6), VIEN); s.part(hop(m - ww - 5, yc - wh / 2 - 5, m + ww + 5, yc + wh / 2 + 5), cot, None, base=.62, vol=.6)
            o = hop(m - ww, yc - wh / 2, m + ww, yc + wh / 2); s.part(o, ramp('#c98f4e', '#e8b766', '#f8d88e', '#fff0bc'), None, base=.62, vol=0, tex=vet * .8); phat(s, o); s.dn = getattr(s, 'dn', []) + [(m, yc + 30, 110, .42)]
            for k in np.linspace(m - ww, m + ww, 6): s.fill(hop(k - 1, yc - wh / 2, k + 1, yc + wh / 2), GO[1])
            for k in np.linspace(yc - wh / 2, yc + wh / 2, 4): s.fill(hop(m - ww, k - 1, m + ww, k + 1), GO[1])
            s.fill(hop(m - ww - 9, yc + wh / 2 + 5, m + ww + 9, yc + wh / 2 + 11), VIEN); s.fill(hop(m - ww - 8, yc + wh / 2 + 6, m + ww + 8, yc + wh / 2 + 9), GO[4])
    for g in range(gian + 1):
        k = L + g * b; s.part(hop(k - 6, y0, k + 6, y1), cot, VIEN, base=.5, vol=0, tex=np.clip(1 - np.abs(x - k - 2) / 5, 0, 1) * .4 - .08); s.part(hop(k - 9, y1 - 9, k + 9, y1 + 1), DA, VIEN, base=.7, vol=.7)
    s.part(hop(L - 4, y0 + 2, R + 4, y0 + 15), cot, VIEN, base=.55, vol=.7)
    # bậc thềm
    for k in range(3): s.part(hop(cx - 48 - k * 7, y1 + 3 + k * 11, cx + 48 + k * 7, y1 + 16 + k * 11), DA, VIEN, base=.72, vol=.7, tex=vet * .4)
    yE = y0 + 17; toi_ = hop(L, yE, R, yE + 30) & (y < yE + 24 + 3 * np.sin(x * .5)); s.px[toi_, :3] = (s.px[toi_, :3] * np.array([.56, .5, .62])).astype(np.uint8)
    for k in np.arange(L - 34, R + 36, 15): s.fill(hop(k, yE + 2, k + 6, yE + 13), VIEN); s.fill(hop(k + 1, yE + 3, k + 5, yE + 11), GO[2])
    if t2:                     # tầng trên: vách thấp có cửa sổ, mái thứ hai
        w2 = w * t2['w']; yb2 = yE - hr + 6; yt = yb2 - t2['hw'] - 8; cot2 = t2.get('cot', SON); lc = t2.get('lan_can'); d2 = 38 if lc else 12; s.part(hop(cx - w2 / 2, yt - 6, cx + w2 / 2, yb2), t2.get('tuong', SON), VIEN, base=.68 if 'tuong' in t2 else .5, vol=.4, tex=vet * .4)
        n2 = t2['gian']; r2 = t2.get('cua', .36); b2 = w2 / n2
        for g in range(n2):
            m = cx - w2 / 2 + (g + .5) * b2; o = hop(m - b2 * r2, yt + 16, m + b2 * r2, yb2 - d2); s.fill(han(o, 3), VIEN); s.part(o, ramp('#c98f4e', '#e8b766', '#f8d88e', '#fff0bc'), None, base=.6, vol=0, tex=vet * .8); phat(s, o)
            for k in np.linspace(m - b2 * r2, m + b2 * r2, 6): s.fill(hop(k - 1, yt + 16, k + 1, yb2 - d2), GO[1])
        for g in range(n2 + 1): k = cx - w2 / 2 + g * b2; s.part(hop(k - 5, yt, k + 5, yb2), cot2, VIEN, base=.55, vol=1.2)
    if mai == 'tranh': mai_tranh(s, cx, yE, w + 104, hr, seed)
    else: mai_ngoi(s, cx, yE, w + 104, hr, NGOI[mai], noc, bo)
    if t2:
        if lc:                 # lan can lầu hai, đứng trên nóc mái dưới
            yl = yE - hr + 4; s.fill(hop(cx - w2 / 2 - 9, yl - 36, cx + w2 / 2 + 9, yl + 3), VIEN); s.part(hop(cx - w2 / 2 - 7, yl - 34, cx + w2 / 2 + 7, yl + 1), cot2, None, base=.36, vol=.2)
            for k in np.arange(cx - w2 / 2 - 2, cx + w2 / 2 + 2, 9): s.fill(hop(k, yl - 26, k + 4, yl - 6), cot2[3])
            for a, b in ((-36, -27), (-7, 3)): s.part(hop(cx - w2 / 2 - 9, yl + a, cx + w2 / 2 + 9, yl + b), cot2, VIEN, base=.72, vol=.5)
            for g in range(n2 + 1): k = cx - w2 / 2 + g * b2; s.part(hop(k - 6, yl - 42, k + 6, yl + 3), cot2, VIEN, base=.62, vol=1.2)
        ye2 = yt + 14; toi = hop(cx - w2 / 2, ye2, cx + w2 / 2, ye2 + 12); s.px[toi, :3] = (s.px[toi, :3] * np.array([.6, .55, .66])).astype(np.uint8); s.sgm &= ~toi
        mai_ngoi(s, cx, ye2, w2 + 96, t2['hr'], NGOI[mai], noc=t2.get('noc', .70), bo=bo)
        for k in t2.get('den', ()): den(s, cx + k * w2, ye2 + 4, 'do', 120, .5, 1.1)
    k = them(s, cx, y0, y1, L, R) if them else None
    return xong(s, (cx, yb), khoi=k or ())


# ---------------------------------------------------------------- đồ nhỏ
def gieng():
    """Giếng làng có mái che, gốc (75,176)."""
    s = Sprite(150, 184); hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False)
    e, val = o_voronoi(150, 184, 17, 4, .6); t = (val - .5) * .4 - np.where(e < 1.1, .32, 0)
    than = s.ell(75, 150, 46, 23) | hop(29, 124, 121, 150) | s.ell(75, 124, 46, 22); s.part(than, DA, VIEN, base=.5, vol=.9, tex=t)
    s.part(s.ell(75, 123, 48, 23), DA, VIEN, base=.78, vol=.6, tex=t * .7); s.fill(s.ell(75, 124, 35, 15.5), VIEN); s.fill(s.ell(75, 126, 33, 13), '#1c3f5c'); s.fill(s.ell(79, 131, 24, 7), '#2f78a5'); s.fill(s.stroke([(66, 131), (86, 129)], 1.6), '#9adbe0')
    for k in (30, 120): s.part(hop(k - 5, 46, k + 5, 130), GO, VIEN, base=.55, vol=1.4, tex=(noise(150, 184, 3, 30, 2, 2) - .5) * .5)
    s.fill(s.stroke([(26, 72), (124, 72)], 11), VIEN); s.part(s.stroke([(27, 72), (123, 72)], 8), GO, None, base=.6)
    s.fill(s.stroke([(70, 72), (70, 100)], 3), VIEN); s.fill(s.stroke([(70, 72), (70, 100)], 1.4), '#d9bd84')
    for k in range(-8, 10, 4): s.fill(s.stroke([(70 + k, 66), (70 + k, 78)], 2.2), '#d9bd84')
    s.part(s.poly([(58, 98), (82, 98), (79, 116), (61, 116)], False), GO, VIEN, base=.6, vol=1.2); s.fill(hop(59, 103, 81, 105), DA[3])
    mai_tranh(s, 75, 50, 128, 27, 8); return s.image(), (75, 172)


def cong():
    """Cổng làng bằng gỗ, lợp ngói, gốc (170,262)."""
    s = Sprite(340, 270); hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False); t = (noise(340, 270, 4, 40, 3, 2) - .5) * .5
    for k in (62, 278): s.part(hop(k - 11, 74, k + 11, 252), SON, VIEN, base=.5, vol=2.2, tex=t); s.part(hop(k - 19, 238, k + 19, 262), DA, VIEN, base=.6, vol=1.2, tex=t)
    for k in (20, 320): s.part(hop(k - 8, 118, k + 8, 254), SON, VIEN, base=.5, vol=2, tex=t); s.part(hop(k - 13, 244, k + 13, 262), DA, VIEN, base=.6, vol=1.2, tex=t)
    s.part(hop(44, 104, 296, 120), SON, VIEN, base=.55, vol=.8, tex=t); s.part(hop(36, 78, 304, 94), GO, VIEN, base=.55, vol=.8, tex=t)
    s.part(hop(120, 84, 220, 128), GOTOI, VIEN, base=.5, vol=.6); s.part(hop(125, 89, 215, 123), ramp('#2a4a50', '#386068', '#4b7a7c'), '#e2b95a', base=.5, vol=.3)
    for d in (-1, 1): s.fill(s.stroke([(170 + d * 26, 114), (170 + d * 13, 98), (170, 112)], 4, 3), '#f6dc92')       # hình núi
    s.fill(s.ell(170, 98, 4, 4), '#f6dc92')
    mai_ngoi(s, 36, 122, 80, 24, NGOI['xam'], .5); mai_ngoi(s, 304, 122, 80, 24, NGOI['xam'], .5); mai_ngoi(s, 170, 78, 276, 52, NGOI['xam'], .66)
    for k in (92, 248): den(s, k, 120, 'do', 190, 1., 1.15)
    for k in (28, 312): den(s, k, 124, 'do', 130, .6, 1.)
    return xong(s, (170, 258))


def moc_nhan(k=0):
    """Mộc nhân tập võ, gốc (40,122)."""
    s = Sprite(80, 130); t = (noise(80, 130, 3, 26, k + 2, 2) - .5) * .6
    for a, b in (((18, 62), (62, 56)), ((24, 82), (60, 88))): s.fill(s.stroke([a, b], 9), VIEN); s.part(s.stroke([a, b], 6.4), GO, None, base=.6, tex=t)
    s.part(s.poly([(29, 24), (51, 24), (52, 122), (28, 122)], False), GO, VIEN, base=.5, vol=2, tex=t); s.part(s.ell(40, 22, 13, 9), GO, VIEN, base=.8, vol=.6)
    for yy in (44, 70, 74, 98): s.fill(s.poly([(29, yy), (51, yy), (51, yy + 3), (29, yy + 3)], False), '#e5d2a0' if yy != 74 else '#b83a30')
    return s.image(), (40, 121)


def bia():
    """Bia rơm tập bắn, gốc (45,112)."""
    s = Sprite(90, 118); 
    for d in (-1, 1): s.fill(s.stroke([(45 + d * 12, 40), (45 + d * 30, 112)], 8), VIEN); s.fill(s.stroke([(45 + d * 12, 40), (45 + d * 30, 111)], 5), GO[2])
    s.part(s.ell(45, 44, 39, 39), TRANH, VIEN, base=.58, vol=1, tex=(noise(90, 118, 5, 5, 3, 2) - .5) * .5)
    for q, c in ((30, '#efe3c0'), (21, '#c0453a'), (12, '#efe3c0'), (5, '#c0453a')): s.fill(s.ell(45, 44, q, q), c)
    s.fill(s.stroke([(51, 38), (70, 24)], 3), VIEN); s.fill(s.stroke([(67, 27), (74, 21)], 5), '#e9e4da'); return s.image(), (45, 110)


def gia_vu_khi():
    """Giá binh khí, gốc (75,104)."""
    s = Sprite(150, 116); hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False)
    for k in (14, 136): s.part(hop(k - 5, 34, k + 5, 106), SON, VIEN, base=.5, vol=1.5); s.part(hop(k - 13, 100, k + 13, 109), GOTOI, VIEN, base=.6)
    s.part(hop(10, 82, 140, 91), SON, VIEN, base=.55, vol=.8)
    for i, k in enumerate((34, 56, 78, 100, 120)):
        s.fill(s.stroke([(k, 20 if i % 2 else 30), (k, 98)], 6), VIEN); s.fill(s.stroke([(k, 30), (k, 97)], 3), GO[3])
        if i in (0, 3): s.part(s.poly([(k, 2, 1), (k + 6, 16), (k, 30, 1), (k - 6, 16)]), DA, VIEN, base=.8, vol=1); s.fill(s.stroke([(k, 32), (k - 2, 42)], 7, 4), '#c0453a')
        elif i == 1: s.part(s.poly([(k - 3, 34), (k + 5, 34), (k + 12, 12), (k + 4, 0, 1), (k - 2, 14)]), DA, VIEN, base=.78, vol=1)
        elif i == 2: s.part(hop(k - 4, 8, k + 4, 46), DA, VIEN, base=.8, vol=1); s.fill(s.stroke([(k - 9, 48), (k + 9, 48)], 5), VIEN); s.fill(s.stroke([(k - 8, 48), (k + 8, 48)], 2.4), '#e2b95a')
        else: s.part(s.ell(k, 22, 9, 12), DA, VIEN, base=.6, vol=1.4)
    s.part(hop(10, 50, 140, 59), SON, VIEN, base=.55, vol=.8); return s.image(), (75, 106)


def gia_thuoc(k=0):
    """Giá phơi thuốc ba nong tre, gốc (70,96)."""
    s = Sprite(140, 104); M = [('#7a9a48', '#a9c766'), ('#b0563c', '#d98a5a'), ('#c9a24c', '#ecd27e'), ('#8a6aa0', '#b99ac6')]
    for a, b in (((16, 100), (34, 20)), ((124, 100), (106, 20)), ((52, 100), (44, 24)), ((90, 100), (96, 24))): s.fill(s.stroke([a, b], 6.4), VIEN); s.fill(s.stroke([a, b], 3.6), GO[3])
    for j, (cy, rx) in enumerate(((26, 48), (52, 56), (80, 62))):
        s.part(s.ell(70, cy, rx, 13), TRANH, VIEN, base=.55, vol=.8); s.fill(s.ell(70, cy - 1, rx - 6, 9), TRANH[1]); r = np.random.default_rng(j * 7 + k); c = M[(j + k) % 4]
        for _ in range(60):
            a, q = r.uniform(0, 6.28), math.sqrt(r.uniform()); X, Y = 70 + math.cos(a) * q * (rx - 9), cy - 1 + math.sin(a) * q * 7; s.dots([(X, Y), (X + 1, Y), (X + 2, Y)], c[0]); s.dots([(X, Y - 1), (X + 1, Y - 1)], c[1])
    return s.image(), (70, 98)


def chum(k=0):
    s = Sprite(54, 60); m = ramp('#3e2a30', '#5e3d38', '#855743', '#aa7752', '#cf9e6c') if k % 2 else ramp('#26323e', '#374a55', '#50696e', '#728c88', '#9db3a2')
    s.part(s.poly([(18, 12), (36, 12), (49, 30), (40, 56), (14, 56), (5, 30)]), m, VIEN, base=.5, vol=2.2, round_=5); s.part(s.ell(27, 12, 12, 5), m, VIEN, base=.8); s.part(s.ell(27, 9, 13, 6), ramp('#8c2a28', '#b84336', '#dc6a48'), VIEN, base=.6); return s.image(), (27, 55)


def cui():
    """Đống củi, gốc (60,66)."""
    s = Sprite(120, 74)
    for j in range(4):
        for i in range(7 - j): s.part(s.ell(17 + i * 14 + j * 7, 60 - j * 13, 8, 8), GO, VIEN, base=.72, vol=.7); s.fill(s.ell(17 + i * 14 + j * 7, 60 - j * 13, 4.6, 4.6) & ~s.ell(17 + i * 14 + j * 7, 60 - j * 13, 3.2, 3.2), GO[2])
    return s.image(), (60, 67)


def day_phoi():
    """Dây phơi áo, gốc (100,118)."""
    s = Sprite(200, 124); hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False)
    for k in (12, 188): s.part(hop(k - 4, 16, k + 4, 120), GO, VIEN, base=.55, vol=1.5)
    s.fill(s.stroke([(12, 24), (100, 34), (188, 24)], 2), VIEN)
    for k, c, h in ((38, ('#5b7ea6', '#7ea2c2', '#a9c6d8'), 50), (84, ('#c9bda6', '#e6dcc4', '#fbf4e0'), 58), (126, ('#a84a44', '#cc6e58', '#e69a78'), 46), (160, ('#6f8a56', '#92ab6a', '#b9cc8c'), 38)):
        s.part(s.poly([(k - 15, 30, 1), (k + 15, 30, 1), (k + 17, 30 + h, 1), (k, 27 + h), (k - 16, 31 + h, 1)]), ramp(*c), VIEN, base=.6, vol=.8, tex=np.sin(grid(200, 124)[0] * .6) * .18)
        s.fill(hop(k - 9, 27, k - 7, 34), GO[4]); s.fill(hop(k + 7, 27, k + 9, 34), GO[4])
    return s.image(), (100, 119)


def bang_tin():
    """Bảng cáo thị có mái, gốc (60,126)."""
    s = Sprite(130, 134); hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False)
    for k in (22, 108): s.part(hop(k - 5, 30, k + 5, 128), GO, VIEN, base=.5, vol=1.5)
    s.part(hop(16, 42, 114, 96), GOTOI, VIEN, base=.55, vol=.6)
    for a, b, c, d in ((24, 48, 50, 84), (56, 52, 80, 90), (86, 47, 107, 76)):
        s.part(hop(a, b, c, d), VOI, VIEN, base=.85, vol=.3); s.fill(hop(a + 4, d - 9, a + 9, d - 4), '#c0453a')
        for y in range(b + 6, d - 10, 5): s.fill(hop(a + 5, y, c - 5, y + 1), '#6b5560')
    mai_ngoi(s, 65, 38, 118, 24, NGOI['xam'], .66); return s.image(), (65, 127)


def bien_ho_lo():
    """Biển hiệu hồ lô của nhà thuốc, gốc (30,150)."""
    s = Sprite(76, 156); hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False)
    s.part(hop(10, 12, 19, 152), GO, VIEN, base=.5, vol=1.6); s.part(hop(6, 18, 66, 26), GO, VIEN, base=.55, vol=.8); s.fill(s.stroke([(50, 26), (50, 38)], 2), VIEN)
    H = ramp('#8f4a24', '#c0702f', '#e49b45', '#f8cc74', '#ffeeb0'); s.part(s.ell(50, 76, 18, 18), H, VIEN, base=.55, vol=1.8, round_=5); s.part(s.ell(50, 51, 11, 11), H, VIEN, base=.6, vol=1.6); s.fill(s.stroke([(50, 40), (52, 34)], 4), GO[1]); s.fill(s.stroke([(40, 62), (60, 62)], 4), '#c0453a'); s.fill(s.stroke([(58, 63), (63, 78)], 3, 2), '#c0453a')
    return s.image(), (15, 151)


def rao(w, seed=1):
    """Hàng rào tre đan, gốc (w/2, 52)."""
    s = Sprite(w, 58); r = np.random.default_rng(seed)
    for y in (24, 40): s.fill(s.stroke([(2, y), (w - 2, y + 1)], 6), VIEN); s.fill(s.stroke([(3, y), (w - 3, y + 1)], 3.4), GO[3]); s.fill(s.stroke([(3, y - 1), (w - 3, y)], 1), GO[5])
    for k in np.arange(6, w - 3, 13):
        a = 8 + r.uniform(-4, 4); s.fill(s.stroke([(k, a), (k + r.uniform(-1, 1), 54)], 7), VIEN); s.fill(s.stroke([(k, a + 1), (k, 53)], 4.2), GO[3]); s.fill(s.stroke([(k + 1, a + 1), (k + 1, 52)], 1.4), GO[5])
    return s.image(), (w / 2, 53)


def tru_day(n, dx, dy):
    """Hàng trụ gỗ giăng dây quanh sân tập."""
    W = abs(dx) * (n - 1) + 24; H = abs(dy) * (n - 1) + 62; s = Sprite(W, H); P = [(12 + i * abs(dx), 10 + (i * dy if dy >= 0 else (n - 1 - i) * -dy)) for i in range(n)]
    for a, b in zip(P, P[1:]): q = [(a[0], a[1] + 9), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 19), (b[0], b[1] + 9)]; s.fill(s.stroke(q, 4.4), VIEN); s.fill(s.stroke(q, 2.2), '#d9bd84')
    for a, b in P: s.part(s.poly([(a - 5, b), (a + 5, b), (a + 5, b + 44), (a - 5, b + 44)], False), GO, VIEN, base=.5, vol=1.6); s.part(s.ell(a, b, 6, 3.6), GO, VIEN, base=.85); s.fill(s.poly([(a - 4, b + 9), (a + 4, b + 9), (a + 4, b + 13), (a - 4, b + 13)], False), '#c0453a')
    return s.image(), (12, H - 8)


def da_tang(w, seed):
    h = int(w * .72); s = Sprite(w, h); r = np.random.default_rng(seed); P = [(w * .5 + math.cos(a) * w * .45 * r.uniform(.8, 1), h * .55 + math.sin(a) * h * .40 * r.uniform(.8, 1)) for a in np.linspace(0, math.tau, 9)[:-1]]
    m = s.poly(P); s.part(m, DA, VIEN, base=.52, vol=2, round_=w * .08, tex=(noise(w, h, 11, 8, seed, 3) - .5) * .7); reu = m & (grid(w, h)[1] < h * .42) & (noise(w, h, 12, 7, seed + 3, 2) > .52); s.fill(reu & erode(m), LA['xanh'][3]); return s.image(), (w / 2, h - 4)


def ga(k=0, lat=False):
    s = Sprite(34, 32); m = ramp('#a85a34', '#cf8246', '#eeb06a') if k else ramp('#c9bda6', '#ece2ca', '#fffaf0')
    s.part(s.poly([(6, 8, 1), (12, 14), (20, 13), (24, 6), (29, 8), (28, 18), (20, 26), (10, 23)]), m, VIEN, base=.6, vol=1.4); s.fill(s.stroke([(25, 4), (28, 6)], 3), '#c0392e'); s.dots([(30, 9), (31, 9), (30, 10)], '#e8a33c'); s.dots([(27, 9)], VIEN); s.fill(s.stroke([(14, 25), (14, 30)], 1.4), '#c98a34'); s.fill(s.stroke([(19, 25), (19, 30)], 1.4), '#c98a34')
    im = s.image(); return (im.transpose(0) if lat else im), (17, 30)


# ---------------------------------------------------------------- đồ theo ảnh mẫu khu Làng của Khang (2026-12-26)
def _hop(s): return lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False)
def go_(s, a, b, w=6, c=3):
    """Một thanh gỗ."""
    s.fill(s.stroke([a, b], w), VIEN); s.fill(s.stroke([a, b], w - 2.6), GO[c]); s.fill(s.stroke([(a[0] + .6, a[1] - .8), (b[0] + .6, b[1] - .8)], max(1, (w - 2.6) * .35)), GO[min(5, c + 1)])
VAN = lambda w, h, k=1, a=4, b=30: (noise(w, h, a, b, k, 2) - .5) * .5


def treo_do(s, x, y, loai, dai):
    """Chùm tỏi, ớt, ngô, cải treo vách."""
    s.fill(s.stroke([(x, y), (x, y + dai)], 1.4), GO[2]); C = dict(toi=('#cdbf9f', '#fbf4e2'), ot=('#a82822', '#e8553a'), ngo=('#c98a24', '#f7cf5a'), cai=('#3c7a3a', '#86b552'))[loai]
    for i, k in enumerate(np.arange(y + 6, y + dai, 6)):
        for d in (-1, 1):
            if loai == 'ot': s.fill(s.stroke([(x, k - 2), (x + d * 5, k + 5)], 4.6, 3), VIEN); s.fill(s.stroke([(x, k - 2), (x + d * 4.6, k + 4.4)], 2.6, 1.4), C[(d + 1) // 2])
            else: s.fill(s.ell(x + d * 3.2, k + 1, 4.4, 4.6), VIEN); s.fill(s.ell(x + d * 3.2, k + 1, 3.2, 3.4), C[0]); s.fill(s.ell(x + d * 3.2 + .8, k, 1.8, 1.8), C[1])


def ong_khoi(s, x, y):
    """Ống khói đá trên mái, đáy ở (x, y)."""
    h = _hop(s); e, val = o_voronoi(s.w, s.h, 11, 7, .5); s.part(h(x - 14, y - 50, x + 14, y), DA, VIEN, base=.5, vol=1.1, tex=(val - .5) * .4 - np.where(e < 1, .28, 0)); s.part(h(x - 18, y - 57, x + 18, y - 47), DA, VIEN, base=.72, vol=.8); s.fill(h(x - 10, y - 57, x + 10, y - 54), VIEN)
    return [(x, y - 58)]


def thung(k=0):
    """Thùng gỗ đai sắt, gốc (25,58)."""
    s = Sprite(50, 64); m = GO if k % 3 else ramp('#26384a', '#35526a', '#4a708a', '#6d95a8', '#9dbcc4')
    s.part(s.poly([(9, 12), (41, 12), (46, 34), (40, 58), (25, 61), (10, 58), (4, 34)]), m, VIEN, base=.5, vol=1.8, tex=np.where(np.mod(grid(50, 64)[0], 8) < 1.1, -.2, 0)); 
    for y in (22, 47): s.fill(s.stroke([(6, y - 1), (25, y + 3), (44, y - 1)], 4), VIEN); s.fill(s.stroke([(7, y - 1), (25, y + 3), (43, y - 1)], 2), DA[2])
    s.part(s.ell(25, 12, 17, 7), m, VIEN, base=.8, vol=.5); s.fill(s.ell(25, 12, 12, 4.4), GOTOI[2] if k % 2 else '#2f78a5'); return xong(s, (25, 58))


def hom(k=0):
    """Hòm gỗ, gốc (28,48)."""
    s = Sprite(56, 54); h = _hop(s); t = VAN(56, 54, k + 1, 30, 3); s.part(s.poly([(4, 16), (12, 4), (52, 4), (44, 16)], False), GO, VIEN, base=.85, vol=.3, tex=t); s.part(s.poly([(44, 16), (52, 4), (52, 38), (44, 50)], False), GO, VIEN, base=.5, vol=.2, tex=t)
    s.part(h(4, 16, 44, 50), GO, VIEN, base=.62, vol=.5, tex=t - np.where(np.mod(grid(56, 54)[1] - 16, 11) < 1.2, .3, 0)); go_(s, (8, 20), (40, 46), 5.4, 2)
    for a, b, c, d in ((4, 16, 44, 21), (4, 45, 44, 50), (4, 16, 9, 50), (39, 16, 44, 50)): s.part(h(a, b, c, d), GO, VIEN, base=.7, vol=.4)
    return xong(s, (28, 48))


def gio(k=0):
    """Giỏ tre đựng nông sản, gốc (24,34)."""
    s = Sprite(48, 40); r = np.random.default_rng(k); C = (('#a8322a', '#e2603f'), ('#4a8a3e', '#93c25f'), ('#cf8a2a', '#f6c65a'))[k % 3]
    s.part(s.poly([(5, 16), (43, 16), (38, 35), (10, 35)]), TRANH, VIEN, base=.5, vol=1.3, tex=np.where((np.mod(grid(48, 40)[0], 6) < 3) ^ (np.mod(grid(48, 40)[1], 6) < 3), .12, -.12)); s.fill(s.ell(24, 16, 19, 6), VIEN)
    for _ in range(15): a, b = 24 + r.uniform(-14, 14), 14 + r.uniform(-4, 3); s.fill(s.ell(a, b, 4.6, 4.2), VIEN); s.fill(s.ell(a, b, 3.4, 3), C[0]); s.fill(s.ell(a + 1, b - 1, 1.6, 1.4), C[1])
    return xong(s, (24, 34))


def binh_do(k=0):
    s = Sprite(50, 56); m = ramp('#5a1f22', '#86302a', '#b14a34', '#d47448', '#efa66c'); s.part(s.poly([(17, 10), (33, 10), (46, 28), (38, 52), (12, 52), (4, 28)]), m, VIEN, base=.5, vol=2.1, round_=5); s.part(s.ell(25, 9, 11, 5), m, VIEN, base=.8); s.fill(s.ell(25, 9, 6.6, 2.4), VIEN); return xong(s, (25, 51))


def chuong_ga():
    """Chuồng gà lợp tranh, gốc (80,142)."""
    s = Sprite(170, 150); h = _hop(s); t = VAN(170, 150, 3)
    s.part(h(24, 64, 146, 140), GO, VIEN, base=.42, vol=.4, tex=t - np.where(np.mod(grid(170, 150)[0] - 24, 13) < 1.3, .3, 0)); s.fill(h(36, 76, 92, 118), '#2a1a20')
    for k in np.arange(-40, 60, 9): s.fill(s.stroke([(36 + k, 76), (36 + k + 42, 118)], 1.6) & h(36, 76, 92, 118), GO[4]); s.fill(s.stroke([(36 + k + 42, 76), (36 + k, 118)], 1.6) & h(36, 76, 92, 118), GO[3])
    s.fill(h(102, 84, 136, 140), VIEN); s.fill(h(105, 87, 133, 140), '#2a1a20'); s.part(h(105, 126, 133, 140), TRANH, None, base=.6, tex=t)
    for a, b, c, d in ((36, 73, 92, 78), (36, 116, 92, 121), (33, 73, 38, 121), (90, 73, 95, 121)): s.part(h(a, b, c, d), GO, VIEN, base=.65)
    for k in (26, 97, 144): s.part(h(k - 5, 58, k + 5, 143), GO, VIEN, base=.55, vol=1.2, tex=t)
    mai_tranh(s, 85, 66, 156, 42, 12); return xong(s, (85, 140))


def leu_trau():
    """Lều trâu một mái, gốc (95,170)."""
    s = Sprite(200, 180); h = _hop(s); t = VAN(200, 180, 5)
    for k, y0 in ((34, 60), (164, 60)): s.part(h(k - 4, y0, k + 4, 132), GOTOI, VIEN, base=.5, vol=1.2, tex=t)
    s.part(h(34, 92, 164, 98), GOTOI, VIEN, base=.5); s.part(h(34, 116, 164, 122), GOTOI, VIEN, base=.5)
    s.fill(s.poly([(24, 128), (176, 128), (184, 172), (16, 172)]) , '#8f6a3c'); r = np.random.default_rng(3)
    for _ in range(240): a, b = r.uniform(24, 176), r.uniform(130, 170); s.fill(s.stroke([(a, b), (a + r.uniform(-9, 9), b + r.uniform(-3, 3))], 1.6), TRANH[int(r.integers(1, 6))])
    for k in (22, 178): s.part(h(k - 5, 62, k + 5, 174), GO, VIEN, base=.55, vol=1.3, tex=t)
    mai_tranh(s, 100, 66, 186, 42, 21, ramp('#4c3430', '#6b4b38', '#8c6845', '#ab8656', '#c8a670', '#e0c690')); return xong(s, (100, 172))


def trau():
    """Trâu nằm quay trái, gốc (66,84)."""
    s = Sprite(140, 92); T = ramp('#201c26', '#322c36', '#484049', '#645a60', '#857a7a')
    s.fill(s.stroke([(122, 50), (131, 62), (128, 78)], 4.4, 2), VIEN); s.fill(s.stroke([(128, 74), (128, 82)], 6, 3), VIEN)
    s.part(s.poly([(38, 40), (60, 26), (96, 26), (120, 40), (126, 64), (116, 82), (60, 84), (40, 74)]), T, VIEN, base=.46, vol=2.6, round_=7, tex=VAN(140, 92, 3, 8, 8) * .5)
    for a in ((58, 80, 36, 85), (102, 80, 78, 86)): s.fill(s.stroke([a[:2], a[2:]], 13, 9), VIEN); s.fill(s.stroke([a[:2], a[2:]], 9, 6), T[2])
    s.part(s.poly([(44, 34), (46, 58), (30, 74), (14, 76), (8, 66), (18, 48), (30, 34)]), T, VIEN, base=.52, vol=2.2, round_=4); s.part(s.ell(13, 68, 9, 7), T, VIEN, base=.72); s.dots([(10, 67), (11, 67), (15, 69)], VIEN); s.fill(s.ell(27, 51, 2.6, 2.4), VIEN); s.dots([(27, 50)], '#efe3c8')
    K = ramp('#6f6468', '#a0948c', '#d2c8b4')
    for q in ([(36, 36), (44, 18), (62, 14), (74, 22)], [(28, 38), (18, 22), (24, 8), (40, 4)]): s.fill(s.stroke(q, 9, 3.6), VIEN); s.fill(s.stroke(q, 6, 1.4), K[1]); s.fill(s.stroke([(a, b - 1.4) for a, b in q], 2, 1), K[2])
    s.fill(s.poly([(42, 40), (58, 38), (52, 50)]), VIEN); s.fill(s.poly([(44, 42), (55, 40), (51, 47)]), T[3]); return xong(s, (70, 82))


def ban(k=0):
    """Bàn gỗ hai ghế đẩu, có ấm chén, gốc (80,66)."""
    s = Sprite(160, 78); h = _hop(s); t = VAN(160, 78, 9, 26, 4)
    for X in (18, 142):
        for a in (-9, 9): go_(s, (X + a * .8, 48), (X + a, 70), 6, 1)
        s.part(h(X - 14, 46, X + 14, 56), GO, VIEN, base=.55, vol=.6); s.part(h(X - 14, 38, X + 14, 49), GO, VIEN, base=.8, vol=.4, tex=t)
    for X in (48, 112): go_(s, (X, 40), (X, 74), 9, 1)
    s.part(h(38, 40, 122, 50), GO, VIEN, base=.5, vol=.6, tex=t); s.part(h(38, 12, 122, 42), GO, VIEN, base=.78, vol=.3, tex=t - np.where(np.mod(grid(160, 78)[1] - 12, 10) < 1.1, .28, 0))
    G = ramp('#7f8fa0', '#c3d0d4', '#ffffff'); s.part(s.ell(70, 25, 8, 6), G, VIEN, base=.6); s.part(s.ell(70, 19, 3, 2.4), G, VIEN, base=.7); s.fill(s.stroke([(77, 25), (83, 20)], 3), VIEN)
    for a, b in ((90, 22), (100, 31), (55, 32)): s.part(s.ell(a, b, 5, 3.6), G, VIEN, base=.75); s.dots([(a - 1, b), (a, b), (a + 1, b)], '#8a5a34')
    return xong(s, (80, 72))


def xe_bo():
    """Xe gỗ chở bao, càng xe quay phải, gốc (90,112)."""
    s = Sprite(200, 124); h = _hop(s); t = VAN(200, 124, 4, 30, 4); B = ramp('#7a6040', '#a38458', '#c8aa76', '#e4cc9a')
    go_(s, (120, 74), (194, 104), 8, 2); go_(s, (120, 86), (186, 116), 8, 3); s.fill(s.stroke([(196, 100), (184, 119)], 6), VIEN); s.fill(s.stroke([(196, 100), (184, 119)], 3.4), GO[4])
    for a, b, w, q in ((42, 34, 20, 0), (78, 30, 21, 0), (110, 36, 18, 0), (58, 16, 19, 1), (94, 15, 18, 1), (32, 50, 17, 0), (66, 48, 20, 0), (102, 50, 19, 0)): s.part(s.poly([(a - w, b + 6), (a - w * .6, b - 11), (a + w * .6, b - 11), (a + w, b + 6), (a + w * .7, b + 14), (a - w * .7, b + 14)]), B, VIEN, base=.55, vol=1.6, tex=VAN(200, 124, int(a), 5, 5)); s.fill(s.stroke([(a - w * .5, b + 1), (a + w * .5, b + 1)], 1.4), '#a8523a')
    s.fill(s.stroke([(24, 44), (70, 4), (128, 46)], 2.2), '#8a5a34'); s.part(h(14, 54, 128, 84), GO, VIEN, base=.55, vol=.6, tex=t - np.where(np.mod(grid(200, 124)[1] - 54, 10) < 1.2, .3, 0))
    for k in (18, 54, 90, 124): s.part(h(k - 4, 44, k + 4, 88), GO, VIEN, base=.65, vol=1)
    c = (76, 88); s.fill(s.ell(*c, 29, 29), VIEN); s.part(s.ell(*c, 27, 27), GO, None, base=.55, vol=1.2); s.fill(s.ell(*c, 20.5, 20.5), VIEN); M = s.ell(*c, 19, 19); s.fill(M, '#2a2026')
    for a in np.arange(0, 6.2, math.pi / 4): s.fill(s.stroke([c, (c[0] + math.cos(a) * 21, c[1] + math.sin(a) * 21)], 4), GO[3])
    s.part(s.ell(*c, 7, 7), DA, VIEN, base=.6); return xong(s, (90, 114))


def bien_duong(k=0):
    """Biển chỉ đường, mũi tên khắc, không chữ. Gốc (30,72)."""
    s = Sprite(60, 78); s.part(_hop(s)(26, 20, 34, 74), GO, VIEN, base=.5, vol=1.3); d = -1 if k % 2 else 1
    P = [(30 - d * 24, 12), (30 + d * 16, 8), (30 + d * 28, 20), (30 + d * 17, 34), (30 - d * 24, 32)]; s.part(s.poly(P, False), GO, VIEN, base=.72, vol=.5, tex=VAN(60, 78, 3, 20, 3))
    s.fill(s.stroke([(30 - d * 14, 22), (30 + d * 12, 21)], 2.4), GO[0]); s.fill(s.stroke([(30 + d * 5, 15), (30 + d * 13, 21)], 2.4), GO[0]); s.fill(s.stroke([(30 + d * 5, 27), (30 + d * 13, 21)], 2.4), GO[0]); return xong(s, (30, 73))


def ghe_da(ng=1):
    """Ghế đá quanh quảng trường, ngả theo ng. Gốc (58,50)."""
    s = Sprite(116, 62); t = VAN(116, 62, 3, 14, 9); d = 9 * ng
    f = lambda x, y: (x, y + (x - 58) / 50 * d)
    for X in (26, 90): s.part(s.poly([f(X - 9, 28), f(X + 9, 28), f(X + 9, 48), f(X - 9, 48)], False), DA, VIEN, base=.38, vol=.8, tex=t)
    s.part(s.poly([f(8, 24), f(108, 24), f(108, 35), f(8, 35)], False), DA, VIEN, base=.45, vol=.5, tex=t); s.part(s.poly([f(12, 11), f(104, 11), f(108, 25), f(8, 25)], False), DA, VIEN, base=.8, vol=.4, tex=t); return xong(s, (58, 48))


def su_tu(lat=False):
    """Sư tử đá trên bệ, gốc (36,118)."""
    s = Sprite(72, 126); h = _hop(s); t = VAN(72, 126, 6, 8, 8)
    s.part(h(6, 96, 66, 120), DA, VIEN, base=.45, vol=.8, tex=t); s.part(h(10, 80, 62, 98), DA, VIEN, base=.55, vol=.8, tex=t); s.part(h(6, 74, 66, 83), DA, VIEN, base=.75, vol=.6, tex=t); s.fill(h(20, 86, 52, 88), DA[1])
    s.part(s.poly([(18, 76), (14, 54), (22, 36), (50, 36), (58, 54), (54, 76)]), DA, VIEN, base=.48, vol=2, tex=t)
    for a in (23, 49): s.part(s.poly([(a - 7, 50), (a + 7, 50), (a + 8, 76), (a - 8, 76)]), DA, VIEN, base=.62, vol=1.6); s.fill(h(a - 3, 72, a - 2, 76), DA[0]); s.fill(h(a + 2, 72, a + 3, 76), DA[0])
    for i, a in enumerate(np.arange(0, 6.2, .52)): s.part(s.ell(36 + math.cos(a) * 18, 26 + math.sin(a) * 16, 7, 7), DA, VIEN, base=.52, vol=1.8)
    s.part(s.ell(36, 27, 17, 15), DA, VIEN, base=.66, vol=1.4); 
    for a in (29, 43): s.fill(s.ell(a, 23, 3.6, 3.2), VIEN); s.fill(s.ell(a, 23, 1.6, 1.6), DA[5]); s.fill(s.stroke([(a - 5, 18), (a + 5, 18)], 2.6), DA[1])
    s.part(s.ell(36, 30, 5, 3.6), DA, VIEN, base=.8); s.fill(s.stroke([(28, 35), (36, 39), (44, 35)], 3), VIEN); s.dots([(31, 36), (32, 37), (40, 37), (41, 36)], '#d6d0c6'); s.part(s.ell(36, 62, 6, 6), DA, VIEN, base=.7)
    im, g = xong(s, (36, 118)); 
    if lat: a = im.transpose(0); a.sang = None; a.den = []; a.khoi = []; im = a
    return im, g


def co_phuong(cao=170, mau='do'):
    """Phướn vải dài treo cột, hoa văn mây, không chữ. Gốc (12,cao-6)."""
    s = Sprite(64, cao); h = _hop(s); M = dict(do=('#efe3c4', '#b8402f'), lam=('#dfe6e2', '#3d6f7a'))[mau]
    s.part(h(8, 6, 16, cao - 4), SON if mau == 'do' else GO, VIEN, base=.5, vol=1.5); s.part(s.ell(12, 6, 6, 5), ramp('#8a5a2a', '#e2b95a', '#fbe79a'), VIEN); s.part(h(8, 16, 58, 22), GO, VIEN, base=.6)
    P = [(20, 22, 1), (56, 22, 1), (56, 92), (54, 108, 1), (38, 98, 1), (22, 110, 1), (20, 92)]; m = s.poly(P); s.part(m, ramp(M[1], M[1], M[1]), VIEN); i_ = erode(erode(erode(erode(m)))); s.part(i_, ramp('#b9a888', M[0], '#fffaf0'), None, base=.6, vol=.5, tex=np.sin(grid(64, cao)[0] * .5 + grid(64, cao)[1] * .05) * .16)
    s.fill(s.ell(38, 52, 11, 11) & ~s.ell(38, 52, 8.4, 8.4), M[1]); s.fill(s.stroke([(32, 55), (36, 48), (40, 55), (44, 49)], 2.4), M[1]); s.fill(s.stroke([(30, 76), (36, 72), (40, 78), (46, 74)], 2.2), M[1]); s.fill(h(27, 32, 49, 34), M[1]); s.fill(h(27, 86, 49, 88), M[1]); return xong(s, (12, cao - 6))


def thap_da():
    """Tháp đèn đá, có lửa đêm. Gốc (38,146)."""
    s = Sprite(76, 154); h = _hop(s); t = VAN(76, 154, 8, 10, 10)
    s.part(h(6, 128, 70, 148), DA, VIEN, base=.5, vol=.8, tex=t); s.part(h(14, 112, 62, 130), DA, VIEN, base=.6, vol=.8, tex=t); s.part(s.poly([(24, 78), (52, 78), (56, 114), (20, 114)]), DA, VIEN, base=.5, vol=1.6, tex=t); s.part(h(14, 70, 62, 80), DA, VIEN, base=.72, tex=t)
    s.part(h(20, 42, 56, 72), DA, VIEN, base=.5, vol=.8, tex=t); s.fill(h(27, 47, 49, 68), VIEN); phat(s, h(29, 49, 47, 67), '#ffcf6e'); s.fill(h(37, 49, 39, 67), DA[1]); s.fill(h(29, 57, 47, 59), DA[1])
    s.part(s.poly([(4, 46, 1), (16, 34), (28, 22, 1), (48, 22, 1), (60, 34), (72, 46, 1), (38, 48)]), DA, VIEN, base=.6, vol=1.2, tex=t); s.part(s.ell(38, 18, 9, 7), DA, VIEN, base=.65); s.part(s.poly([(33, 13), (43, 13), (38, 1, 1)]), DA, VIEN, base=.7); return xong(s, (38, 146), [(38, 58, 150, .8)])


def mang_nuoc():
    """Máng nước có ống trúc rót, gốc (80,70)."""
    s = Sprite(180, 84); h = _hop(s); t = VAN(180, 84, 2, 30, 4); T = ramp('#2c4a34', '#4a7440', '#74a04c', '#a9c766')
    go_(s, (152, 18), (160, 72), 8, 2); go_(s, (168, 16), (156, 72), 8, 3); s.fill(s.stroke([(178, 10), (118, 22)], 10), VIEN); s.part(s.stroke([(177, 10), (119, 22)], 7), T, None, base=.6, vol=1.2); s.fill(s.stroke([(120, 26), (117, 42)], 4, 3), '#9adbe0')
    s.part(h(8, 40, 136, 72), GO, VIEN, base=.5, vol=.5, tex=t); s.part(h(8, 28, 136, 48), GO, VIEN, base=.75, tex=t); s.fill(h(15, 32, 129, 45), VIEN); s.fill(h(16, 34, 128, 44), '#2f78a5'); s.fill(h(16, 38, 128, 44), '#3f93bd')
    for a, b in ((30, 38), (62, 41), (90, 37), (108, 41)): s.fill(s.stroke([(a, b), (a + 13, b)], 1.4), '#aee4e6')
    for k in (22, 122): s.part(h(k - 6, 46, k + 6, 78), GO, VIEN, base=.6, vol=1)
    return xong(s, (80, 74))


def ghe_dai():
    s = Sprite(120, 52); h = _hop(s); t = VAN(120, 52, 7, 26, 4)
    for X in (18, 102): go_(s, (X, 24), (X, 48), 9, 1)
    s.part(h(6, 22, 114, 31), GO, VIEN, base=.5, tex=t); s.part(h(6, 10, 114, 24), GO, VIEN, base=.78, vol=.3, tex=t); return xong(s, (60, 46))


def rao_go(w, seed=1):
    """Rào gỗ sân tập: cọc tròn đầu bằng, hai thanh ngang, gốc (0,60)."""
    s = Sprite(w, 66); r = np.random.default_rng(seed)
    h = _hop(s)
    for y in (24, 42): s.part(h(2, y - 4, w - 2, y + 5), GO, VIEN, base=.55, vol=1, tex=VAN(w, 66, seed, 40, 3) * .6)
    n = max(2, round((w - 16) / 40)); 
    for k in np.linspace(8, w - 8, n + 1): a = 9 + r.uniform(-3, 3); s.part(s.poly([(k - 6.5, a), (k + 6.5, a), (k + 6.5, 61), (k - 6.5, 61)], False), GO, VIEN, base=.48, vol=1.7); s.part(s.ell(k, a, 6.5, 4), GO, VIEN, base=.9, vol=.3)
    return xong(s, (0, 60))


def coc_rao(seed=1):
    """Một đoạn rào dọc: cọc và thanh chạy xuống, gốc (12,60)."""
    s = Sprite(24, 78); s.part(_hop(s)(7, 24, 17, 74), GO, VIEN, base=.42, vol=1.2, tex=VAN(24, 78, seed, 4, 20)); s.part(s.poly([(5, 10), (19, 10), (19, 58), (5, 58)], False), GO, VIEN, base=.5, vol=1.7); s.part(s.ell(12, 10, 7, 4.2), GO, VIEN, base=.9, vol=.3); return xong(s, (12, 57))


def duoc():
    """Đuốc cắm cọc, lửa vẽ riêng trong game (chỉ thắp ban đêm). Gốc (15,96)."""
    s = Sprite(30, 102); s.part(_hop(s)(11, 30, 19, 98), GO, VIEN, base=.5, vol=1.4); s.part(s.poly([(5, 14), (25, 14), (21, 34), (9, 34)], False), DA, VIEN, base=.45, vol=1.2); s.fill(s.ell(15, 14, 8, 3), '#3a2420'); im, g = xong(s, (15, 96), [(15, 8, 210, 1.)]); im.lua = (0, -84); return im, g


def cot_den_treo():
    """Cột treo hai đèn lồng trước nhà thuốc, gốc (14,146)."""
    s = Sprite(64, 152); h = _hop(s); s.part(h(9, 8, 19, 148), GO, VIEN, base=.5, vol=1.5); s.part(h(4, 14, 58, 22), GO, VIEN, base=.6); s.part(h(4, 62, 44, 69), GO, VIEN, base=.6); den(s, 46, 22, 'vang', 190, 1., 1.15); den(s, 36, 69, 'vang', 120, .5, .9); return xong(s, (14, 146))


def cho(k=0, lat=False):
    """Chó, gốc (32,42)."""
    s = Sprite(66, 48); m = (ramp('#7d4a26', '#b5733a', '#dc9c56', '#f3c888'), ramp('#9a8c7c', '#cfc2ae', '#f1e8d6', '#fffaf0'), ramp('#4a4550', '#6f6874', '#9a929a', '#c8c0c0'))[k % 3]
    s.fill(s.stroke([(10, 24), (4, 14), (11, 9)], 7, 5), VIEN); s.fill(s.stroke([(10, 24), (4.6, 14), (11, 9.6)], 4.4, 3), m[2])
    for a in (15, 22, 38, 45): s.fill(s.stroke([(a, 30), (a, 43)], 6.6), VIEN); s.fill(s.stroke([(a, 30), (a, 42.4)], 4), m[2 if a in (22, 45) else 1])
    s.part(s.poly([(9, 22), (24, 18), (44, 18), (49, 28), (42, 35), (14, 35)]), m, VIEN, base=.55, vol=2); s.part(s.poly([(42, 10), (56, 10), (64, 20), (56, 27), (43, 25)]), m, VIEN, base=.65, vol=1.6)
    s.fill(s.poly([(42, 4, 1), (49, 11), (43, 16)]), VIEN); s.fill(s.poly([(43, 7, 1), (47, 11), (44, 14)]), m[1]); s.fill(s.poly([(50, 3, 1), (56, 11), (50, 12)]), VIEN); s.fill(s.poly([(51, 6, 1), (54, 11), (51, 11)]), m[1]); s.dots([(54, 16), (55, 16), (54, 17), (62, 19), (62, 20), (61, 19)], VIEN); s.fill(s.stroke([(43, 27), (50, 28)], 2.4), '#b83a30')
    im, g = xong(s, (32, 42)); 
    if lat: a = im.transpose(0); a.sang = None; a.den = []; a.khoi = []; im = a
    return im, g


def meo():
    """Mèo ngồi, gốc (18,38)."""
    s = Sprite(42, 44); m = ramp('#5c5560', '#8f8890', '#d6d0cc', '#fbf7ee'); s.fill(s.stroke([(28, 36), (38, 32), (37, 22)], 6, 4), VIEN); s.fill(s.stroke([(28, 36), (38, 32), (37, 22.6)], 3.4, 2), m[1])
    s.part(s.poly([(10, 38), (10, 24), (18, 18), (27, 24), (30, 38)]), m, VIEN, base=.6, vol=1.8); s.part(s.ell(18, 14, 10, 8.4), m, VIEN, base=.7, vol=1.3)
    for a in (11, 25): s.fill(s.poly([(a - 4, 10), (a + (a > 18) * 3 - 1.5, 1, 1), (a + 4, 10)]), VIEN); s.fill(s.poly([(a - 2, 9), (a + (a > 18) * 3 - 1.5, 4, 1), (a + 2, 9)]), m[1])
    s.dots([(14, 14), (14, 15), (21, 14), (21, 15), (18, 17)], VIEN); return xong(s, (19, 39))


def gieng2():
    """Giếng quảng trường: bệ đá tròn, mái ván, hai đèn lồng. Gốc (95,196)."""
    s = Sprite(190, 212); h = _hop(s); e, val = o_voronoi(190, 212, 21, 4, .55); t = (val - .5) * .4 - np.where(e < 1.2, .34, 0)
    s.part(s.ell(95, 178, 64, 28), DA, VIEN, base=.42, vol=.7, tex=t); than = s.ell(95, 168, 53, 26) | h(42, 136, 148, 168) | s.ell(95, 136, 53, 25); s.part(than, DA, VIEN, base=.5, vol=.9, tex=t)
    s.part(s.ell(95, 135, 55, 26), DA, VIEN, base=.8, vol=.5, tex=t * .7); s.fill(s.ell(95, 136, 41, 18), VIEN); s.fill(s.ell(95, 139, 39, 15), '#1a3a58'); s.fill(s.ell(100, 144, 28, 8), '#2f78a5'); s.fill(s.stroke([(84, 144), (108, 142)], 1.8), '#9adbe0')
    for k in (44, 146): s.part(h(k - 6, 46, k + 6, 142), GO, VIEN, base=.55, vol=1.4, tex=VAN(190, 212, 2, 3, 30))
    go_(s, (38, 76), (152, 76), 12, 3); s.fill(s.stroke([(90, 76), (90, 108)], 3), VIEN); s.fill(s.stroke([(90, 76), (90, 108)], 1.4), '#d9bd84')
    for k in range(-10, 13, 4): s.fill(s.stroke([(90 + k, 70), (90 + k, 83)], 2.2), '#d9bd84')
    s.part(s.poly([(76, 106), (104, 106), (100, 127), (80, 127)], False), GO, VIEN, base=.6, vol=1.2); s.fill(h(77, 111, 103, 113), DA[3]); mai_ngoi(s, 95, 54, 168, 30, NGOI['go'], .66); den(s, 24, 56, 'vang', 210, 1., 1.1); den(s, 166, 56, 'vang', 210, 1., 1.1); return xong(s, (95, 190))


# ---------------------------------------------------------------- cỏ, hoa rải trên nền
CO = ramp('#24473a', '#31603f', '#437a43', '#5d944a', '#7eae52', '#a3c65f')
DAT = ramp('#5a3c35', '#7b533f', '#9a6e4b', '#b88c5b', '#d2aa70', '#e6c78c')
def co_bui(sd, tong=0):
    rr = np.random.default_rng(sd); c = Image.new('RGBA', (30, 24)); d = ImageDraw.Draw(c)
    for _ in range(int(rr.integers(5, 10))):
        a = rr.uniform(8, 22); g = rr.uniform(-7, 7); L = rr.uniform(8, 17); k = int(np.clip(2 + tong + rr.uniform(0, 3), 0, 5)); P = [(a, 23), (a + g * .35, 23 - L * .6), (a + g, 23 - L)]
        d.line(P, fill=tuple(CO[max(0, k - 2)]) + (255,), width=3); d.line(P, fill=tuple(CO[k]) + (255,), width=1 + (L > 12))
    return c
def hoa(sd, c):
    rr = np.random.default_rng(sd); q = co_bui(sd + 90, 0); a = np.array(q)
    for _ in range(int(rr.integers(2, 5))):
        X, Y = int(rr.integers(5, 25)), int(rr.integers(4, 15))
        for i, j in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1)): a[Y + j, X + i] = (*rgb(c), 255)
        a[Y, X] = (*rgb('#ffe27a'), 255); a[Y + 2, X] = (*CO[1], 255)
    return Image.fromarray(a)
