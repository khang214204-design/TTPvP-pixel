"""Đồ vật khu Hang linh thạch: linh thạch, lò thuốc, xe mỏ, khung chống hầm, rương, nhũ đá, lửa xanh."""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../lang/ma-ve', '../../ruong-bac-thang/ma-ve')]
from nha_cheo import *
from nha_lang import chum_cheo
from nha_ruong import tang_da
DONG = ramp('#2e2016', '#4d3720', '#70522c', '#94703a', '#b8904e', '#dcb872'); SAT = ramp('#26262c', '#3c3d46', '#585a64', '#7a7d88', '#a2a6b0'); DO_ = ramp('#4a1216', '#74201f', '#9c332b', '#c04c38', '#dd7152'); XANH = ramp('#0f5a34', '#1f9a55', '#46e08c', '#a4f8bc', '#f0fff2')


def linh_thach(c, seed=0):
    """Cụm linh thạch cao khoảng 1,6c, cả cụm tự sáng. Gốc giữa chân."""
    q = np.random.default_rng(seed); W, H = int(c * 2.3 + 16), int(c * 1.75 + 24); im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); X, Y = W / 2, H - 12; sg = Image.new('RGBA', (W, H)); e = ImageDraw.Draw(sg)
    def tru(x, y, h, r, ng):                 # một trụ lục giác nghiêng ng, thấy hai mặt bên và chóp
        f = lambda a, b: (x + a * r + ng * b * h, y - b * h); t = 1 - min(.42, r * 1.9 / h); D = r * .42 / h
        mat = [([f(-1, 0), f(-1, t), f(-.12, t - D), f(-.12, -D)], '#5cb4ee'), ([f(-.12, -D), f(-.12, t - D), f(1, t + D * .3), f(1, 0)], '#2f79cc'), ([f(-1, t), f(.1, 1), f(-.12, t - D)], '#dcf8ff'), ([f(-.12, t - D), f(.1, 1), f(1, t + D * .3)], '#86d0fb')]
        vien = [f(-1, 0), f(-1, t), f(.1, 1), f(1, t + D * .3), f(1, 0), f(-.12, -D)]; w = 3 if c > 34 else 2
        for g in (d, e):
            g.line(vien + vien[:1], fill='#10264a', width=w * 2, joint='curve')
            for p, m in mat: g.polygon(p, fill=m)
            g.line([f(-.72, .06), f(-.72, t * .86)], fill='#a8e4ff', width=max(1, w - 1)); g.line([f(-.12, -D), f(-.12, t - D)], fill='#bff0ff', width=max(1, w - 1)); g.line([f(.42, .1), f(.42, t * .55)], fill='#4c9be2', width=max(1, w - 1))
            g.line([f(-1, t), f(.1, 1)], fill='#ffffff', width=max(1, w - 1))
    ds = [(-.10, 0, 1.62, .27, q.uniform(-.05, .05)), (-.62, .05, q.uniform(.86, 1.06), .21, -.10), (.60, .04, q.uniform(.92, 1.16), .22, .10), (.26, .13, q.uniform(.5, .66), .15, .06), (-.36, .14, q.uniform(.34, .5), .13, -.08), (.86, .10, q.uniform(.26, .4), .11, .16), (-.90, .11, q.uniform(.24, .36), .10, -.18)]
    if seed % 2: ds = [(-a, b, h, r, -g) for a, b, h, r, g in ds]
    for a, b, h, r, g in sorted(ds, key=lambda t: t[1]): tru(X + a * c, Y + b * c * .6 - 4, h * c, r * c, g)
    for _ in range(7): a, b, s = X + q.uniform(-1.05, 1.05) * c, Y + q.uniform(-1, 7), q.uniform(3, 6); d.polygon([(a - s, b), (a, b - s), (a + s, b), (a, b + s * .6)], fill='#4f9fe0', outline='#10264a'); e.polygon([(a - s, b), (a, b - s), (a + s, b), (a, b + s * .6)], fill='#7cc8f4', outline='#10264a')
    a = np.array(im); a[..., 3] = np.where(a[..., 3] > 0, 255, 0); im = Image.fromarray(a); im.sang = sg; return im, (X, Y)


