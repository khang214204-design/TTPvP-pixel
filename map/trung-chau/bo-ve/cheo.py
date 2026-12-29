"""Bộ dựng hình chéo (ô thoi 2:1): dựng khối 3D bằng toạ độ sàn rồi vẽ ra pixel có viền, vân và bóng đổ đúng hình.
Toạ độ: u chạy xuống phải, v chạy xuống trái, z lên cao. Màn hình: X = u - v, Y = (u + v) / 2 - z. Nắng từ trên phải."""
from dodac import *
NGUON = np.random.default_rng(5)
_NH = {k: noise(512, 512, a, b, 40 + i, 3) - .5 for i, (k, a, b) in enumerate([('min', 5, 5), ('to', 60, 60), ('ngang', 46, 4), ('doc', 4, 46)])}


def nh(k, s, t):
    return _NH[k][(np.floor(t).astype(int)) % 512, (np.floor(s).astype(int)) % 512]


def bam(a, b, sd=0):
    """Số ngẫu nhiên 0..1 cố định theo ô (a, b)."""
    q = np.sin(a * 127.1 + b * 311.7 + sd * 74.7) * 43758.5453
    return q - np.floor(q)


# ---- vân: nhận (s, t) là toạ độ trên mặt, trả về (cộng sáng, nét tối, phần tự sáng)
def v_phang(s, t, o): return nh('min', s, t) * o.get('nhieu', .12), None, None
def v_go(s, t, o):
    d = nh('doc', s, t) if o.get('doc') else nh('ngang', s, t); return d * .42, None, None
def v_van(s, t, o):                     # ván ghép: p là bề rộng tấm
    p = o.get('p', 13); a, b = (s, t) if o.get('doc') else (t, s); k = np.floor(a / p); f = a - k * p; d = nh('doc' if o.get('doc') else 'ngang', s, t) * .34 + (bam(k, 0, 3) - .5) * .22
    dau = (np.abs((b + bam(k, 1) * 90) % 96 - 1) < 1) if o.get('noi') else np.zeros(s.shape, bool); return d + np.where(f < 3, .08, 0), (f < 1.4) | dau, None
def v_vua(s, t, o): return nh('to', s, t) * .20 + nh('min', s, t) * .10 - np.clip((14 - t) / 40, 0, .3), None, None
def v_gach(s, t, o):
    h, l = o.get('h', 15), o.get('l', 34); r = np.floor(t / h); q = s + (r % 2) * l / 2 + bam(r, 2) * 5; c = np.floor(q / l); fy, fx = t - r * h, q - c * l; m = (fy < 1.7) | (fx < 1.7)
    return (bam(c, r) - .5) * .30 + nh('min', s, t) * .22 + nh('to', s, t) * .25 + np.where(fy > h - 2.6, .13, 0), m, None
def v_ngoi(s, t, o):                    # ngói ống: sống tròn chạy dọc mái, từng viên gối nhau
    p, q = o.get('p', 17), o.get('q', 19); k = np.floor(s / p); f = (s - k * p) / p; r = np.floor(t / q + (k % 2) * .0); g = (t - r * q) / q; ong = f < .62; e = f / .62
    d = np.where(ong, .20 - .62 * (e - .60) ** 2 * 2.2, -.24) + (bam(k, r) - .5) * .17 + nh('to', s, t) * .22 + np.where(ong & (g > .80), .10, 0) - np.where(~ong & (g < .3), .08, 0)
    return d, (ong & (g < .13)) | ((f > .60) & (f < .70)), None
def v_song(s, o_, o=None): return None
def v_cua(s, t, o):                     # cửa sổ song gỗ, ruột giấy sáng đèn về đêm. o: w, h
    w, h = o['w'], o['h']; k = o.get('o', 11); m = ((s % k) < 2) | (((t + 3) % (k * 1.5)) < 2); vi = (s < 4) | (s > w - 4) | (t < 4) | (t > h - 4)
    return np.where(vi, -.30, .05 + nh('to', s, t) * .2), m & ~vi, ~m & ~vi
