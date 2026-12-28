"""Nền khu Hang linh thạch góc chéo: các phòng hang nối bằng đường hầm, vách đá đứng phía sau mỗi phòng, đá đặc ở giữa và ngoài cùng.
Mặt bằng lấy từ phac.py (toạ độ 1920x1080, nhân đôi). Toạ độ sàn: X = u - v + CX, Y = (u + v) / 2 + CY.
Chạy: python3 nen_hang.py  -> ra/nen0.png, ra/nhieu.npz, ra/o.json (dùng cho hang.py)"""
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../bo-ve'))
from nen_cheo import *
from do_hang import linh_thach, mang_da
W, H, CX, CY, CAO = 3840, 2160, 1920, 1080, 184
DAT_H = ramp('#2b2624', '#413a35', '#574e45', '#6d6255', '#837665', '#9a8c77'); SAN = ramp('#2c2c2e', '#42423f', '#585850', '#6e6e63', '#858577', '#9c9c8b'); VACH = ramp('#19181b', '#2a2829', '#3d3a37', '#524d46', '#696257', '#827968', '#9d927d')
DINH = ramp('#141417', '#1c1c1f', '#252527', '#2f2e2e'); LOP = ramp('#151416', '#211f1f', '#302c2a', '#423c36', '#575046', '#6e6555'); BE = ramp('#2f3a34', '#46534a', '#5e6c5f', '#778676', '#92a08d', '#aebaa4'); REU = ramp('#26361f', '#3a5228', '#547234', '#769446', '#a0b65e'); NANG = ramp('#6a5b43', '#8a7755', '#a9946a', '#c8b181', '#e2cd9c', '#f5e6bd')
XY = lambda u, v: (u - v + CX, (u + v) / 2 + CY)
UV = lambda X, Y: ((Y - CY) + (X - CX) / 2, (Y - CY) - (X - CX) / 2)
BE_LO, HO = UV(2940, 1290), UV(3494, 856)        # giữa bệ lò thuốc, giữa hồ linh nhũ
R_BE, R_HO = 262, 118
SONG_NGAM = [[(1180, 1330), (1420, 1390), (1700, 1370), (1960, 1310), (2200, 1330)], [(2360, 600), (2520, 640), (2660, 690)], [(840, 780), (850, 930), (760, 1090), (620, 1130)], [(900, 2010), (1260, 1960), (1640, 2010), (2050, 1950), (2480, 1850), (2900, 1780), (3300, 1760)], [(2960, 180), (3180, 330), (3420, 380), (3800, 420)], [(-40, 1080), (90, 1210), (120, 1400)]]
MACH_NGOAI = [(160, 420, 260, -.5), (640, 180, 220, -.4), (900, 560, 120, .5), (1500, 160, 240, .2), (3000, 480, 160, .5), (3380, 120, 260, .4), (3700, 1000, 100, .3), (180, 700, 160, .1), (2500, 2040, 260, -.2), (3400, 1950, 260, -.6), (1500, 1480, 130, .1), (1900, 1400, 120, -.3), (560, 1960, 160, .2)]
MACH = [(1240, 500, 150, -.10), (1480, 470, 330, .02), (1900, 520, 90, .1), (2420, 300, 260, .08), (2790, 420, 80, .9), (1240, 1590, 200, .05), (1700, 1600, 330, -.02), (640, 1290, 230, .02), (3300, 600, 0, 0), (2440, 900, 120, -.1), (420, 830, 200, 0)]      # mạch linh thạch trên vách: x, y, dài, độ dốc
SUOI = [(1530, 1712), (1512, 1760), (1470, 1800), (1440, 1850), (1420, 1930)]