def lo_thuoc():
    """Lò luyện đan ba chân bằng đồng, cửa lò sáng xanh."""
    k = Khoi(380, 420, 190, 330); m = vl('vua', DONG, .56); toi = vl('phang', DONG, .32, nhieu=.2)
    for a in (.25, 2.35, 4.45): u, v = math.cos(a) * 66, math.sin(a) * 66; k.thanh((u * 1.22, v * 1.22, 0), (u * .92, v * .92, 58), 20, 12, toi); k.hop(u * 1.22 - 13, v * 1.22 - 13, 0, u * 1.22 + 13, v * 1.22 + 13, 9, toi)
    k.tru(0, 0, 44, 206, 122, m, lambda t: .42 + .62 * math.sin(math.pi * (.10 + t * .74)) ** .8, n=22); k.tru(0, 0, 118, 128, 129, vl('phang', DONG, .62), n=22, nap=m); k.tru(0, 0, 196, 206, 92, toi, n=22); k.tru(0, 0, 204, 226, 106, vl('phang', DONG, .60, nhieu=.3), lambda t: 1 + .05 * math.sin(t * 3.1), n=22, nap=vl('phang', ramp('#0a2417', '#0f3a24', '#155233'), .5, nhieu=.5))
    for a in range(12): t = a / 12 * math.tau + .1; k.tru(math.cos(t) * 91, math.sin(t) * 91, 119, 127, 6, vl('phang', DONG, .9), n=5)
    for s in (-1, 1): k.dan(quai(s), (s * 62, -s * 62, 176), (.5, .5), 60)
    k.dan(cua_lo(), (66, 66, 84), (.5, .5), 60); k.sat = [[(math.cos(t) * 84, math.sin(t) * 84) for t in np.linspace(0, math.tau, 13)[:-1]]]; return k
def quai(s):
    im = Image.new('RGBA', (44, 48)); d = ImageDraw.Draw(im); d.ellipse([4, 6, 39, 42], outline='#1c120c', width=12); d.ellipse([7, 9, 36, 39], outline='#94703a', width=6); d.arc([8, 10, 35, 38], 200, 320, fill='#dcb872', width=2); im.sang = None; return im
def cua_lo():
    im = Image.new('RGBA', (76, 72)); d = ImageDraw.Draw(im); d.ellipse([1, 1, 74, 70], fill='#1c120c'); d.ellipse([4, 4, 71, 67], fill='#b8904e'); d.ellipse([11, 11, 64, 60], fill='#1c120c'); sg = Image.new('RGBA', im.size)
    for g in (d, ImageDraw.Draw(sg)): g.ellipse([13, 13, 62, 58], fill='#1f9a55'); g.ellipse([17, 19, 58, 58], fill='#46e08c'); g.ellipse([23, 28, 52, 57], fill='#a4f8bc'); g.ellipse([30, 38, 46, 54], fill='#f0fff2')
    for x in (27, 38, 49): d.line([(x, 13), (x, 58)], fill='#1c120c', width=4); ImageDraw.Draw(sg).line([(x, 13), (x, 58)], fill=(0, 0, 0, 0), width=4)
    im.sang = sg; return im


