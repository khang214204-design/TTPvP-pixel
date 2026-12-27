"""Đồ vật riêng của Ruộng bậc thang nhìn chéo: chòi nghỉ, cầu gỗ, guồng nước, tảng đá. Chạy thử: python3 nha_ruong.py -> /tmp/cheo/nhar.png"""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../lang/ma-ve')]
from nha_lang import *
XAM = ramp('#2c2d38', '#45474f', '#62656b', '#83867f', '#a3a698', '#c3c5b2'); GOTR = ramp('#4a2f2a', '#6d4433', '#91603f', '#b5804f', '#d3a266', '#ebc68a')


def tang_da(w, h, seed):
    """Tảng đá lớn có mặt vát và rêu, gốc giữa đáy."""
    s = Sprite(w, h); q = np.random.default_rng(seed); P = [(w * .5 + math.cos(a) * w * .46 * q.uniform(.86, 1), h * .54 + math.sin(a) * h * .43 * (q.uniform(.9, 1) if math.sin(a) > 0 else q.uniform(.78, 1.04))) for a in np.linspace(0, math.tau, 10)[:-1]]
    m = s.poly(P); e, val = o_voronoi(w, h, max(16, w * .34), seed + 1, .8); x, y = grid(w, h); v = noise(w, h, 12, 8, seed, 3) - .5
    s.part(m, XAM, VIEN, base=.50, vol=2.2, round_=max(3, w * .06), tex=(val - .5) * .30 + v * .42 - np.where(e < 1.1, .16, 0) - (y / h - .5) * .30 + (x / w - .5) * .16)
    reu = erode(m) & (y < h * .62) & (noise(w, h, 20, 9, seed + 3, 2) > .50) & (v > -.12); s.px[reu, :3] = (s.px[reu, :3] * .45 + np.array([112, 150, 74]) * .55).astype(np.uint8)
    return s.image(), (w / 2, h - 5)


def cau_go(phan, L=118, b=46):
    """Cầu ván chạy theo u. phan: 'san' mặt cầu, 'sau' và 'truoc' là hai bên lan can."""
    k = Khoi(int((L + b) * 2 + 80), 330, None, 200); g = g_go
    if phan == 'san':
        for u in (-L + 26, L - 26):
            for v in (-b + 8, b - 8): k.hop(u - 6, v - 6, -44, u + 6, v + 6, 0, g(.40, doc=1))
        k.hop(-L, -b, -4, L, b, 6, vl('go', GO, .44), vl('van', GOTR, .60, p=15, doc=1)); k.sat = []; return k
    v = -b + 5 if phan == 'sau' else b - 5
    for u in np.linspace(-L + 8, L - 8, 5): k.hop(u - 5, v - 5, 6, u + 5, v + 5, 58, g(.56, doc=1)); k.hop(u - 7, v - 7, 56, u + 7, v + 7, 62, g(.68))
    for z, h in ((26, 6), (46, 7)): k.thanh((-L + 4, v, z), (L - 4, v, z), 6, h, g(.58))
    k.sat = [hv(-L, v - 5, L, v + 5)]; return k


def guong_cheo(goc=0., R=112):
    """Guồng nước, mặt bánh nằm theo dòng chảy (trục v), xoay goc độ. Gốc ở chân, giữa hai càng."""
    k = Khoi(420, 420, 210, 320); T = R + 18; go = vl('go', GOTR, .54); toi = vl('go', GO, .46)
    p = lambda r, a, u: (u, math.cos(a) * r, T + math.sin(a) * r)
    for e in (-46, 46):
        for d in (-52, 52): k.thanh((e, d, 0), (e, d * .06, T), 11, 11, vl('go', GO, .50))
        k.thanh((e, -34, T * .36), (e, 34, T * .36), 8, 8, toi)
    k.thanh((-54, 0, T), (54, 0, T), 13, 13, vl('go', GO, .58)); A = [math.radians(goc + i * 15) for i in range(25)]
    for u in (-22, 22):
        for r, h in ((R, 12), (R * .66, 8)): i = k.moi(); k.luoi([[p(q, a, u) for a in A] for q in (r, r - h)], [[(a * r, q) for a in A] for q in (0, h)], go, i); k.luoi([[p(r - h, a, u - 5) for a in A], [p(r - h, a, u) for a in A]], [[(a * r, q) for a in A] for q in (0, 5)], toi, i)
        for i in range(12): a = math.radians(goc + i * 30); k.thanh(np.subtract(p(8, a, u), (0, 0, 3)), np.subtract(p(R - 6, a, u), (0, 0, 3)), 5, 6, vl('go', GOTR, .60))
    for i in range(12):
        a = math.radians(goc + i * 30); k.moi(); q = [p(R - 14, a, -28), p(R - 14, a, 28), p(R + 14, a, -28), p(R + 14, a, 28)]; k.luoi([[q[0], q[1]], [q[2], q[3]]], [[(0, 0), (56, 0)], [(0, 28), (56, 28)]], vl('van', GOTR, .62, p=10))
    k.tru(48, 0, T - 8, T + 8, 14, toi); k.sat = [hv(-52, -60, 52, 60)]; return k


def mang_dan(L=150):
    """Ống trúc dẫn nước từ guồng xuống vườn, đặt trên chạc, chạy theo u."""
    k = Khoi(420, 330, 210, 200); tr = vl('phang', LA['truc'], .58)
    for u, z in ((-L / 2 + 14, 40), (0, 56), (L / 2 - 14, 72)): k.thanh((u, -9, 0), (u, 3, z), 5, 0, g_go(.5)); k.thanh((u, 9, 0), (u, -3, z), 5, 0, g_go(.5))
    k.thanh((-L / 2, 0, 36), (L / 2, 0, 76), 12, 9, tr); k.sat = [hv(-L / 2, -9, L / 2, 9)]; return k


def thang_tre():
    """Khung tre phơi lúa, trải theo u."""
    k = Khoi(260, 230, 130, 150)
    for u in (-52, 52): k.thanh((u, -14, 0), (u, 0, 78), 6, 0, g_go(.5)); k.thanh((u, 14, 0), (u, 0, 78), 6, 0, g_go(.5))
    for z, v in ((40, 7), (72, 1)):
        k.thanh((-60, v, z), (60, v, z), 6, 6, vl('phang', TRE, .55)); i = k.moi(); k.luoi([[(u, v + 5, z + 4) for u in np.linspace(-46, 46, 13)], [(u, v + 7, z - 26 + (j % 2) * 7) for j, u in enumerate(np.linspace(-46, 46, 13))]], [[(j * 8, q) for j in range(13)] for q in (0, 30)], vl('rom', TRANH, .62, q=60), i)
    k.sat = [hv(-60, -16, 60, 16)]; return k


if __name__ == '__main__':
    DS = dict(san=lambda: cau_go('san'), sau=lambda: cau_go('sau'), truoc=lambda: cau_go('truoc'), guong=guong_cheo, mang=mang_dan, tre=thang_tre, choi=lambda: nha_tranh(104, 66, 118)); W = 1700; X = Y = h = 0; q = Image.new('RGBA', (W, 1200), '#6f9a55')
    for n, f in DS.items():
        g = f().ve(); g = g.crop(g.getbbox())
        if X + g.width > W: X, Y, h = 0, Y + h + 10, 0
        q.alpha_composite(g, (X, Y)); X += g.width + 14; h = max(h, g.height)
    q.crop((0, 0, W, Y + h)).save('/tmp/cheo/nhar.png')
