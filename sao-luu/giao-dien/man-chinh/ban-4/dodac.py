"""Đồ vật khu Làng: nhà, cây, giếng, cổng, sân tập. Cùng bộ công cụ, góc nhìn và cỡ người với lôi đài (người cao ~105 px)."""
import sys, math
sys.argv = [sys.argv[0], '/tmp/lang/ra']
import numpy as np
from PIL import Image, ImageDraw
from pix import Sprite, ramp, noise, erode, dilate, shift, rgb, blur, curve
from loidai import o_voronoi, grid, den_long, dai_mau, BAY
VIEN = '#231824'
GO = ramp('#3a2226', '#573229', '#7a4a33', '#9c6640', '#bd8750', '#d9ab6c')
GOTOI = ramp('#271820', '#3d2527', '#59372f', '#77503c', '#946a4a')
SON = ramp('#4a1a24', '#6e2529', '#963a30', '#bb563b', '#d97a4c')
VOI = ramp('#8f7a78', '#b39c8c', '#d3bea2', '#e9d9b8', '#f7ecd0')
DA = ramp('#3b3748', '#555164', '#737082', '#93909c', '#b5b1b2', '#d6d0c6')
NGOI = dict(xam=ramp('#262b40', '#363f58', '#4b5872', '#65758c', '#8797a6', '#afbabf'), xanh=ramp('#1c3640', '#28505a', '#386d70', '#4f8b85', '#76ab9b', '#a9ceb4'))
TRANH = ramp('#5a3a30', '#7d5639', '#a27a45', '#c49c56', '#debd70', '#f0dc98')
LA = dict(xanh=ramp('#1c3a35', '#27523c', '#377043', '#55904a', '#80b153', '#b3d067'), gia=ramp('#18313a', '#214740', '#2f6147', '#477f4e', '#6b9d56', '#99bd66'),
          vang=ramp('#4b3a2c', '#76552f', '#a87a35', '#d0a242', '#eac65c', '#f9e58c'), dao=ramp('#5b2e4a', '#8a4363', '#bb6483', '#df8ba0', '#f4b4bd', '#ffdcda'), truc=ramp('#1b3f38', '#28603f', '#3c8147', '#62a350', '#93c25f', '#c5dc82'))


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
def mai_ngoi(s, cx, yE, w, h, rp, noc=.62):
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