def khung_ham(L=120, cao=206, da=False):
    """Khung gỗ chống hầm bắc ngang lối đi theo u: hai cột, xà, thanh chống chéo."""
    k = Khoi(int(L * 2 + 160), int(cao + L + 160)); k.oy = k.h - int(L / 2 + 50); m = vl('go', GO, .50, doc=1); n = vl('go', GO, .54)
    for s in (-1, 1):
        u = s * L; k.hop(u - 13, -13, 0, u + 13, 13, cao, m); k.thanh((u - s * 10, 0, cao - 58), (u - s * 56, 0, cao - 6), 11, 11, n); k.thanh((u, 52, 0), (u, 14, 74), 13, 12, n)
        for z in (24, cao - 74): k.hop(u - 14.5, -14.5, z, u + 14.5, 14.5, z + 7, vl('phang', SAT, .5))
    k.hop(-L - 34, -17, cao, L + 34, 17, cao + 28, vl('go', GO, .54))
    for s in (-1, 1): k.hop(s * (L + 12) - 4, 17, cao + 10, s * (L + 12) + 4, 19, cao + 18, vl('phang', SAT, .7))
    k.sat = [hv(-L - 14, -14, -L + 14, 14), hv(L - 14, -14, L + 14, 14)]; k.xep = [hv(-L - 34, -17, L + 34, 17)]; return k


def xe_mo():
    """Xe goòng chở linh thạch, chạy theo v."""
    k = Khoi(320, 300, 160, 210); go, s = vl('van', GO, .46, p=13), vl('phang', SAT, .52, nhieu=.3)
    for u in (-24, 24):
        for v in (-36, 36): k.moi(); A = np.linspace(0, math.tau, 17); f = u + (5 if u > 0 else -5); k.luoi([[(f, v + math.cos(a) * r, 21 + math.sin(a) * r) for a in A] for r in (0, 15)], [[(0, r)] * 17 for r in (0, 15)], vl('phang', SAT, .40)); k.hop(f - 2, v - 4, 17, f + 5, v + 4, 25, vl('phang', SAT, .75))
    k.hop(-29, -58, 26, 29, 58, 34, s); i = k.moi(); a, b, c, d = (28, 54, 34, 66)
    k.luoi([[(-a, b, 34), (a, b, 34)], [(-c, d, 86), (c, d, 86)]], [[(0, 0), (2 * a, 0)], [(0, 52), (2 * c, 52)]], go, i); k.luoi([[(a, -b, 34), (a, b, 34)], [(c, -d, 86), (c, d, 86)]], [[(0, 0), (2 * b, 0)], [(0, 52), (2 * d, 52)]], go, k.moi())
    k.tam((-c, -d, 78), (2 * c, 0, 0), (0, 2 * d, 0), vl('phang', ramp('#15223c', '#1d3256', '#27466f'), .5))
    for p, q in (((-c, d, 82), (c, d, 82)), ((c, -d, 82), (c, d, 82)), ((-c, -d, 82), (c, -d, 82)), ((-c, -d, 82), (-c, d, 82))): k.thanh(p, q, 7, 8, vl('phang', SAT, .6))
    for u, v in ((-a, b), (a, b), (a, -b)): k.thanh((u * 1.02, v * 1.02, 34), (u * 1.22, v * 1.22, 84), 6, 5, vl('phang', SAT, .6))
    for j, (u, v, c_) in enumerate(((-14, -38, 26), (12, -22, 30), (-10, 0, 33), (14, 18, 27), (-8, 36, 28))): im, (gx, gy) = linh_thach(c_, j + 3); k.dan(im, (u, v, 80), (gx / im.width, gy / im.height), 30)
    k.sat = [hv(-34, -66, 34, 66)]; return k


