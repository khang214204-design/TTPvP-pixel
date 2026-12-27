"""Nền khu Ruộng bậc thang góc chéo: sáu bậc ruộng cao thấp thật, tường đá, bờ đất, sông có thác.
Toạ độ sàn u (xuống phải), v (xuống trái). Các bậc uốn theo đường D(u), nên mọi mảng ghi bằng (u, w) với w = v - D(u);
w càng lớn càng xuống thấp. XY(u, v) đã cộng độ cao của bậc.
Chạy: python3 nen_ruong.py  -> ra/nen0.png, ra/nhieu.npz, ra/o.json (dùng cho ruong.py)"""
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../bo-ve'))
from nen_cheo import *
W, H, CX, CY = 3600, 2200, 1800, 1250
NON = ramp('#3f8a43', '#5fa64c', '#84bd55', '#a5cf62', '#bfdc74'); CHIN = ramp('#8a5a22', '#b07a28', '#d09a34', '#e8b944', '#f7d465', '#fdeb9a'); LUONG = ramp('#3c2a2c', '#553a34', '#70503e', '#8c694c')
NUOCR = ramp('#23618a', '#2f79a3', '#3f93b8', '#5fb0c9', '#8bd0da', '#c9eeea'); NAU = ramp('#4a2f28', '#6b4431', '#8a5a3c', '#a8754a', '#c2935e'); XAM = ramp('#2c2d38', '#45474f', '#62656b', '#83867f', '#a3a698', '#c3c5b2'); BO = ramp('#3d3a2a', '#5c5333', '#7c6d3e', '#99884c', '#b7a45e')
# ---- sáu bậc: độ cao, và năm mép bậc (mép 1, 3 là tường đá; 0, 2, 4 là bờ đất)
Z = [330, 300, 190, 160, 50, 24]; B = [-620, -290, 50, 380, 760]
_u = np.arange(-6000, 6001, 4.); _bac = lambda c, k: 1 / (1 + np.exp(-(_u - c) / k)); _D = .11 * _u + 26 * np.sin(_u / 210) - 120 * _bac(-640, 15) - 130 * _bac(420, 16) + 100
_E = [16 * np.sin(_u / 97 + j * 2.1) + 9 * np.sin(_u / 41 + j) for j in range(5)]
def D(u): return np.interp(u, _u, _D)
def mep(j, u): return B[j] + np.interp(u, _u, _E[j])
def bac(u, w): return sum(int(w >= mep(j, u)) for j in range(5))
def cao(u, v): return Z[bac(u, v - D(u))]
def XY(u, v): return u - v + CX, (u + v) / 2 + CY - cao(u, v)
def UW(u, w): return XY(u, w + float(D(u)))
# ---- mảng ruộng theo từng bậc: (u0, u1, loại, w0, w1); x lúa non, v lúa chín, n ruộng nước
RUONG = [(-800, -560, 'x', -930, -645), (-560, -290, 'v', -930, -645), (-290, -30, 'x', -930, -645), (-30, 190, 'x', -900, -645), (335, 400, 'x', -760, -645),
         (-1090, -850, 'x', -590, -315), (-850, -640, 'n', -590, -315), (-640, -390, 'x', -590, -315), (-390, -120, 'n', -590, -315), (-120, 235, 'x', -590, -315), (385, 560, 'x', -590, -315), (560, 745, 'x', -590, -315),
         (-1150, -900, 'n', -262, 26), (-900, -640, 'x', -262, 26), (-640, -400, 'v', -262, 26), (-400, -60, 'v', -262, -150), (-60, 235, 'v', -262, -170), (-190, 60, 'v', -30, 26), (60, 430, 'v', -46, 26), (430, 600, 'x', -262, 26), (600, 745, 'v', -262, 26),
         (-1160, -960, 'x', 80, 356), (-960, -740, 'x', 80, 356), (-170, 80, 'n', 80, 356), (80, 330, 'n', 80, 356),
         (-1150, -880, 'x', 410, 520), (-880, -640, 'x', 410, 520), (-640, -345, 'v', 410, 520), (-560, -380, 'n', 655, 735), (-125, 80, 'n', 410, 525), (80, 330, 'x', 410, 525), (330, 560, 'n', 410, 500), (560, 760, 'x', 410, 540),
         (-190, 10, 'v', 790, 1050), (170, 420, 'v', 790, 1050), (420, 640, 'v', 790, 1050), (640, 750, 'n', 790, 1050)]
