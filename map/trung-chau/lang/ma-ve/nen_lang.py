"""Nền khu Làng (Trung Châu, khu số 1): cỏ, đường, quảng trường, sân tập, luống rau. 2800x1500, cùng góc nhìn với lôi đài.
Chạy: python3 nen_lang.py  -> ra/nen0.png, ra/nhieu.npz (dùng cho lang.py)"""
from dodac import *
import json, os
W, H, KK = 2800, 1500, .48
os.makedirs('ra', exist_ok=True)
CO = ramp('#24473a', '#31603f', '#437a43', '#5d944a', '#7eae52', '#a3c65f'); DAT = ramp('#5a3c35', '#7b533f', '#9a6e4b', '#b88c5b', '#d2aa70', '#e6c78c'); LAT = ramp('#5b5664', '#777280', '#94909a', '#b0abad', '#ccc5bd', '#e2dac8'); CAT = ramp('#8a6a50', '#a98560', '#c5a172', '#dcbc88', '#ecd3a2'); LUONG = ramp('#3c2a2c', '#553a34', '#70503e', '#8c694c')
x, y = grid(W, H)
N = lambda a, s, o=3: noise(W, H, a, a * KK * 1.15, s, o) - .5
n1, n2, n3, n4 = N(420, 1), N(90, 2), N(20, 3), N(5, 4, 2)
Q = lambda v, rp: rp[np.clip((v * len(rp)).astype(int), 0, len(rp) - 1)]
G = np.array((1386, 850)); im = Q(.50 + n1 * .5 + n2 * .55 + n3 * .42 + n4 * .32, CO).astype(np.uint8)

# ---- đường, quảng trường, sân tập
def kc(pts):
    q = np.array(curve(pts, False, 6)); r = np.full((H, W), 1e9, np.float32)
    for a, b in zip(q, q[1:]):
        d = b - a; d = d / (1, KK); L = max((d * d).sum(), 1e-6); X, Y = x - a[0], (y - a[1]) / KK; t = np.clip((X * d[0] + Y * d[1]) / L, 0, 1); r = np.minimum(r, np.hypot(X - t * d[0], Y - t * d[1]))
    return r
DUONG = [([(1386, 850), (1376, 640), (1400, 420), (1384, 200), (1384, -30)], 66), ([(1386, 850), (1100, 790), (820, 740), (560, 700)], 46), ([(1386, 850), (1700, 800), (1980, 730), (2240, 690)], 50), ([(1386, 850), (1160, 985), (1010, 1130), (850, 1236), (660, 1256)], 46), ([(1386, 850), (1650, 960), (1840, 1050), (1960, 1130)], 48), ([(1650, 905), (2060, 905), (2440, 880), (2840, 890)], 58)]
wob = n2 * 46 + n3 * 34 + n4 * 12
dd = np.minimum.reduce([kc(p) - r for p, r in DUONG]) + wob
qt = np.hypot(x - G[0], (y - G[1]) / KK) - 330 + wob * .7; dd = np.minimum(dd, qt)
SX, SY, SW, SH = 2230, 1190, 330, 158       # sân tập: tâm, nửa rộng, nửa cao
st = np.maximum(np.abs(x - SX) - SW, (np.abs(y - SY) - SH) / KK) + n2 * 20 + n3 * 14
for hx_, hy_, a, b in ((560, 690, 230, 70), (2240, 680, 300, 74), (660, 1240, 250, 70)): dd = np.minimum(dd, (np.hypot((x - hx_) / a, (y - hy_) / b) - 1) * a + wob)
im[dd < 9] = Q(.24 + n3 * .6 + n4 * .4, CO)[dd < 9]
m = dd < 0; im[m] = Q(.60 + n2 * .35 + n3 * .55 + n4 * .5 - np.clip((dd + 26) / 26, 0, 1) * .26 + np.where((dd < -4) & (dd > -9), .12, 0), DAT)[m]
im[(dd < 2) & (dd > -2.5)] = DAT[0]
# đá lát quảng trường
e, val = o_voronoi(W, H, 58, 12, .56); q = np.hypot(x - G[0], (y - G[1]) / KK); ro = (q < 285 + n2 * 60) & (val + n2 * .5 < .97 - np.clip((q - 190) / 160, 0, 1) * .7)
im[ro] = Q(.56 + (val - .5) * .34 + n2 * .3 + n3 * .3 + n4 * .22, LAT)[ro]; o_ = ro & (e < 5.5); im[o_] = Q(.34 + n3 * .6, DAT)[o_]; im[ro & (e >= 5.5) & (e < 7.2)] = LAT[1]
reu = ro & (e < 7) & (n3 > .12); im[reu] = CO[3]
# phiến đá lót đường ra cổng và trước nhà
r = np.random.default_rng(5)
S = Sprite(1, 1); lat = Image.new('RGBA', (W, H)); ld = ImageDraw.Draw(lat)
def phien(X, Y, a, b, sd):
    s = Sprite(int(a * 2 + 8), int(b * 2 + 12)); rr = np.random.default_rng(sd); P = [(a + 4 + math.cos(t) * a * rr.uniform(.82, 1), b + 3 + math.sin(t) * b * rr.uniform(.82, 1)) for t in np.linspace(0, math.tau, 8)[:-1]]
    s.fill(s.poly([(p, k + 4) for p, k in P]), '#4a3d44'); s.part(s.poly(P), LAT, '#4f4854', base=.72, vol=.9, tex=(noise(s.w, s.h, 9, 5, sd, 2) - .5) * .5); lat.alpha_composite(s.image(), (int(X - a), int(Y - b)))