def mat_bang():
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); q = np.random.default_rng(5)
    def phong(x, y, r, meo=.1, k=0):      # phòng hang: bầu dục dẹt 2:1, mép lồi lõm
        p = [(x + math.cos(a) * r * m, y + math.sin(a) * r * m / 2) for a in np.linspace(0, math.tau, 145)[:-1] for m in [1 + meo * math.sin(a * 3 + k) + meo * .7 * math.sin(a * 5 + k * 2)]]; d.polygon([(a * 2, b * 2) for a, b in p], fill=255)
    def ham(ds, r):
        for (a, b), (c, e) in zip(ds, ds[1:]):
            n = int(math.hypot(c - a, e - b) / 4) + 1
            for i in range(n + 1): x, y = a + (c - a) * i / n, b + (e - b) * i / n; d.ellipse([2 * (x - r), 2 * y - r, 2 * (x + r), 2 * y + r], fill=255)
    ham([(-80, 1020), (150, 905), (330, 815)], 105); phong(350, 800, 215, .08, 1)                           # cửa hang
    ham([(270, 740), (170, 640), (250, 540)], 62); phong(270, 520, 95, .1, 2)                               # ngã rẽ cụt
    ham([(450, 740), (600, 650), (700, 580)], 78); phong(810, 480, 335, .07, .4)                            # mỏ
    ham([(1010, 380), (1130, 290), (1290, 235), (1400, 300), (1440, 400), (1450, 500)], 58); phong(1225, 250, 80, .1, 3)   # ngách tối
    phong(1130, 128, 78, .08, 1)                                                                            # ngách kín có rương
    phong(1470, 640, 365, .06, 2.2); phong(1745, 425, 142, .08, .5); ham([(1620, 520), (1720, 440)], 84)    # hang lò thuốc, hồ linh nhũ
    ham([(1290, 790), (1090, 880), (850, 905), (620, 880), (480, 830)], 60)                                 # lối tắt
    d.line([(2 * a, 2 * b) for a, b in ((1190, 440), (1172, 500), (1130, 560), (1092, 610), (1080, 660))], fill=0, width=46, joint='curve')          # vách ngăn mỏ với hang lò thuốc: phải đi vòng qua ngách tối
    return np.array(im) > 0


