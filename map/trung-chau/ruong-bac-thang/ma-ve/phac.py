"""Bản phác bố cục khu 2, Ruộng bậc thang: dùng làm ảnh đầu vào để tạo ảnh mẫu, chưa phải hình trong game.
Chạy: python3 phac.py  -> ../phac-1.png (dùng chung hình đồ vật với ../../lang/ma-ve/dodac.py)"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../lang/ma-ve'))
from dodac import *
W, H, K = 2800, 1575, .48
x, y = grid(W, H); N = lambda a, s, o=3: noise(W, H, a, a * .55, s, o) - .5
n1, n2, n3 = N(300, 1), N(70, 2), N(16, 3)
Q = lambda v, rp: rp[np.clip((v * len(rp)).astype(int), 0, len(rp) - 1)]
CO = ramp('#24473a', '#31603f', '#437a43', '#5d944a', '#7eae52', '#a3c65f'); DAT = ramp('#5a3c35', '#7b533f', '#9a6e4b', '#b88c5b', '#d2aa70', '#e6c78c')
XANH = ramp('#2c6b3c', '#46903f', '#6db04a', '#9ccb5a', '#c4e07a'); CHIN = ramp('#8a5f2a', '#b98a35', '#dcb148', '#f0cf66', '#fbe694'); NUOC = ramp('#24607c', '#3580a0', '#55a5ba', '#8ccfd0', '#c6eee2')
im = Q(.5 + n1 * .5 + n2 * .5 + n3 * .4, CO).copy()
# sáu thềm ruộng: bờ thấp giữa các thềm, ba bậc lớn có tường đá cao
xx = x + n2 * 40; yy = y + n2 * 26
bo = [lambda t: 300 + 26 * np.sin(t / 330 + .4), lambda t: 560 + 34 * np.sin(t / 420 + 2.2), lambda t: 790 + 30 * np.sin(t / 360 + 4), lambda t: 1040 + 36 * np.sin(t / 450 + 1), lambda t: 1290 + 28 * np.sin(t / 380 + 3)]
CAO = [30, 96, 30, 96, 30]
hang = np.zeros((H, W), int)
for f in bo: hang += yy > f(x)
trong = (x > 150 + n2 * 90) & (x < 2380 + n2 * 90) & (y > 90 + n2 * 60) & (y < 1480 + n2 * 40)
KIEU = [CHIN, XANH, NUOC, CHIN, XANH, NUOC, XANH]; r = np.random.default_rng(4)
for h in range(6):
    rong = 330 + 40 * (h % 3); cot = np.floor((xx + 170 * h + 40 * np.sin(y / 60)) / rong).astype(int); fx = np.mod(xx + 170 * h + 40 * np.sin(y / 60), rong)
    for c in np.unique(cot):
        m = trong & (hang == h) & (cot == c); rp = KIEU[int(r.integers(7))]
        if not m.any(): continue
        song = .16 * np.sin(y / (5 if rp is not NUOC else 13) + n3 * 5) + (np.mod(x + (y // 11) * 5, 12) < 5) * .14 * (rp is not NUOC)
        im[m] = Q(.5 + n2 * .4 + n3 * .5 + song, rp)[m]
    b = trong & (hang == h) & ((fx < 15) | (fx > rong - 4)); im[b] = Q(.55 + n3 * .8, CO)[b]
vien = trong & ~((x > 175 + n2 * 90) & (x < 2355 + n2 * 90)); im[vien] = Q(.5 + n3 * .8, CO)[vien]
e, val = o_voronoi(W, H, 34, 8, .6)
for f, c in zip(bo, CAO):
    d = yy - f(x); g = (d > -c * .5 - 13) & (d < -c * .5) & (x < 2420 + n2 * 80); t = (d >= -c * .5) & (d < c * .5) & (x < 2420 + n2 * 80); im[g] = Q(.72 + n3 * .7, CO)[g]
    im[t] = Q(np.where(c > 50, .52 + (val - .5) * .4 - np.where(e < 1.6, .3, 0), .4 + n3 * .6) - d / c * .3, DA if c > 50 else DAT)[t]; b = (d >= c * .5) & (d < c * .5 + 14) & (x < 2420); im[b] = (im[b] * .6).astype(np.uint8)
def kc(P):
    q = np.array(curve(P, False, 6)); o = np.full((H, W), 1e9, np.float32)
    for a, b in zip(q, q[1:]): d = (b - a) / (1, K); L = max((d * d).sum(), 1e-6); X, Y = x - a[0], (y - a[1]) / K; t = np.clip((X * d[0] + Y * d[1]) / L, 0, 1); o = np.minimum(o, np.hypot(X - t * d[0], Y - t * d[1]))
    return o
s = kc([(2640, -40), (2560, 380), (2640, 800), (2540, 1180), (2590, 1640)]) + n2 * 40; m = s < 104; im[m] = Q(.3 + n3 * .5, DAT)[m]; m = s < 86; im[m] = Q(.42 + n2 * .5 + n3 * .5 + .1 * np.sin(y / 9 + n2 * 9), NUOC)[m]
o = lambda cx, cy, a, b: (np.hypot((x - cx) / a, (y - cy) / b) - 1) * a
d = np.minimum.reduce([kc([(1400, 1620), (1390, 1420), (1330, 1240)]) - 52, kc([(1330, 1240), (900, 1180), (400, 1170), (-40, 1180)]) - 48, kc([(1330, 1240), (1900, 1290), (2400, 1300), (2840, 1300)]) - 50, kc([(860, 1190), (840, 1000), (880, 760)]) - 48, kc([(880, 760), (1300, 700), (1700, 690)]) - 48, kc([(1700, 690), (1720, 540), (1640, 260), (1330, 130), (1260, -40)]) - 48,
    o(1920, 1290, 300, 86), o(700, 860, 330, 100), o(2110, 260, 330, 116)]) + n2 * 36 + n3 * 18
b = d < 10; im[b] = Q(.35 + n3 * .6, CO)[b]; b = d < 0; im[b] = Q(.6 + n2 * .35 + n3 * .6, DAT)[b]
nen = Image.fromarray(im.astype(np.uint8)).convert('RGBA')
def bac(cx, y0, y1, w=62):          # bậc đá
    n = int((y1 - y0) / 17); t = Sprite(w * 2 + 12, int(y1 - y0) + 24)
    for i in range(n): t.part(t.poly([(6, 4 + i * 17), (6 + w * 2, 4 + i * 17), (6 + w * 2, 22 + i * 17), (6, 22 + i * 17)], False), DA, VIEN, base=.72 - i * .03, vol=.7)
    nen.alpha_composite(t.image(), (int(cx - w - 6), int(y0)))
bac(846, 990, 1096); bac(1718, 512, 612); bac(1340, 1262, 1316, 56); bac(872, 760, 812, 52); bac(1660, 280, 330, 52)
c = Sprite(260, 150)                # cầu gỗ
for i in range(14): c.part(c.poly([(8 + i * 17, 34), (24 + i * 17, 34), (24 + i * 17, 122), (8 + i * 17, 122)], False), GO, VIEN, base=.68, vol=.6)
for Y in (22, 116): go_(c, (6, Y), (250, Y), 12, 3); [go_(c, (k, Y - 14), (k, Y + 14), 11, 2) for k in (10, 90, 170, 248)]
nen.alpha_composite(c.image(), (2436, 1226))
O = []; dat = lambda g, X, Y: O.append((Y, g[0], int(X - g[1][0]), int(Y - g[1][1])))
def guong():                        # guồng nước
    s = Sprite(250, 250)
    for q, w in ((112, 15), (84, 9)): a = s.ell(125, 120, q, q) & ~s.ell(125, 120, q - w, q - w); s.part(a, GO, VIEN, base=.55, vol=1)
    for a in np.arange(0, math.tau, math.pi / 6): go_(s, (125, 120), (125 + math.cos(a) * 108, 120 + math.sin(a) * 108), 8, 2); s.part(s.poly([(125 + math.cos(a + u) * v, 120 + math.sin(a + u) * v) for u, v in ((-.09, 100), (.09, 100), (.09, 122), (-.09, 122))], False), GO, VIEN, base=.7)
    s.part(s.ell(125, 120, 15, 15), DA, VIEN, base=.6); go_(s, (125, 120), (70, 246), 13, 1); go_(s, (125, 120), (180, 246), 13, 1); return s.image(), (125, 240)
dat(guong(), 2440, 800); dat(nha(230, 100, 3, 'tranh', 100, seed=5), 430, 1430); dat(ban(), 660, 1450); dat(mang_nuoc(), 2220, 830); dat(cui(), 230, 1440); dat(chum(1), 600, 1420); dat(moc_nhan(1), 1070, 640)
for X, Y, k in ((1470, 1440, 0), (1500, 1200, 0), (300, 1130, 1), (1560, 160, 1)): dat(bien_duong(k), X, Y)
for i, (X, Y) in enumerate(((1880, 880), (1990, 930), (2090, 870), (1800, 940))): dat(gia_thuoc(i % 3), X, Y) if i == 0 else dat((bui(80, 56, 'xanh', 60 + i, ('#b9a6ec', '#f4b4bd', '#fbf4ea')[i % 3]), (40, 48)), X, Y)
for i, (X, Y, a, b, m) in enumerate(((70, 330, 250, 300, 'gia'), (60, 640, 240, 290, 'xanh'), (80, 960, 250, 300, 'gia'), (60, 1500, 260, 300, 'xanh'), (2740, 330, 240, 300, 'xanh'), (2760, 700, 250, 300, 'gia'), (2750, 1050, 250, 300, 'xanh'), (2740, 1540, 270, 310, 'gia'), (980, 110, 230, 260, 'xanh'), (560, 130, 260, 280, 'gia'), (240, 140, 240, 270, 'xanh'), (1960, 110, 230, 250, 'gia'), (2380, 130, 240, 260, 'xanh'), (1180, 1500, 210, 250, 'vang'), (2160, 1540, 260, 300, 'xanh'), (900, 1560, 240, 270, 'gia'))): dat((cay(a, b, m, 400 + i), (a / 2, b - 6)), X, Y)
dat((truc(210, 280, 71), (105, 272)), 2330, 1130); dat((truc(200, 270, 72), (100, 262)), 170, 760)
for X, Y, w in ((2350, 330, 90), (1830, 190, 70), (2430, 1080, 60), (520, 800, 60), (1180, 1370, 64)): dat(da_tang(w, int(X)), X, Y)
for Y, g, X, Z in sorted(O, key=lambda t: t[0]):
    c = g.crop((max(0, -X), max(0, -Z), min(g.width, W - X), min(g.height, H - Z))); nen.alpha_composite(c, (max(0, X), max(0, Z)))
nen.convert('RGB').save(sys.argv[2] if len(sys.argv) > 2 else '../phac-1.png')