for k, Y in enumerate(range(250, 720, 34)): X = 1386 + 14 * math.sin(Y / 90); phien(X + (-24 if k % 2 else 22) + r.uniform(-6, 6), Y, r.uniform(25, 34), r.uniform(12, 15), k)
for (x0, y0), (x1, y1) in (((560, 700), (1090, 800)), ((2240, 690), (1700, 806)), ((1010, 1130), (1130, 1010)), ((680, 1258), (900, 1216))):
    L = math.hypot(x1 - x0, y1 - y0); 
    for k in range(int(L / 62)): t = k * 62 / L; phien(x0 + (x1 - x0) * t + r.uniform(-8, 8), y0 + (y1 - y0) * t + (9 if k % 2 else -9), r.uniform(20, 27), r.uniform(10, 13), 40 + k + int(x0))
# sân tập cát
im[st < 10] = Q(.26 + n3 * .6 + n4 * .4, CO)[st < 10]; m = st < 0; im[m] = Q(.60 + n2 * .3 + n3 * .42 + n4 * .5 - np.clip((st + 20) / 20, 0, 1) * .25, CAT)[m]; im[(st < 2) & (st > -2.5)] = DAT[0]
q = np.hypot(x - SX + 20, (y - SY - 14) / KK); vs = (np.abs(q - 176) < 5) | (np.abs(q - 40) < 4); vs &= n4 + n3 > -.16; im[vs] = rgb('#f6ead0')
# luống rau, luống thuốc
CAYNHO = []
def vuon(x0, y0, w, h, hang, kieu, sd):
    rr = np.random.default_rng(sd); b = h / hang; mm = (np.abs(x - x0 - w / 2) < w / 2 + n4 * 8) & (np.abs(y - y0 - h / 2) < h / 2 + n4 * 6); f = np.mod(y - y0, b) / b
    im[han(mm, 3) & ~mm] = CO[0]; im[mm] = Q(.38 + .42 * np.sin(np.clip(f, 0, 1) * math.pi) + n3 * .4 + n4 * .5, LUONG)[mm]
    for i in range(hang):
        for X in np.arange(x0 + 14, x0 + w - 8, 25): CAYNHO.append((X + rr.uniform(-3, 3), y0 + (i + .62) * b + rr.uniform(-2, 2), kieu[i % len(kieu)], int(rr.integers(3))))
vuon(130, 770, 300, 132, 4, ('cai', 'hanh', 'cai', 'cu'), 1); vuon(150, 1286, 330, 92, 3, ('linh', 'nam', 'linh'), 2); vuon(890, 1306, 210, 92, 3, ('nam', 'linh', 'hanh'), 3)
im = Image.fromarray(im).convert('RGBA'); im.alpha_composite(lat)