def ruong_an():
    """Rương gỗ đỏ nẹp vàng, nắp vòm."""
    k = Khoi(240, 220, 120, 150); m, vg = vl('van', DO_, .48, p=12), vl('phang', VANG, .56, nhieu=.2); a, b, z = 44, 28, 36; k.hop(-a, -b, 0, a, b, z, m); T = np.linspace(0, math.pi, 9); f = lambda t, e=0: (math.cos(t) * (b + e), z + math.sin(t) * (22 + e)); i = k.moi()
    k.luoi([[(-a, *f(t)), (a, *f(t))] for t in T], [[(0, t * 24), (2 * a, t * 24)] for t in T], m, i); k.moi(); k.luoi([[(a, 0, z)] * 9, [(a, *f(t)) for t in T]], [[(0, 0)] * 9, [(t * 20, 20) for t in T]], m)
    for u in (-a + 5, 0, a - 5): k.moi(); k.luoi([[(u - 5, *f(t, 2)), (u + 5, *f(t, 2))] for t in T], [[(0, t * 24), (10, t * 24)] for t in T], vg); k.hop(u - 5, b, 0, u + 5, b + 2, z, vg)
    k.hop(-a - 2, b, z - 5, a + 2, b + 3, z + 3, vg); k.hop(a, -b, z - 5, a + 3, b + 3, z + 3, vg); k.hop(-a - 1, b, 0, a + 2, b + 3, 6, vg); k.hop(a, -b, 0, a + 3, b + 2, 6, vg); k.hop(-10, b + 2, z - 12, 10, b + 6, z + 9, vl('phang', VANG, .8)); k.hop(-3, b + 6, z - 6, 3, b + 7, z + 3, vl('phang', GOTOI, .1)); k.sat = [hv(-a, -b, a, b + 4)]; return k


def nhu_da(w=420, h=210, seed=3):
    """Dải nhũ đá rủ từ gờ đá uốn theo vách, gốc giữa mép trên."""
    s = Sprite(w, h); q = np.random.default_rng(seed); rp = ramp('#3c4c58', '#5a707c', '#7f98a2', '#a9c0c6', '#d6e6e6'); f = lambda x: 58 * abs(2 * x / w - 1) ** 2.2 + 12; P = []; x = 22
    while x < w - 24: r = q.uniform(8, 19); P.append((x + r, q.uniform(26, 118) * (.6 + r / 40), r)); x += r * 1.7
    for a, d, r in sorted(P, key=lambda t: -t[1]): y = f(a) + 6; m = s.poly([(a - r, y), (a + r, y), (a + r * .45, y + d * .45), (a + 1, y + d), (a - r * .5, y + d * .5)]); s.part(m, rp, VIEN, base=.55, vol=1.8, tex=(noise(w, h, 5, 30, seed, 2) - .5) * .5)
    X = np.linspace(6, w - 6, 24); go = s.poly([(a, f(a) - q.uniform(4, 11)) for a in X] + [(a, f(a) + q.uniform(6, 15)) for a in X[::-1]]); s.part(go, VACH, VIEN, base=.50, vol=1.4, tex=(noise(w, h, 14, 8, seed + 1, 2) - .5) * .7); return s.image(), (w / 2, 0)


def da_hang(w, h, seed):
    """Tảng đá xám trong hang, nhiều mặt vát, không rêu. Gốc giữa đáy."""
    k = 1.0; im = Image.new('RGBA', (w + 4, h + 6)); d = ImageDraw.Draw(im); q = np.random.default_rng(seed); X, Y = w / 2 + 2, h * .58 + 2; A = np.linspace(0, math.tau, 9)[:-1] + q.uniform(-.2, .2, 8)
    N = [(X + math.cos(a) * w * .47 * q.uniform(.86, 1), Y + math.sin(a) * h * (.40 if math.sin(a) > 0 else .54) * q.uniform(.86, 1)) for a in A]; T = [(X + (x - X) * .50 + w * .03, Y - h * .16 + (y - Y) * .46) for x, y in N]; C = lambda i: tuple(int(v) for v in VACH[int(np.clip(i, 0, 6))]) + (255,)
    for i in range(8): j = (i + 1) % 8; m = (A[i] + A[j]) / 2 + (math.pi if j == 0 else 0); s = 4.5 + 1.5 * math.cos(m + .9) - .9 * (math.sin(m) > .3) + q.uniform(-.4, .4); d.polygon([N[i], N[j], T[j], T[i]], fill=C(s), outline=C(s - 1))
    d.polygon(T, fill=C(5)); d.line(T[4:7], fill=C(6), width=2); d.line(N + N[:1], fill=(20, 17, 20, 255), width=3); a = np.array(im); r = np.random.default_rng(seed + 1).random(a.shape[:2]); a[..., :3] = np.where(((r > .93) & (a[..., 3] > 0))[..., None], (a[..., :3] * .84).astype(np.uint8), a[..., :3]); return Image.fromarray(a), (X, h - 2)
