"""Nhà cửa, đồ vật riêng của Làng nhìn chéo, theo ba ảnh mẫu trong anh-goc/. Mỗi hàm trả về Khoi có gốc ở giữa chân vật.
Chạy thử: python3 nha_lang.py  -> /tmp/cheo/nhal.png"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../bo-ve'))
from nha_cheo import *
DAX = ramp('#3f434e', '#5a5f6a', '#787d85', '#989b9c', '#b8b9b2', '#d6d4c6')                  # đá xám xanh của ảnh mẫu
TRE = ramp('#5a4428', '#80653a', '#a98a4e', '#ccae68', '#e6cd8c')
da = lambda b=.56, **o: vl('phang', DAX, b, nhieu=.26, **o)
NUOC_ = vl('phang', ramp('#173a5a', '#22587c', '#2f78a5', '#4a9cc0', '#9adbe0'), .55, nhieu=.5)


def chum_treo(loai, dai=38):
    s = Sprite(24, dai + 16); treo_do(s, 12, 1, loai, dai); return s.image()
def tron_(r, n=16): return [(r * math.cos(a), r * math.sin(a)) for a in np.linspace(0, math.tau, n + 1)[:-1]]


def nha_tranh(a=150, b=92, cao=136):
    """Nhà mình: vách ván và vôi, mái tranh bốn phía, ống khói đá, ngô ớt treo vách. Cửa ở mặt v."""
    k = Khoi(int((a + b + 100) * 2), int(cao + b * 1.5 + a + b + 210)); k.oy = k.h - int((a + b) / 2 + 80); k.hop(-a - 12, -b - 12, 0, a + 12, b + 12, 14, vl('gach', DAX, .50, h=14, l=40), da(.64)); z = 14
    tuong_go(k, -a, -b, a, b, z, z + cao, 3, 2, VOI, GO, 12, 24, {('v', 1): 'cua', ('v', 0): 'trong', ('v', 2): 'trong', ('u', 0): 'so', ('u', 1): 'so'})
    for u0, u1 in ((-a + 6, -a / 3 - 6), (a / 3 + 6, a - 6)): k.moi(); k.tam((u0, b + 1.6, z + 6), (u1 - u0, 0, 0), (0, 0, 40), vl('van', GO, .50, p=12, doc=1)); k.thanh((u0, b + 2, z + 46), (u1, b + 2, z + 46), 5, 6, g_go(.5))
    k.moi(); k.tam((a + 1.6, -b + 6, z + 6), (0, 2 * b - 12, 0), (0, 0, 34), vl('van', GO, .50, p=12, doc=1))
    m = vl('rom', TRANH, .56, q=30); mai_cong(k, -a, -b, a, b, z + cao - 16, (b + 28) * 1.08, 28, m, rg=.55, nhac=4, vach=vl('van', GO, .42, p=11, doc=1), bo=TRANH, dau=False)
    for u, t in ((-a / 3 - 78, 'toi'), (-a / 3 - 52, 'ngo'), (-a / 3 - 26, 'cai'), (a / 3 + 24, 'ot'), (a / 3 + 50, 'ngo'), (a / 3 + 76, 'ot')): k.dan(chum_treo(t), (u, b + 8, z + 98), (.5, 0), 14)
    k.hop(a - 118, -46, z + cao, a - 82, -10, z + cao + 156, vl('gach', DAX, .50, h=12, l=20)); k.hop(a - 124, -52, z + cao + 150, a - 76, -4, z + cao + 160, da(.66)); k.hop(a - 112, -40, z + cao + 159, a - 88, -16, z + cao + 161, vl('phang', GOTOI, .2)); k.khoi = [(a - 100, -28, z + cao + 162)]
    for i in range(2): k.hop(-40, b + 12 + i * 16, 0, 40, b + 28 + i * 16, 9 - i * 5, da(.56), da(.70))
    treo(k, (-44, b + 22, z + cao - 24), 'vang', .95); treo(k, (a + 22, b - 20, z + cao - 24), 'vang', .95)
    k.sat = [hv(-a - 12, -b - 12, a + 12, b + 12)]; return k


def cong_lang():
    """Cổng làng ba gian: bốn cột son, biển gỗ trơn, ba mái ngói. Trải theo u, đi qua gian giữa."""
    k = Khoi(700, 700, 350, 520); go = vl('go', SON, .56, doc=1); xa = vl('go', GO, .50); D = 9
    for u, c in ((-168, 180), (-84, 268), (84, 268), (168, 180)):
        k.hop(u - 19, -19, 0, u + 19, 19, 12, da(.52)); k.hop(u - 14, -14, 12, u + 14, 14, 26, da(.62)); k.tru(u, 0, 26, c, 13, go, nap=go)
    k.thanh((-96, 0, 224), (96, 0, 224), 13, 16, xa); k.thanh((-96, 0, 166), (96, 0, 166), 12, 12, xa)
    for e in (-1, 1): k.thanh((e * 74, 0, 150), (e * 184, 0, 150), 12, 14, xa); k.hop(min(e * 98, e * 154), -4, 122, max(e * 98, e * 154), 4, 148, vl('van', GO, .56, p=9)); k.thanh((e * 80, 0, 112), (e * 180, 0, 112), 10, 9, xa)
    k.hop(-60, 5, 172, 60, 13, 222, vl('go', GO, .36)); k.hop(-53, 12, 178, 53, 15, 216, vl('van', GO, .60, p=14)); v = vach = vl('van', SON, .5, p=10, doc=1)
    for e in (-1, 1): mai_cong(k, min(e * 100, e * 176), -14, max(e * 100, e * 176), 14, 176, 38, 24, mai('xam'), rg=.55, nhac=12, vach=v)
    mai_cong(k, -92, -16, 92, 16, 262, 56, 30, mai('xam'), rg=.55, nhac=22, vach=v)
    for u, z, q in ((-62, 166, 1.15), (62, 166, 1.15), (-128, 112, 1.), (128, 112, 1.)): treo(k, (u, 8, z), 'do', q, 1, 200, .8)
    k.sat = [hv(-190, -20, -64, 20), hv(64, -20, 190, 20)]; k.xep = [hv(-190, -20, 190, 20)]; return k


def su_tu_da(lat=False):
    """Sư tử đá ngồi trên bệ."""
    k = Khoi(170, 230, 85, 180); k.hop(-30, -30, 0, 30, 30, 14, da(.50)); k.hop(-25, -25, 14, 25, 25, 34, vl('gach', DAX, .56, h=20, l=60)); k.hop(-30, -30, 34, 30, 30, 42, da(.66)); im = su_tu(lat)[0]; g = im.crop((0, 0, im.width, 78)); k.dan(g, (14, 14, 42), (.5, 1.), 30); k.sat = [hv(-30, -30, 30, 30)]; return k


def chuong_ga_cheo():
    """Chuồng gà lợp tranh, mặt lưới quay về v."""
    k = Khoi(330, 330, 165, 235); a, b = 52, 36; g = g_go
    for u in (-a, a):
        for v in (-b, b): k.hop(u - 5, v - 5, 0, u + 5, v + 5, 100, g(.52, doc=1))
    k.hop(-a, -b, 16, a, b, 92, vl('van', GO, .42, p=11, doc=1)); toi = vl('phang', ramp('#1c1418', '#2a1c20', '#3a282a'), .4); k.moi(); k.tam((-a + 8, b + 1, 34), (58, 0, 0), (0, 0, 46), toi); k.moi(); k.tam((18, b + 1, 18), (28, 0, 0), (0, 0, 60), toi)
    for i in range(7): k.thanh((-a + 8 + i * 9.6, b + 3, 34), (-a + 8 + i * 9.6, b + 3.2, 80), 2, 0, vl('phang', TRE, .6))
    for z in (34, 46, 58, 70, 80): k.thanh((-a + 8, b + 3.4, z), (-a + 66, b + 3.4, z), 2, 3, vl('phang', TRE, .55))
    k.thanh((-a - 8, b + 4, 14), (a + 8, b + 4, 14), 8, 6, g(.5)); k.thanh((32, b + 4, 16), (32, b + 48, 0), 22, 3, vl('van', GO, .56, p=8)); mai_cong(k, -a, -b, a, b, 90, 52, 24, vl('rom', TRANH, .56, q=22), rg=1, nhac=0, vach=vl('van', GO, .44, p=10, doc=1), bo=TRANH, dau=False)
    k.sat = [hv(-a - 6, -b - 6, a + 6, b + 10)]; return k


def leu_cheo():
    """Lều trâu: mái tranh trên bốn cột, nền rơm, máng cỏ."""
    k = Khoi(460, 420, 230, 290); a, b = 84, 62; g = g_go; k.hop(-a - 6, -b - 6, 0, a + 6, b + 6, 3, vl('rom', TRANH, .42, q=60))
    for u in (-a, a):
        for v in (-b, b): k.hop(u - 6, v - 6, 0, u + 6, v + 6, 118, g(.52, doc=1))
    for z in (34, 66): k.thanh((-a, -b, z), (a, -b, z), 6, 8, g(.44)); k.thanh((-a, -b, z), (-a, b, z), 6, 8, g(.44))
    k.hop(-a + 14, -b + 10, 3, -a + 66, -b + 34, 24, vl('van', GO, .48, p=9), vl('rom', ramp('#3f5a2c', '#5a7d36', '#80a548', '#a9c766'), .56, q=9)); k.thanh((-a, b, 108), (a, b, 108), 8, 9, g(.5)); k.thanh((a, -b, 108), (a, b, 108), 8, 9, g(.5))
    mai_cong(k, -a, -b, a, b, 112, 62, 24, vl('rom', ramp('#4c3430', '#6b4b38', '#8c6845', '#ab8656', '#c8a670', '#e0c690'), .56, q=26), rg=1, nhac=0, vach=vl('van', GO, .40, p=11, doc=1), bo=TRANH, dau=False); k.dan(trau()[0], (14, 26, 3), (.5, .93), 40)
    k.sat = [hv(-a - 8, -b - 8, a + 8, b + 8)]; return k


def chum_cheo(kieu=0):
    """Chum, vại: 0 vại xanh, 1 chum nâu, 2 hai chum đỏ, 3 cối đá có chày, 4 thùng nước."""
    k = Khoi(180, 180, 90, 130); f = lambda t: .62 + .55 * math.sin(math.pi * (.08 + t * .80)); X = ramp('#26323e', '#374a55', '#50696e', '#728c88', '#9db3a2'); N = ramp('#3e2a30', '#5e3d38', '#855743', '#aa7752', '#cf9e6c'); D = ramp('#5a1f22', '#86302a', '#b14a34', '#d47448', '#efa66c'); toi = vl('phang', GOTOI, .2)
    def vai(u, v, r, h, m, nap=None): k.tru(u, v, 0, h, r, vl('phang', m, .54), f, nap=nap or toi)
    if kieu == 0: vai(0, 0, 27, 48, X, NUOC_)
    if kieu == 1: vai(0, 0, 25, 46, N); k.tru(0, 0, 46, 50, 19, vl('phang', D, .6))
    if kieu == 2: vai(-22, 0, 24, 46, D); vai(22, 8, 19, 32, D)
    if kieu == 3: k.tru(0, 0, 0, 30, 24, vl('gach', DAX, .56, h=30, l=60), lambda t: .8 + .3 * t, nap=vl('phang', DAX, .3)); k.thanh((0, 0, 26), (16, -10, 66), 7, 7, g_go(.6))
    if kieu == 4: k.tru(0, 0, 0, 46, 27, vl('van', ramp('#26384a', '#35526a', '#4a708a', '#6d95a8', '#9dbcc4'), .54, p=8, doc=1), nap=NUOC_); [k.tru(0, 0, z, z + 5, 28.4, vl('phang', DAX, .5), nap=NUOC_) for z in (8, 32)]
    R = 40 if kieu == 2 else 22; k.sat = [hv(-R, -20, R, 22)]; return k


def cui_cheo():
    """Đống củi xếp, đầu gỗ quay về v."""
    k = Khoi(240, 200, 120, 140); vo = vl('go', GOTOI, .56); dau = vl('phang', ramp('#7a4a33', '#9c6640', '#c99258', '#e6bd80'), .72, nhieu=.3)
    for j in range(4):
        for i in range(6 - j):
            u, z = -45 + i * 18 + j * 9, 9 + j * 15; A = np.linspace(0, math.tau, 13); k.moi(); k.luoi([[(u + math.cos(a) * 9, v, z + math.sin(a) * 9) for a in A] for v in (-26, 26)], [[(a * 9, v) for a in A] for v in (0, 52)], vo); k.luoi([[(u, 26, z)] * 13, [(u + math.cos(a) * 9, 26, z + math.sin(a) * 9) for a in A]], [[(0, 0)] * 13, [(math.cos(a) * 9, math.sin(a) * 9) for a in A]], dau)
    k.sat = [hv(-56, -28, 56, 28)]; return k


def phoi_ao():
    """Dây phơi áo chạy theo u."""
    k = Khoi(330, 330, 165, 210); L = 100
    for u in (-L, L): k.hop(u - 4, -4, 0, u + 4, 4, 116, g_go(.54, doc=1)); k.thanh((u, -14, 108), (u, 14, 108), 5, 5, g_go(.5))
    k.day((-L, 0, 108), (L, 0, 108), vl('phang', TRANH, .6), 10, 3)
    for u, c, h, w in ((-62, 'lam_', 58, 32), (-14, 'kem', 70, 38), (32, 'do', 52, 32), (72, 'luc', 44, 30)):
        z = 108 - 10 * (1 - (u / L) ** 2); V = dict(lam_=ramp('#3f5f86', '#5b7ea6', '#7ea2c2', '#a9c6d8')).get(c) if c == 'lam_' else VAI[c]; Z = np.linspace(0, h, 6); k.moi(); k.luoi([[(u + x, 3 + 5 * math.sin(x * .22 + u) * t / h, z - t) for x in np.linspace(-w / 2, w / 2, 9)] for t in Z], [[(x, t) for x in np.linspace(0, w, 9)] for t in Z], vl('vai', V, .60))
    k.sat = [hv(-L - 5, -6, L + 5, 6)]; return k


def ban_vuong():
    """Bàn gỗ vuông, bốn ghế đẩu, ấm chén."""
    k = Khoi(260, 200, 130, 120); g = g_go
    for u in (-28, 28):
        for v in (-28, 28): k.hop(u - 4, v - 4, 0, u + 4, v + 4, 38, g(.42, doc=1))
    k.hop(-37, -37, 38, 37, 37, 45, g(.46), vl('van', GO, .60, p=14))
    for u, v in ((-58, 0), (58, 0), (0, 58), (0, -58)): k.hop(u - 11, v - 11, 0, u + 11, v + 11, 22, vl('van', GO, .44, p=8), vl('van', GO, .60, p=8))
    k.dan(chum_nho(1), (-10, -6, 46), (.5, .9), 10); k.dan(chum_nho(2), (14, 6, 46), (.5, .9), 10); k.sat = [hv(-68, -36, 68, 36), hv(-36, -68, 36, 68)]; k.xep = [hv(-50, -50, 50, 50)]; return k


def xe_bao():
    """Xe gỗ hai bánh chở bao, càng xe chìa về u."""
    k = Khoi(380, 320, 170, 210); g = g_go; k.hop(-58, -32, 34, 58, 32, 42, g(.46), vl('van', GO, .56, p=12)); bao = vl('vai', ramp('#6a4c34', '#8e6c48', '#b48f62', '#d2b384', '#ead4a8'), .58)
    for e in (-30, 30): k.thanh((-58, e, 60), (58, e, 60), 5, 6, g(.56)); [k.hop(u - 3, e - 3, 42, u + 3, e + 3, 66, g(.54)) for u in (-54, 0, 54)]
    def tui(u, v, z, r=21, h=26): k.tru(u, v, z, z + h, r, bao, lambda t: .78 + .34 * math.sin(math.pi * (t * .8 + .1)))
    for u in (-38, 0, 38): [tui(u, v, 42) for v in (-14, 14)]
    for u in (-20, 20): tui(u, 0, 66, 23)
    for v in (-38, 38):
        i = k.moi(); A = np.linspace(0, math.tau, 25); c = (-6, v, 30); k.luoi([[(c[0] + math.cos(a) * r, v, 30 + math.sin(a) * r) for a in A] for r in (30, 23)], [[(a * r, r) for a in A] for r in (30, 23)], g(.44), i); [k.thanh((c[0] - math.cos(a) * 25, v + .5, 28 - math.sin(a) * 25), (c[0] + math.cos(a) * 25, v + .5, 28 + math.sin(a) * 25), 4, 4, g(.60), i) for a in (0, .785, 1.57, 2.356)]
        k.hop(c[0] - 6, v - 1, 24, c[0] + 6, v + 5, 36, da(.6))
    for v in (-22, 22): k.thanh((56, v, 36), (146, v, 14), 7, 6, g(.54))
    k.thanh((140, -30, 15), (140, 30, 15), 6, 7, g(.6)); k.sat = [hv(-62, -42, 62, 42), hv(60, -28, 146, 28)]; k.xep = [hv(-62, -42, 146, 42)]; return k


def ghe_da_cheo():
    """Ghế đá dài theo u."""
    k = Khoi(190, 150, 95, 100)
    for u in (-34, 34): k.hop(u - 8, -11, 0, u + 8, 11, 22, da(.46))
    k.hop(-52, -15, 22, 52, 15, 32, da(.50), da(.70)); k.sat = [hv(-52, -15, 52, 15)]; return k


def bien_go(d=1):
    """Biển chỉ đường khắc mũi tên, chỉ về phía +u (d = 1) hoặc -u."""
    k = Khoi(150, 170, 75, 130); k.hop(-4, -4, 0, 4, 4, 74, g_go(.52, doc=1)); m = vl('van', GO, .60, p=13); k.hop(-30, 4, 46, 30, 8, 72, m); e = d * 30; k.moi(); k.tamgiac((e, 8, 42), (e, 8, 76), (e + d * 20, 8, 59), m); toi = vl('phang', GOTOI, .1); k.moi(); k.tam((-20, 8.8, 57), (40, 0, 0), (0, 0, 3), toi); [k.thanh((d * 20, 9, 58), (d * 9, 9, 58 + q * 9), 2, 3, toi) for q in (-1, 1)]; k.sat = [hv(-8, -8, 8, 8)]; return k


def mang_cheo():
    """Máng nước gỗ, ống trúc rót."""
    k = Khoi(320, 240, 150, 150); k.hop(-66, -20, 6, 66, 20, 34, vl('van', GO, .50, p=12), g_go(.62)); k.hop(-59, -13, 34, 59, 13, 34.6, NUOC_); tr = vl('phang', LA['truc'], .6)
    for u in (-50, 50): k.hop(u - 6, -24, 0, u + 6, 24, 8, g_go(.42))
    for v in (-12, 12): k.thanh((86, v, 0), (86, -v * .3, 74), 6, 0, g_go(.5))
    k.thanh((104, 0, 74), (40, 0, 60), 9, 8, tr); k.thanh((40, 0, 38), (41, 0, 60), 3, 0, vl('phang', ramp('#7cc4d4', '#bdeaf0'), .7)); k.sat = [hv(-68, -24, 96, 24)]; return k


def gia_phoi(sd=0, n=3):
    """Giá phơi thuốc: các nong tre xếp bậc, trải theo u."""
    k = Khoi(330, 280, 165, 180); M = [('#5e7c3a', '#7a9a48', '#a9c766'), ('#8a3e2e', '#b0563c', '#d98a5a'), ('#a8823a', '#c9a24c', '#ecd27e'), ('#6a5080', '#8a6aa0', '#b99ac6')]; r = np.random.default_rng(sd)
    for u in (-78, 78): k.thanh((u, -30, 0), (u, -30, 86), 6, 0, g_go(.5)); k.thanh((u, 30, 0), (u, 30, 34), 6, 0, g_go(.5)); k.thanh((u, 30, 30), (u, -30, 82), 6, 6, g_go(.56))
    for z, v in ((34, 26), (56, 0), (78, -26)): k.thanh((-82, v, z), (82, v, z), 6, 5, g_go(.54))
    for j, (v, z) in enumerate(((18, 42), (-14, 68))):
        for i, u in enumerate((-50, 0, 50)):
            k.tru(u, v, z, z + 5, 31, vl('phang', TRE, .5), nap=vl('phang', TRE, .66)); k.tru(u, v, z + 5, z + 7, 26, vl('phang', TRE, .4), nap=vl('vua', ramp(*M[(i + j * 2 + sd) % 4]), .56))
    k.sat = [hv(-84, -36, 84, 38)]; return k


def ho_lo_cheo():
    """Biển hiệu hồ lô nhà thuốc."""
    k = Khoi(180, 260, 80, 210); k.hop(-6, -6, 0, 6, 6, 150, g_go(.54, doc=1)); k.thanh((-6, 0, 138), (56, 0, 138), 7, 7, g_go(.5)); im = bien_ho_lo()[0]; g = im.crop((29, 27, 72, 98)); k.dan(g, (42, 4, 138), (.5, 0), 20); k.sat = [hv(-10, -10, 10, 10)]; return k


def rao_tre(L=120, sd=1, cao=46):
    """Rào tre thấp chạy theo u, gốc ở đầu đoạn."""
    k = Khoi(L + 60, L // 2 + 110, 30, 66); r = np.random.default_rng(sd)
    for z in (cao * .36, cao * .74): k.thanh((0, 0, z), (L, 0, z), 4, 5, vl('go', GO, .56))
    for u in np.arange(5, L, 13): e = r.uniform(-5, 5); k.hop(u - 2.6, 1, 0, u + 2.6, 6, cao + e, vl('go', GO, .60, doc=1))
    k.sat = [hv(0, -5, L, 8)]; return k


def rao_coc(L=160, cao=56):
    """Rào sân tập: cọc tròn, hai thanh ngang, chạy theo u, gốc ở đầu đoạn."""
    k = Khoi(L + 70, L // 2 + 130, 35, 80)
    for z in (cao * .36, cao * .72): k.thanh((0, 0, z), (L, 0, z), 6, 8, g_go(.52))
    n = max(1, round(L / 40))
    for i in range(n + 1): k.tru(i * L / n, 0, 0, cao + (i * 37 % 7) - 3, 9, vl('go', GO, .54, doc=1), nap=vl('phang', ramp('#9c6640', '#c08a55', '#dcb47c'), .7))
    k.sat = [hv(-6, -9, L + 6, 9)]; return k


def moc_nhan_cheo(sd=0):
    """Mộc nhân tập võ."""
    k = Khoi(170, 210, 85, 165); g = lambda b: vl('go', GO, b, doc=1); k.tru(0, 0, 0, 10, 26, vl('van', GO, .44, p=9)); k.tru(0, 0, 10, 96, 17, g(.54), nap=g(.7)); k.tru(0, 0, 100, 122, 15, g(.60), lambda t: .8 + .34 * math.sin(math.pi * t), nap=g(.72)); k.tru(0, 0, 95, 101, 11, g(.4))
    for z, m in ((34, TRANH), (64, TRANH), (88, SON)): k.tru(0, 0, z, z + 6, 18, vl('phang', m, .6), nap=g(.6))
    k.thanh((-36, 6, 74), (36, 6, 74 - sd % 2 * 6), 8, 8, g_go(.62)); k.thanh((0, 0, 48), (0, 38, 50), 8, 8, g_go(.62)); k.sat = [hv(-20, -20, 20, 20)]; return k


def bia_cheo():
    """Bia rơm trên chân ba càng, mặt bia quay về v."""
    k = Khoi(220, 220, 110, 165)
    for e in (-1, 1): k.thanh((e * 10, -2, 96), (e * 34, 10, 0), 6, 0, g_go(.52))
    k.thanh((0, -4, 92), (0, -40, 0), 6, 0, g_go(.44)); A = np.linspace(0, math.tau, 33); z = 66; i = k.moi(); k.luoi([[(math.cos(a) * 42, v, z + math.sin(a) * 42) for a in A] for v in (-8, 8)], [[(a * 42, v) for a in A] for v in (0, 16)], vl('rom', TRANH, .5, q=8), i); K, R = ramp('#c8b98e', '#efe3c0', '#fff8e2'), ramp('#8f2f2a', '#c0453a', '#de7460')
    for j, (q, m) in enumerate(((42, TRANH), (33, K), (24, R), (14, K), (6, R))): v = 8.4 + j * .5; k.luoi([[(0, v, z)] * 33, [(math.cos(a) * q, v, z + math.sin(a) * q) for a in A]], [[(0, 0)] * 33, [(math.cos(a) * q, math.sin(a) * q) for a in A]], vl('phang', m, .62), i)
    k.sat = [hv(-38, -40, 38, 14)]; return k


def duoc_cheo():
    """Đuốc cắm cọc, lửa do game vẽ."""
    k = Khoi(90, 180, 45, 145); k.hop(-5, -5, 0, 5, 5, 78, g_go(.52, doc=1)); k.tru(0, 0, 74, 92, 14, vl('phang', DAX, .46), lambda t: .6 + .5 * t, nap=vl('phang', ramp('#1c1418', '#3a2420', '#5a3020'), .5)); k.lua = [(0, 0, 90)]; k.dn.append((*k.P((0, 0, 98))[:2], 210, 1.)); k.sat = [hv(-9, -9, 9, 9)]; return k


def phuon(mau='kem', vien='do'):
    """Phướn vải dài treo cột, hoa văn mây."""
    k = Khoi(150, 270, 60, 230); k.hop(-5, -5, 0, 5, 5, 182, vl('go', SON if vien == 'do' else GO, .54, doc=1)); k.thanh((-6, 0, 170), (52, 0, 170), 6, 6, g_go(.5)); k.tru(0, 0, 182, 192, 8, vl('phang', VANG, .6)); Z = np.linspace(168, 74, 8); f = lambda x, z: 4 + 4 * math.sin(z / 20 + x * .05)
    for j, (x0, x1, m) in enumerate(((6, 48, vien), (11, 43, mau))): i = k.moi(); k.luoi([[(x, f(x, z) + j, z - (0 if j == 0 else (z - 74) * .0) + j * (3 if z < 80 else -3 if z > 160 else 0)) for x in (x0, (x0 + x1) / 2, x1)] for z in Z], [[(x, 168 - z) for x in (0, 20, 40)] for z in Z], vl('vai', VAI[mau if j else vien], .60 if j else .48), i)
    k.moi(); k.luoi([[(27, 10, 128)] * 17, [(27 + math.cos(a) * 10, 10, 128 + math.sin(a) * 10) for a in np.linspace(0, math.tau, 17)]], [[(0, 0)] * 17, [(a, 10) for a in range(17)]], vl('vai', VAI[vien], .5)); k.sat = [hv(-9, -9, 9, 9)]; return k


def thap_den():
    """Tháp đèn đá cao ở sân nhà trưởng làng."""
    k = Khoi(200, 330, 100, 270); d = da; k.hop(-34, -34, 0, 34, 34, 16, d(.48)); k.hop(-27, -27, 16, 27, 27, 30, d(.58)); k.tru(0, 0, 30, 78, 24, vl('gach', DAX, .54, h=24, l=30), lambda t: 1 - .18 * t); k.hop(-26, -26, 78, 26, 26, 88, d(.66)); k.hop(-17, -17, 88, 17, 17, 118, vl('cua', DENG, .72, w=34, h=30, o=11))
    mai_cong(k, -17, -17, 17, 17, 114, 28, 20, vl('phang', DAX, .56, nhieu=.3), rg=.8, nhac=10, bo=DAX, dau=False); k.tru(0, 0, 142, 160, 11, d(.6), lambda t: .6 + .6 * math.sin(math.pi * t)); k.dn.append((*k.P((17, 17, 104))[:2], 170, .8)); k.sat = [hv(-34, -34, 34, 34)]; return k


if __name__ == '__main__':
    import time
    DS = dict(tranh=nha_tranh, cong=cong_lang, st=su_tu_da, ga=chuong_ga_cheo, leu=leu_cheo, **{f'ch{i}': (lambda i=i: chum_cheo(i)) for i in range(5)}, cui=cui_cheo, ao=phoi_ao, ban=ban_vuong, xe=xe_bao, ghe=ghe_da_cheo, bien=bien_go, mang=mang_cheo, gia=gia_phoi, hl=ho_lo_cheo, rao=rao_tre, raoc=rao_coc, moc=moc_nhan_cheo, bia=bia_cheo, duoc=duoc_cheo, ph=phuon, ph2=lambda: phuon('kem', 'xanh'), thap=thap_den,
              truong=lambda: lau(176, 104, 'xam', cot=SON, da=True, gian=(5, 2), mo=True, cao2=84), thuoc=lambda: lau(104, 138, 'xanh', tang=1, truc='v', cua='u', da=True, gian=(2, 3), den_='vang'))
    t0 = time.time(); W = 2000; X = Y = h = 0; q = Image.new('RGBA', (W, 3000), '#6f9a55')
    for n in (sys.argv[2:] or DS):
        t = time.time(); g = DS[n]().ve(); g = g.crop(g.getbbox()); print(n, g.size, round(time.time() - t, 1))
        if X + g.width > W: X, Y, h = 0, Y + h + 10, 0
        q.alpha_composite(g, (X, Y)); X += g.width + 14; h = max(h, g.height)
    q.crop((0, 0, W, Y + h)).save('/tmp/cheo/nhal.png'); print(time.time() - t0)