def v_vai(s, t, o):
    d = nh('to', s, t) * .30 + nh('ngang', s, t) * .16; k = o.get('soc'); return d - (np.where((s // k) % 2 > 0, .0, 0) if k else 0), None, None
def v_rom(s, t, o):
    d = nh('doc', s * 1.3, t) * 1.0; r = t % o.get('q', 26); return d + np.where(r < 5, -.20, 0) + np.where(r > 21, .10, 0), (r < 1.5) & (nh('min', s, t) > -.12), None
VAN = dict(phang=v_phang, go=v_go, van=v_van, vua=v_vua, gach=v_gach, ngoi=v_ngoi, cua=v_cua, vai=v_vai, rom=v_rom)


def vl(van, rp, base=.55, **o):
    return dict(van=van, rp=rp, base=base, o=o)


class Khoi:
    def __init__(s, w, h, ox=None, oy=None):
        s.w, s.h = w, h; s.ox = w // 2 if ox is None else ox; s.oy = h - 60 if oy is None else oy
        s.D = np.full((h, w), -1e9, np.float32); s.S = np.zeros((h, w), np.float32); s.T = np.zeros((h, w), np.float32); s.G = np.full((h, w), -1, np.int32); s.L = np.zeros((h, w), np.float32)
        s.mat = []; s.vat = 0; s.tam_ = []; s.doi = False; s.dn = []; s.dan_ = []; s.cong = (0, 0, 0); s.chan = []; s.khoi = []; s.sat = []; s.guong = False; s.xep = None      # guong: soi gương, đổi chỗ u và v

    # ---- cơ bản
    def G_(s, p): return (p[1], p[0], p[2]) if s.guong else p
    def P(s, p):
        p = s.G_(p); u, v, z = p[0] + s.cong[0], p[1] + s.cong[1], p[2] + s.cong[2]
        X, Y = san(u, v); return X + s.ox, Y - z * GOC['kz'] + s.oy, (v if GOC['thang'] else (u + v) / 2) + z
    def moi(s): s.vat += 1; return s.vat
    def _g(s, m, vat=None, bong=True): s.mat.append((m, s.vat if vat is None else vat)); s.bg = bong; return len(s.mat) - 1

    def luoi(s, pts, st, m, vat=None, bong=True, sang=0):
        """Lưới điểm pts[i][j] = (u, v, z), st[i][j] = toạ độ vân."""
        g = s._g(m, vat, bong); n, k = len(pts), len(pts[0])
        for i in range(n - 1):
            for j in range(k - 1):
                a, b, c, d = pts[i][j], pts[i][j + 1], pts[i + 1][j + 1], pts[i + 1][j]; A, B, C, E = st[i][j], st[i][j + 1], st[i + 1][j + 1], st[i + 1][j]
                s._tg(a, b, c, A, B, C, g, sang); s._tg(a, c, d, A, C, E, g, sang)
        return g

    def _tg(s, a, b, c, A, B, C, g, sang=0):
        ga, gb, gc = s.G_(a), s.G_(b), s.G_(c); e1 = np.subtract(gb, ga); e2 = np.subtract(gc, ga); n = np.cross(e1, e2).astype(float); q = np.linalg.norm(n)
        if q < 1e-6: return
        n /= q; tg = GOC['thang']; n = -n if (n[1] + n[2] * 2 ** .5 * GOC['ky'] / GOC['kz'] if tg else n[0] + n[1] + n[2] * 2 * GOC['ky'] / GOC['kz']) < 0 else n; sh = (.10 * n[0] - .03 * n[1] if tg else .13 * n[0] - .11 * n[1]) + .13 * n[2] + sang
        if s.bg: s.tam_.append([np.add(p, s.cong) for p in (ga, gb, gc)])
        (x0, y0, d0), (x1, y1, d1), (x2, y2, d2) = s.P(a), s.P(b), s.P(c); den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(den) < 1e-6: return
        X0, X1, Y0, Y1 = max(0, int(min(x0, x1, x2))), min(s.w, int(max(x0, x1, x2)) + 2), max(0, int(min(y0, y1, y2))), min(s.h, int(max(y0, y1, y2)) + 2)
        if X1 <= X0 or Y1 <= Y0: return
        x = np.arange(X0, X1)[None] + .5; y = np.arange(Y0, Y1)[:, None] + .5
        w0 = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / den; w1 = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / den; w2 = 1 - w0 - w1
        d = w0 * d0 + w1 * d1 + w2 * d2; q = np.s_[Y0:Y1, X0:X1]; e = -1e-4; m = (w0 >= e) & (w1 >= e) & (w2 >= e) & (d > s.D[q] + .01)
        if not m.any(): return
        for buf, val in ((s.D, d), (s.S, w0 * A[0] + w1 * B[0] + w2 * C[0]), (s.T, w0 * A[1] + w1 * B[1] + w2 * C[1])): t = buf[q]; t[m] = val[m]
        s.G[q][m] = g; s.L[q][m] = sh

    def tam(s, p, a, b, m, vat=None, st0=(0, 0), **k):
        """Mặt phẳng: gốc p, hai cạnh a, b. Vân tính theo độ dài cạnh."""
        la, lb = np.linalg.norm(a), np.linalg.norm(b); p, a, b = map(np.array, (p, a, b)); q = st0
        return s.luoi([[p, p + a], [p + b, p + a + b]], [[(q[0], q[1]), (q[0] + la, q[1])], [(q[0], q[1] + lb), (q[0] + la, q[1] + lb)]], m, vat, **k)
    def tamgiac(s, a, b, c, m, vat=None):
        g = s._g(m, vat); f = lambda p: (p[0] + p[1], p[2]); s._tg(a, b, c, f(a), f(b), f(c), g)

    def hop(s, u0, v0, z0, u1, v1, z1, m, tren=None, vat=None, rieng=True):
        """Khối hộp: ba mặt nhìn thấy (trên, +u bên phải, +v bên trái)."""
        i = s.moi() if vat is None and rieng else vat; du, dv, dz = u1 - u0, v1 - v0, z1 - z0
        s.tam((u0, v1, z0), (du, 0, 0), (0, 0, dz), m, i, (u0, 0)); s.tam((u1, v0, z0), (0, dv, 0), (0, 0, dz), m, i, (v0, 0)); s.tam((u0, v0, z1), (du, 0, 0), (0, dv, 0), tren or m, i, (u0, v0)); return i

    def thanh(s, a, b, w, h, m, vat=None):
        """Thanh nối hai điểm bất kỳ (điểm giữa cạnh dưới), rộng w, cao h."""
        a, b = np.array(a, float), np.array(b, float); d = b - a; q = np.hypot(d[0], d[1])
        if q < 1e-6: return s.hop(a[0] - w / 2, a[1] - w / 2, min(a[2], b[2]), a[0] + w / 2, a[1] + w / 2, max(a[2], b[2]), m, vat=vat)
        i = s.moi() if vat is None else vat; k = np.array([-d[1], d[0], 0]) / q * w / 2; z = np.array([0, 0, h])
        for e in (k, -k): s.tam(a + e, d, z, m, i)
        s.tam(a - k + z, d, 2 * k, m, i)
        for e in (a, b): s.tam(e - k, 2 * k, z, m, i)
        return i
    def day(s, a, b, m, vong=10, w=3, n=8, vat=None):
        """Dây thừng võng giữa hai cọc."""
        i = s.moi() if vat is None else vat; a, b = np.array(a, float), np.array(b, float); q = [a + (b - a) * t - np.array([0, 0, vong * 4 * t * (1 - t)]) for t in np.linspace(0, 1, n)]
        for x, y in zip(q, q[1:]): s.thanh(x, y, w, w, m, i)
    def tru(s, u, v, z0, z1, r, m, r2=None, n=14, nap=None):
        """Khối tròn đứng (thùng, chum, cọc). r2: hàm bán kính theo t 0..1."""
        i = s.moi(); f = r2 or (lambda t: 1.); K = 1 if r2 is None else 8; A = np.linspace(0, math.tau, n * 2 + 1); T = np.linspace(0, 1, K + 1)
        s.luoi([[(u + math.cos(a) * r * f(t) * .72, v + math.sin(a) * r * f(t) * .72, z0 + (z1 - z0) * t) for a in A] for t in T], [[(a * r * .72, (z1 - z0) * t) for a in A] for t in T], m, i)
        e = r * f(1) * .72; s.luoi([[(u, v, z1)] * len(A), [(u + math.cos(a) * e, v + math.sin(a) * e, z1) for a in A]], [[(0, 0)] * len(A), [(math.cos(a) * e, math.sin(a) * e) for a in A]], nap or m, i)
        return i
    def dan(s, im, p, neo=(.5, 1.), them=3):
        """Dán hình vẽ tay (đèn lồng, hoa quả...) vào đúng chỗ trong khối, bị vật đứng trước che đúng."""
        s.dan_.append((im, s.P(p), neo, them))

    # ---- ra ảnh
    def ve(s):
        H, W = s.h, s.w; px = np.zeros((H, W, 4), np.uint8); sang = np.zeros((H, W), bool); g = s.G; co = g >= 0; vat = np.full((H, W), -1, np.int32); V = np.zeros((H, W), np.float32); net = np.zeros((H, W), bool); idx = np.array([v for _, v in s.mat] + [-1]); vat = idx[g]
        ke = np.zeros((H, W), bool); nep = np.zeros((H, W), bool)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            d2 = np.roll(s.D, (dy, dx), (0, 1)); v2 = np.roll(vat, (dy, dx), (0, 1)); g2 = np.roll(g, (dy, dx), (0, 1)); gan = d2 > s.D
            ke |= co & (v2 >= 0) & gan & ((v2 != vat) | (d2 - s.D > 16)); nep |= co & (v2 == vat) & (g2 != g) & ((dx, dy) in ((0, -1), (-1, 0)))
        for i, (m, _) in enumerate(s.mat):
            q = g == i
            if not q.any(): continue
            a, b = s.S[q], s.T[q]; d, n, e = VAN[m['van']](a, b, m['o']); o = m['o']; v = m['base'] + s.L[q] + d
            if 'mai' in o: v = v - np.clip((b - o['mai']) / 8, 0, 1) * .26           # bóng mái hiên đổ xuống tường
            v = v + nep[q] * o.get('nep', .16); rp = m['rp']
            if 'soc' in o: rp = np.stack([m['rp'], o['rp2']]); c = rp[((a // o['soc']) % 2).astype(int), np.clip((v * rp.shape[1]).astype(int), 0, rp.shape[1] - 1)]
            else: c = rp[np.clip((v * len(rp)).astype(int), 0, len(rp) - 1)]
            if n is not None: k = np.clip(((v - .30) * len(m['rp'])).astype(int), 0, len(m['rp']) - 1); c = np.where(n[:, None], m['rp'][k], c)
            px[q, :3] = c; px[q, 3] = 255
            if e is not None: r = np.zeros((H, W), bool); r[q] = e; sang |= r
        px[ke, :3] = (px[ke, :3] * .30 + np.array(rgb(VIEN)) * .55).astype(np.uint8); sang &= ~ke
        sg = np.zeros_like(px); sg[sang] = px[sang]; sg[sang, :3] = np.clip(px[sang, :3].astype(int) * np.array([1.12, 1.02, .82]) + np.array([24, 14, 0]), 0, 255).astype(np.uint8)
        for im, (x, y, d), (nx, ny), them in s.dan_:
            A = np.array(im); h, w = A.shape[:2]; X, Y = round(x - w * nx), round(y - h * ny); a0, b0, a1, b1 = max(0, X), max(0, Y), min(W, X + w), min(H, Y + h)
            if a1 <= a0 or b1 <= b0: continue
            q = np.s_[b0:b1, a0:a1]; k = np.s_[b0 - Y:b1 - Y, a0 - X:a1 - X]; m = (A[k][..., 3] > 0) & (d + them > s.D[q]); px[q][m] = A[k][m]; sg[q][m] = 0; s.D[q][m] = d + them
            if getattr(im, 'sang', None): e = np.array(im.sang)[k]; f = m & (e[..., 3] > 0); sg[q][f] = e[f]
            if m.mean() > .15: s.dn += [(x + a, y + b, *r) for a, b, *r in getattr(im, 'den', [])]
        co = px[..., 3] > 0; r = dilate(co) & ~co; px[r] = (*rgb(VIEN), 255)
        im = Image.fromarray(px, 'RGBA'); im.sang = Image.fromarray(sg, 'RGBA') if sg[..., 3].any() else None; im.den = [(a - s.ox, b - s.oy, *q) for a, b, *q in s.dn]; im.khoi = [(s.P(p)[0] - s.ox, s.P(p)[1] - s.oy) for p in s.khoi]; im.lua = [(s.P(p)[0] - s.ox, s.P(p)[1] - s.oy) for p in getattr(s, 'lua', [])]
        return im

    def bong(s, ku=None, kv=None):
        """Bóng đổ thật của khối lên sàn: (mặt nạ, gốc)."""
        if ku is None: ku, kv = (-.40, .10) if GOC['thang'] else (-.20, .34)
        L = int(s.h * .7) + 40; im = Image.new('1', (s.w + L, s.h + 120)); d = ImageDraw.Draw(im)
        for t in s.tam_:
            q = [(u + ku * max(0, z), v + kv * max(0, z)) for u, v, z in t]; d.polygon([(X + s.ox + L, Y + s.oy + 60) for X, Y in (san(u, v) for u, v in q)], fill=1)
        return np.array(im), (s.ox + L, s.oy + 60)


# ---------------------------------------------------------------- đèn lồng, mái, lan can
def den_nho(mau='do', to=1.1, r=150, a=.6):
    w, h = int(34 * to), int(50 * to); s = Sprite(w, h); den(s, w / 2, 1, mau, r, a, to); im, _ = xong(s, (w / 2, 0)); return im
def treo(k, p, mau='do', to=1.1, doi=1, r=150, a=.6):
    for i in range(doi): k.dan(den_nho(mau, to, r, a), (p[0], p[1], p[2] - i * 40 * to), (.5, 0), 14)


def mai_cong(k, u0, v0, u1, v1, zE, cao, ra, m, truc='u', rg=.5, nhac=20, bo=DA, vach=None, dau=True, moc=1., trong=None):
    """Mái cong. rg < 1: mái có chái (hai đầu hồi nhỏ, mái chạy bốn phía); rg = 1: mái hai dốc. trong: ô đã có tầng trên (mái vành)."""
    f = (lambda a, b, z: (a, b, z)) if truc == 'u' else (lambda a, b, z: (b, a, z))
    if truc == 'v': u0, v0, u1, v1 = v0, u0, v1, u1
    A0, A1, B0, B1 = u0 - ra, u1 + ra, v0 - ra, v1 + ra; vat = k.moi(); mb = vl('phang', bo, .62, nhieu=.2)
    if trong:                 # mái vành quanh tầng trên: trong = (u0, v0, u1, v1) của tầng trên
        a0, b0, a1, b1 = trong if truc == 'u' else (trong[1], trong[0], trong[3], trong[2]); rb = 0.
    else: bm = (B0 + B1) / 2; b0 = b1 = bm; a0 = A0 + (B1 - bm) * rg * moc if rg < 1 else A0; a1 = A1 - (B1 - bm) * rg * moc if rg < 1 else A1
    pr = lambda r: 1 - (1 - r) ** 1.42
    def diem(canh, e, r):     # e: 0..1 dọc cạnh, r: 0 nóc .. 1 mép
        if trong: t = r; La, Lb = a0 + (A0 - a0) * t, a1 + (A1 - a1) * t
        else: t = 0 if (rg < 1 and r <= 1 - rg) else ((r - (1 - rg)) / rg if rg < 1 else 1); La, Lb = a0 + (A0 - a0) * t, a1 + (A1 - a1) * t
        z = zE + cao * (1 - pr(r)); g = abs(2 * e - 1); lift = nhac * g ** 7 * r ** 3
        if canh in ('b1', 'b0'):
            q = La + (Lb - La) * e; y = (b1 + (B1 - b1) * r) if canh == 'b1' else (b0 + (B0 - b0) * r); return f(q, y, z + lift), (q + 4000, r * Ls)
        x = (Lb if canh == 'a1' else La); y0, y1 = b0 + (B0 - b0) * r, b1 + (B1 - b1) * r; y = y0 + (y1 - y0) * e; return f(x, y, z + lift), (y + 4000, r * Ls)
    Ls = math.hypot(B1 - b1, cao) * 1.04; E = np.linspace(0, 1, 19); R = np.linspace(0, 1, 12) if not (rg < 1 and not trong) else np.unique(np.r_[np.linspace(0, 1 - rg, 6), np.linspace(1 - rg, 1, 7)])
    for c in ('b1', 'b0') if trong else ('b1',): q = [[diem(c, e, r) for e in E] for r in R]; k.luoi([[p for p, _ in h] for h in q], [[t for _, t in h] for h in q], m, vat)
    if trong or rg < 1:
        R2 = R if trong else R[R >= 1 - rg - 1e-9]
        for c in ('a1', 'a0') if trong else ('a1',): q = [[diem(c, e, r) for e in E] for r in R2]; k.luoi([[p for p, _ in h] for h in q], [[t for _, t in h] for h in q], m, vat)
    # mép mái: hàng ngói úp dày 7 px
    for c in (('b1', 'a1') if (trong or rg < 1) else ('b1',)):
        q = [diem(c, e, 1)[0] for e in E]; t = [diem(c, e, 1)[1][0] for e in E]; k.luoi([[(a, b, z - 8) for a, b, z in q], [(a, b, z + 1) for a, b, z in q]], [[(x, 0) for x in t], [(x, 9) for x in t]], vl('ngoi', m['rp'], .42, p=17, q=400), k.moi())
    # bờ nóc, bờ dải
    if not trong:
        zt = zE + cao; o0, o1 = (a0, a1); i = k.moi(); k.thanh(f(o0 - 6, bm, zt - 4), f(o1 + 6, bm, zt - 4), 15, 17, mb, i)
        for x, d in ((o0 - 6, -1), (o1 + 6, 1)):
            if dau: k.thanh(f(x - d * 14, bm, zt + 6), f(x + d * 2, bm, zt + 24), 13, 13, mb, k.moi())
        for x in (a1, a0):            # bờ dải theo mép đầu hồi
            for c, y in (('b1', 1), ('b0', 0)):
                if x == a0 and c == 'b0': continue      # khuất sau nóc
                q = [diem(c, 1 if x == a1 else 0, r)[0] for r in np.linspace(.03, 1 - rg if rg < 1 else 1, 7)]; i = k.moi()
                for p1, p2 in zip(q, q[1:]): k.thanh(p1, p2, 12, 10, mb, i)
        if vach is not None:          # tường đầu hồi
            r = 1 - rg if rg < 1 else 1; x = a1 - 12; yb = (b1 + (B1 - b1) * r); ya = (b0 + (B0 - b0) * r); zb = zE + cao * (1 - pr(r)); N = np.linspace(0, r, 7)
            tr = [(b1 + (B1 - b1) * t, zE + cao * (1 - pr(t)) - 5) for t in N]; i = k.moi(); duoi = zb - (0 if rg < 1 else 6)
            pts = [[f(x, 2 * bm - y, z) for y, z in tr[::-1]] + [f(x, y, z) for y, z in tr], ]; pts = [pts[0], [f(*(lambda p: (p[0], p[1]))((x, y)), duoi) for y in [2 * bm - y for y, _ in tr[::-1]] + [y for y, _ in tr]]]
            ys = [2 * bm - y for y, _ in tr[::-1]] + [y for y, _ in tr]; zs = [z for _, z in tr[::-1]] + [z for _, z in tr]; k.luoi(pts, [[(y, z - duoi) for y, z in zip(ys, zs)], [(y, 0) for y in ys]], vach, i)
            gg = vl('go', GO, .45); k.thanh(f(x + 2, bm, duoi), f(x + 2, bm, zE + cao - 12), 7, 7, gg); k.thanh(f(x + 2, ya + 20, duoi + 14), f(x + 2, yb - 20, duoi + 14), 5, 9, gg)
    if trong or rg < 1:               # bờ góc, vểnh lên ở mũi
        for c, e in (('b1', 1), ('b1', 0), ('b0', 1), ('b0', 0)):
            if (c, e) == ('b0', 0) and not trong: continue
            q = [diem(c, e, r)[0] for r in np.linspace(0 if trong else 1 - rg, 1, 9)]; i = k.moi(); d = np.subtract(q[-1], q[-2]); d = d / np.hypot(d[0], d[1]); q.append(tuple(np.add(q[-1], (d[0] * 15, d[1] * 15, 13))))
            for p1, p2 in zip(q, q[1:]): k.thanh(p1, p2, 12, 9, mb, i)
    return vat


def lan_can(k, a, b, m=None, cao=40, buoc=13):
    """Lan can từ a tới b (điểm sàn)."""
    m = m or vl('go', GO, .5); a, b = np.array(a, float), np.array(b, float); n = np.linalg.norm(b - a); i = k.moi()
    for z, h in ((6, 5), (cao * .62, 4), (cao, 7)): k.thanh(a + (0, 0, z), b + (0, 0, z), 7 if z == cao else 4, h, m, i)
    for t in np.arange(buoc / 2, n, buoc): p = a + (b - a) * t / n; k.thanh(p + (0, 0, 4), p + (0, 0, cao * .62), 4, 0, m, i)


def tuong_go(k, u0, v0, u1, v1, z0, z1, gu, gv, tuong, cot, oc=9, mai=26, kinh=None, cua=(), da=None):
    """Nhà khung gỗ: tường hai phía nhìn thấy, chia gu gian theo u và gv gian theo v. kinh: {('v', i): kiểu}, kiểu 'so' | 'lon' | 'cua' | 'mo'."""
    H = z1 - z0; k.hop(u0, v0, z0, u1, v1, z1, vl('vua', tuong, .66, mai=H - mai) if tuong is not GO else vl('van', GO, .46, p=12, mai=H - mai)); mg = vl('go', cot, .55, doc=1); mn = vl('go', cot, .50)
    for mat, n, L in (('v', gu, u1 - u0), ('u', gv, v1 - v0)):
        g = L / n; F = (lambda s, z, e=0: (u0 + s, v1 + e, z)) if mat == 'v' else (lambda s, z, e=0: (u1 + e, v0 + s, z)); ax = (1, 0, 0) if mat == 'v' else (0, 1, 0)
        def bang(s0, zz, w, h, m, e=1.5): i = k.moi(); k.tam(F(s0, zz, e), np.array(ax) * w, (0, 0, h), m, i); return i
        for i in range(n + 1): s0 = min(max(i * g, oc / 2), L - oc / 2); p = F(s0, z0, 1); k.hop(p[0] - oc / 2, p[1] - oc / 2, z0, p[0] + oc / 2, p[1] + oc / 2, z1, mg)
        for z, h in ((z0 + 1, 7), (z1 - 16, 9)): k.thanh(F(0, z, 2), F(L, z, 2), 6, h, mn)
        for i in range(n):
            ki = (kinh or {}).get((mat, i), 'so'); c = (i + .5) * g; trong = g - oc
            if ki == 'so' or ki == 'lon':
                w = min(trong * (.62 if ki == 'so' else .86), 78 if ki == 'so' else 200); h = H * (.36 if ki == 'so' else .46); zz = z0 + H * (.36 if ki == 'so' else .27)
                bang(c - w / 2 - 4, zz - 4, w + 8, h + 8, vl('go', cot, .40)); bang(c - w / 2, zz, w, h, vl('cua', DENG, .70, w=w, h=h, o=11 if ki == 'so' else 14), 3)
            elif ki == 'cua':
                w = min(trong * .8, 84); h = H * .72; bang(c - w / 2 - 6, z0 + 2, w + 12, h + 7, vl('go', cot, .36)); bang(c - w / 2, z0 + 3, w / 2 - 1, h, vl('van', cot, .50, p=11, doc=1), 3); bang(c + 1, z0 + 3, w / 2 - 1, h, vl('van', cot, .50, p=11, doc=1), 3)
                for d in (-6, 6): p = F(c + d, z0 + h * .5, 5); k.hop(p[0] - 2, p[1] - 2, p[2], p[0] + 2, p[1] + 2, p[2] + 6, vl('phang', VANG, .6))
            elif ki == 'mo':
                w = trong * .88; h = H * .74; bang(c - w / 2, z0 + 3, w, h, vl('phang', ramp('#21161c', '#33222a', '#4a3030', '#6b4636'), .30)); bang(c - w / 2 + 8, z0 + 26, w - 16, h - 40, vl('cua', DENG, .36, w=w - 16, h=h - 40, o=18), 2)
DENG = ramp('#7a4a26', '#a86c30', '#d09a48', '#ecc572', '#f8e2a0', '#fff4cc')
