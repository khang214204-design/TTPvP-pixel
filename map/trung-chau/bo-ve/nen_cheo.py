"""Vẽ nền góc chéo dùng chung mọi khu: gạch, đá lát, cỏ, đất, nước, bờ. Toạ độ sàn u (xuống phải), v (xuống trái):
X = u - v + CX, Y = (u + v) / 2 + CY."""
from cheo import *
import os
GACH = ramp('#4a3c3e', '#665455', '#85716e', '#9c8982', '#b09e94', '#c5b4a6', '#d8c9b8'); GACH2 = ramp('#444240', '#5f5c57', '#7c786f', '#949085', '#aba697', '#c2bca9', '#d6d0bc')
LAT = ramp('#5a5652', '#7a756c', '#9a9486', '#b3ac9a', '#c8c1ac', '#dbd4be', '#ebe5d0'); CO3 = ramp('#1f3d33', '#2b5539', '#3c7040', '#558b48', '#76a655', '#9cc068', '#c2d680'); DATT = ramp('#4a3630', '#6b4f3e', '#8c6a4c', '#a9855c', '#c2a072', '#d6b98a')
NUOC = ramp('#14304e', '#1b4266', '#25557c', '#336c92', '#4a88a8', '#78aebe', '#b4d8d8'); DABO = ramp('#2c2f38', '#454a52', '#626870', '#838889', '#a4a69f')