VACH = ramp('#19181b', '#2a2829', '#3d3a37', '#524d46', '#696257', '#827968', '#9d927d')


def go_gay(sd=0):
    k = Khoi(240, 180, 120, 120); n = vl('go', GO, .46); q = np.random.default_rng(sd)
    for i in range(6): a = q.uniform(-.5, 2.2); u, v = q.uniform(-26, 26), q.uniform(-20, 20); l = q.uniform(34, 62); k.thanh((u - math.cos(a) * l, v - math.sin(a) * l, i * 5), (u + math.cos(a) * l, v + math.sin(a) * l, i * 5 + 3), 11, 9, n)
    k.sat = [hv(-44, -30, 44, 30)]; return k
def cuoc_chim():
    """Cuốc chim dựng vào đá."""
    k = Khoi(160, 200, 80, 160); k.thanh((0, 0, 0), (-44, 6, 70), 7, 6, vl('go', GO, .56)); k.thanh((-62, -20, 54), (-44, 6, 72), 8, 8, vl('phang', SAT, .62)); k.thanh((-44, 6, 72), (-22, 34, 62), 8, 8, vl('phang', SAT, .62)); k.sat = [hv(-8, -8, 8, 8)]; return k


def lan_tho():
    """Lán thợ mỏ: bốn cọc gỗ, mái vải bạt vá, trong có sạp nằm và thùng đồ. Thêm 28/12/2026."""
    a, b = 92, 62; k = Khoi(460, 380, None, 290); g = vl('go', GO, .52, doc=1)
    k.hop(-a - 8, -b - 8, 0, a + 8, b + 8, 5, vl('van', GO, .44, p=16)); k.hop(-a + 8, -b + 8, 5, 8, -b + 52, 22, vl('van', GO, .58, p=10)); k.hop(-a + 12, -b + 12, 22, 4, -b + 48, 29, vl('vai', VAI['xanh'], .5)); k.hop(-a + 14, -b + 14, 29, -a + 40, -b + 46, 37, vl('vai', VAI['kem'], .7)); k.hop(30, -b + 8, 5, 74, -b + 44, 40, vl('van', GO, .62, p=9))
    for u in (-a, a):
        for v in (-b, b): k.hop(u - 6, v - 6, 0, u + 6, v + 6, 112, g)
    mai_cong(k, -a, -b, a, b, 106, (b + 22) * .86, 24, vl('vai', VAI['kem'], .56), 'u', rg=1, nhac=0, vach=vl('vai', VAI['kem'], .34), bo=GO, dau=False); treo(k, (a - 4, b + 12, 100), 'vang', .95, 1, 250, .9)
    k.sat = [hv(-a + 4, -b + 4, 80, -b + 56)] + [hv(u - 7, v - 7, u + 7, v + 7) for u in (-a, a) for v in (-b, b)]; return k