DUONG = [([(180, -2400), (215, -1100), (245, -800), (262, -640), (290, -460), (310, -300), (312, -180), (250, -116), (60, -96), (-130, -80), (-250, -30), (-290, 60), (-300, 160)], 40),
         ([(-350, 260), (-262, 330), (-240, 400), (-232, 590)], 42), ([(-232, 590), (-600, 588), (-1000, 596), (-2400, 590)], 40), ([(-232, 590), (60, 596), (420, 600), (900, 608), (2400, 612)], 42), ([(80, 610), (90, 770), (74, 1000), (20, 1300), (-10, 2600)], 44), ([(74, 930), (-120, 1090), (-330, 1050), (-420, 1010)], 28)]
BAI = [(575, -795, 215, 160), (-470, 215, 235, 122), (430, 620, 215, 108), (-430, 985, 200, 90)]     # bãi trống lớn, bãi giữa, bãi dưới, sân chòi
THANG = [(262, 0, 2, 26, 46), (311, 1, 5, 24, 56), (-288, 2, 2, 26, 46), (-242, 3, 5, 24, 56), (90, 4, 2, 24, 46)]       # u, mép, số bậc, sâu mỗi bậc, nửa rộng
VUON = [(355, 95, 500, 150, 'tim', 'bong'), (520, 95, 660, 150, 'trang', 'cuc'), (355, 215, 540, 275, 'hong', 'bong')]       # luống thuốc: u0, w0, u1, w1
def song_u(v): return 880 + 26 * np.sin(v / 230) + 12 * np.sin(v / 90 + 1)
SONG_R, CAU_W, RIA = 84, 609, (-1190, 1150, -1010, 1150)      # nửa rộng sông, cầu, ranh khu (u0, u1, w0, w1)


def khom(sd, rp, cao, rong, n, nen=None, soi=2):     # một khóm lá, gốc (18, 41)
    q = np.random.default_rng(sd); c = Image.new('RGBA', (36, 44)); D = ImageDraw.Draw(c); mau = lambda k: tuple(int(v) for v in rp[k]) + (255,)
    if nen: D.polygon([(18 - rong * .75, 42), (18 - rong * .62, 42 - cao * .5), (18 - 4, 42 - cao * .92), (18 + 5, 42 - cao * .86), (18 + rong * .66, 42 - cao * .46), (18 + rong * .75, 42)], fill=nen)
    for i in q.permutation(n):
        a = (i / (n - 1) - .5) * 2; l = cao * (1 - abs(a) * .42) * q.uniform(.82, 1.08); g = a * rong + q.uniform(-1.5, 1.5); p = [(18 + a * 4, 41), (18 + a * 4 + g * .28, 41 - l * .6), (18 + a * 3 + g, 41 - l)]; k = 1 + (a > -.1) + (q.uniform() > .6); D.line(p, fill=mau(0), width=soi + 2); D.line(p, fill=mau(min(k, len(rp) - 1)), width=soi)
    return c
LAL = ramp('#286a38', '#3a8a40', '#55a546', '#7cbd50', '#a6d364')
def bong_lua(sd):        # khóm lúa chín, bông trĩu, gốc (18, 41)
    q = np.random.default_rng(sd); c = Image.new('RGBA', (36, 44)); D = ImageDraw.Draw(c); mau = lambda k: tuple(int(v) for v in CHIN[k]) + (255,)
    for i in range(5):
        a = 18 + q.uniform(-8, 8); l = q.uniform(26, 37); g = q.choice([-1, 1]) * q.uniform(4, 9); D.line([(a, 42), (a + g * .1, 42 - l * .7), (a + g * .5, 42 - l)], fill=mau(1 + i % 2), width=3); P = [(a + g * .4, 42 - l * .96), (a + g * .9, 42 - l * 1.02), (a + g * 1.5, 42 - l * .82)]; D.line(P, fill=mau(1), width=5); D.line(P, fill=mau(3 + (i > 1)), width=3); D.point([(P[1][0], P[1][1] - 1), (P[1][0] + 1, P[1][1] - 1)], fill=mau(5))
    return c