def rau(k, sd):
    s = Sprite(26, 28); rr = np.random.default_rng(sd)
    if k == 'cai': s.part(s.ell(13, 18, 11, 7), LA['xanh'], VIEN, base=.6, vol=1.6); s.part(s.ell(13, 15, 7, 6), LA['truc'], '#27523c', base=.85, vol=1.4)
    elif k == 'cu':
        for a in (-7, -3, 1, 5): s.fill(s.stroke([(13, 24), (13 + a, 9 + abs(a) * .6)], 3.6, 2), LA['gia'][2 + (a > 0) * 2])
        s.part(s.ell(13, 24, 5, 3.4), ramp('#a84a34', '#e07a45', '#f7a865'), VIEN)
    elif k == 'hanh':
        for a in (-6, -3, 0, 3, 6): s.fill(s.stroke([(13 + a * .4, 25), (13 + a, 6 + abs(a))], 2.6, 1.4), LA['truc'][3 + (a > 0)])
    elif k == 'linh':
        for a in (-8, -4, 0, 4, 8): s.fill(s.stroke([(13, 25), (13 + a * .6, 16), (13 + a, 11 + abs(a) * .5)], 3, 2), LA['xanh'][3 + (a > 0)])
        s.fill(s.stroke([(13, 25), (13, 11)], 2.4), LA['xanh'][2])
        s.part(s.ell(13, 8, 5.6, 5.2), (ramp('#6b4a9a', '#9a76c8', '#cdb0ea'), ramp('#3f7fa8', '#6fb8d0', '#bdeaf0'), ramp('#b84a5c', '#e88490', '#ffc8c6'))[sd % 3], VIEN, base=.65)
    else: 
        for a, b, q in ((8, 20, 6), (17, 22, 5)): s.fill(s.stroke([(a, b), (a, b + 5)], 4), '#eadcc0'); s.part(s.ell(a, b - 2, q, q * .7), ramp('#8c3a34', '#bf5a44', '#e88a5c'), VIEN, base=.65, vol=1.4)
    return s.image()
RAU = {(k, i): rau(k, i) for k in ('cai', 'cu', 'hanh', 'linh', 'nam') for i in range(3)}

# ---- cỏ, hoa, sỏi rải trên nền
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
COS = [co_bui(i, t) for t in (-1, 0, 1) for i in range(8)]; HOA = [hoa(i, c) for i, c in enumerate(('#fbf4ea', '#f7c4cf', '#b9a6ec', '#fbf4ea', '#f6d35c', '#8fc4ee'))]
nen_co = (dd > 6) & (st > 8); D = np.asarray(im)[..., :3]
mvuon = np.zeros((H, W), bool)
for a, b, c, d in ((120, 760, 440, 915), (140, 1276, 490, 1388), (880, 1296, 1110, 1408)): mvuon[b:d, a:c] = 1
P = [(r.uniform(0, W), r.uniform(0, H)) for _ in range(9000)]
ra = []
for a, b in P:
    i, j = int(b), int(a)
    if not nen_co[i, j] or mvuon[i, j]: continue
    day = n2[i, j] * .9 + n1[i, j] * .6
    if r.uniform() > .42 + day * 1.7: continue
    t = 1 if n1[i, j] + n2[i, j] > .12 else 0 if n1[i, j] + n2[i, j] < -.12 else int(r.integers(0, 2)); ra.append((b, a, COS[t * 8 + int(r.integers(8))] if r.uniform() > .13 or n3[i, j] < .02 else HOA[int(np.clip((n2[i, j] + .5) * 6, 0, 5))]))
v, u = np.nonzero((np.abs(dd - 4) < 3) & (st > 4) | (np.abs(st - 5) < 3)); k = r.permutation(len(v))[:1500]
for i in k: ra.append((v[i] + 5, u[i], COS[int(r.integers(4, 24))]))
for b, a, g in sorted(ra, key=lambda t: t[0]):
    if b > 24: im.alpha_composite(g, (int(np.clip(a - 15, 0, W - 30)), int(min(b - 23, H - 24))))
soi = [da_tang(int(q), i)[0] for i, q in enumerate((12, 15, 18, 22))]
v, u = np.nonzero((dd < -8) & ~ro | (np.abs(dd) < 8)); k = r.permutation(len(v))[:230]
for i in k: g = soi[int(r.integers(4) * r.uniform())]; im.alpha_composite(g, (int(min(u[i], W - 24)), int(min(v[i], H - 20))))
for X, Y, k, i in sorted(CAYNHO, key=lambda t: t[1]): im.alpha_composite(RAU[k, i], (int(X - 13), int(Y - 25)))

# khóm hoa
for X, Y, c in ((330, 560, 2), (1010, 640, 0), (1080, 1250, 2), (1890, 905, 4), (2470, 985, 1), (1660, 420, 0), (700, 1010, 4), (2060, 780, 0), (330, 1460, 1), (1560, 1240, 5), (820, 400, 5)):
    for a, b in sorted([(r.normal(X, 34), r.normal(Y, 13)) for _ in range(17)], key=lambda t: t[1]): im.alpha_composite(HOA[(c * 1 + (r.uniform() > .85) * 3) % 6] if r.uniform() > .2 else COS[int(r.integers(8, 24))], (int(np.clip(a, 0, W - 30)), int(np.clip(b, 0, H - 24))))
im.convert('RGB').save('ra/nen0.png'); np.savez('ra/nhieu.npz', n3=n3.astype(np.float16), n4=n4.astype(np.float16))
