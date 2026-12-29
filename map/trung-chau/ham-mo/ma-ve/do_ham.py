"""Đồ vật khu thử Hầm mỏ. Khác Hang linh thạch: mọi thứ dựng khối ba chiều nên đổi máy nhìn thì mặt trên, mặt bên đổi theo thật."""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../lang/ma-ve', '../../ruong-bac-thang/ma-ve', '../../hang-linh-thach/ma-ve')]
from do_hang import *
from nha_cheo import bao_tai, TRANH as _T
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


def ray_ham():
    """Đường ray chạy suốt theo v, một nhánh cụt rẽ theo u. Gốc ở chỗ rẽ."""
    k = Khoi(2100, 1400 if GOC["thang"] else 1300, 1050, 780 if GOC["thang"] else 640); g, t = vl('van', GO_CU, .46, p=9), vl('phang', ramp('#33353d', '#50545f', '#757a87', '#a0a6b2', '#d3d8de'), .56, nhieu=.2)
    for v in range(-790, 600, 36):
        if v % 252: k.hop(-34, v - 6, 0, 34, v + 6, 4, g)
    for u in range(58, 330, 36): k.hop(u - 6, -34, 0, u + 6, 34, 4, g)
    for e in (-19, 19): k.hop(e - 3, -800, 4, e + 3, 610, 9, t); k.hop(20, e - 3, 4, 340, e + 3, 9, t)
    k.hop(340, -36, 0, 352, 36, 26, g); return k


def ong_thong(L=300):
    """Ống thông gió: máng gỗ ghép đai sắt chạy theo u trên giá đỡ, đầu ống loe ra."""
    k = Khoi(L * 2 + 200, L + 420, L + 60, 250); g, s, c = vl('van', GO_CU, .56, p=11), vl('phang', SAT, .55), vl('go', GO, .5, doc=1)
    for u in range(-L + 26, L, 118): k.hop(u - 5, -16, 0, u + 5, -6, 104, c); k.hop(u - 5, 16, 0, u + 5, 26, 104, c); k.thanh((u, -18, 100), (u, 28, 100), 9, 8, vl('go', GO, .55))
    k.hop(-L, -12, 108, L, 24, 146, g)
    for u in range(-L + 40, L, 96): k.hop(u - 4, -13, 107, u + 4, 25.5, 147.5, s)
    i = k.moi(); k.luoi([[(L, 24, 108), (L, 24, 146), (L, -12, 146)], [(L + 26, 34, 100), (L + 26, 34, 158), (L + 26, -22, 158)]], [[(0, 0), (38, 0), (74, 0)], [(0, 26), (58, 26), (114, 26)]], g, i); k.tam((L + 26, -22, 100), (0, 56, 0), (0, 0, 58), vl('phang', ramp('#0d0a0c', '#1b1516', '#2a2020'), .5))
    k.sat = [hv(u - 7, -16, u + 7, 26) for u in range(-L + 26, L, 118)]; k.xep = [hv(-L, -16, L, 26)]; return k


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
    """Di hài thợ mỏ ngồi tựa, áo rách, bên cạnh là cuốn sổ và chiếc đèn tắt."""
    k = Khoi(260, 230, 120, 140); x, a = vl('phang', XUONG, .60, nhieu=.2), vl('vai', VAI['xanh'], .42); toi = vl('phang', GOTOI, .1)
    def cau(u, v, z, r, m, dep=1.):
        P = np.linspace(-1.5, 1.5, 8); B = np.linspace(0, math.tau, 15); k.luoi([[(u + math.cos(p) * math.cos(b) * r, v + math.cos(p) * math.sin(b) * r, z + math.sin(p) * r * dep) for b in B] for p in P], [[(b * r, p * r) for b in B] for p in P], m, k.moi())
    k.luoi([[(-22, -20, 0), (22, -20, 0)], [(-19, -12, 46), (19, -12, 46)]], [[(0, 0), (44, 0)], [(0, 46), (38, 46)]], a, k.moi())                    # lưng áo
    for i, z in enumerate((40, 32, 24, 16)): w = 17 - i * 2; [k.thanh((s * w, -8, z), (s * 3, 5, z - 3), 4, 4, x) for s in (-1, 1)]
    k.thanh((0, 4, 10), (0, 4, 42), 5, 5, x); k.hop(-19, -14, 40, 19, 0, 47, a); cau(2, -2, 60, 13, x, 1.05); k.hop(-4, 8, 50, 9, 12, 55, x)
    for u, v in ((6, 10), (-3, 11)): k.hop(u - 2.6, v - 1, 58, u + 2.6, v + 1.5, 64, toi)
    for s, u2 in ((-1, -26), (1, 34)): k.thanh((s * 9, 0, 6), (s * 14, 32, 16), 6, 6, x); k.thanh((s * 14, 32, 16), (u2 * .8, 58, 2), 6, 5, x); k.hop(u2 * .8 - 4, 56, 0, u2 * .8 + 4, 68, 6, x)
    k.thanh((-18, -4, 42), (-32, 12, 14), 5, 5, x); k.thanh((-32, 12, 14), (-20, 34, 3), 5, 4, x); k.thanh((18, -4, 42), (32, 14, 12), 5, 5, x)
    k.hop(-46, 26, 0, -28, 40, 5, vl('phang', VAI['kem'], .7), rieng=True); k.hop(-46, 26, 5, -28, 40, 7, vl('vai', VAI['cam'], .5)); k.tru(50, 8, 0, 22, 11, vl('phang', SAT, .45)); k.sat = [hv(-24, -20, 26, 20)]; return k


