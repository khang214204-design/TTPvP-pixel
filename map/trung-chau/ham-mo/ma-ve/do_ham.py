"""Đồ vật khu thử Hầm mỏ. Khác Hang linh thạch: mọi thứ dựng khối ba chiều nên đổi máy nhìn thì mặt trên, mặt bên đổi theo thật."""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../lang/ma-ve', '../../ruong-bac-thang/ma-ve', '../../hang-linh-thach/ma-ve')]
from do_hang import *
from nha_cheo import bao_tai, TRANH as _T
from nha_lang import NUOC_
DA_H = ramp('#201d1f', '#353132', '#4b4643', '#635c54', '#7d7466', '#988d79', '#b3a78d'); XUONG = ramp('#5c4f44', '#8c7c68', '#b9a88a', '#dccdaa', '#f2e8cc'); GO_CU = ramp('#2a1c1c', '#452e28', '#614333', '#7e5a40', '#9b7450', '#b89265')
ROM = ramp('#4a3420', '#72532c', '#9c763a', '#c39a4c', '#e2bf6a', '#f5e09a')


def da_khoi(a, b, c, sd=0):
    """Tảng đá nhiều mặt vát: nửa dài a theo u, nửa rộng b theo v, cao c."""
    q = np.random.default_rng(sd); n = 9; w = int((a + b) * 2 + 90); k = Khoi(w, int(a + b + c + 130), w // 2, int((a + b) / 2 + c + 60)); A = np.linspace(0, math.tau, n + 1)[:-1] + q.uniform(-.2, .2, n); m = vl('vua', DA_H, .50, nep=.035); V = []
    for t, r in ((0, 1.), (.46, .97), (.84, .74), (1., .40)): V.append([(math.cos(g) * a * r * j, math.sin(g) * b * r * j, c * t * h) for g, j, h in zip(A, q.uniform(.86, 1.05, n), q.uniform(.86, 1.08, n))])
    dinh = (q.uniform(-.15, .15) * a, q.uniform(-.15, .15) * b, c * 1.04); i = k.moi()
    for j in range(n):
        e = (j + 1) % n
        for p, r in zip(V, V[1:]): s = float(q.uniform(-.09, .09)); g = k._g(m, i); st = lambda P: (P[0] + P[1], P[2]); k._tg(p[j], p[e], r[e], st(p[j]), st(p[e]), st(r[e]), g, s); k._tg(p[j], r[e], r[j], st(p[j]), st(r[e]), st(r[j]), g, s + .03)
        g = k._g(m, i); f = lambda P: (P[0], P[1]); k._tg(V[-1][j], V[-1][e], dinh, f(V[-1][j]), f(V[-1][e]), f(dinh), g, .10)
    k.sat = [[(x * .92, y * .92) for x, y, _ in V[0]]]; return k


# Đồ theo tiên hiệp (Khang 29/12/2026: bỏ chi tiết không phải tiên hiệp): gỗ, tre, gốm, đá, dây mây; không sắt kiểu công nghiệp, không thùng đai sắt.
TRE_ = ramp('#4a3f22', '#6b6030', '#8f8544', '#b0a65c', '#cdc47e', '#e6dfa8'); TRE_K = ramp('#5a4228', '#7d5f36', '#a5834a', '#c8a664', '#e2c686'); MAY = ramp('#5c4426', '#866638', '#ae8a50', '#d0ae70'); GOM_N = ramp('#3a2622', '#573a2e', '#7a523a', '#9c6e4a', '#c0915f', '#dcb584'); PHU = ramp('#b98a2c', '#dcae42', '#f0cc64', '#f8e298')


def bo(k, u0, v0, z, u1, v1, n=3):
    """Mấy vòng dây mây buộc quanh cột, xà."""
    for i in range(n): k.hop(u0 - 1.5, v0 - 1.5, z + i * 4, u1 + 1.5, v1 + 1.5, z + i * 4 + 3, vl('phang', MAY, .56 + .08 * (i % 2), nhieu=.3))


def la_phu(k, u, v, z, w=15, h=34):
    """Lá phù vàng dán mặt trước cột."""
    k.tam((u - w / 2, v, z), (w, 0, 0), (0, 0, h), vl('phang', PHU, .62, nhieu=.2)); m = vl('phang', ramp('#7a1a16', '#a82a20', '#c23c2c'), .5)
    for a, b, c, d in ((-5, -3, 29, 31), (-1, 1, 29, 31), (3, 5, 29, 31), (-5, 5, 24, 26), (-5, -3, 12, 24), (3, 5, 12, 24), (-3, 3, 18, 20), (-5, 5, 11, 13), (-1, 1, 3, 11)): k.tam((u + a, v + .6, z + c), (b - a, 0, 0), (0, 0, d - c), m)


def loi_van():
    """Lối ván gỗ lát ngang cho xe bánh gỗ, chạy suốt theo v, một nhánh cụt rẽ theo u. Gốc ở chỗ rẽ."""
    k = Khoi(2100, 1400 if GOC["thang"] else 1300, 1050, 780 if GOC["thang"] else 640); q = np.random.default_rng(5)
    def van(i, doc):
        a, b = 40 + q.uniform(-5, 6), 40 + q.uniform(-5, 6); m = vl('go', GO_CU, float(q.uniform(.40, .56))); e = q.uniform(-1.2, 1.2)
        if q.uniform() < .06: a *= q.uniform(.1, .5)        # ván gãy
        k.hop(-a, i - 8.4 + e, 0, b, i + 8.4 + e, 4, m) if doc else k.hop(i - 8.4 + e, -a, 0, i + 8.4 + e, b, 4, m)
    for v in range(-790, 610, 19):
        if q.uniform() > .035: van(v, True)
    for u in range(56, 340, 19):
        if q.uniform() > .035: van(u, False)
    return k


def banh_go(k, u, v, r, ra):
    """Bánh xe gỗ nan hoa, mặt bánh quay về u. ra: 1 hay -1, phía ngoài."""
    A = np.linspace(0, math.tau, 25); g = vl('go', GO, .50); i = k.moi(); f = u + ra * 4; c = lambda a, e, x: (x, v + math.cos(a) * e, r + math.sin(a) * e)
    k.luoi([[c(a, e, f) for a in A] for e in (r - 6, r)], [[(a * r, e) for a in A] for e in (0, 6)], g, i); k.luoi([[c(a, r, x) for a in A] for x in (u - 4, u + 4)], [[(a * r, x) for a in A] for x in (0, 8)], vl('go', GO, .40), i); k.luoi([[c(a, r - 6, x) for a in A] for x in (u - 4, u + 4)], [[(a * r, x) for a in A] for x in (0, 8)], vl('go', GO, .28), i)
    for j in range(4): a = j * math.pi / 4 + .2; w = (math.cos(a + 1.57) * 2.2, math.sin(a + 1.57) * 2.2); P = [(f - ra, v + math.cos(a) * e * (r - 5) + s * w[0], r + math.sin(a) * e * (r - 5) + s * w[1]) for e in (-1, 1) for s in (-1, 1)]; k.luoi([P[:2], P[2:]], [[(0, 0), (4, 0)], [(0, 2 * r), (4, 2 * r)]], vl('go', GO, .58), k.moi())
    k.moi(); B = np.linspace(0, math.tau, 13); k.luoi([[(f + ra * 3, v + math.cos(a) * e, r + math.sin(a) * e) for a in B] for e in (0, 6)], [[(a * 5, e) for a in B] for e in (0, 6)], vl('phang', GO, .74))


def xe_go():
    """Xe gỗ hai bánh chở linh thạch, càng xe chống xuống ván, chạy theo v."""
    k = Khoi(360, 320, 180, 220); go, den = vl('van', GO, .50, p=11), vl('go', GO, .42)
    for s in (-1, 1): banh_go(k, s * 35, -6, 25, s)
    k.thanh((-36, -6, 22), (36, -6, 22), 6, 6, den); a, b, c, d = 26, 52, 31, 60
    for s in (-1, 1): k.thanh((s * 22, -50, 30), (s * 19, 94, 20), 6, 6, vl('go', GO, .60)); k.thanh((s * 21, 56, 0), (s * 21, 56, 24), 5, 5, den)
    k.thanh((-22, 90, 20), (22, 90, 20), 5, 6, vl('go', GO, .66)); k.hop(-a, -b, 30, a, b, 36, den)
    k.luoi([[(-a, b, 36), (a, b, 36)], [(-c, d, 78), (c, d, 78)]], [[(0, 0), (2 * a, 0)], [(0, 44), (2 * c, 44)]], go, k.moi()); k.luoi([[(-a, -b, 36), (-a, b, 36)], [(-c, -d, 78), (-c, d, 78)]], [[(0, 0), (2 * b, 0)], [(0, 44), (2 * d, 44)]], go, k.moi()); k.luoi([[(a, -b, 36), (a, b, 36)], [(c, -d, 78), (c, d, 78)]], [[(0, 0), (2 * b, 0)], [(0, 44), (2 * d, 44)]], go, k.moi())
    k.tam((-c, -d, 71), (2 * c, 0, 0), (0, 2 * d, 0), vl('phang', ramp('#15223c', '#1d3256', '#27466f'), .5))
    for p, q in (((-c, d, 75), (c, d, 75)), ((c, -d, 75), (c, d, 75)), ((-c, -d, 75), (c, -d, 75)), ((-c, -d, 75), (-c, d, 75))): k.thanh(p, q, 7, 7, vl('go', GO, .66))
    for u, v in ((-a, b), (a, b), (a, -b), (-a, -b)): k.thanh((u * 1.02, v * 1.02, 32), (u * 1.24, v * 1.17, 86), 6, 6, vl('go', GO, .56))
    for j, (u, v, c_) in enumerate(((-14, -34, 26), (12, -20, 30), (-10, 0, 33), (13, 16, 27), (-8, 32, 28))): im, (gx, gy) = linh_thach(c_, j + 3); k.dan(im, (u, v, 73), (gx / im.width, gy / im.height), 30)
    k.sat = [hv(-34, -66, 34, 66)]; return k


def khung_go(L=120, cao=206, phu=1):
    """Khung gỗ chống hầm bắc ngang lối đi theo u: cột, xà, thanh chống; buộc dây mây, chốt gỗ, dán phù trấn hầm."""
    k = Khoi(int(L * 2 + 160), int(cao + L + 160)); k.oy = k.h - int(L / 2 + 50); m, n = vl('go', GO, .50, doc=1), vl('go', GO, .54)
    for s in (-1, 1):
        u = s * L; k.hop(u - 13, -13, 0, u + 13, 13, cao, m); k.thanh((u - s * 10, 0, cao - 58), (u - s * 56, 0, cao - 6), 11, 11, n); k.thanh((u, 52, 0), (u, 14, 74), 13, 12, n); bo(k, u - 13, -13, cao - 76, u + 13, 13); bo(k, u - 13, -13, 88, u + 13, 13, 2)
    k.hop(-L - 34, -17, cao, L + 34, 17, cao + 28, vl('go', GO, .54))
    for s in (-1, 1): bo(k, s * L - 19, -17, cao - 1, s * L - 13, 17, 1); k.hop(s * (L + 14) - 4, 17, cao + 10, s * (L + 14) + 4, 20, cao + 18, vl('phang', GO, .78)); [k.hop(s * L + e - 2, -18.5, cao - 1, s * L + e + 2, 18.5, cao + 29.5, vl('phang', MAY, .6, nhieu=.3)) for e in (-7, -1.5, 4)]
    if phu: la_phu(k, -L, 13.6, 150 - 48); la_phu(k, L, 13.6, 150 - 48)
    k.sat = [hv(-L - 14, -14, -L + 14, 14), hv(L - 14, -14, L + 14, 14)]; k.xep = [hv(-L - 34, -17, L + 34, 17)]; return k


def ong_thong(L=300):
    """Ống thông gió: ba thân linh trúc bó dây mây chạy theo u trên giá gỗ, giữa có van đá khắc trận văn."""
    k = Khoi(L * 2 + 200, L + 420, L + 60, 250); c, t = vl('go', GO, .5, doc=1), vl('go', TRE_, .50); A = np.linspace(0, math.tau, 17); r = 13
    for u in range(-L + 26, L, 118): k.hop(u - 5, -16, 0, u + 5, -6, 104, c); k.hop(u - 5, 16, 0, u + 5, 26, 104, c); k.thanh((u, -20, 100), (u, 30, 100), 9, 8, vl('go', GO, .55))
    toi = vl('phang', ramp('#0d0a0c', '#1b1516', '#2a2020'), .4)
    for v, z in ((-8, 121), (18, 121), (5, 143)):
        i = k.moi(); T = [x for u in range(-L, L, 62) for x in (u, u + 2, u + 5, u + 7)] + [L + 14]; R = [r + (2.4 if j % 4 in (1, 2) else 0) for j in range(len(T))]
        k.luoi([[(u, v + math.cos(a) * e, z + math.sin(a) * e) for a in A] for u, e in zip(T, R)], [[(u, a * r) for a in A] for u in T], t, i)
        for e, m in ((r, vl('phang', TRE_, .84)), (r - 4, toi)): k.luoi([[(L + 14 + r / e, v, z)] * 17, [(L + 14 + r / e, v + math.cos(a) * e, z + math.sin(a) * e) for a in A]], [[(0, 0)] * 17, [(math.cos(a) * e, math.sin(a) * e) for a in A]], m, k.moi())
    for u in range(-L + 40, L, 118): [k.hop(u + e, -23, 107, u + e + 3.4, 33, 158, vl('phang', MAY, .56, nhieu=.3)) for e in (0, 5)] if abs(u) > 24 else None
    k.hop(-17, -25, 105, 17, 35, 158, vl('vua', DA_H, .60, nep=.03)); g = vl('phang', ramp('#2f7f9c', '#58b8d4', '#a6ecfa'), .6)
    for e, w in ((13, 2.2), (7, 2)): k.luoi([[(math.cos(a) * q, 35.6, 131 + math.sin(a) * q) for a in A] for q in (e - w, e)], [[(a * q, q) for a in A] for q in (e - w, e)], g, k.moi())
    for j in range(8): a = j * math.pi / 4; k.tam((math.cos(a) * 9.5 - 1, 35.6, 130 + math.sin(a) * 9.5), (2, 0, 0), (0, 0, 2), g)
    k.sat = [hv(u - 7, -16, u + 7, 26) for u in range(-L + 26, L, 118)]; k.xep = [hv(-L, -16, L, 26)]; return k


def hom_sot(kieu=0):
    """Đồ chứa: 0 hòm gỗ ghép mộng buộc dây, 1 sọt tre đựng quặng, 2 ba hòm chồng."""
    k = Khoi(220, 220, 110, 150)
    def hom(u, v, z, r, h):
        k.hop(u - r, v - r, z + 3, u + r, v + r, z + h - 5, vl('go', GO, .50)); k.hop(u - r - 2.5, v - r - 2.5, z + h - 5, u + r + 2.5, v + r + 2.5, z + h, vl('go', GO, .62)); mg = vl('phang', GO, .30)
        for s in (-1, 1): k.hop(u + s * (r - 5) - 4, v - r, z, u + s * (r - 5) + 4, v + r, z + 3, vl('go', GO, .36)); [k.tam((u + s * (r - 3) - 3, v + r + .5, z + 6 + e * 8), (6, 0, 0), (0, 0, 4), mg) for e in range(int((h - 12) / 8))]
        d = vl('phang', MAY, .62, nhieu=.3); k.hop(u - 2, v - r - 3.4, z + 2, u + 2, v + r + 3.4, z + h + 1.4, d); k.hop(u - 6, v - 3, z + h + 1, u + 6, v + 3, z + h + 5, d)
    def sot(u, v):
        n = vl('gach', TRE_K, .56, h=7, l=11); f = lambda t: .80 + .24 * t; k.tru(u, v, 0, 42, 27, n, f, nap=vl('phang', ramp('#1b2030', '#26304a', '#344565'), .4)); [k.tru(u, v, z, z + 4, 27 * f(z / 42) + 2, vl('phang', TRE_K, .72, nhieu=.4), nap=vl('phang', ramp('#1b2030', '#26304a', '#344565'), .4)) for z in (0, 20, 39)]
        for j, (a, b, c) in enumerate(((-7, -5, 13), (7, -2, 15), (0, 6, 12))): im, (gx, gy) = linh_thach(c, j + 8); k.dan(im, (u + a, v + b, 41), (gx / im.width, gy / im.height), 20)
    if kieu == 0: hom(0, 0, 0, 24, 36)
    if kieu == 1: sot(0, 0)
    if kieu == 2: hom(-27, 0, 0, 23, 34); hom(27, 4, 0, 23, 34); hom(-4, -2, 34, 20, 30)
    R = 24 if kieu < 2 else 50; k.sat = [hv(-R, -24, R, 28)]; return k


def lu_nuoc():
    """Lu gốm nâu đựng nước, miệng rộng, có quai buộc dây."""
    k = Khoi(180, 180, 90, 130); f = lambda t: .66 + .50 * math.sin(math.pi * (.10 + t * .76)); k.tru(0, 0, 0, 50, 29, vl('phang', GOM_N, .54, nhieu=.3), f, nap=NUOC_); k.tru(0, 0, 47, 53, 29 * f(1) + 3, vl('phang', GOM_N, .74), nap=NUOC_); k.tru(0, 0, 33, 36, 29 * f(.68) + 1.6, vl('phang', MAY, .6, nhieu=.4), nap=NUOC_)
    k.sat = [hv(-22, -20, 22, 22)]; return k


def ban_tho():
    """Bàn gỗ thấp của thợ mỏ: hồ lô, bát gốm, đèn dầu."""
    k = Khoi(240, 220, 120, 150); g = vl('go', GO, .46, doc=1); a, b = 40, 30
    for u in (-a + 6, a - 6):
        for v in (-b + 6, b - 6): k.hop(u - 4, v - 4, 0, u + 4, v + 4, 38, g)
    k.hop(-a, -b, 38, a, b, 45, vl('van', GO, .58, p=12)); h = vl('phang', ramp('#7a4a22', '#a86c30', '#cf9444', '#ecc070'), .56)
    k.tru(-20, -4, 45, 63, 13, h, lambda t: .5 + .6 * math.sin(math.pi * (.12 + t * .8))); k.tru(-20, -4, 61, 73, 9, h, lambda t: .5 + .55 * math.sin(math.pi * (.1 + t * .85))); k.tru(-20, -4, 72, 77, 4, vl('phang', GO, .4)); k.tru(-20, -4, 60.5, 63.5, 9, vl('phang', ramp('#7a1a16', '#a82a20', '#d2503c'), .6))
    k.tru(8, 10, 45, 52, 11, vl('phang', GOM_N, .62), lambda t: .6 + .4 * t, nap=vl('phang', GOM_N, .24)); k.tru(24, -8, 45, 50, 11, vl('phang', GOM_N, .5), nap=vl('phang', GOM_N, .3)); k.tru(24, -8, 50, 57, 3, vl('phang', ramp('#e88a2c', '#ffc84a', '#fff2b0'), .8), lambda t: 1.2 - t)
    k.sat = [hv(-a, -b, a, b)]; return k


def dong_rom(r=52, h=58, sd=0):
    """Đống rơm lót lán."""
    k = Khoi(int(r * 3 + 90), int(r * 2 + h + 90), None, None); k.oy = k.h - int(r + 26); q = np.random.default_rng(sd); m = vl('rom', ROM, .58, q=19); A = np.linspace(0, math.tau, 25); d = 1 + .07 * np.sin(A * 3 + sd) + .05 * np.sin(A * 5); T = np.linspace(0, 1, 7)
    k.luoi([[(math.cos(a) * r * e * (1 - t ** 2.2 * .86), math.sin(a) * r * e * (1 - t ** 2.2 * .86), h * t) for a, e in zip(A, d)] for t in T], [[(a * r, h * t) for a in A] for t in T], m); k.luoi([[(0, 0, h + 7)] * 25, [(math.cos(a) * r * e * .15, math.sin(a) * r * e * .15, h) for a, e in zip(A, d)]], [[(0, 0)] * 25, [(a * 8, 8) for a in A]], m)
    n = vl('phang', ROM, .78, nhieu=.2)
    for i in range(26): a, t = q.uniform(-.8, 2.6), q.uniform(.02, .7); e = r * (1 - t ** 2.2 * .86) * 1.02; u, v = math.cos(a) * e, math.sin(a) * e; l = q.uniform(8, 17); g = a + q.uniform(-.8, .8); k.thanh((u, v, h * t), (u + math.cos(g) * l, v + math.sin(g) * l, max(1, h * t - q.uniform(2, 12))), 2.4, 2, n)
    k.sat = [[(math.cos(a) * r * .9, math.sin(a) * r * .9) for a in A[:-1:2]]]; return k


def vai_phoi(mau='do'):
    """Sào phơi bạt và áo thợ."""
    k = Khoi(330, 330, 165, 230); g = vl('go', GO, .52, doc=1)
    for u in (-62, 62): k.hop(u - 5, -5, 0, u + 5, 5, 116, g); k.thanh((u, 26, 0), (u, 0, 52), 6, 6, g)
    k.thanh((-74, 0, 110), (74, 0, 110), 7, 7, vl('go', GO, .58))
    for a, b, c, d in ((-54, 2, 74, mau), (10, 54, 58, 'kem')):
        n = 8; i = k.moi(); m = vl('vai', VAI[d], .56); X = np.linspace(a, b, n); w = lambda j, t: 7 + 5 * math.sin(j * 1.7) * t; k.luoi([[(x, w(j, 0), 116) for j, x in enumerate(X)], [(x, w(j, .6), 116 - c * .55) for j, x in enumerate(X)], [(x, w(j, 1), 116 - c + 3 * math.sin(j * 2.1)) for j, x in enumerate(X)]], [[(x, c) for x in X], [(x, c * .45) for x in X], [(x, 0) for x in X]], m, i)
    k.sat = [hv(-70, -7, 70, 12)]; return k


def coc_go(n=(3, 2, 1), L=66):
    """Chồng cọc gỗ tròn chống hầm, nằm dọc theo u, thấy mặt cắt đầu cọc."""
    k = Khoi(340, 270, 170, 190); vo, dau = vl('go', GO, .50), vl('phang', ramp('#7a5434', '#a87a4a', '#cfa468', '#ecca90'), .62, nhieu=.5); r = 14; A = np.linspace(0, math.tau, 15); y = 0
    for t, c in enumerate(n):
        z = r + t * r * 1.74
        for j in range(c): v = (j - (c - 1) / 2) * r * 2.05; e = (t * 7 + j * 5) % 11 - 5; i = k.moi(); k.luoi([[(u, v + math.cos(a) * r, z + math.sin(a) * r) for a in A] for u in (-L + e, L + e)], [[(x, a * r) for a in A] for x in (0, 2 * L)], vo, i); i = k.moi(); k.luoi([[(L + e, v, z)] * 15, [(L + e, v + math.cos(a) * r, z + math.sin(a) * r) for a in A]], [[(0, 0)] * 15, [(math.cos(a) * r, math.sin(a) * r) for a in A]], dau, i); k.luoi([[(L + e + .6, v, z)] * 15, [(L + e + .6, v + math.cos(a) * r * .34, z + math.sin(a) * r * .34) for a in A]], [[(0, 0)] * 15] * 2, vl('phang', GO, .5), i)
    k.sat = [hv(-L - 4, -n[0] * r - 2, L + 5, n[0] * r + 2)]; return k


def rao_go(L=74):
    """Rào chắn hố bằng gỗ, chạy theo u."""
    k = Khoi(300, 230, 150, 160); g = vl('go', GO_CU, .56, doc=1)
    for u in (-L, 0, L): k.hop(u - 6, -6, 0, u + 6, 6, 70, g)
    for z in (22, 48): k.thanh((-L - 10, 8, z), (L + 10, 8, z + 3), 5, 11, vl('go', GO_CU, .60))
    k.sat = [hv(-L - 10, -7, L + 10, 12)]; return k


def di_hai():
    """Di hài thợ mỏ ngồi tựa, áo rách, bên cạnh là cuốn sổ và chiếc đèn dầu gốm đã tắt."""
    k = Khoi(260, 230, 120, 140); x, a = vl('phang', XUONG, .60, nhieu=.2), vl('vai', VAI['xanh'], .42); toi = vl('phang', GOTOI, .1)
    def cau(u, v, z, r, m, dep=1.):
        P = np.linspace(-1.5, 1.5, 8); B = np.linspace(0, math.tau, 15); k.luoi([[(u + math.cos(p) * math.cos(b) * r, v + math.cos(p) * math.sin(b) * r, z + math.sin(p) * r * dep) for b in B] for p in P], [[(b * r, p * r) for b in B] for p in P], m, k.moi())
    k.luoi([[(-22, -20, 0), (22, -20, 0)], [(-19, -12, 46), (19, -12, 46)]], [[(0, 0), (44, 0)], [(0, 46), (38, 46)]], a, k.moi())                    # lưng áo
    for i, z in enumerate((40, 32, 24, 16)): w = 17 - i * 2; [k.thanh((s * w, -8, z), (s * 3, 5, z - 3), 4, 4, x) for s in (-1, 1)]
    k.thanh((0, 4, 10), (0, 4, 42), 5, 5, x); k.hop(-19, -14, 40, 19, 0, 47, a); cau(2, -2, 60, 13, x, 1.05); k.hop(-4, 8, 50, 9, 12, 55, x)
    for u, v in ((6, 10), (-3, 11)): k.hop(u - 2.6, v - 1, 58, u + 2.6, v + 1.5, 64, toi)
    for s, u2 in ((-1, -26), (1, 34)): k.thanh((s * 9, 0, 6), (s * 14, 32, 16), 6, 6, x); k.thanh((s * 14, 32, 16), (u2 * .8, 58, 2), 6, 5, x); k.hop(u2 * .8 - 4, 56, 0, u2 * .8 + 4, 68, 6, x)
    k.thanh((-18, -4, 42), (-32, 12, 14), 5, 5, x); k.thanh((-32, 12, 14), (-20, 34, 3), 5, 4, x); k.thanh((18, -4, 42), (32, 14, 12), 5, 5, x)
    k.hop(-46, 26, 0, -28, 40, 5, vl('phang', VAI['kem'], .7), rieng=True); k.hop(-46, 26, 5, -28, 40, 7, vl('vai', VAI['cam'], .5)); k.tru(50, 8, 0, 9, 13, vl('phang', GOM_N, .52), lambda t: .6 + .4 * t, nap=vl('phang', GOM_N, .22)); k.sat = [hv(-24, -20, 26, 20)]; return k


if __name__ == '__main__':
    ds = [da_khoi(60, 44, 58, 1), da_khoi(34, 40, 36, 2), dong_rom(), vai_phoi(), coc_go(), rao_go(), di_hai(), ong_thong(150), xe_go(), khung_go(), hom_sot(0), hom_sot(1), hom_sot(2), lu_nuoc(), ban_tho()]; W_ = 1500; S = Image.new('RGBA', (W_, 1700), '#6d6255'); x = y = hh = 0
    for k in ds:
        im = k.ve()
        if x + im.width > W_: x, y, hh = 0, y + hh, 0
        S.alpha_composite(im, (x, y)); x += im.width; hh = max(hh, im.height)
    S.save(sys.argv[-1])