KHOM = [khom(i, LAL, 30 + i % 3 * 2, 11, 9, (150, 200, 92, 255) if i % 2 else (165, 210, 100, 255)) for i in range(10)]; MA = [khom(20 + i, LAL, 20 + i % 3 * 2, 7, 6) for i in range(8)]; LUA = [bong_lua(i) for i in range(14)]
def cay_thuoc(loai, mau, sd):
    """Một cây hoa thuốc, gốc (16, 58)."""
    c = Image.new('RGBA', (32, 60)); d = ImageDraw.Draw(c); q = np.random.default_rng(sd); C = lambda k: tuple(int(v) for v in (rgb(k) if isinstance(k, str) else k)) + (255,); X, Y = 16, 58
    M = dict(tim=('#5b3f9a', '#8461c8', '#b99aec'), hong=('#a83f74', '#dd6fa0', '#f7b0cc'), trang=('#a9a6b8', '#ece8ee', '#ffffff'))[mau]
    for a in (-9, -5, -1, 4, 8): l = q.uniform(13, 22); d.line([(X, Y), (X + a * .6, Y - l * .7), (X + a, Y - l)], fill=C(LA['xanh'][1]), width=4); d.line([(X, Y), (X + a * .6, Y - l * .7), (X + a, Y - l)], fill=C(LA['xanh'][3 + (a > 0)]), width=2)
    if loai == 'bong':
        t = q.uniform(36, 52); d.line([(X, Y - 10), (X, Y - t)], fill=C(LA['xanh'][2]), width=2)
        for b in np.arange(16, t, 4): e = max(1.6, 5 * (1 - (b - 16) / t)); d.ellipse([X - e - 1, Y - b - 3, X + e + 1, Y - b + 3], fill=C(M[0])); d.ellipse([X - e + 1, Y - b - 2, X + e, Y - b + 1], fill=C(M[1])); d.point([(X + 1, Y - b - 2), (X + 2, Y - b - 1)], fill=C(M[2]))
    else:
        for _ in range(3):
            a, b = X + q.uniform(-7, 7), Y - q.uniform(14, 28)
            for r_, m in ((3, M[0]), (2, M[1])): [d.ellipse([a + i * r_ - r_ * .8, b + j * r_ - r_ * .8, a + i * r_ + r_ * .8, b + j * r_ + r_ * .8], fill=C(m)) for i, j in ((-1, 0), (1, 0), (0, -1), (0, 1))]
            d.ellipse([a - 1, b - 1, a + 1, b + 1], fill=C('#f2c04a'))
    return c
def bac_da(n, z, sau, nua):
    """Bậc đá đi xuống theo +v, gốc ở mép bậc trên, tại chân tường."""
    k = Khoi(int((nua + n * sau) * 2 + 120), int(z + nua + n * sau + 120)); k.oy = k.h - int((nua + n * sau) / 2 + 30); D_ = ramp('#3f434e', '#5a5f6a', '#787d85', '#989b9c', '#b8b9b2', '#d6d4c6'); p = z / (n + 1)
    k.hop(-nua, -34, 0, nua, 0, z, vl('gach', D_, .46, h=p, l=44), vl('gach', D_, .64, h=60, l=38, nhieu=.26))
    for i in range(n): k.hop(-nua, i * sau, 0, nua, (i + 1) * sau, z - (i + 1) * p, vl('gach', D_, .46, h=p, l=44), vl('gach', D_, .70, h=60, l=38, nhieu=.26))
    return k


