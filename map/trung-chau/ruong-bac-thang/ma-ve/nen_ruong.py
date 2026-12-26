"""Nền khu Ruộng bậc thang (Trung Châu, khu số 2): ba tầng ruộng, tường đá, bậc đá, đường, sông có ba thác. 3200x1800.
Hình các mảng ghi theo toạ độ đo trên ảnh mẫu (khung 2576x1449), nhân F ra điểm vẽ. Mọi nét đều vẽ bằng mã.
Chạy: python3 nen_ruong.py  -> ra/nen0.png, ra/nhieu.npz, ra/o.json (ô đi được, ruộng, nước; dùng cho ruong.py)"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../bo-ve'))
from dodac import *
import json
W, H, KK, F = 3200, 1800, .48, 1800 / 1449
os.makedirs('ra', exist_ok=True); x, y = grid(W, H); r = np.random.default_rng(8)
N = lambda a, s, o=3, b=None: noise(W, H, a, b or a * .55, s, o) - .5
n1, n2, n3, n4 = N(420, 1), N(90, 2), N(20, 3), N(5, 4, 2); loang = N(62, 6, 3, 17); loang2 = N(150, 7, 3, 40)
Q = lambda v, rp: rp[np.clip((v * len(rp)).astype(int), 0, len(rp) - 1)]
NON = ramp('#3f8a43', '#5fa64c', '#84bd55', '#a5cf62', '#bfdc74'); CHIN = ramp('#8a5a22', '#b07a28', '#d09a34', '#e8b944', '#f7d465', '#fdeb9a')
NUOC = ramp('#23618a', '#2f79a3', '#3f93b8', '#5fb0c9', '#8bd0da', '#c9eeea'); NAU = ramp('#4a2f28', '#6b4431', '#8a5a3c', '#a8754a', '#c2935e'); XAM = ramp('#2c2d38', '#45474f', '#62656b', '#83867f', '#a3a698', '#c3c5b2'); BO = ramp('#3d3a2a', '#5c5333', '#7c6d3e', '#99884c', '#b7a45e')

# ---- hình các mảng, đo trên ảnh mẫu
XANH = [[(170, 82), (272, 86), (300, 160), (338, 205), (346, 276), (166, 270)], [(286, 86), (580, 90), (598, 170), (642, 262), (356, 276)], [(872, 82), (1148, 86), (1190, 150), (1240, 222), (946, 240)], [(1228, 172), (1410, 218), (1254, 226)],
        [(1262, 74), (1470, 74), (1500, 140), (1546, 212), (1420, 172), (1300, 118)], [(1488, 72), (1775, 80), (1662, 150), (1640, 236), (1566, 240), (1530, 160)], [(552, 312), (896, 290), (836, 430), (502, 446)], [(1250, 270), (1476, 266), (1512, 332), (1524, 446), (1178, 434)],
        [(1616, 326), (1700, 330), (1886, 352), (1856, 478), (1622, 466)], [(1894, 352), (2176, 330), (2186, 392), (2166, 492), (1870, 480)], [(480, 556), (850, 538), (862, 600), (848, 662), (762, 694), (458, 680)], [(1632, 572), (1992, 586), (1968, 692), (1592, 706)],
        [(160, 722), (402, 718), (346, 760), (338, 806), (384, 852), (456, 880), (488, 926), (172, 932), (142, 830)], [(470, 880), (722, 888), (722, 920), (500, 926)], [(952, 770), (1014, 762), (1034, 820), (1060, 886), (842, 910), (828, 876), (920, 832)],
        [(1122, 992), (1464, 976), (1400, 1126), (1250, 1116), (1078, 1086)], [(1796, 978), (2088, 1000), (2060, 1154), (1980, 1128), (1742, 1104)], [(2102, 1042), (2180, 1050), (2182, 1156), (2076, 1162)]]
VANG = [[(592, 76), (858, 74), (880, 150), (934, 238), (654, 262), (606, 160)], [(852, 540), (1224, 545), (1236, 608), (1000, 640), (854, 664)], [(1236, 545), (1500, 552), (1530, 566), (1520, 602), (1252, 612)], [(934, 716), (1214, 676), (1182, 724)], [(1228, 680), (1584, 662), (1558, 716), (1198, 726)], [(2002, 590), (2180, 592), (2180, 680), (1980, 690)],
        [(732, 1184), (1000, 1186), (1172, 1200), (1134, 1366), (762, 1366)], [(1186, 1210), (1206, 1218), (1226, 1366), (1142, 1366)], [(1322, 1214), (1478, 1220), (1514, 1294), (1512, 1360), (1350, 1360)], [(1512, 1224), (1560, 1254), (1760, 1270), (1900, 1262), (1884, 1366), (1528, 1360)]]
AO = [[(208, 318), (540, 318), (490, 448), (168, 466), (172, 392)], [(908, 290), (1238, 270), (1168, 430), (852, 430)], [(206, 578), (468, 564), (480, 612), (448, 674), (200, 680)], [(1026, 768), (1312, 766), (1348, 872), (1070, 884)], [(1328, 766), (1614, 764), (1640, 870), (1366, 872)],
      [(838, 1018), (1108, 998), (1058, 1086), (838, 1062)], [(1472, 984), (1784, 984), (1728, 1104), (1610, 1118), (1520, 1140), (1408, 1130)], [(2080, 1232), (2172, 1234), (2150, 1290), (2194, 1312), (2174, 1362), (1892, 1362), (1922, 1284)]]
BOBAO = [[(272, 86), (302, 160), (338, 208), (350, 276)], [(582, 92), (602, 172), (650, 264)], [(866, 82), (884, 150), (944, 240)], [(1192, 152), (1246, 226)], [(1478, 72), (1512, 148), (1556, 216)], [(200, 314), (168, 392), (160, 466)], [(546, 312), (496, 446)], [(902, 290), (842, 430)], [(1244, 270), (1174, 432)],
         [(1888, 350), (1860, 408), (1862, 478)], [(2178, 368), (2188, 396), (2150, 456)], [(474, 560), (488, 612), (454, 676)], [(856, 540), (862, 664)], [(1230, 542), (1244, 612)], [(1220, 676), (1188, 726)], [(1996, 586), (1974, 690)], [(142, 826), (174, 926)], [(460, 876), (490, 924)], [(1018, 762), (1038, 822), (1064, 886)], [(1320, 764), (1334, 820), (1358, 872)], [(1620, 764), (1628, 800)],
         [(1116, 992), (1068, 1086)], [(1468, 978), (1438, 1050), (1400, 1128)], [(1790, 980), (1736, 1104)], [(2096, 1040), (2068, 1156)], [(706, 1186), (744, 1230)], [(1482, 1216), (1520, 1290), (1518, 1360)]]
DUONG = [([(1296, 1470), (1290, 1370), (1256, 1270), (1234, 1190), (1236, 1160)], 50), ([(1240, 1146), (1000, 1106), (790, 1084), (400, 1080), (-20, 1080)], 30), ([(1226, 1140), (1500, 1166), (1800, 1190), (2100, 1196), (2620, 1196)], 33), ([(784, 1090), (778, 960), (774, 860)], 47), ([(800, 700), (1000, 664), (1220, 640), (1420, 628), (1590, 612)], 31), ([(1580, 630), (1580, 520), (1566, 380), (1540, 270)], 48), ([(1540, 280), (1440, 210), (1290, 146), (1190, 66), (1164, -20)], 47)]
BAI = [((646, 796), 310, 94), ((1766, 1186), 276, 80), ((1950, 240), 308, 106), ((440, 1296), 268, 66), ((1950, 796), 118, 22), ((1910, 846), 34, 30)]     # ba bãi trống, sân chòi, lối vườn thuốc
BODAT = [([(126, 288), (400, 298), (800, 264), (1180, 240), (1480, 256)], 27), ([(1572, 250), (1660, 246)], 27), ([(158, 684), (560, 702)], 24), ([(850, 716), (1000, 738), (1300, 748), (1640, 732), (1800, 716), (2140, 692)], 27), ([(156, 1160), (400, 1150), (700, 1148), (1000, 1156), (1184, 1174)], 27), ([(1282, 1176), (1490, 1196)], 25)]
TUONG = [([(-10, 548), (100, 545), (180, 500), (230, 474), (450, 462), (700, 446), (960, 437), (1200, 446), (1528, 474)], 92), ([(1634, 480), (1900, 496), (2240, 505)], 88), ([(-10, 938), (300, 945), (560, 936), (724, 926)], 92), ([(832, 916), (1000, 906), (1350, 881), (1700, 886), (2060, 902), (2230, 918)], 92)]
BAC = [(1528, 262, 46, 32, 2), (1581, 474, 57, 80, 5), (802, 704, 48, 46, 3), (778, 916, 57, 94, 6), (1232, 1164, 52, 48, 3)]       # giữa, trên, nửa rộng, cao, số bậc
SONG = [(2415, -20, 82), (2392, 90, 82), (2366, 190, 78), (2366, 300, 70), (2362, 420, 84), (2392, 540, 60), (2420, 640, 78), (2424, 740, 80), (2398, 860, 74), (2366, 950, 58), (2346, 1050, 88), (2344, 1200, 84), (2350, 1320, 88), (2378, 1470, 86)]; THAC = [(2366, 250, 58, 56), (2392, 516, 56, 78), (2364, 914, 54, 72)]
f = lambda P: [(a * F, b * F) for a, b in P]

# ---- nhãn từng mảng: 0 cỏ, 1 đường, 2 lúa non, 3 lúa chín, 4 ruộng nước, 5 bờ ruộng, 8 sông, 9 bờ sông
nh = Image.new('L', (W, H)); d = ImageDraw.Draw(nh); phang = lambda P, v, n=6: d.polygon([tuple(p) for p in curve(f(P), True, n)], fill=v)
def dai(P, w, v):
    q = [tuple(p) for p in curve(f(P), False, 14)]; d.line(q, fill=v, width=int(w), joint='curve')
    for a, b in q[::3]: d.ellipse([a - w / 2, b - w / 2, a + w / 2, b + w / 2], fill=v)
goc = lambda P: [(*p, 1) for p in P]
for ds, v in ((XANH, 2), (VANG, 3), (AO, 4)):
    for P in ds: d.polygon(f(P), fill=v)
for P in BOBAO: dai(P, 15, 5)
nh = np.asarray(nh)
def lech(a, k, k2): i = np.clip((y + n3 * k + n4 * k2 + n2 * k * .5).astype(int), 0, H - 1); j = np.clip((x + np.roll(n3, 700, 1) * k + np.roll(n2, 400, 1) * k * .7).astype(int), 0, W - 1); return a[i, j]
L = lech(nh, 26, 8).copy()
def kc(P, dep=KK):
    q = np.array(curve(f(P), False, 6)); o = np.full((H, W), 1e9, np.float32)
    for a, b in zip(q, q[1:]):
        x0, x1, y0, y1 = max(0, int(min(a[0], b[0]) - 150)), int(max(a[0], b[0]) + 150), max(0, int(min(a[1], b[1]) - 150)), int(max(a[1], b[1]) + 150)
        if x1 <= 0 or y1 <= 0 or x0 >= W or y0 >= H: continue
        s = np.s_[y0:y1, x0:x1]; e = (b - a) / (1, dep); l = max((e * e).sum(), 1e-6); X, Y = x[s] - a[0], (y[s] - a[1]) / dep; t = np.clip((X * e[0] + Y * e[1]) / l, 0, 1); o[s] = np.minimum(o[s], np.hypot(X - t * e[0], Y - t * e[1]))
    return o
wob = n2 * 34 + n3 * 30 + n4 * 10
dd = np.minimum.reduce([kc(P, .9 if w > 40 else .62) - w * F for P, w in DUONG]) + wob
for (a, b), p, q in BAI: dd = np.minimum(dd, (np.hypot((x - a * F) / (p * F), (y - b * F) / (q * F)) - 1) * q * F * 1.5 + wob)
s0 = np.array(curve([(a * F, b * F) for a, b, _ in SONG], False, 12)); sx = np.interp(y[:, 0], s0[:, 1], s0[:, 0]); sw = np.interp(y[:, 0], [b * F for _, b, _ in SONG], [c * F for *_, c in SONG]); ds = np.abs(x - sx[:, None]) - sw[:, None] + n2 * 34 + n3 * 20
L[dd < 0] = 1; L[ds < 22] = 9; L[ds < 0] = 8

# ---- tô nền
im = Q(.5 + n1 * .5 + n2 * .5 + n3 * .42 + n4 * .30, CO).astype(np.uint8)
ria = (L == 0) & (blur(((L > 1) & (L < 5))[::4, ::4], 2).repeat(4, 0).repeat(4, 1)[:H, :W] > .08); im[ria] = Q(.62 + n3 * .7 + n4 * .4, CO)[ria]      # cỏ sáng quanh ruộng
b = (dd < 11) & (L < 8); im[b] = Q(.12 + n3 * .5 + n4 * .4, CO)[b]
m = L == 1; im[m] = Q(.62 + loang * .72 + n3 * .22 + loang2 * .5 - np.clip((dd + 16) / 16, 0, 1) * .16, DAT)[m]; im[m & (dd > -3)] = DAT[0]
m = L == 2; im[m] = Q(.62 + n3 * .6 + loang * .5, NON)[m]
m = L == 3; im[m] = Q(.22 + n3 * .5 + n4 * .4, CHIN)[m]
def nuoc(m, v): im[m] = Q(v + loang * 1.15 + loang2 * .6 + n4 * .10, NUOC)[m]; g = m & (loang + n4 * .10 > .225); im[g] = NUOC[5]
m = L == 4; nuoc(m, .47)
tren = lambda m, k: m & ~shift(m, 0, k)          # dải k điểm sát mép trên của mảng
t = tren(m, 14); im[t] = Q(.30 + n3 * .8 + n4 * .4, XAM)[t]; t = tren(m, 17) & ~t; im[t] = NUOC[0]; c = m & ~erode(erode(m)) & ~tren(m, 18); im[c] = NUOC[4]
m = L == 5; im[m] = Q(.48 + n3 * .9 + n4 * .5, BO)[m]; t = m & ~shift(m, 2, 3); im[t] = BO[4]; t = m & ~shift(m, -2, -3); im[t] = BO[0]
m = L == 9; e, val = o_voronoi(W, H, 20, 3, .8); im[m] = Q(.55 + (val - .5) * .5 - np.where(e < 1.4, .3, 0) - np.clip(-(ds - 14) / 20, 0, 1) * .2, NAU)[m]; im[(ds >= 20) & (ds < 26)] = CO[0]
m = L == 8; nuoc(m, .44); im[m & (ds > -7) & (ds < -2)] = NUOC[5]; im[m & (ds >= -2)] = NAU[0]

# ---- mặt đứng: bờ đất thấp, tường đá
CAN = np.zeros((H, W), bool); mep = noise(W, 1, 9, 1, 5, 2)[0] - .5; mep2 = noise(W, 1, 70, 1, 6, 2)[0] - .5
e, val = o_voronoi(W, H, 50, 21, .78); gy, gx = np.gradient(e); vat = np.clip(1 - e / 8, 0, 1) * (gx * -.5 + gy * .9) * .3
ed, vd = o_voronoi(W, H, 19, 22, .7)
def mat(P, cao, da):
    P = np.array(f(P)); X = x[0]; tr = np.interp(X, P[:, 0], P[:, 1]) + mep2 * 16; thon = np.clip((X - P[0, 0]) / 70, .02, 1) * np.clip((P[-1, 0] - X) / 70, .02, 1); thon = np.ones(W) if len(P) == 2 and not da and P[1, 0] - P[0, 0] < 120 else np.maximum(thon ** .6, ((X < 40) | np.any([np.abs(X - c * F) < n * F + 80 for c, _, n, *_ in BAC], 0)) * 1.); cao = (cao * F + mep2 * 6) * thon; du = (X >= P[0, 0]) & (X <= P[-1, 0]) & (thon > .12); t = (y - tr) / cao; m = (t >= 0) & (t < 1) & du & (L < 8)
    k = np.clip((y - tr - cao) / 24, 0, 1); b = (y >= tr + cao) & (k < 1) & du & (L < 8); im[b] = (im[b] * (.56 + .3 * (k[b] > .55))[:, None]).astype(np.uint8)      # bóng dưới chân tường
    if da:
        im[m] = Q(.56 + (val - .5) * .62 + vat + loang * .22 + n4 * .22 - t * .16, XAM)[m]; q = m & (e < 2.6); im[q] = XAM[0]; q = m & (e >= 2.6) & (n2 + n3 * .8 > .27) & (n4 > -.1); im[q] = (im[q] * .55 + np.array([84, 122, 62]) * .45).astype(np.uint8)
    else: im[m] = Q(.55 + (vd - .5) * .45 - np.where(ed < 1.5, .24, 0) + n4 * .3 - t * .2, NAU)[m]
    lip = tr + (9 if da else 6) * thon + mep * 16; q = (y < lip) & (y > tr - 13 * thon) & du & (L < 8) & (L != 1); im[q] = Q(.66 + n3 * .7 + n4 * .5, CO)[q]; q = (y >= lip) & (y < lip + 3) & du & (L < 8); im[q] = CO[0]
    q = m & (t > .955); im[q] = XAM[0] if da else NAU[0]; CAN[m] = True
for P, c in BODAT: mat(P, c, False)
for P, c in TUONG: mat(P, c, True)
anh = Image.fromarray(im).convert('RGBA')
THEM = np.zeros((H, W), bool)
def bac(cx, tr, nua, cao, n):
    w, h = int(nua * F), int(cao * F); s = Sprite(w * 2 + 12, h + 14); p = h / n; vet = (noise(s.w, s.h, 30, 9, int(cx), 3) - .5) * .4
    s.fill(s.poly([(0, 3), (s.w, 3), (s.w, h + 12), (0, h + 12)], False), '#2a2530')
    for i in range(n):
        a = 4 + i * p; s.part(s.poly([(4, a), (s.w - 4, a), (s.w - 4, a + p * .60), (4, a + p * .60)], False), XAM, None, base=.80 - i * .012, vol=.35, tex=vet); s.part(s.poly([(4, a + p * .64), (s.w - 4, a + p * .64), (s.w - 4, a + p * .93), (4, a + p * .93)], False), XAM, None, base=.42, vol=.2, tex=vet)
        for q in range(3): k = int(10 + (q + .5 + (i % 2) * .4) * (s.w - 20) / 3.4); s.fill(s.poly([(k, a), (k + 2, a), (k + 2, a + p * .6), (k, a + p * .6)], False), XAM[2])
    X, Y = int(cx * F - s.w / 2), int(tr * F); anh.alpha_composite(s.image(), (X, Y)); CAN[max(0, Y - 26):Y + s.h + 26, X + 8:X + s.w - 8] = False; THEM[max(0, Y - 4):Y + s.h + 14, max(0, X - 10):X + s.w + 10] = True
for b in BAC: bac(*b)
# thác: nền tối và bọt, phần chảy vẽ động trong game
for cx, tr, nua, cao in THAC:
    a, b0, b1 = nua * F, tr * F, (tr + cao) * F; m = (np.abs(x - cx * F + n3 * 8) < a + 6) & (y > b0 + n4 * 6) & (y < b1); soc = noise(W, H, 5, 90, int(cx), 2) - .5; A = np.array(anh); A[m, :3] = Q(.50 + soc * 1.5 + (y - b0) / (b1 - b0) * .12, NUOC)[m]; m = (np.abs(x - cx * F) < a + 6) & (np.abs(y - b0) < 4 + n3 * 5); A[m, :3] = NUOC[4]
    k = np.hypot((x - cx * F) / (a + 14), (y - b1 - 6) / 26) + n3 * .9; m = (k < 1) & (L == 8); A[m, :3] = np.where((k < .62)[..., None], np.array([240, 250, 246]), NUOC[5])[m]
    for q in (1.35, 1.75): m = (np.abs(np.hypot((x - cx * F) / (a + 14), (y - b1 - 14) / 34) + n3 * .3 - q) < .05) & (y > b1 + 10) & (L == 8); A[m, :3] = NUOC[4]
    anh = Image.fromarray(A)

# ---- cây lúa, cỏ, hoa, sỏi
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
COS = [co_bui(i, t) for t in (-1, 0, 1) for i in range(8)]; HOA = [hoa(i, c) for i, c in enumerate(('#fbf4ea', '#f7c4cf', '#b9a6ec', '#fbf4ea', '#f6d35c', '#8fc4ee'))]
ra = []; trong_ = lambda a, b, v: 0 <= int(a) < W and 0 <= int(b) < H and L[int(b), int(a)] == v and not CAN[int(b), int(a)]
def cay_hang(v, bx, by, KH, lx, ly, le):
    for i, b in enumerate(np.arange(6, H, by)):
        for a in np.arange((i % 2) * bx * .5, W, bx):
            p, q = a + r.uniform(-lx, lx), b + r.uniform(-ly, ly)
            if trong_(p, q, v) and trong_(p - le, q, v) and trong_(p + le, q, v) and trong_(p, min(q + 3, H - 1), v): ra.append((q, p, KH[int(r.integers(len(KH)))], 18, 41, v))
cay_hang(2, 27, 25, KHOM, 2.5, 2, 7); cay_hang(4, 38, 33, MA, 5, 3, 11); cay_hang(3, 13, 11, LUA, 4, 3, 5)
co = (L == 0) & (dd > 8) & (ds > 30) & ~CAN & ~THEM
for a, b in [(r.uniform(0, W), r.uniform(0, H)) for _ in range(9000)]:
    i, j = int(b), int(a)
    if co[i, j] and r.uniform() < .30 + (n2[i, j] * .9 + n1[i, j] * .6) * 1.5: ra.append((b, a, COS[int(r.integers(4, 24))] if r.uniform() > .13 or n3[i, j] < .02 else HOA[int(np.clip((n2[i, j] + .5) * 6, 0, 5))], 15, 23, 0))
v, u = np.nonzero((np.abs(dd - 5) < 3) & (L == 0) & ~CAN & ~THEM); k = r.permutation(len(v))[:1500]
for i in k: ra.append((v[i] + 5, u[i], COS[int(r.integers(4, 24))], 15, 23, 0))
A = np.array(anh); 
for b, a, g, gx_, gy_, v in ra:
    if v == 4: a, b = int(a), int(b); A[max(0, b - 2):b + 4, max(0, a - 8):a + 8, :3] = NUOC[0]; A[b + 4:b + 7, max(0, a - 5):a + 6, :3] = NUOC[1]
anh = Image.fromarray(A)
for b, a, g, gx_, gy_, v in sorted(ra, key=lambda t: t[0]):
    X, Y = int(a - gx_), int(b - gy_); c = g.crop((max(0, -X), max(0, -Y), min(g.width, W - X), min(g.height, H - Y)))
    if c.width > 0 and c.height > 0: anh.alpha_composite(c, (max(0, X), max(0, Y)))
soi = [da_tang(int(q), i)[0] for i, q in enumerate((12, 15, 18, 22))]; v, u = np.nonzero((L == 1) & ~CAN & ~THEM | (np.abs(dd) < 8) & (L == 0)); k = r.permutation(len(v))[:170]
for i in k: g = soi[int(r.integers(4) * r.uniform())]; anh.alpha_composite(g, (int(min(u[i], W - 24)), int(min(v[i], H - 20))))
anh.convert('RGB').save('ra/nen0.png'); np.savez('ra/nhieu.npz', n3=n3.astype(np.float16), n4=n4.astype(np.float16), song=(L >= 8) & (np.abs(y - 1500) > 130))

# ---- ô 8x8 cho game: . đi được, # chặn, x lúa non, v lúa chín, n ruộng nước
o = np.full((H // 8, W // 8), '.'); g = L[4::8, 4::8]; o[g == 2] = 'x'; o[g == 3] = 'v'; o[g == 4] = 'n'; o[(ds[4::8, 4::8] < 14) | CAN[4::8, 4::8]] = '#'
cau = (x[4::8, 4::8] > 2246 * F) & (x[4::8, 4::8] < 2480 * F) & (np.abs(y[4::8, 4::8] - 1196 * F) < 46); o[cau] = '.'
json.dump(dict(o=[''.join(h) for h in o], song=[[round(a * F), round(b * F), round(c * F)] for a, b, c in SONG], thac=[[round(a * F) for a in t] for t in THAC]), open('ra/o.json', 'w'))