class Nen:
    def __init__(s, W, H, CX, CY, sd=0):
        s.W, s.H, s.CX, s.CY = W, H, CX, CY; y, x = np.mgrid[:H, :W].astype(np.float32); s.u = (y - CY) + (x - CX) / 2 + .25; s.v = (y - CY) - (x - CX) / 2 + .25
        s.n1, s.n2, s.n3, s.n4 = (noise(W, H, a, b, k + sd, 3).astype(np.float32) - .5 for a, b, k in ((420, 230, 1), (110, 60, 2), (34, 20, 3), (7, 5, 4))); s.px = np.zeros((H, W, 3), np.uint8); s.ke = np.zeros((H, W), bool); s.e = None
    def to(s, rp, q, m): s.px[m] = rp[np.clip((np.broadcast_to(q, m.shape)[m] * len(rp)).astype(int), 0, len(rp) - 1)]
    def toi(s, m, k): s.px[m] = (s.px[m] * k).astype(np.uint8)
    def chu_nhat(s, u0, v0, u1, v1): return np.maximum(np.maximum(u0 - s.u, s.u - u1), np.maximum(v0 - s.v, s.v - v1))      # khoảng cách có dấu, < 0 là trong
    def tron(s, u, v, r): return np.hypot(s.u - u, s.v - v) - r
    def gach(s, m, p=27., l=66.):
        u, v = s.u[m], s.v[m]; r = np.floor(v / p); q = u + (r % 2) * l / 2 + bam(r, 7) * 8; c = np.floor(q / l); fv, fu = v - r * p, q - c * l; tone = bam(c, r); n1, n2, n3, n4 = s.n1[m], s.n2[m], s.n3[m], s.n4[m]
        g = .50 + (tone - .5) * .20 + n1 * .30 + n2 * .16 + n4 * .16 + np.where((fv > p - 3) | (fu > l - 3), -.05, 0) + np.where((fv < 4.6) | (fu < 4.4), .10, 0); i = np.clip((g * 7).astype(int), 0, 6); a = np.where((bam(c, r, 9) < .40 + n1 * 1.2)[:, None], GACH2[i], GACH[i]).astype(np.float32)
        net = (fv < 2.1) | (fu < 2.2); a[net] *= (.52, .47, .50); a[(np.abs(n3 + n2 * .6) < .008) & (bam(c, r, 4) > .72)] *= .66; s.px[m] = a.astype(np.uint8); s.ke[m] = net
    def lat(s, m, doc=False, L=60., D=82., base=.60, goc=0.):
        """Đá phiến lát phố; doc: hàng chạy theo v."""
        a, b = (s.v[m], s.u[m]) if doc else (s.u[m], s.v[m]); b = b - goc; r = np.floor(b / L); q = a + (r % 2) * D / 2; c = np.floor(q / D); f1, f2 = b - r * L, q - c * D; tone = bam(c + 31, r + (9 if doc else 0))
        g = base + (tone - .5) * .16 + s.n1[m] * .24 + s.n2[m] * .16 + s.n4[m] * .14 + np.where((f1 < 5) | (f2 < 5), .08, 0); a = LAT[np.clip((g * 7).astype(int), 0, 6)].astype(np.float32); net = (f1 < 2) | (f2 < 2); a[net] *= (.62, .59, .60); s.px[m] = a.astype(np.uint8); s.ke[m] = net
    def lat_tron(s, m, u, v, dr=52, goc=0):
        """Đá lát vòng tròn quanh tâm (u, v)."""
        a, b = s.u[m] - u, s.v[m] - v; r = np.hypot(a, b); k = np.floor((r - goc) / dr); n = np.maximum(6, np.round((k * dr + goc + dr / 2) * 6.283 / 84)); t = (np.arctan2(b, a) / 6.2832 + .5) * n + (k % 2) * .5; c = np.floor(t); fr = (r - goc) - k * dr; ft = (t - c) * (r + 1) * 6.283 / n
        g = .62 + (bam(c, k, 3) - .5) * .16 + s.n1[m] * .2 + s.n2[m] * .16 + s.n4[m] * .14 + np.where((fr < 5) | (ft < 5), .08, 0); a = LAT[np.clip((g * 7).astype(int), 0, 6)].astype(np.float32); net = (fr < 2) | (ft < 2.2); a[net] *= (.62, .59, .60); s.px[m] = a.astype(np.uint8); s.ke[m] = net
    def da_cuoi(s, m, co=44, base=.56, sd=3):
        """Đá tự nhiên ghép: mỗi viên một ô voronoi, kẽ cỏ hoặc đất."""
        u, v = s.u[m] / co, s.v[m] / co; iu, iv = np.floor(u), np.floor(v); d1 = np.full(u.shape, 9., np.float32); d2 = d1.copy(); id_ = np.zeros(u.shape, np.float32)
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                cu, cv = iu + a, iv + b; d = np.hypot(u - cu - .2 - .6 * bam(cu, cv, sd), v - cv - .2 - .6 * bam(cu, cv, sd + 1)); n = d < d1; d2 = np.where(n, d1, np.minimum(d2, d)); id_ = np.where(n, bam(cu, cv, sd + 2), id_); d1 = np.where(n, d, d1)
        e = d2 - d1; g = base + (id_ - .5) * .2 + s.n4[m] * .16 + s.n2[m] * .2 + np.where(e < .16, .06, 0); a = LAT[np.clip((g * 7).astype(int), 0, 6)].astype(np.float32); net = e < .075; a[net] *= (.60, .58, .58); s.px[m] = a.astype(np.uint8); s.ke[m] = net
    def vien(s, d, m=True, rong=13, k=46):
        """Hàng đá viền ngoài mép d = 0."""
        q = (d >= 0) & (d < rong) & m; t = np.where(np.abs(np.gradient(d, axis=1)) > 0, 0, 0); a = np.where(np.roll(d, 1, 1) > d, s.v, s.u); s.to(LAT, .66 + (bam(np.floor(a / k), 3) - .5) * .12 + s.n4 * .1, q); s.toi(q & ((d < 1.6) | (d > rong - 1.8) | ((a % k) < 2)), .52); s.ke[q] = False
    def co(s, d, trong=True):
        """Cỏ nơi d < 1 (d: khoảng cách chuẩn hoá đã cộng nhiễu), viền đất lởm chởm."""
        if s.e is None: s.e, s.val = o_voronoi(s.W, s.H, 9, 12, .7)
        dat = (d < 1.10 + s.n4 * .10) & trong; s.to(DATT, .52 + s.n2 * .4 + s.n3 * .3 + s.n4 * .3, dat); c = (d < .98 + s.n4 * .18) & trong; s.to(CO3, .50 + s.n1 * .34 + s.n2 * .34 + s.n3 * .18 + (s.val - .5) * .20 - np.where(s.e < 1., .06, 0), c); s.px[c & ~shift(c, 0, -2) & ~shift(c, 0, -3)] = CO3[1]; s.ke[dat] = False; return c
    def o_co(s, ds):          # nhiều mảng cỏ (u, v, rộng, sâu)
        d = np.full((s.H, s.W), 9., np.float32)
        for a, b, ra, rb in ds: d = np.minimum(d, np.maximum(np.abs(s.u - a) / ra, np.abs(s.v - b) / rb))
        return d + s.n2 * .55 + s.n3 * .30
    def dat(s, m): s.to(DATT, .56 + s.n2 * .4 + s.n3 * .3 + s.n4 * .3, m); s.ke[m] = False
    def reu(s, m): s.px[s.ke & m] = CO3[2]
    def ho(s, d, u1, v0, bo=26, go=20, da=True):
        """Hồ hoặc hào có bờ kè: d là khoảng cách có dấu của hình nước; v0: cạnh trên bên phải (thấy vách bờ); u1: cạnh gần người xem."""
        g = (d >= 0) & (d < go); a = np.where(np.roll(d, 1, 1) > d, s.v, s.u)
        if da: s.to(LAT, .50 + (bam(np.floor(a / 54), 5) - .5) * .2 + s.n4 * .16 + s.n3 * .2, g); s.toi(g & ((d < 1.6) | (d > go - 1.8) | ((a % 54) < 2.2)), .50); s.ke[g] = False
        n = d < 0; h = s.v - v0; b = n & (h < bo); r = np.floor(h / 13); s.to(DABO, .34 + s.n4 * .2 + (bam(np.floor((s.u + r * 23) / 46), r) - .5) * .2, b); s.toi(b & (((h % 13) < 1.6) | (((s.u + r * 23) % 46) < 1.8)), .6); s.px[b & (h > bo - 9 + s.n4 * 14 + s.n3 * 8)] = CO3[1]
        m = n & ~b; sau = np.clip((h - bo) / 260, 0, 1) * np.clip((u1 - s.u) / 200, 0, 1); s.to(NUOC, .62 - sau * .34 + s.n1 * .2 + s.n2 * .10, m); s.px[m & (np.abs((s.v + s.n2 * 90 + s.n3 * 24) % 74 - 2) < 1.5) & (s.n3 > .02) & (np.sin(s.u * .02 + s.n2 * 9) > -.1)] = NUOC[5]
        s.px[m & (h < bo + 4)] = NUOC[5]; s.toi(m & (h >= bo + 4) & (h < bo + 26), .78); s.toi(m & (s.u > u1 - 14), .72); s.ke[n] = False; return m
    def co_day(s, m=None):
        """Cỏ xanh dày của làng quê, phủ cả mặt đất."""
        m = np.ones((s.H, s.W), bool) if m is None else m; s.to(CO, .50 + s.n1 * .5 + s.n2 * .55 + s.n3 * .42 + s.n4 * .32, m); s.ke[m] = False
    def duong(s, d, rp=None, toi=.60):
        """Đường đất mòn nơi d < 0 (d đã cộng nhiễu), mép cỏ sậm và gờ đất."""
        rp = DAT if rp is None else rp; q = (d < 9) & (d >= 0); s.to(CO, .24 + s.n3 * .6 + s.n4 * .4, q); m = d < 0; s.to(rp, toi + s.n2 * .35 + s.n3 * .55 + s.n4 * .5 - np.clip((d + 26) / 26, 0, 1) * .26 + np.where((d < -4) & (d > -9), .12, 0), m); s.px[(d < 2) & (d > -2.5)] = DAT[0]; s.ke[m] = False
    def dan_(s, g, X, Y):
        """Dán một hình nhỏ có nền trong lên nền, góc trên trái (X, Y)."""
        a = np.array(g); h, w = a.shape[:2]; x0, y0, x1, y1 = max(0, X), max(0, Y), min(s.W, X + w), min(s.H, Y + h)
        if x1 > x0 and y1 > y0: q = a[y0 - Y:y1 - Y, x0 - X:x1 - X]; m = q[..., 3] > 0; s.px[y0:y1, x0:x1][m] = q[m][:, :3]
    def phien(s, X, Y, a, b, sd):
        """Một phiến đá lót đường."""
        q = Sprite(int(a * 2 + 8), int(b * 2 + 12)); rr = np.random.default_rng(sd); P = [(a + 4 + math.cos(t) * a * rr.uniform(.82, 1), b + 3 + math.sin(t) * b * rr.uniform(.82, 1)) for t in np.linspace(0, math.tau, 8)[:-1]]
        q.fill(q.poly([(p, k + 4) for p, k in P]), '#4a3d44'); q.part(q.poly(P), LAT, '#4f4854', base=.72, vol=.9, tex=(noise(q.w, q.h, 9, 5, sd, 2) - .5) * .5); s.dan_(q.image(), int(X - a), int(Y - b))
    def rai(s, r, co, dat=None, n=9000, soi=260):
        """Rải bụi cỏ, hoa nơi co, sỏi nơi dat."""
        C = [co_bui(i, t) for t in (-1, 0, 1) for i in range(8)]; F = [hoa(i, c) for i, c in enumerate(('#fbf4ea', '#f7c4cf', '#b9a6ec', '#fbf4ea', '#f6d35c', '#8fc4ee'))]; ds = []
        for a, b in zip(r.uniform(0, s.W - 1, n), r.uniform(0, s.H - 1, n)):
            i, j = int(b), int(a); q = s.n1[i, j] + s.n2[i, j]
            if co[i, j] and r.uniform() < .42 + s.n2[i, j] * 1.5 + s.n1[i, j]: t = 2 if q > .12 else 0 if q < -.12 else int(r.integers(0, 3)); ds.append((b, a, C[t * 8 + int(r.integers(8))] if r.uniform() > .13 or s.n3[i, j] < .02 else F[int(np.clip((s.n2[i, j] + .5) * 6, 0, 5))]))
        for b, a, g in sorted(ds, key=lambda t: t[0]): s.dan_(g, int(a - 15), int(b - 23))
        if dat is not None:
            S = [da_tang(int(q), i)[0] for i, q in enumerate((12, 15, 18, 22))]; y, x = np.nonzero(dat)
            for i in r.permutation(len(y))[:soi]: s.dan_(S[int(r.integers(4) * r.uniform())], int(x[i]), int(y[i]))
    def khom_hoa(s, r, X, Y, c, n=17):
        F = [hoa(i, k) for i, k in enumerate(('#fbf4ea', '#f7c4cf', '#b9a6ec', '#fbf4ea', '#f6d35c', '#8fc4ee'))]; C = [co_bui(i, 1) for i in range(8)]
        for a, b in sorted(zip(r.normal(X, 34, n), r.normal(Y, 15, n)), key=lambda t: t[1]): s.dan_(F[c] if r.uniform() > .2 else C[int(r.integers(8))], int(a), int(b))
    def luu(s, o=None):
        os.makedirs('ra', exist_ok=True); Image.fromarray(s.px).save('ra/nen0.png'); np.savez('ra/nhieu.npz', n3=s.n3, n4=s.n4)
        if o is not None: np.save('ra/o.npy', o[4::8, 4::8])