if __name__ == '__main__':
    n = Nen(W, H, CX, CY, 31); r = np.random.default_rng(8); y, x = np.mgrid[:H, :W].astype(np.float32); dx, dy = x - CX, y - CY; mg = np.hypot
    # ---- mỗi điểm ảnh thuộc mặt bậc nào, hay là vách nào
    MAT = np.full((H, W), -1, np.int8); VACH = MAT.copy(); U = np.zeros((H, W), np.float32); V, WW, ZV = U.copy(), U.copy(), U.copy()
    for k in range(6):
        u, v = dy + Z[k] + dx / 2, dy + Z[k] - dx / 2; w = v - D(u); rg = sum((w >= mep(j, u)).astype(np.int8) for j in range(5)); trong = (MAT < 0) & (VACH < 0); m = trong & (rg == k); MAT[m] = k; c = trong & (rg < k); VACH[c] = k - 1
        for a, b in ((U, u), (V, v), (WW, w)): a[m | c] = b[m | c]
        if c.any():           # độ cao của điểm trên vách
            lo, hi, a, b = np.full(c.sum(), Z[k], np.float32), np.full(c.sum(), Z[k - 1], np.float32), dx[c], dy[c]
            for _ in range(7): z = (lo + hi) / 2; q = b + z + a / 2; ngoai = b + z - a / 2 - D(q) >= mep(k - 1, q); hi = np.where(ngoai, z, hi); lo = np.where(ngoai, lo, z)
            ZV[c] = (lo + hi) / 2 - Z[k]; q = b + (lo + hi) / 2 + a / 2; U[c], V[c] = q, q - a
    U = U.astype(np.float32); n.u, n.v = U, V; u, w = U, WW; tuong = VACH >= 0; mat = MAT >= 0; wob = n.n2 * 34 + n.n3 * 30 + n.n4 * 10
    # ---- nhãn: 0 cỏ, 1 đường, 2 lúa non, 3 lúa chín, 4 ruộng nước, 5 bờ ruộng, 8 sông, 9 bờ sông
    L = np.zeros((H, W), np.int8); du = u + n.n3 * 26 + n.n4 * 8 + n.n2 * 26; dw = w + np.roll(n.n3, 700, 1) * 22 + np.roll(n.n4, 300, 1) * 7 + np.roll(n.n2, 400, 1) * 14; SAU = np.full((H, W), 99., np.float32)
    for a0, a1, t, b0, b1 in RUONG:
        g = bac((a0 + a1) / 2, (b0 + b1) / 2); f = np.minimum(np.minimum(du - a0 - 7, a1 - 7 - du), np.minimum(dw - b0, b1 - dw)); m = mat & (MAT == g) & (f > 0); L[m] = dict(x=2, v=3, n=4)[t]; SAU[m] = np.minimum(du - a0 - 7, dw - b0)[m]
        for e in (a0, a1): m = mat & (MAT == g) & (np.abs(du - e) < 7) & (dw > b0 + 4) & (dw < b1 - 2); L[m] = 5
    def kc(pts):
        q = np.array(curve(pts, False, 8), np.float32); d = np.full((H, W), 1e9, np.float32)
        for a, b in zip(q, q[1:]): e = b - a; t = np.clip(((u - a[0]) * e[0] + (w - a[1]) * e[1]) / max((e * e).sum(), 1e-6), 0, 1); d = np.minimum(d, mg(u - a[0] - t * e[0], w - a[1] - t * e[1]))
        return d
    KD = [kc(p) for p, _ in DUONG]; d = np.minimum.reduce([a - k for a, (_, k) in zip(KD, DUONG)])
    for a, b, ra_, rb in BAI: d = np.minimum(d, (mg((u - a) / ra_, (w - b) / rb) - 1) * min(ra_, rb))
    d = d + wob; d[tuong] = 99; L[d < 0] = 1; vuon = np.zeros((H, W), bool); s = np.abs(U - song_u(V)) - SONG_R + n.n2 * 24 + n.n3 * 14; thac = tuong & (np.abs(U - song_u(V)) < SONG_R - 4); L[mat & (s < 20)] = 9; L[mat & (s < 0)] = 8; L[tuong] = 7
    # ---- tô mặt bậc
    n.co_day(); ria = (L == 0) & (blur(((L > 1) & (L < 5))[::4, ::4], 2).repeat(4, 0).repeat(4, 1)[:H, :W] > .08); n.to(CO, .62 + n.n3 * .7 + n.n4 * .4, ria); n.duong(np.where((L == 1) | (L == 0), d, 99))
    loang = noise(W, H, 62, 17, 6, 3) - .5; loang2 = noise(W, H, 150, 40, 7, 3) - .5
    n.to(NON, .62 + n.n3 * .6 + loang * .5, L == 2); n.to(CHIN, .22 + n.n3 * .5 + n.n4 * .4, L == 3); m = L == 5; n.to(BO, .52 + n.n3 * .8 + n.n4 * .5, m); n.px[m & ~shift(m, 2, 1)] = BO[4]; n.px[m & ~shift(m, -2, -2)] = BO[0]
    def nuoc(m, k): n.to(NUOCR, k + loang * 1.15 + loang2 * .6 + n.n4 * .10, m); n.px[m & (loang + n.n4 * .1 > .225)] = NUOCR[5]
    m = L == 4; nuoc(m, .47); q = m & (SAU < 13); n.to(NAU, .34 + n.n3 * .8 + n.n4 * .5, q); n.px[m & (SAU >= 13) & (SAU < 17)] = NUOCR[0]; n.px[m & ~erode(erode(m)) & (SAU > 17)] = NUOCR[4]
    for a0, b0, a1, b1, *_ in VUON: c = np.maximum(np.maximum(a0 - u, u - a1), np.maximum(b0 - w, w - b1)) + n.n4 * 9; m = mat & (MAT == 3) & (c < 0); vuon |= c < 24; n.px[mat & (c < 5) & (c >= 0)] = CO[0]; n.to(LUONG, .42 + .4 * np.sin(np.mod(w - b0, 27) / 27 * math.pi) + n.n3 * .4 + n.n4 * .5, m); L[m] = 6
    e, val = o_voronoi(W, H, 20, 3, .8); m = L == 9; n.to(NAU, .55 + (val - .5) * .5 - np.where(e < 1.4, .3, 0) - np.clip((14 - s) / 20, 0, 1) * .2, m); n.px[mat & (s >= 18) & (s < 23)] = CO[0]
    m = L == 8; nuoc(m, .44); q = m & (U < song_u(V)) & (s > -17); n.to(NAU, .22 + (val - .5) * .5 - np.where(e < 1.4, .2, 0), q); n.px[m & (U < song_u(V)) & (s > -23) & (s <= -17)] = NUOCR[5]; n.px[m & (U > song_u(V)) & (s > -7) & (s < -2)] = NUOCR[5]
    # bóng tường đổ xuống bậc dưới
    for j in range(5): h = Z[j] - Z[j + 1]; q = (MAT == j + 1) & (w - mep(j, u) < h * .42 + 7 + n.n4 * 8); n.px[q] = (n.px[q] * np.array([.62, .64, .78])).astype(np.uint8)
    # ---- vách: đá ghép và đất, cỏ rủ ở mép trên
    ss = U - V; doc = -np.gradient(_D, _u); k = np.interp(U, _u, doc); sang = np.where(k > .4, .13, 0)
    def ghep(a, b, co, sd):
        iu, iv = np.floor(a / co), np.floor(b / co); d1 = np.full(a.shape, 9., np.float32); d2 = d1.copy(); id_ = np.zeros(a.shape, np.float32); hx, hy = id_.copy(), id_.copy()
        for i in (-1, 0, 1):
            for j in (-1, 0, 1): cu, cv = iu + i, iv + j; px, py = a / co - cu - .15 - .7 * bam(cu, cv, sd), b / co - cv - .15 - .7 * bam(cu, cv, sd + 1); q = mg(px, py); t = q < d1; d2 = np.where(t, d1, np.minimum(d2, q)); id_ = np.where(t, bam(cu, cv, sd + 2), id_); hx = np.where(t, px, hx); hy = np.where(t, py, hy); d1 = np.where(t, q, d1)
        return d2 - d1, id_, hx, hy
    for j in range(5):
        m = VACH == j; h = Z[j] - Z[j + 1]; a, b = ss[m] * (1.2 if h > 60 else 1), ZV[m]; t = b / h; co = 34 if h > 60 else 15; e_, id_, hx, hy = ghep(a, b * 1.12, co, 5 + j); rp = XAM if h > 60 else NAU
        g = (.50 if h > 60 else .46) + (id_ - .5) * .42 + (hx * .16 + hy * .30) * (h > 60) + sang[m] + n.n4[m] * .22 + n.n2[m] * .2 + (t - .5) * .20; c = rp[np.clip((g * len(rp)).astype(int), 0, len(rp) - 1)].copy(); c[e_ < (.09 if h > 60 else .13)] = rp[0]
        if h > 60: q = (e_ >= .09) & (n.n2[m] + n.n3[m] * .8 > .24) & (n.n4[m] > -.1); c[q] = (c[q] * .5 + np.array([84, 122, 62]) * .5).astype(np.uint8)
        c[t < .05] = rp[0]; co_ = h - b < (13 if h > 60 else 7) + n.n3[m] * 18 + n.n4[m] * 12; c[co_] = CO[np.clip(((.56 + n.n3[m] * .7 + n.n4[m] * .5) * len(CO)).astype(int), 0, len(CO) - 1)][co_]; q = ~co_ & (h - b < (16 if h > 60 else 9) + n.n3[m] * 18 + n.n4[m] * 12); c[q] = CO[0]; n.px[m] = c
    # thác: nền nước, bọt ở chân; phần chảy do game vẽ
    soc = noise(W, H, 5, 90, 9, 2) - .5; n.to(NUOCR, .52 + soc * 1.5, thac); THAC = []; DAY = [round(float(v)) for v in np.arange(-1500, 1700, 20)]
    for j in range(5):
        h = Z[j] - Z[j + 1]; a = [t for t in np.arange(700, 1060, 2.) if abs(t - song_u(mep(j, t) + D(t))) < SONG_R - 6]; p = [(t, float(mep(j, t) + D(t))) for t in (a[0], a[-1])]; q = [(t - v + CX, (t + v) / 2 + CY - Z[j]) for t, v in p]; THAC.append([round(c) for c in (*q[0], *q[1], h)])
        o_ = (w - mep(j, u)); f = (MAT == j + 1) & (L == 8); n.px[f & (o_ < (30 if h > 60 else 12) + n.n3 * 34)] = (240, 250, 246); n.px[f & (np.abs(o_ - (44 if h > 60 else 18) - n.n3 * 30) < 3)] = NUOCR[5]; n.px[f & (np.abs(o_ - 66 - n.n3 * 34) < 2) & (h > 60)] = NUOCR[4]; n.px[(MAT == j) & (L == 8) & (o_ > -5 + n.n4 * 6)] = NUOCR[4]
    # ---- ô chặn: vách, sông, ngoài ranh; bậc đá và cầu mở lối
    u0, u1, w0, w1 = RIA; bien = np.minimum(np.minimum(u - u0, u1 - u), np.minimum(w - w0, w1 - w)) + n.n2 * 60; hang = np.minimum.reduce([KD[0] + np.where(w > -900, 999, 0), KD[2], KD[3], KD[4]]); chan = tuong | (mat & (s < 12)) | (mat & (bien < 0) & (hang > 84)); lop = np.zeros((H, W), bool)
    for j in range(5): chan |= (MAT == j) & (mep(j, u) - w < 9)
    for tu, j, sb, sau, nua in THANG:
        k = bac_da(sb, Z[j] - Z[j + 1], sau, nua); im = k.ve(); v0 = float(mep(j, tu) + D(tu)); X, Y = tu - v0 + CX, (tu + v0) / 2 + CY - Z[j + 1]; m = np.zeros((H, W), bool); a = np.array(im)[..., 3] > 0; X0, Y0 = int(X - k.ox), int(Y - k.oy); m[Y0:Y0 + a.shape[0], X0:X0 + a.shape[1]] = a; g = mat & dilate(dilate(m)) & ~m; n.px[g] = (n.px[g] * .7).astype(np.uint8); n.dan_(im, X0, Y0); chan |= m; lop |= dilate(m)
        dai = sb * sau; z = Z[j] - Z[j + 1]; P = [(a - b + X, (a + b) / 2 - c + Y) for a, b, c in ((-nua + 5, -44, z), (nua - 5, -44, z), (nua - 5, 0, z), (nua - 5, dai + 16, 0), (-nua + 5, dai + 16, 0), (-nua + 5, 0, z))]; q = Image.new('1', (W, H)); ImageDraw.Draw(q).polygon(P, fill=1); chan &= ~np.array(q)
    cx, cy = CX, CY; cau = mat & (np.abs(w - CAU_W) < 52) & (np.abs(u - song_u(V)) < SONG_R + 40); chan &= ~cau
    # ---- cây lúa, cỏ, hoa, sỏi
    ra = []; ok = lambda a, b, v: 0 <= int(a) < W and 0 <= int(b) < H and L[int(b), int(a)] == v and not lop[int(b), int(a)]
    for (a0, a1, t, b0, b1) in RUONG:
        nh, bu, bw, KH, lx, le = dict(x=(2, 27, 25, KHOM, 3, 7), v=(3, 12, 12, LUA, 4, 5), n=(4, 37, 34, MA, 5, 10))[t]
        for i, b in enumerate(np.arange(b0 + bw * .7, b1, bw)):
            for a in np.arange(a0 + (i % 2) * bu * .5, a1, bu):
                p, q = UW(a, b); p += r.uniform(-lx, lx); q += r.uniform(-2, 2)
                if ok(p, q, nh) and ok(p - le, q, nh) and ok(p + le, q, nh) and ok(p, q + 3, nh) and (nh != 4 or SAU[int(q), int(p)] > 24): ra.append((q, p, KH[int(r.integers(len(KH)))], 18, 41, nh))
    for a0, b0, a1, b1, mau, loai in VUON:
        for b in np.arange(b0 + 14, b1, 27):
            for a in np.arange(a0 + 9, a1 - 4, 19): p, q = UW(a + r.uniform(-2, 2), b); ra.append((q, p, cay_thuoc(loai, mau, int(r.integers(9999))), 16, 58, 6))
    for b, a, g, gx, gy, v in ra:
        if v == 4: a, b = int(a), int(b); n.px[max(0, b - 2):b + 4, max(0, a - 8):a + 8] = NUOCR[0]; n.px[b + 4:b + 7, max(0, a - 5):a + 6] = NUOCR[1]
    co = (L == 0) & (d > 8) & (s > 30) & ~lop & ~vuon; n.rai(r, co, ((L == 1) | ((np.abs(d) < 8) & (L == 0))) & ~lop, 12000, 200)
    for a, b, c in ((330, -560, 0), (-1020, 250, 3), (700, 470, 4), (-620, 700, 3), (-120, 730, 1), (300, 730, 5), (-660, 900, 1), (150, 1100, 0), (-900, 730, 4), (1040, 450, 3), (1060, 800, 1), (440, -960, 5), (100, -960, 1)): n.khom_hoa(r, *UW(a, b), c, 13)
    for b, a, g, gx, gy, v in sorted(ra, key=lambda t: t[0]): n.dan_(g, int(a - gx), int(b - gy))
    # ---- ô 8x8 cho game: . đi được, # chặn, x lúa non, v lúa chín, n ruộng nước
    n.luu(); np.savez('ra/nhieu.npz', n3=n.n3, n4=n.n4, song=(L == 8) | thac); g = L[4::8, 4::8]; o = np.full(g.shape, '.'); o[g == 2] = 'x'; o[g == 3] = 'v'; o[g == 4] = 'n'; o[chan[4::8, 4::8]] = '#'
    duong = []
    for v in np.arange(-1700, 1500, 12.): a = float(song_u(v)); X, Y = XY(a, v); duong.append([round(X), round(Y)])
    json.dump(dict(o=[''.join(h) for h in o], song=duong, rong=SONG_R, thac=THAC), open('ra/o.json', 'w')); print(THAC, len(ra))