def lua_do(n=8, w=60, h=92, sd=4):
    """Tám khung ngọn lửa đỏ nối vòng, chân lửa ở đáy ảnh."""
    y, x = np.mgrid[:h, :w].astype(np.float32); X = (x - w / 2 + .5) / (w * .42); T = (h - 6 - y) / (h - 12); ra = Image.new('RGBA', (w * n, h)); PH = np.random.default_rng(sd).uniform(0, 6.28, 9)
    for i in range(n):
        p = i / n * math.tau; d = np.zeros((h, w), np.float32)
        for j, (a, b, c) in enumerate(((-.52, .56, .36), (.02, 1.0, .46), (.54, .66, .36))): g = a + .13 * np.sin(T * 5 - p * (1 + j % 2) + PH[j]) * T * 1.5; cao = b * (1 + .15 * math.sin(p * (1 + j % 3) + PH[j + 4])); d = np.maximum(d, np.clip(1 - T / cao, 0, 1) ** .62 - np.abs(X - g) / c * .60)
        for j in range(3): t = (i / n + PH[j] / 6.28) % 1; gx, gy = math.sin(PH[j + 3] + t * 5) * .5, .55 + t * .42; d = np.maximum(d, (.5 - np.hypot((X - gx) * 2.4, (T - gy) * 7)) * (1 - t))   # tàn lửa đứt khỏi ngọn
        d *= (T > -.05 * np.sqrt(np.clip(1 - X * X, 0, 1))) * (np.abs(X) < 1.1); a = np.zeros((h, w, 4), np.uint8)
        for m, c in ((.03, '#7c1a14'), (.09, '#cf3b18'), (.20, '#ff7f22'), (.36, '#ffc648'), (.56, '#fff3bf')): a[d > m] = (*rgb(c), 255)
        a = np.repeat(np.repeat(a[::2, ::2], 2, 0), 2, 1)[:h, :w]; ra.paste(Image.fromarray(a), (i * w, 0))
    return ra
def lua_tam():
    """Ba cỡ lửa trong một tấm: [rộng, cao, y]."""
    C = [(28, 44, 0), (44, 74, 45), (64, 112, 120)]; t = Image.new('RGBA', (64 * 8, 232))
    for i, (w, h, y) in enumerate(C): t.paste(lua_do(8, w, h, 4 + i), (0, y))
    return t


if __name__ == '__main__':
    ds = [da_khoi(60, 44, 58, 1), da_khoi(34, 40, 36, 2), dong_rom(), vai_phoi(), coc_go(), rao_go(), di_hai(), ong_thong(150)]; W_ = 1500; S = Image.new('RGBA', (W_, 1100), '#6d6255'); x = y = hh = 0
    for k in ds:
        im = k.ve()
        if x + im.width > W_: x, y, hh = 0, y + hh, 0
        S.alpha_composite(im, (x, y)); x += im.width; hh = max(hh, im.height)
    S.alpha_composite(lua_tam(), (900, 800)); S.save(sys.argv[-1])