def mang_da(w, h, seed):
    """Măng đá mọc từ sàn: hai ba chóp cao thấp. Gốc giữa đáy."""
    s = Sprite(w + 8, h + 14); q = np.random.default_rng(seed); X, Y = w / 2 + 4, h + 4; rp = ramp('#24252a', '#3a3c42', '#565a60', '#757a7e', '#979c9c', '#b9bdb8')
    for d, t, r in ((-.28, .56, .20), (.30, .44, .19), (0, 1, .27)):
        x, r, t = X + d * w, r * w, t * h * q.uniform(.86, 1); m = s.poly([(x - r, Y - 3), (x - r * .62, Y - t * .34), (x - r * .34, Y - t * .7), (x + q.uniform(-2, 2), Y - t), (x + r * .3, Y - t * .68), (x + r * .66, Y - t * .32), (x + r, Y - 2), (x, Y + 4)]); xx, yy = grid(s.w, s.h); s.part(m, rp, VIEN, base=.5, vol=2, tex=(noise(s.w, s.h, 16, 5, seed, 2) - .5) * .5 - np.where(np.mod(yy + (xx - x) ** 2 * .02, 13) < 1.6, .12, 0))
    return s.image(), (X, Y)
def den_tho():
    """Đèn thợ mỏ: cọc gỗ ngắn, móc treo đèn lồng vàng."""
    k = Khoi(140, 190, 60, 160); k.hop(-5, -5, 0, 5, 5, 118, vl('go', GO, .54, doc=1)); k.thanh((0, 0, 112), (30, 0, 116), 5, 6, vl('go', GO, .6)); k.thanh((0, 0, 92), (20, 0, 112), 4, 5, vl('go', GO, .5)); treo(k, (28, 0, 114), 'vang', 1.05, 1, 270, .95); k.sat = [hv(-7, -7, 7, 7)]; return k


def lua_xanh(n=8, w=200, h=190):
    """Tám khung ngọn lửa xanh trên miệng lò, nối vòng liền nhau."""
    y, x = np.mgrid[:h, :w].astype(np.float32); X = (x - w / 2) / (w * .40); T = (h - 34 - y) / (h - 46); ra = Image.new('RGBA', (w * n, h)); r = np.random.default_rng(4); PH = r.uniform(0, 6.28, 9)
    for i in range(n):
        p = i / n * math.tau; dinh = np.zeros((h, w), np.float32)
        for j, (a, b, c) in enumerate(((-.74, .42, .24), (-.42, .72, .28), (-.02, 1.0, .32), (.38, .80, .28), (.72, .46, .24))): g = a + .07 * np.sin(T * 5 - p * (1 + j % 2) + PH[j]) * T * 1.6; cao = b * (1 + .13 * math.sin(p * (1 + j % 3) + PH[j + 4])); dinh = np.maximum(dinh, np.clip(1 - T / cao, 0, 1) ** .62 - np.abs(X - g) / c * .62)
        chan = np.clip(1 - np.abs(X) ** 4, 0, 1) * (T < .10) * .5; d = np.maximum(dinh, chan) * (T > -.19 * np.sqrt(np.clip(1 - X * X, 0, 1))) * (np.abs(X) < 1.08); a = np.zeros((h, w, 4), np.uint8)
        for m, c in ((.03, '#0c4a2c'), (.09, '#1f9a55'), (.22, '#46e08c'), (.40, '#a4f8bc'), (.58, '#f4fff4')): a[d > m] = (*rgb(c), 255)
        ra.paste(Image.fromarray(a), (i * w, 0))
    return ra


if __name__ == '__main__':                   # tờ xem thử
    S = Image.new('RGBA', (1500, 900), '#6d6255'); x = 10
    for i, c in enumerate((60, 46, 34, 24)): im, _ = linh_thach(c, i); S.alpha_composite(im, (x, 20)); x += im.width + 10
    for f, p in ((lo_thuoc, (480, 0)), (khung_ham, (820, 0)), (xe_mo, (0, 250)), (ruong_an, (260, 300)), (go_gay, (460, 420)), (cuoc_chim, (700, 420))): S.alpha_composite(f().ve(), p)
    S.alpha_composite(nhu_da()[0], (1060, 40)); L = lua_xanh(); S.alpha_composite(L.crop((0, 0, 1400, 190)), (0, 640)); [S.alpha_composite(thung_cheo(i).ve(), (840 + i * 160, 420)) for i in range(4)]; S.convert('RGB').save('/tmp/cheo/dh.png')