def xa(m, toi):
    """Khoảng cách (px) tới vùng m, tính trên ảnh nhỏ bằng 1/4 rồi phóng lên."""
    a = m[::4, ::4]; d = np.where(a, 0, 99.).astype(np.float32); c = a.copy()
    for i in range(1, toi // 4 + 1): n = dilate(c) if i % 2 else dilate(c) | shift(dilate(c), 1, 1) | shift(dilate(c), -1, -1) | shift(dilate(c), 1, -1) | shift(dilate(c), -1, 1); d[n & ~c] = i; c = n
    d[~c] = toi / 4 + 1; return np.asarray(Image.fromarray(d * 4).resize((W, H), Image.BILINEAR))


def o_da(a, b, sd, lech=.7):
    """Ô đá voronoi trên toạ độ (a, b) đã chia cỡ: (khoảng tới kẽ, số riêng, lệch ngang, lệch dọc)."""
    iu, iv = np.floor(a), np.floor(b); d1 = np.full(a.shape, 9., np.float32); d2 = d1.copy(); id_ = np.zeros(a.shape, np.float32); hx, hy = id_.copy(), id_.copy()
    for i in (-1, 0, 1):
        for j in (-1, 0, 1): cu, cv = iu + i, iv + j; px, py = a - cu - (1 - lech) / 2 - lech * bam(cu, cv, sd), b - cv - (1 - lech) / 2 - lech * bam(cu, cv, sd + 1); q = np.hypot(px, py); t = q < d1; d2 = np.where(t, d1, np.minimum(d2, q)); id_ = np.where(t, bam(cu, cv, sd + 2), id_); hx = np.where(t, px, hx); hy = np.where(t, py, hy); d1 = np.where(t, q, d1)
    return d2 - d1, id_, hx, hy
def tron_mau(px, m, mau, k): px[m] = (px[m] * (1 - k[m][:, None]) + np.array(rgb(mau)) * k[m][:, None]).astype(np.uint8)


def ray_mo():
    """Đường ray chạy theo v, một nhánh rẽ theo u. Gốc ở chỗ rẽ."""
    k = Khoi(1100, 620, 560, 330); g, t = vl('van', GO, .42, p=9), vl('phang', ramp('#3a3d48', '#5b6070', '#868c9c', '#b4bac6', '#e0e4ea'), .56, nhieu=.2)
    for v in range(-400, 480, 36): k.hop(-34, v - 6, 0, 34, v + 6, 4, g)
    for u in range(58, 270, 36): k.hop(u - 6, -34, 0, u + 6, 34, 4, g)
    for e in (-19, 19): k.hop(e - 3, -416, 4, e + 3, 490, 9, t); k.hop(20, e - 3, 4, 286, e + 3, 9, t)
    return k
def bac_ham():
    """Ba phiến đá ở lối tắt, thấp dần theo +v."""
    k = Khoi(620, 420, 310, 210); m = ramp('#26262a', '#38393c', '#4c4e50', '#636564', '#7c7e7a', '#959690')
    for i in range(3): k.hop(-88, -76 + i * 54, 0, 88, -76 + (i + 1) * 54 - 2, 26 - i * 9, vl('gach', m, .42, h=30, l=70), vl('gach', m, .62, h=60, l=88, nhieu=.3))
    return k


if __name__ == '__main__':
    n = Nen(W, H, CX, CY, 57); F = mat_bang(); y, x = np.mgrid[:H, :W].astype(np.float32); r = np.random.default_rng(9)
    # mép phòng xù xì
    w1, w2 = (n.n3 * 26 + n.n2 * 16).astype(int), (n.n4 * 8 + n.n3 * 10).astype(int); F = F[np.clip(y.astype(int) + w2, 0, H - 1), np.clip(x.astype(int) + w1, 0, W - 1)]
    # ---- vách: mỗi điểm đá tìm mặt sàn gần nhất ngay bên dưới, cách không quá chiều cao vách
    duoi = np.zeros((H, W), np.int32); c = np.full(W, 9999)
    for j in range(H - 1, -1, -1): c = np.where(F[j], 0, c + 1); duoi[j] = c
    dinh = CAO + (n.n2 * 46 + n.n3 * 18); V = ~F & (duoi <= dinh); T = ~F & ~V; t = np.clip(duoi / dinh, 0, 1); trong = xa(~F, 240); ngoai = xa(F | V, 420)
    # ---- sàn: đất đá nứt ở mỏ và hầm, đá phiến ở hang lò thuốc
    u, v = n.u, n.v; dx, dy = (x - 2940) / 780, (y - 1270) / 395; hang = (np.hypot(dx, dy) + n.n2 * .22 + n.n3 * .1 < 1) | (np.hypot(x - 3490, (y - 850) * 2) < 330 + n.n2 * 60)
    lu, lv = u + n.n2 * 40, v + n.n2[::-1] * 40; e, id_, hx, hy = o_da(lu / 118, lv / 118, 3); m = F & ~hang
    n.to(DAT_H, .52 + (id_ - .5) * .12 + n.n1 * .34 + n.n2 * .40 + n.n3 * .30 + n.n4 * .26, m); ke = m & (e < .030) & (n.n2 > -.10); n.px[ke] = DAT_H[0]; q = m & (e >= .030) & (e < .06) & (n.n2 > -.10); n.px[q] = np.minimum(255, n.px[q] * 1.14).astype(np.uint8)
    e, id_, hx, hy = o_da(u / 62, v / 62, 11); m = F & hang; n.to(SAN, .52 + (id_ - .5) * .24 + (hx - hy) * .10 + n.n1 * .2 + n.n2 * .2 + n.n4 * .22, m); n.px[m & (e < .075)] = SAN[0]; q = m & (e >= .075) & (e < .15); n.px[q] = np.minimum(255, n.px[q] * 1.10).astype(np.uint8)
    # đường nắng ở cửa hang: đất vàng, phiến đá lót
    nang = np.clip(1.25 - np.hypot((x - 40) / 900, (y - 1960) / 470), 0, 1); m = F & (nang + n.n2 * .5 + n.n3 * .3 > .52); n.to(NANG, .44 + n.n2 * .5 + n.n3 * .4 + n.n4 * .3, m)
    # vệt thuốc đen trong mỏ
    for a, b, ra in ((1420, 960, 150), (1790, 1090, 90), (1220, 880, 80), (2060, 1010, 70), (2500, 1420, 110), (3280, 1480, 90)): k = np.clip(1 - np.hypot(x - a, (y - b) * 2.1) / ra + n.n3 * 1.3 + n.n2 * .8, 0, 1) * .62; tron_mau(n.px, F & (k > .05), '#1a1617', k)
    # ---- bệ lò thuốc: bốn vòng đá xanh rêu
    d = np.hypot(u - BE_LO[0], v - BE_LO[1]); m = d < R_BE; vong = np.array([0, 62, 128, 196, R_BE]); i = np.searchsorted(vong, d[m], 'right') - 1; so = np.array([1, 10, 16, 22])[i]; g = np.arctan2(v[m] - BE_LO[1], u[m] - BE_LO[0]) / math.tau * so + i * .5; c = np.floor(g); fr = np.minimum(d[m] - vong[i], vong[i + 1] - d[m]); fg = np.minimum(g - c, 1 - g + c) * d[m] * math.tau / so
    b = np.clip(((.55 + (bam(c, i, 4) - .5) * .2 + n.n2[m] * .24 + n.n4[m] * .2 + np.where(i == 0, .12, 0)) * 6).astype(int), 0, 5); a = BE[b].astype(np.float32); a[(fg < 2) & (i > 0)] *= .55; a[fr < 3.2] *= .42; a[(fr >= 3.2) & (fr < 6)] *= 1.15; n.px[m] = a.clip(0, 255).astype(np.uint8); q = (d >= R_BE) & (d < R_BE + 11); n.px[q] = (n.px[q] * .5).astype(np.uint8)
    # ---- hồ linh nhũ: vành đá, nước sữa
    d = np.hypot(u - HO[0], v - HO[1]) + n.n3 * 8; m = (d < R_HO + 26) & F; g = np.arctan2(v - HO[1], u - HO[0]) / math.tau * 18; b = SAN[np.clip(((.70 + (bam(np.floor(g), 1, 2) - .5) * .3 + n.n4 * .25) * 6).astype(int), 0, 5)]; n.px[m] = b[m]; n.px[m & ((np.abs(g - np.round(g)) < .03) | (d > R_HO + 23))] = SAN[0]
    m = d < R_HO; SUA = ramp('#7fb4c4', '#a6d2da', '#c8e8ea', '#e2f6f4', '#f6fffc'); n.to(SUA, .30 + (1 - d / R_HO) * .75 + n.n2 * .2, m); n.px[(d >= R_HO - 2) & (d < R_HO + 4)] = rgb('#2f4a56'); n.px[(d >= R_HO - 9) & (d < R_HO - 3)] = SUA[0]
    # bóng sát chân vách và sát mép
    VS = np.zeros((H, W), np.float32); k = np.full(W, 999.)
    for j in range(H): k = np.where(F[j], k + 1, 0); VS[j] = k
    k = 1 - .46 * np.clip(1 - VS / (46 + n.n3 * 40), 0, 1) - .24 * np.clip(1 - trong / 34, 0, 1); n.px[F] = (n.px[F] * k[F][:, None]).astype(np.uint8)
    # ---- vách đá: tảng đứng cao, mặt phải sáng hơn mặt trái
    e, id_, hx, hy = o_da((x + n.n3 * 26 + n.n2 * 20) / 50, (y + n.n3 * 22) / 118, 21, .8); e2, i2, h2, _ = o_da((x + n.n4 * 6) / 21, y / 46, 27, .8)
    s = .40 + (id_ - .5) * .22 + np.where(hx + hy * .22 + n.n4 * .16 > .04, .16, -.05) + (i2 - .5) * .13 + n.n4 * .16 + (t - .45) * .26; n.to(VACH, s, V); n.px[V & (e < .085)] = VACH[0]; q = V & (e >= .085) & (e < .15) & (hx < 0); n.px[q] = np.minimum(255, n.px[q] * 1.2).astype(np.uint8); n.px[V & (e2 < .05) & (e > .15) & (i2 > .6)] = VACH[1]
    q = V & (t < .13 + n.n3 * .2); n.px[q] = (n.px[q] * .62).astype(np.uint8); q = V & (duoi <= 2); n.px[q] = VACH[0]
    for a, b, ra in ((1330, 520, 96), (1770, 500, 70), (2570, 900, 60)): k = np.clip(1 - np.hypot(x - a, (y - b) * .62) / ra + n.n3 * 1.4 + n.n4 * .5, 0, 1) * .8; tron_mau(n.px, V & (k > .05), '#0d0b0d', k)
    # ---- mặt đá đặc phía trên: tối, vết nứt; xa phòng thì thành từng lớp đá
    n.to(DINH, .52 + n.n1 * .6 + n.n2 * .5 + n.n3 * .3 + n.n4 * .16, T); e, id_, *_ = o_da((x + n.n2 * 160 + n.n3 * 60) / 330, (y + n.n2 * 110 + n.n3 * 50) / 190, 33); n.px[T & (e < .009) & (n.n2 > -.02)] = (10, 10, 12)
    dl = ngoai + n.n1 * 240 + n.n2 * 60; day = 74; lp = np.floor((dl - 170) / day); f = (dl - 170) / day - lp; g = np.arctan2(y - 1080, x - 1920) * 11 + lp * .37 + n.n2 * .7; c = np.floor(g); fx = np.minimum(g - c, 1 - g + c); m = T & (dl > 170)
    s = .36 + (bam(c, lp, 6) - .5) * .34 + np.where(f > .72, .20, 0) - np.where(f < .22, .16, 0) + n.n3 * .4 + n.n4 * .25 - np.clip((dl - 260) / 900, 0, .2); n.to(LOP, s, m); n.px[m & ((f < .06) | (fx < .022))] = LOP[0]
    # thêm 28/12/2026 theo anh-goc/ngay-them.webp: lấp mảng đen bằng tảng đá chồng, sông ngầm và mạch linh thạch
    KHOI = ramp('#0f1116', '#191c23', '#252a32', '#343a43', '#454c55', '#5a626a'); e, id_, hx, hy = o_da((x + n.n3 * 34 + n.n2 * 30) / 128, (y + n.n3 * 26) / 84, 41, .85); e2, i2, h2, v2 = o_da((x + n.n4 * 6 + 40 * id_) / 58, (y + 30 * id_) / 34, 45, .85)
    s = .30 + (id_ - .5) * .26 - hy * .42 + np.where(hx + hy * .4 + n.n4 * .1 > .02, .08, -.07) + (i2 - .5) * .10 - v2 * .10 + n.n4 * .12 + n.n1 * .2; s -= np.clip((ngoai - 120) / 1500, 0, .10); n.to(KHOI, s.clip(0, .99), T); n.px[T & (e < .07)] = KHOI[0]; n.px[T & (e2 < .035) & (e > .12) & (i2 > .45)] = KHOI[0]; q = T & (e >= .07) & (e < .12) & (hy < -.05); n.px[q] = np.minimum(255, n.px[q] * 1.35).astype(np.uint8)
    song = np.full((H, W), 1e9, np.float32)
    for P in SONG_NGAM:
        for i, ((a, b), (c, d)) in enumerate(zip(P, P[1:])): dx, dy = c - a, (d - b) * 1.7; hep = lambda k: 46 if k in (0, len(P) - 1) and 0 < P[k][0] < W - 60 else 0; h0, h1 = hep(i), hep(i + 1); t_ = np.clip(((x - a) * dx + (y - b) * 1.7 * dy) / (dx * dx + dy * dy + 1e-6), 0, 1); song = np.minimum(song, np.hypot(x - a - t_ * dx, (y - b) * 1.7 - t_ * dy) + h0 * (1 - t_) + h1 * t_)
    song = song - 50 + n.n3 * 46 + n.n2 * 40 + (id_ - .5) * 24; NN = ramp('#0b1722', '#102637', '#183b50', '#275668', '#4d8794'); m = T & (song < 0) & (xa(F | V, 60) > 12); n.px[T & (song >= 0) & (song < 9)] = KHOI[4]; n.to(NN, (.34 + n.n3 * .5 + n.n1 * .3 + np.clip(-song / 90, 0, .25)).clip(0, .75), m); n.px[m & (song > -4)] = NN[4]; n.px[m & (np.abs((y + n.n2 * 60) % 19 - 3) < 1.1) & (n.n3 > .05)] = NN[4]
    q = np.random.default_rng(31); im = Image.fromarray(n.px); d = ImageDraw.Draw(im); L = Image.new('L', (W, H)); dl = ImageDraw.Draw(L)
    for X0, Y0, dai, ng in MACH_NGOAI:
        P = [(X0, Y0)]
        while P[-1][0] < X0 + dai: P.append((P[-1][0] + q.uniform(14, 36), P[-1][1] + ng * 25 + q.uniform(-18, 18)))
        nh = [[a, (a[0] + q.uniform(-20, 24), a[1] + q.choice((-1, 1)) * q.uniform(20, 46))] for a in P[1:-1:2]]
        for w, c in ((9, '#0c1c34'), (4, '#2f79cc'), (2, '#86d0fb')):
            for l in [P] + nh: d.line(l, fill=c, width=w, joint='curve')
        for l in [P] + nh: dl.line(l, fill=255, width=80)
    n.px = np.where((T & (song > 6))[..., None], np.array(im), n.px); h = np.asarray(L.resize((W // 8, H // 8)).resize((W, H), Image.BICUBIC), np.float32) / 255; tron_mau(n.px, T, '#3f8fe0', h * .16)
    for i in range(150):
        a, b = int(q.uniform(60, W - 60)), int(q.uniform(90, H - 20)); w = int(q.uniform(38, 66)); g, (gx, gy) = mang_da(w, int(w * q.uniform(1.4, 2.0)), i); x0, y0 = a - w // 2 - 6, b - g.height
        if y0 > 0 and T[y0:b + 6, x0:x0 + w + 12].all() and song[b, a] > 12: q_ = np.array(g); q_[..., :3] = (q_[..., :3] * .58).astype(np.uint8); n.dan_(Image.fromarray(q_), int(a - gx), int(b - gy))
    # viền sáng mỏng quanh miệng phòng, rồi nét tối
    q = T & (xa(F | V, 24) < 9); n.px[q] = (n.px[q] * .4 + np.array(rgb('#6a655a')) * .6).astype(np.uint8); q = T & dilate(dilate(~T)); n.px[q] = (12, 11, 13)
    # rêu, nắng trên vách và đá ở cửa hang
    m = (V | T) & (nang + n.n3 * .8 + n.n2 * .6 > .62); k = np.clip(nang * .55, 0, .5) * np.where(T, .30, 1); tron_mau(n.px, V | T, '#d8bd84', k * (n.n3 * .8 + .7).clip(0, 1)); q = m & (n.n3 + n.n4 * .7 > .05) & ((V & (t > .72)) | (T & (xa(F | V, 60) < 22 + n.n3 * 70))); n.to(REU, .34 + n.n3 * .7 + n.n4 * .5, q)
    ven = F & (nang + n.n2 * .8 > .30) & (trong < 58 + n.n3 * 120) & (n.n4 + n.n3 > -.12); n.to(REU, .46 + n.n3 * .6 + n.n4 * .5, ven)
    # ---- phiến lót đường, sỏi, cỏ cửa hang
    for i in range(78):
        s = r.uniform(0, 1); a, b = 60 + s * 640 + r.normal(0, 60), 1985 - s * 330 + r.normal(0, 34)
        if 0 <= int(b) < H and F[int(b), int(a)] and trong[int(b), int(a)] > 60: n.phien(a, b, r.uniform(20, 34), r.uniform(9, 14), i)
    co = ven & (trong > 14); so = [da_tang(int(q), i)[0] for i, q in enumerate((12, 15, 18, 22, 28))]; C = [co_bui(i, 1) for i in range(8)]; yy, xx = np.nonzero(co[::3, ::3]); ds = [(yy[i] * 3, xx[i] * 3, C[int(r.integers(8))], 15, 23) for i in r.permutation(len(yy))[:190]]
    yy, xx = np.nonzero((F & (trong > 16) & ((trong < 90) | (n.n2 > .2)) & (np.hypot(u - BE_LO[0], v - BE_LO[1]) > R_BE + 14) & (np.hypot(u - HO[0], v - HO[1]) > R_HO + 34))[::3, ::3]); ds += [(yy[i] * 3, xx[i] * 3, so[int(5 * r.uniform() ** 1.7)], 8, 8) for i in r.permutation(len(yy))[:430]]
    for b, a, g, gx, gy in sorted(ds, key=lambda q: q[0]): n.dan_(g, int(a - gx), int(b - gy))
    chan = ~F | (trong < 12) | (np.hypot(u - HO[0], v - HO[1]) < R_HO + 8)
    for k, X, Y in ((ray_mo(), 1600, 1104), (bac_ham(), 2120, 1770)): m, (gx, gy) = k.bong(); X0, Y0 = X - gx, Y - gy; h, w = m.shape; q = n.px[Y0:Y0 + h, X0:X0 + w]; q[m[:q.shape[0], :q.shape[1]]] = (q[m[:q.shape[0], :q.shape[1]]] * .62).astype(np.uint8); n.dan_(k.ve(), X - k.ox, Y - k.oy)
    # vết nứt lớn trên vách ngách tối
    im = Image.fromarray(n.px); d = ImageDraw.Draw(im); P = [(2322, 296), (2350, 340), (2330, 372), (2366, 412), (2350, 448), (2372, 478)]
    for w, c in ((17, '#4a443c'), (12, '#08080a')): d.line(P, fill=c, width=w, joint='curve')
    for a, b in (((2350, 340), (2392, 330)), ((2330, 372), (2296, 392)), ((2366, 412), (2410, 420)), ((2350, 448), (2322, 470))): d.line([a, b], fill='#08080a', width=6)
    n.px = np.array(im)
    # ---- thêm 28/12/2026: mạch linh thạch chạy trong vách (MACH), suối ngầm ứa từ khe vách cắt ngang lối tắt (SUOI)
    im = Image.fromarray(n.px); d = ImageDraw.Draw(im); q = np.random.default_rng(12); L = Image.new('L', (W, H)); dl = ImageDraw.Draw(L)
    for X0, Y0, dai, ng in MACH:
        P = [(X0, Y0)]
        while P[-1][0] < X0 + dai: P.append((P[-1][0] + q.uniform(16, 34), P[-1][1] + ng * 25 + q.uniform(-15, 15)))
        nhanh = [[a, (a[0] + q.uniform(-22, 22), a[1] + q.choice((-1, 1)) * q.uniform(22, 44))] for a in P[1:-1:2]]
        for w, c in ((11, '#10203c'), (6, '#2f79cc'), (3, '#86d0fb')):
            for l in [P] + nhanh: d.line(l, fill=c, width=w, joint='curve')
        for l in [P] + nhanh: dl.line(l, fill=255, width=70)
    n.px = np.where(V[..., None], np.array(im), n.px); h = np.asarray(L.resize((W // 8, H // 8)).resize((W, H), Image.BICUBIC), np.float32) / 255; tron_mau(n.px, V, '#3f8fe0', h * .16)
    for X0, Y0, dai, ng in MACH:
        for i in range(max(2, dai // 70)):
            a, b = X0 + dai * (i + .5) / max(2, dai // 70), Y0 + ng * dai * (i + .5) / max(2, dai // 70); a, b = a + q.uniform(-14, 14), b + q.uniform(4, 20); g, (gx, gy) = linh_thach(int(q.uniform(15, 25)), i)
            if V[int(b), int(a)]: n.dan_(g, int(a - gx), int(b - gy))
    s = np.full((H, W), 1e9, np.float32)
    for (a, b), (c, e) in zip(SUOI, SUOI[1:]): dx, dy = c - a, (e - b) * 1.7; t = np.clip(((x - a) * dx + (y - b) * 1.7 * dy) / (dx * dx + dy * dy), 0, 1); s = np.minimum(s, np.hypot(x - a - t * dx, (y - b) * 1.7 - t * dy))
    s = s - 34 + n.n3 * 20 + n.n2 * 14; m = F & (s < 0); b = F & (s >= 0) & (s < 10); n.to(DABO, .50 + n.n3 * .8 + n.n4 * .7, b); n.to(NUOC, .52 + n.n3 * .5 + np.clip(s / 40, -1, 0) * .2, m); n.px[m & (s > -4)] = NUOC[5]; n.toi(m & (s <= -4) & (s > -10), .7)
    (a, b), h = SUOI[0], 104; m = V & (np.abs(x - a - n.n3 * 10) < 15 - (b - y) * .05) & (y > b - h) & (y < b + 14); n.to(NUOC, .62 + np.sin(x * .9 + n.n2 * 9) * .22, m); q_ = V & (np.hypot(x - a, (y - b + h) * 1.4) < 24 + n.n4 * 10); n.px[q_] = (14, 16, 20)
    for i, (a, b) in enumerate(((1412, 1786), (1452, 1794), (1494, 1788), (1536, 1794))): n.phien(a, b, 23, 12, 90 + i)
    n.luu(); np.savez('ra/nhieu.npz', n3=n.n3, n4=n.n4); o = np.where(chan[4::8, 4::8], '#', '.'); json.dump(dict(o=[''.join(h) for h in o]), open('ra/o.json', 'w')); Image.fromarray(n.px).resize((1920, 1080), 1).save('/tmp/cheo/h.png')