def nha(w, hw, gian, mai, hr, noc=.62, seed=1, cot=GO, them=None, sau=0):
    """Nhà nhìn thẳng mặt trước. Trả (ảnh, chân). Chân = (x giữa, y mép trước thềm)."""
    W = int(w + 150); H = int(hr + hw + 104); s = Sprite(W, H); cx = W / 2; yb = H - 32; y1 = yb - 17; y0 = y1 - hw; L, R = cx - w / 2, cx + w / 2
    hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False); vet = (noise(W, H, 30, 20, seed, 3) - .5); x, y = grid(W, H)
    # thềm đá
    e, val = o_voronoi(W, H, 30, seed + 3, .5); s.part(hop(L - 16, y1, R + 16, yb), DA, VIEN, base=.48, vol=.8, tex=(val - .5) * .3 + vet * .4 - np.where(e < 1.2, .3, 0)); s.fill(hop(L - 15, y1 + 1, R + 15, y1 + 4), DA[5])
    # tường vôi + gỗ
    s.part(hop(L, y0, R, y1), VOI, VIEN, base=.72, vol=.25, tex=vet * .55 - np.clip((y - y1 + 26) / 26, 0, 1) * .22)
    b = w / gian
    for g in range(gian):
        a, c = L + g * b, L + (g + 1) * b; m = (a + c) / 2
        s.part(hop(a, y1 - hw * .30, c, y1), GO, VIEN, base=.42, vol=.5, tex=(noise(W, H, 5, 40, seed + 7, 2) - .5) * .5 - np.where(np.mod(x - a, 15) < 1.2, .28, 0))
        if g == gian // 2:     # cửa hai cánh
            dw = min(b * .42, 44); s.fill(hop(m - dw - 5, y0 + 16, m + dw + 5, y1), VIEN); s.part(hop(m - dw - 3, y0 + 18, m + dw + 3, y1), cot, None, base=.62, vol=.4)
            for d in (-1, 1):
                p, q = (m - dw, m - 1) if d < 0 else (m + 1, m + dw); s.part(hop(p, y0 + 25, q, y1), GO, VIEN, base=.5, vol=.7, tex=(noise(W, H, 4, 50, seed + 8, 2) - .5) * .5)
                s.fill(hop(p + 6, y0 + 32, q - 6, y0 + 32 + hw * .34), '#f6d48a'); 
                for k in np.arange(p + 6, q - 4, 7): s.fill(hop(k, y0 + 32, k + 2, y0 + 32 + hw * .34), GO[1])
                for k in np.arange(y0 + 32, y0 + 34 + hw * .34, 11): s.fill(hop(p + 6, k, q - 6, k + 2), GO[1])
                s.part(hop(p + 6, y1 - hw * .27, q - 6, y1 - 8), GO, '#573229', base=.6, vol=.9); s.part(s.ell(m + d * 7, y1 - hw * .36, 3, 3.4), ramp('#8a5a2a', '#e2b95a', '#fbe79a'), VIEN)
        else:                  # cửa sổ chấn song
            ww, wh = b * .31, hw * .32; yc = y0 + hw * .41; s.fill(hop(m - ww - 6, yc - wh / 2 - 6, m + ww + 6, yc + wh / 2 + 6), VIEN); s.part(hop(m - ww - 5, yc - wh / 2 - 5, m + ww + 5, yc + wh / 2 + 5), cot, None, base=.62, vol=.6)
            o = hop(m - ww, yc - wh / 2, m + ww, yc + wh / 2); s.part(o, ramp('#c98f4e', '#e8b766', '#f8d88e', '#fff0bc'), None, base=.62, vol=0, tex=vet * .8)
            for k in np.linspace(m - ww, m + ww, 6): s.fill(hop(k - 1, yc - wh / 2, k + 1, yc + wh / 2), GO[1])
            for k in np.linspace(yc - wh / 2, yc + wh / 2, 4): s.fill(hop(m - ww, k - 1, m + ww, k + 1), GO[1])
            s.fill(hop(m - ww - 9, yc + wh / 2 + 5, m + ww + 9, yc + wh / 2 + 11), VIEN); s.fill(hop(m - ww - 8, yc + wh / 2 + 6, m + ww + 8, yc + wh / 2 + 9), GO[4])
    for g in range(gian + 1):
        k = L + g * b; s.part(hop(k - 6, y0, k + 6, y1), cot, VIEN, base=.5, vol=0, tex=np.clip(1 - np.abs(x - k - 2) / 5, 0, 1) * .4 - .08); s.part(hop(k - 9, y1 - 9, k + 9, y1 + 1), DA, VIEN, base=.7, vol=.7)
    s.part(hop(L - 4, y0 + 2, R + 4, y0 + 15), cot, VIEN, base=.55, vol=.7)
    # bậc thềm
    for k in range(3): s.part(hop(cx - 48 - k * 7, y1 + 3 + k * 11, cx + 48 + k * 7, y1 + 16 + k * 11), DA, VIEN, base=.72, vol=.7, tex=vet * .4)
    yE = y0 + 17; bo = hop(L, yE, R, yE + 30) & (y < yE + 24 + 3 * np.sin(x * .5)); s.px[bo, :3] = (s.px[bo, :3] * np.array([.56, .5, .62])).astype(np.uint8)
    for k in np.arange(L - 34, R + 36, 15): s.fill(hop(k, yE + 2, k + 6, yE + 13), VIEN); s.fill(hop(k + 1, yE + 3, k + 5, yE + 11), GO[2])
    if mai == 'tranh': mai_tranh(s, cx, yE, w + 104, hr, seed)
    else: mai_ngoi(s, cx, yE, w + 104, hr, NGOI[mai], noc)
    if them: them(s, cx, y0, y1, L, R)
    return s.image(), (cx, yb)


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
    im = s.image(); dl = den_long(0).image()
    for k in (84, 234): im.alpha_composite(dl, (k, 118))
    return im, (170, 258)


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
