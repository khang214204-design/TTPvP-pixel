"""Bản phác bố cục khu 3, Thành lớn: dùng làm ảnh đầu vào để tạo ảnh mẫu, chưa phải hình trong game.
Chạy: python3 phac.py  -> ../phac-1.png"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../bo-ve'))
from khu import *
W, H, K = 3840, 2160, .48
x, y = grid(W, H); N = lambda a, s, o=3: noise(W, H, a, a * .55, s, o) - .5
n2, n3 = N(90, 2), N(20, 3); Q = lambda v, rp: rp[np.clip((v * len(rp)).astype(int), 0, len(rp) - 1)]
GACH = ramp('#6d5f5c', '#8a7a72', '#a59385', '#bba997', '#cfbfaa'); LAT = ramp('#6f6c76', '#8f8b92', '#aea9ab', '#cbc4be', '#e2dbcf'); TG = ramp('#3e4250', '#5a5f6c', '#7a7f89', '#9a9ea2', '#b9bbb8'); NUOC = ramp('#23618a', '#2f79a3', '#3f93b8', '#5fb0c9', '#8bd0da')
im = Q(.5 + n2 * .7 + n3 * .5, CO).copy()
TR, PH, BAC_, NAM = 170, 3670, 330, 1880      # mép trong của tường thành: trái, phải, chân tường bắc, đỉnh tường nam
def lat(m, rp, a, b, le=.5, v0=.6):
    h = np.floor(y / b); u = x + (h % 2) * a * le; o = np.sin(np.floor(u / a) * 12.9 + h * 78.2) * 43758.5; o -= np.floor(o); im[m] = Q(v0 + (o - .5) * .28 + n2 * .3 + n3 * .2, rp)[m]; g = m & ((np.mod(u, a) < 2.5) | (np.mod(y, b) < 2.5)); im[g] = rp[0]
trong = (x > TR) & (x < PH) & (y > BAC_) & (y < NAM); lat(trong, GACH, 58, 26)
truc = trong & (np.abs(x - 1920) < 150); lat(truc, LAT, 100, 42, v0=.66); ngang = (np.abs(y - 1110) < 92); lat(ngang, LAT, 100, 42, v0=.66)
truc2 = (np.abs(x - 1920) < 130) & ((y <= BAC_) | (y >= NAM)); lat(truc2, LAT, 100, 42)
q = np.hypot(x - 1920, (y - 1110) / K); e, val = o_voronoi(W, H, 70, 5, .56); m = q < 560; im[m] = Q(.64 + (val - .5) * .3 + n3 * .3, LAT)[m]; im[m & (e < 3)] = LAT[0]; im[(np.abs(q - 560) < 9) | (np.abs(q - 470) < 5)] = LAT[0]
for a, b, c, d in ((250, 380, 1700, 470), (2150, 380, 3560, 470), (250, 860, 560, 960), (1180, 1280, 1330, 1880), (2500, 1240, 2640, 1420)):      # bồn cỏ sát tường và sau nhà
    m = (x > a) & (x < c) & (y > b) & (y < d) & (n2 + n3 < .2); im[m] = Q(.55 + n2 * .7 + n3 * .5, CO)[m]
hn = ((x - 2810) / 215) ** 2 + ((y - 1690) / 105) ** 2 + n2 * .3; m = hn < 1.14; im[m] = TG[1]; m = hn < 1; im[m] = Q(.42 + n2 * .7 + .1 * np.sin(y / 8 + n2 * 9), NUOC)[m]      # hồ cạnh chợ
m = y > 2044; im[m] = TG[1]; m = y > 2062; im[m] = Q(.4 + n2 * .7 + .1 * np.sin(y / 9 + n2 * 9), NUOC)[m]      # hào nước
cau = (np.abs(x - 1920) < 120) & (y > 2040); lat(cau, LAT, 100, 42); g = (np.abs(np.abs(x - 1920) - 124) < 14) & (y > 2040); im[g] = TG[4]; g = (np.abs(np.abs(x - 1920) - 138) < 3) & (y > 2040); im[g] = TG[0]      # cầu đá qua hào
def tuong(x0, x1, y0, cao):        # tường thành nhìn thẳng, có lỗ châu mai
    m = (x >= x0) & (x < x1) & (y >= y0) & (y < y0 + cao); lat(m, TG, 74, 30, v0=.55); m = (x >= x0) & (x < x1) & (y >= y0 - 46) & (y < y0); lat(m, TG, 90, 46, v0=.78); m = (x >= x0) & (x < x1) & (y >= y0 - 74) & (y < y0 - 46) & (np.mod(x - x0, 76) < 48); im[m] = TG[3]; m = (x >= x0) & (x < x1) & (np.abs(y - y0) < 4); im[m] = TG[0]
    m = (x >= x0) & (x < x1) & (y >= y0 + cao) & (y < y0 + cao + 20); im[m] = (im[m] * .6).astype(np.uint8)
tuong(60, 1726, 170, 160); tuong(2114, 3780, 170, 160)
for a, b in ((60, TR), (PH, 3780)):       # tường hai bên nhìn từ trên, chừa cổng
    m = (x > a) & (x < b) & (y > 124) & (y < 1950) & (np.abs(y - 1110) > 120); lat(m, TG, 90, 46, v0=.75); g = m & ((x < a + 22) | (x > b - 22)) & (np.mod(y, 76) < 48); im[g] = TG[4]; g = m & ((np.abs(x - a) < 6) | (np.abs(x - b) < 6)); im[g] = TG[0]
tuong(60, 1726, 1890, 155); tuong(2114, 3780, 1890, 155)
nen = Image.fromarray(im.astype(np.uint8)).convert('RGBA')
def vong_cung(w, h, mai):         # cổng thành có lầu
    s = Sprite(w, h); hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False); t = 250; s.part(hop(30, t, w - 30, h), TG, VIEN, base=.6, vol=.5, tex=(noise(w, h, 30, 12, 2) - .5) * .4); s.fill(hop(w / 2 - 100, t + 100, w / 2 + 100, h) | s.ell(w / 2, t + 100, 100, 74), '#241d2a'); s.fill(hop(w / 2 - 82, t + 104, w / 2 + 82, h) | s.ell(w / 2, t + 104, 82, 60), '#6a5a58')
    return s.image(), (w / 2, h)
def lau(w, hw, gian, mai, hr, **k): return nha(w, hw, gian, mai, hr, noc=.8, cot=SON, **k)
for X, Y in ((1920, 336), (1920, 2050)): dat('cong', vong_cung(480, 440, 'xam'), X, Y); dat('lau', lau(330, 70, 5, 'xam', 84), X, Y - 172, dy=174)
T2 = lambda w, hw, hr, g: dict(w=w, hw=hw, hr=hr, gian=g); dl = lambda *k: (lambda s, cx, y0, y1, L, R: [den(s, a, y0 + 22, 'do', 170, .7, 1.15) for a in (L - 24, *[L + (R - L) * t for t in k], R + 24)] and None)
dnha('tuu-quan', nha(430, 124, 5, 'go', 96, noc=.82, cot=SON, seed=3, them=dl(.25, .75), tang2=T2(.8, 72, 110, 5)), 540, 850, 430)
dnha('hoc-duong', nha(400, 124, 5, 'xanh', 130, noc=.78, seed=4, them=dl()), 1370, 850, 400)
dnha('dau-gia', nha(640, 134, 7, 'go', 104, noc=.86, cot=SON, seed=5, them=dl(.2, .8), mo=True, tang2=T2(.78, 84, 128, 7)), 2860, 880, 640)
dnha('khach-diem', nha(520, 124, 5, 'xanh', 96, noc=.82, seed=6, them=dl(.3, .7), tang2=T2(.8, 66, 104, 5)), 580, 1700, 520)
dnha('kho', nha(330, 130, 3, 'xam', 124, noc=.8, seed=7), 1500, 1690, 330); dnha('tiem-ren', nha(330, 122, 3, 'go', 120, noc=.8, seed=8, mo=True, them=lambda s, cx, y0, y1, L, R: ong_khoi(s, cx + 100, y0 - 70)), 2380, 1690, 330)
dnha('phuong-thi', nha(500, 126, 5, 'xam', 98, noc=.84, cot=SON, seed=9, mo=True, them=dl(.3, .7), tang2=T2(.8, 70, 106, 5)), 3310, 1640, 500)
for X, Y, w, m, s in ((1010, 660, 200, 'xam', 21), (1070, 1540, 200, 'xam', 24), (3440, 760, 230, 'xam', 26), (2330, 760, 220, 'xam', 27)): dnha('nha-dan', nha(w, 100, 3, m, 104, noc=.76, seed=s), X, Y, w)
def dai():                        # đài thu đồ: bệ tròn ba bậc, bia đá lớn
    s = Sprite(560, 430)
    for i, (a, b) in enumerate(((270, 122), (220, 98), (172, 74))): s.part(s.ell(280, 300 - i * 24, a, b) | (s.ell(280, 324 - i * 24, a, b)), LAT, VIEN, base=.56, vol=.5); s.part(s.ell(280, 300 - i * 24, a - 3, b - 3), LAT, None, base=.74 + i * .04, vol=.2)
    s.part(s.poly([(226, 250), (236, 62), (280, 28, 1), (324, 62), (334, 250)], False), TG, VIEN, base=.6, vol=1.2); s.fill(s.poly([(252, 84), (308, 84), (308, 224), (252, 224)], False), '#4c5a6e'); s.part(s.poly([(204, 244), (356, 244), (356, 274), (204, 274)], False), DA, VIEN, base=.7)
    for d in (-1, 1): s.part(s.ell(280 + d * 120, 262, 20, 15), ramp('#7a4a22', '#b07a34', '#e2b95a'), VIEN)
    return s.image(), (280, 420)
dat('dai', dai(), 1920, 1240)
for i, a in enumerate(np.linspace(.25, math.tau + .25, 9)[:-1]): dat('co', co_phuong(172, ('do', 'lam')[i % 2]), 1920 + math.cos(a) * 500, 1130 + math.sin(a) * 235)
def quay(k):                       # quầy hàng có mái vải
    s = Sprite(150, 150); M = (('#a23a34', '#cf5c46', '#ee9470'), ('#365f8a', '#5486b0', '#8cb6cf'), ('#b08a34', '#d9b450', '#f2d98a'), ('#4a7a4a', '#6fa05c', '#a7c97e'))[k % 4]; hop = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False)
    for X in (18, 132): s.part(hop(X - 4, 40, X + 4, 144), GO, VIEN, base=.6, vol=1)
    s.part(hop(14, 98, 136, 140), GO, VIEN, base=.55, vol=.5); s.part(hop(10, 86, 140, 102), GO, VIEN, base=.8)
    for i in range(6): s.part(s.ell(28 + i * 19, 86, 9, 7), (ramp('#a83a30', '#e07a45', '#f7a865'), LA['xanh'], ramp('#c8742a', '#fcc653', '#fff6c4'))[(i + k) % 3], VIEN, base=.7)
    s.part(s.poly([(20, 14), (130, 14), (146, 56), (4, 56)], False), ramp(*M), VIEN, base=.6, vol=.3, tex=np.where(np.mod(grid(150, 150)[0], 40) < 20, .28, -.1)); return s.image(), (75, 144)
for i, (X, Y) in enumerate(((2650, 1500), (2820, 1492), (2990, 1500), (3160, 1810), (3330, 1822), (3500, 1810))): dat('quay', quay(i), X, Y)
def cau_tau():
    s = Sprite(260, 130)
    for i in range(16): s.part(s.poly([(4 + i * 15.6, 30), (20 + i * 15.6, 30), (20 + i * 15.6, 96), (4 + i * 15.6, 96)], False), GO, VIEN, base=.68, vol=.6)
    for X in (10, 130, 248): go_(s, (X, 10), (X, 44), 10, 2); go_(s, (X, 80), (X, 118), 10, 2)
    return s.image(), (130, 90)
dat('cau-tau', cau_tau(), 2930, 1720)
for Y in (470, 640, 800, 1420, 1590, 1760):
    for X in (1740, 2100): do('cot-den', cot_den_treo, X, Y, 8, 6)
for X in (300, 560, 820, 1080, 2760, 3020, 3280, 3540):
    for Y in (1006, 1236): do('cot-den', cot_den_treo, X, Y, 8, 6)
for X in (1660, 2180):
    for Y in (420, 1850): do('su-tu', su_tu, X, Y, 34, 14)
for i, (X, Y, w, h, m) in enumerate(((330, 560, 240, 290, 'xanh'), (840, 480, 220, 260, 'gia'), (1580, 520, 220, 270, 'dao'), (2240, 500, 220, 270, 'dao'), (3560, 560, 230, 280, 'gia'), (300, 960, 200, 240, 'gia'), (280, 1840, 230, 280, 'xanh'), (1250, 1800, 190, 230, 'dao'), (1000, 1850, 190, 230, 'gia'), (3590, 1420, 200, 250, 'xanh'), (2600, 1870, 170, 210, 'gia'), (1660, 1880, 170, 210, 'xanh'), (2540, 1400, 180, 220, 'vang'), (2420, 960, 160, 200, 'xanh'), (1440, 960, 160, 200, 'xanh'))): dcay(X, Y, w, h, m, 300 + i)
for f, X, Y, a in ((gieng2, 960, 940, ()), (hom, 1330, 1690, ()), (hom, 1390, 1712, ()), (thung, 1340, 1740, (1,)), (gia_vu_khi, 2380, 1790, ()), (xe_bo, 860, 1770, ()), (ban, 280, 900, ()), (ban, 860, 900, ()), (bang_tin, 2290, 1010, ()), (thung, 3090, 1560, (2,)), (hom, 3610, 1720, ()), (ghe_da, 1500, 1010, (1,)), (ghe_da, 2340, 1220, (1,))): dat('do', mot(f, *a), X, Y)
for i, (X, Y) in enumerate(((400, 420), (640, 430), (1100, 430), (1420, 440), (2480, 440), (2760, 430), (3100, 430), (3420, 440), (240, 1400), (240, 1560), (3040, 1840))): dbui(X, Y, 120, 78, ('xanh', 'gia')[i % 2], 80 + i, ('#f4b4bd', None, '#fbf4ea')[i % 3])
for o in sorted(O, key=lambda o: o['yb']):
    g, X, Y = o['g'], o['x'], o['y']; c = (max(0, -X), max(0, -Y), min(g.width, W - X), min(g.height, H - Y))
    if c[2] > c[0] and c[3] > c[1]: nen.alpha_composite(g.crop(c), (max(0, X), max(0, Y)))
nen.convert('RGB').resize((1920, 1080), Image.LANCZOS).save('../phac-1.png')
