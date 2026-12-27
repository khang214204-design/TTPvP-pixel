"""Nhà cửa, đồ vật nhìn chéo dùng chung mọi khu, dựng bằng bộ cheo.py. Mỗi hàm trả về Khoi có gốc ở giữa chân nhà."""
import sys
from cheo import *
TUONG_DA = ramp('#4a4450', '#6a6468', '#8a837f', '#a89f94', '#c4baa8', '#dcd3bf')
g_go = lambda b=.5, **o: vl('go', GO, b, **o)
mai = lambda mau, b=.52: vl('ngoi', NGOI[mau], b)


def lau(a, b, mau, tang=2, truc='u', san=22, cao1=142, cao2=120, ra=54, cua='v', cot=GO, tuong=VOI, da=False, bo=DA, den_='do', gian=(3, 2), doc=1.18, mo=False):
    """Nhà lầu: nền, hiên có lan can, tường khung gỗ, mái vành, tầng trên có lan can, mái có chái. a, b: nửa rộng theo u, v. cua: mặt có cửa và bậc."""
    H = san + cao1 + (cao2 + 60 if tang == 2 else 0) + 280; W = int((a + b + 2 * ra + 70) * 2); k = Khoi(W, H + int(a + b + 160), W // 2, H); h = 34; n = san; go = g_go; gc = lambda q=.5, **o: vl('go', cot, q, **o)
    if da: k.hop(-a - h - 8, -b - h - 8, 0, a + h + 8, b + h + 8, n, vl('gach', TUONG_DA, .56, h=11, l=38), vl('gach', TUONG_DA, .66, h=40, l=56))
    else:
        k.hop(-a - h, -b - h, 0, a + h, b + h, 7, vl('gach', TUONG_DA, .52, h=8, l=30))
        for u in np.linspace(-a - h + 6, a + h - 6, 5): k.hop(u - 6, b + h - 13, 7, u + 6, b + h, n, go(.42))
        for v in np.linspace(-b - h + 6, b + h - 6, 4): k.hop(a + h - 13, v - 6, 7, a + h, v + 6, n, go(.42))
        k.hop(-a - h, -b - h, n - 8, a + h, b + h, n, go(.44), vl('van', GO, .58, p=14, noi=1))
    e = h + (8 if da else 0)
    for i in range(3):
        z = n - 6 - i * 7; m1, m2 = (vl('gach', TUONG_DA, .56, h=9, l=40), vl('phang', TUONG_DA, .66)) if da else (go(.42), vl('van', GO, .60, p=9))
        if cua == 'v': k.hop(-42, b + e + i * 15, 0, 42, b + e + 15 + i * 15, z, m1, m2)
        else: k.hop(a + e + i * 15, -42, 0, a + e + 15 + i * 15, 42, z, m1, m2)
    gu, gv = gian; giua = (gu // 2) if cua == 'v' else (gv // 2); kinh = {(cua, giua): 'cua'}
    for m, g in (('v', gu), ('u', gv)):
        for i in range(g): kinh.setdefault((m, i), 'mo' if mo and m == cua else 'lon' if m == cua else 'so')
    tuong_go(k, -a, -b, a, b, n, n + cao1, gu, gv, tuong, cot, 11, 28, kinh); zt = n + cao1 - 22
    for u in np.linspace(-a - h + 8, a + h - 8, gu + 1): k.hop(u - 5, b + h - 13, n, u + 5, b + h - 3, zt + 8, gc(.60, doc=1))
    for v in np.linspace(-b - h + 8, b + h - 8, gv + 1)[:-1]: k.hop(a + h - 13, v - 5, n, a + h - 3, v + 5, zt + 8, gc(.60, doc=1))
    k.thanh((-a - h, b + h - 8, zt), (a + h, b + h - 8, zt), 8, 11, gc()); k.thanh((a + h - 8, -b - h, zt), (a + h - 8, b + h, zt), 8, 11, gc())
    x, y = a + h - 8, b + h - 8; R = [((-x, y, n), (-48, y, n)), ((48, y, n), (x, y, n)), ((x, -y, n), (x, y, n))] if cua == 'v' else [((-x, y, n), (x, y, n)), ((x, -y, n), (x, -48, n)), ((x, 48, n), (x, y, n))]
    for p, q in R: lan_can(k, p, q, gc(), cao=30, buoc=12)
    vach = vl('vua', VOI, .62)
    if tang == 1:
        run = (b if truc == 'u' else a) + ra; mai_cong(k, -a, -b, a, b, zt + 8, run * doc, ra, mai(mau), truc, rg=.46, nhac=22, vach=vach, bo=bo); zm, A, B = zt + 8, a, b
    else:
        a2, b2 = a - 10, b - 10; z1 = zt + 8; mai_cong(k, -a, -b, a, b, z1, 54, ra + 6, mai(mau), nhac=20, trong=(-a2, -b2, a2, b2), bo=bo)
        z2 = z1 + 48; k.hop(-a2 - 18, -b2 - 18, z2 - 5, a2 + 18, b2 + 18, z2, gc(.48)); tuong_go(k, -a2, -b2, a2, b2, z2, z2 + cao2, gu + 1, gv + 1, tuong, cot, 9, 24, {(cua, (gu + 1) // 2): 'cua'})
        lan_can(k, (-a2 - 14, b2 + 14, z2), (a2 + 14, b2 + 14, z2), gc(), cao=28, buoc=12); lan_can(k, (a2 + 14, -b2 - 14, z2), (a2 + 14, b2 + 14, z2), gc(), cao=28, buoc=12)
        r2 = ra - 12; run = (b2 if truc == 'u' else a2) + r2; zm, A, B = z2 + cao2 - 8, a2, b2; mai_cong(k, -a2, -b2, a2, b2, zm, run * doc, r2, mai(mau), truc, rg=.50, nhac=22, vach=vach, bo=bo)
        for u in np.linspace(-a - ra + 8, a + ra - 4, gu + 1): treo(k, (u, b + ra - 2, z1 - 6), den_, 1.)
        for v in np.linspace(-b - ra + 8, b + ra - 4, gv + 1)[:-1]: treo(k, (a + ra - 2, v, z1 - 6), den_, 1.)
    q = ra - (22 if tang == 2 else 10)
    for u, v in ((-A - q, B + q), (A + q, B + q), (A + q, -B - q)): treo(k, (u, v, zm + 2), den_, 1., 2 if tang == 2 else 1)
    k.sat = [hv(-a - e, -b - e, a + e, b + e), hv(-44, b + e, 44, b + e + 45) if cua == 'v' else hv(a + e, -44, a + e + 45, 44)]; k.cho_di = k.sat[1:]; return k
def hv(u0, v0, u1, v1): return [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]


def nha_nho(a, b, mau, truc='u', cua='v', cao=118, rom=False, doc=1.15, ra=30, sd=0):
    """Nhà một tầng mái hai dốc, có tường đầu hồi khung gỗ."""
    k = Khoi(int((a + b + 2 * ra + 40) * 2), int(cao + (b if truc == 'u' else a) * 1.4 + a + b + 190)); k.oy = k.h - int((a + b) / 2 + 60); m = vl('rom', TRANH, .56) if rom else mai(mau)
    k.hop(-a - 14, -b - 14, 0, a + 14, b + 14, 10, vl('gach', TUONG_DA, .55, h=10, l=36)); gu, gv = max(2, round(a / 40)), max(2, round(b / 40)); kinh = {(cua, (gu if cua == 'v' else gv) // 2): 'cua'}
    tuong_go(k, -a, -b, a, b, 10, 10 + cao, gu, gv, VOI, GO, 10, 24, kinh); run = (b if truc == 'u' else a) + ra
    mai_cong(k, -a, -b, a, b, 10 + cao - 14, run * doc, ra, m, truc, rg=1, nhac=0 if rom else 9, vach=vl('vua', VOI, .60), bo=TRANH if rom else DA, dau=not rom)
    if cua == 'v': k.hop(-30, b + 14, 0, 30, b + 34, 5, vl('phang', TUONG_DA, .6)); treo(k, (-34, b + ra - 6, cao - 8), 'vang', .95)
    else: k.hop(a + 14, -30, 0, a + 34, 30, 5, vl('phang', TUONG_DA, .6)); treo(k, (a + ra - 6, 34, cao - 8), 'vang', .95)
    k.sat = [hv(-a - 14, -b - 14, a + 14, b + 14)]; return k


VAI = dict(kem=ramp('#8a7560', '#ab9678', '#c9b795', '#e2d4b2', '#f4ead0'), do=ramp('#6b2026', '#8f2f2f', '#b5453a', '#d2624a', '#e88a68'), xanh=ramp('#1f3e58', '#2d587a', '#3f7699', '#5d98b4', '#8dbccb'), cam=ramp('#8a4320', '#b05f2a', '#d07f38', '#e8a354', '#f6c886'), luc=ramp('#24503f', '#33704f', '#4a9060', '#72b07a', '#a4cf9c'))
def qua_sp(mau, n, w=36, sd=0, dai=False):
    """Một đống hoa quả nhỏ."""
    s = Sprite(w, 26); r = np.random.default_rng(sd); P = sorted([(r.uniform(6, w - 6), r.uniform(9, 21)) for _ in range(n)], key=lambda p: p[1])
    for x, y in P: m = s.ell(x, y, 5.6, 4 if dai else 5.2); s.fill(han(m), VIEN); s.part(m, mau, None, base=.62, vol=1.4)
    return s.image()
QUA = [ramp('#7a1f22', '#b8322c', '#de5a40', '#f49a78'), ramp('#8a4a16', '#c87420', '#eda036', '#fbd078'), ramp('#2c5a2a', '#4a8636', '#78b048', '#b2d878'), ramp('#4a2a66', '#6e4290', '#9a6cb8', '#c8a2d8'), ramp('#8a7420', '#c4a62e', '#ecd454', '#fbf0a0')]


def quay(mau='kem', hang='qua', truc='u', soc=None, sd=0, va=True):
    """Quầy hàng: bốn cọc, mái vải dốc về phía trước, kệ bậc bày hàng."""
    k = Khoi(330, 400, 165, 290); a, b = 66, 44; go = g_go; S = (lambda u, v, z: (u, v, z)) if truc == 'u' else (lambda u, v, z: (v, u, z))
    def hop(u0, v0, z0, u1, v1, z1, *q, **o): p, r = S(u0, v0, z0), S(u1, v1, z1); return k.hop(*p, *r, *q, **o)
    for u in (-a, a):
        for v, z in ((-b, 192), (b, 168)): hop(u - 5, v - 5, 0, u + 5, v + 5, z, go(.56, doc=1))
    for i, (v0, z) in enumerate(((-26, 58), (-4, 42), (18, 26))): hop(-a + 8, v0, 0, a - 8, v0 + 22, z, vl('van', GO, .46, p=13), vl('go', GO, .44))
    r = np.random.default_rng(sd); m = vl('vai', VAI[mau], .60, **(dict(soc=soc[0], rp2=VAI[soc[1]]) if soc else {})); N = 9
    q = [[S(u, -b - 14 + (2 * b + 40) * t, 196 - 34 * t - 9 * math.sin(math.pi * t) - 4 * math.sin(math.pi * (u + a + 14) / (2 * a + 28) * 3) * t) for u in np.linspace(-a - 14, a + 14, 13)] for t in np.linspace(0, 1, N)]
    st = [[(u + a + 14, t * 128) for u in np.linspace(-a - 14, a + 14, 13)] for t in np.linspace(0, 1, N)]; k.moi(); k.luoi(q, st, m)
    k.moi(); k.luoi([q[-1], [(x, y, z - 13 - 4 * (i % 2)) for i, (x, y, z) in enumerate(q[-1])]], [st[-1], [(x, y + 14) for x, y in st[-1]]], vl('vai', VAI[mau], .46, **(dict(soc=soc[0], rp2=VAI[soc[1]]) if soc else {})))
    c = 12 if truc == 'u' else 0; e = [p[-1] for p in q] if truc == 'u' else [p[0] for p in q]
    for z, v in ((190, -b), (163, b)): k.thanh(S(-a - 16, v, z), S(a + 16, v, z), 6, 6, go(.6))
    if va and not soc:
        for u, t, mm in ((-26, .3, 'cam'), (22, .52, 'do')): p = lambda x, y: S(x, -b - 14 + (2 * b + 40) * y, 197.5 - 34 * y - 9 * math.sin(math.pi * y)); k.moi(); k.luoi([[p(u, t), p(u + 26, t)], [p(u, t + .2), p(u + 26, t + .2)]], [[(0, 0), (26, 0)], [(0, 24), (26, 24)]], vl('vai', VAI[mm], .5))
    for i, (v, z) in enumerate(((-15, 58), (7, 42), (29, 26))):
        for j, u in enumerate((-44, -15, 14, 43)):
            if hang == 'qua': g = qua_sp(QUA[(i * 4 + j * 3 + sd) % 5], 13, sd=sd * 20 + i * 4 + j, dai=(i + j) % 3 == 0)
            elif hang == 'gom': g = chum_nho((i * 4 + j + sd) % 4)
            elif hang == 'vai': g = cuon_vai((i * 4 + j + sd) % 5)
            else: g = goi_thuoc((i * 4 + j + sd) % 4)
            k.dan(g, S(u, v, z + 3), (.5, .86), 12)
    treo(k, S(a + 8, b + 6, 160), 'vang', .8, 1, 130, .55); k.sat = [hv(*(S(-a - 6, -b - 6, 0)[:2]), *(S(a + 6, b + 6, 0)[:2]))]; return k
def chum_nho(i):
    s = Sprite(24, 32); rp = [ramp('#4a2420', '#7a3c2e', '#a85c40', '#d08a60'), ramp('#1e3a50', '#2f5c78', '#4a86a0', '#86b8c4'), ramp('#5a4a3a', '#8a7458', '#b89c78', '#e0c8a0'), ramp('#24403a', '#3a6654', '#5c8e70', '#94bc98')][i]
    m = s.ell(12, 20, 9, 9.5) | s.poly([(8, 5), (16, 5), (17, 14), (7, 14)], False); s.fill(han(m), VIEN); s.part(m, rp, None, base=.58, vol=1.5); s.fill(s.ell(12, 6, 4, 1.8), VIEN); s.fill(s.poly([(4, 18), (20, 18), (20, 20), (4, 20)], False) & m, rp[3]); return s.image()
def cuon_vai(i):
    s = Sprite(30, 24); rp = list(VAI.values())[i]
    for y in (17, 10): m = s.stroke([(6, y + 1), (24, y - 2)], 9); s.fill(han(m), VIEN); s.part(m, rp, None, base=.58, vol=1.3); s.fill(s.ell(24, y - 2, 2.4, 3.2), rp[4]); s.fill(s.ell(24, y - 2, 1, 1.4), rp[0])
    return s.image()
def goi_thuoc(i):
    s = Sprite(28, 26); m = s.poly([(4, 10), (24, 10), (26, 22), (2, 22)], False); s.fill(han(m), VIEN); s.part(m, GO, None, base=.5, vol=1); r = np.random.default_rng(i)
    for x, y in [(r.uniform(6, 22), r.uniform(5, 14)) for _ in range(16)]: q = s.stroke([(x, y), (x + r.uniform(-4, 4), y - 5)], 2.4, 1); s.fill(q, tuple(int(c) for c in [LA['xanh'][3], LA['vang'][3], QUA[0][2], LA['truc'][4]][i]))
    return s.image()


def thung_cheo(kieu=0):
    """Đồ lẻ: 0 hòm gỗ, 1 thùng rượu, 2 ba hòm chồng, 3 hai thùng."""
    k = Khoi(220, 220, 110, 150); go = g_go
    def hom(u, v, z, r, h): i = k.hop(u - r, v - r, z, u + r, v + r, z + h, vl('van', GO, .52, p=11)); [k.hop(u + x * r - 3, v + r - 3 if y else v - r, z, u + x * r + 3, v + r + 2, z + h + 1, go(.38)) for x, y in ((-1, 1), (1, 1))]; k.hop(u + r - 3, v - r - 2, z, u + r + 2, v - r + 4, z + h + 1, go(.38)); k.thanh((u - r, v + r + 1, z + h - 7), (u + r, v + r + 1, z + h - 7), 3, 7, go(.42)); k.thanh((u + r + 1, v - r, z + h - 7), (u + r + 1, v + r, z + h - 7), 3, 7, go(.42))
    def tg(u, v, z=0): i = k.tru(u, v, z, z + 46, 21, vl('van', GO, .54, p=8, doc=1), lambda t: .86 + .22 * math.sin(math.pi * t), nap=vl('van', GO, .58, p=8)); [k.tru(u, v, z + q, z + q + 5, 22.6, vl('phang', ramp('#2c2a34', '#474652', '#6a6974', '#92909a'), .5), nap=vl('van', GO, .58, p=8)) for q in (9, 32)]
    if kieu == 0: hom(0, 0, 0, 24, 36)
    if kieu == 1: tg(0, 0)
    if kieu == 2: hom(-26, 0, 0, 23, 34); hom(26, 4, 0, 23, 34); hom(-4, -2, 34, 20, 30)
    if kieu == 3: tg(-22, 0); tg(24, 6)
    R = 24 if kieu < 2 else 50; k.sat = [hv(-R, -24, R, 28)]; return k


def den_duong(co=None):
    """Cột đèn đường: cột gỗ, xà ngang, hai đèn; co: màu cờ phướn treo thay một đèn."""
    k = Khoi(200, 300, 100, 262); k.hop(-13, -13, 0, 13, 13, 9, vl('phang', TUONG_DA, .58)); k.hop(-5, -5, 9, 5, 5, 206, g_go(.56, doc=1)); k.thanh((-44, 0, 186), (44, 0, 186), 6, 7, g_go(.56)); k.thanh((-50, 0, 204), (50, 0, 204), 16, 5, vl('phang', NGOI['xam'], .5))
    if co: k.moi(); k.luoi([[(u, 4, 184), (u + 24, 4, 184)] if False else [(x, 4 + 3 * math.sin(z / 22), z) for x in (-22, 22)] for z in np.linspace(182, 60, 9)], [[(x, 182 - z) for x in (0, 44)] for z in np.linspace(182, 60, 9)], vl('vai', VAI[co], .52)); k.moi(); k.luoi([[(-12, 7, 150), (12, 7, 150)], [(-12, 7, 100), (12, 7, 100)]], [[(0, 0), (24, 0)], [(0, 50), (24, 50)]], vl('vai', VAI['kem'], .6))
    else: treo(k, (-36, 0, 186), 'vang', 1.05, 1, 230, .85); treo(k, (36, 0, 186), 'vang', 1.05, 1, 230, .85)
    k.sat = [hv(-14, -14, 14, 14)]; return k


def coc_day(du, dv, sau=False):
    """Hai cọc và dây thừng nối về phía (du, dv): một nhịp rào bờ hồ. Gốc ở cọc đầu."""
    k = Khoi(int(abs(du - dv) + 60), int(abs(du + dv) / 2 + 110)); k.ox = 30 + max(0, int(-(du - dv))); k.oy = 80 + max(0, int(-(du + dv) / 2)); k.tru(0, 0, 0, 44, 8, g_go(.52, doc=1), nap=g_go(.7)); k.tru(0, 0, 30, 36, 9.4, vl('phang', TRANH, .5), nap=g_go(.7))
    if du or dv: k.day((0, 0, 34), (du, dv, 34), vl('phang', TRANH, .52), 9, 4)
    k.sat = []; return k


def gieng_cheo():
    """Giếng đá có mái che."""
    k = Khoi(320, 380, 160, 270); da = vl('gach', TUONG_DA, .56, h=12, l=22); k.tru(0, 0, 0, 7, 76, vl('phang', TUONG_DA, .6)); k.tru(0, 0, 7, 42, 54, da, nap=vl('phang', TUONG_DA, .70)); k.tru(0, 0, 42, 42.6, 40, da, nap=vl('phang', ramp('#101a2c', '#1a2c48', '#28486a', '#3f6c8c'), .40))
    for u in (-46, 46): k.hop(u - 5, -5, 7, u + 5, 5, 146, g_go(.56, doc=1))
    k.thanh((-46, 0, 108), (46, 0, 108), 9, 9, g_go(.5)); k.day((0, 0, 108), (0, 1, 62), vl('phang', TRANH, .5), 0, 4, 3); k.tru(4, 2, 50, 72, 13, vl('van', GO, .52, p=6, doc=1)); mai_cong(k, -46, -24, 46, 24, 138, 52, 22, vl('van', GO, .52, p=15, doc=1), rg=1, nhac=0, bo=GO, dau=False)
    treo(k, (-58, 36, 136), 'do', .9); treo(k, (60, 36, 136), 'do', .9); k.sat = [[(52 * math.cos(a), 52 * math.sin(a)) for a in np.linspace(0, math.tau, 13)[:-1]]]; return k


GACH_TUONG = ramp('#33323e', '#4c4c58', '#6a6a74', '#8a8a90', '#aaa9a8', '#cbc8c0')
def tuong_thanh(L, day=46, cao=196):
    """Một đoạn tường thành dài L theo u, có lỗ châu mai. Gốc ở chân mặt trong (v = 0), đoạn chạy u từ 0 tới L."""
    k = Khoi(L + day + 60, int(L / 2 + cao + 90), day + 20, cao + 60); m = vl('gach', GACH_TUONG, .50, h=17, l=40)
    k.hop(0, -day, 0, L, 0, cao, m, vl('gach', GACH_TUONG, .62, h=22, l=44)); k.hop(-1, -2, cao - 14, L + 1, 5, cao - 6, vl('phang', GACH_TUONG, .62)); k.hop(-2, -4, 0, L + 2, 10, 16, vl('gach', GACH_TUONG, .46, h=16, l=54))
    for u in np.arange(0, L - 5, 48): k.hop(u, -11, cao, u + 32, 0, cao + 26, m, vl('phang', GACH_TUONG, .70)); k.hop(u, -day, cao, u + 32, -day + 11, cao + 26, m, vl('phang', GACH_TUONG, .70))
    k.sat = [hv(0, -day, L, 10)]; return k


def cong_thanh(cao=236):
    """Cổng thành: đế gạch cao có cửa vòm, vọng lâu mái ngói đen bên trên. Gốc giữa chân mặt trong."""
    a, d = 175, 120; k = Khoi(760, 860, 380, 640); m = vl('gach', GACH_TUONG, .52, h=17, l=40)
    k.hop(-a, -d, 0, a, 0, cao, m, vl('gach', GACH_TUONG, .62, h=26, l=46)); k.hop(-a - 6, -d, 0, a + 6, 10, 20, vl('gach', GACH_TUONG, .46, h=20, l=54)); k.hop(-a - 3, -d, cao - 14, a + 3, 6, cao - 4, vl('phang', GACH_TUONG, .64))
    r, z0 = 62, 84; A = [math.pi * t for t in np.linspace(0, 1, 17)]            # vòm: vành đá rồi lòng cổng tối
    for R, vv, mm in ((r + 13, 11, vl('gach', TUONG_DA, .66, h=400, l=22)), (r, 12.5, vl('phang', ramp('#14101a', '#1e1824', '#2c2430', '#40343c'), .34))):
        k.moi(); v = vv; k.luoi([[(-R, v, 0), (-R, v, z0)] + [(-math.cos(t) * R, v, z0 + math.sin(t) * R) for t in A] + [(R, v, 0)], [(0, v, 0), (0, v, z0)] + [(0, v, z0)] * len(A) + [(0, v, 0)]], [[(0, 0), (z0, 0)] + [(z0 + t * R, 0) for t in A] + [(2 * z0 + 3.14 * R, 0)], [(0, R)] * (len(A) + 3)], mm, bong=False)
    k.moi(); k.luoi([[(-r, 13, 0), (r, 13, 0)], [(-r + 30, 13, 46), (r + 14, 13, 46)]], [[(0, 0), (124, 0)], [(20, 60), (110, 60)]], vl('gach', TUONG_DA, .40, h=26, l=40), bong=False)
    for u in np.arange(-a, a - 10, 50): k.hop(u, -11, cao, u + 32, 0, cao + 24, m, vl('phang', GACH_TUONG, .70))
    for v in np.arange(-d, -12, 50): k.hop(a - 11, v, cao, a, v + 32, cao + 24, m, vl('phang', GACH_TUONG, .70))
    k.cong = (0, -d / 2, 0); a2, b2 = 116, 34; tuong_go(k, -a2, -b2, a2, b2, cao, cao + 104, 5, 2, VOI, SON, 10, 22, {('v', 2): 'cua'})
    mai_cong(k, -a2, -b2, a2, b2, cao + 94, 88, 40, mai('den'), rg=.5, nhac=24, vach=vl('vua', SON, .5), bo=DA)
    for u in (-a2 - 24, 0, a2 + 24): treo(k, (u, b2 + 26, cao + 94), 'do', 1.)
    k.cong = (0, 0, 0)
    for u in (-r - 34, r + 34): treo(k, (u, 16, 150), 'do', 1.25, 1, 230, .8)
    k.sat = [hv(-a - 6, -d, a + 6, 12)]; return k


def ben_go(n=6):
    """Bến gỗ chạy theo u từ bờ ra hồ, dài n * 40."""
    L = n * 40; k = Khoi(L + 160, L // 2 + 150, 100, 60)
    for u in range(0, L + 1, 80):
        for v in (-34, 34): k.tru(u, v, -26, 34, 8, g_go(.46, doc=1), nap=g_go(.66))
    k.hop(-10, -38, 2, L + 6, 38, 11, g_go(.40), vl('van', GO, .56, p=14, doc=1)); k.sat = []; return k


def tuong2(L, cao=196, day=46, ngoai=False):
    """Tường thành chạy theo u, gốc ở đầu đoạn, chân mặt nhìn thấy ở v = 0. ngoai: tường phía gần người xem (thấy mặt ngoài)."""
    k = tuong_thanh(L, day, cao); return k


def cong2(ngoai=False, cao=236):
    """Cổng thành có lối đi thật: hai khối đế hai bên, người đi qua giữa. ngoai: cổng ở mặt gần người xem."""
    k = cong_thanh(cao); a, d, r = 181, 120, 60; k.sat = [hv(-a, -d, -r, 12), hv(r, -d, a, 12)]; k.xep = [hv(-a, -d, a, 12)]; return k


def thap_goc(cao=240, r=78):
    """Tháp canh góc thành."""
    k = Khoi(460, 560, 230, 440); m = vl('gach', GACH_TUONG, .52, h=17, l=40); k.hop(-r, -r, 0, r, r, cao, m, vl('gach', GACH_TUONG, .62, h=26, l=46)); k.hop(-r - 6, -r - 6, 0, r + 6, r + 6, 18, vl('gach', GACH_TUONG, .46, h=18, l=54)); k.hop(-r - 4, -r - 4, cao - 14, r + 4, r + 4, cao - 4, vl('phang', GACH_TUONG, .64))
    for c in np.arange(-r, r - 20, 46):
        for p in ((c, r - 11, c + 30, r), (c, -r, c + 30, -r + 11), (r - 11, c, r, c + 30), (-r, c, -r + 11, c + 30)): k.hop(p[0], p[1], cao, p[2], p[3], cao + 24, m, vl('phang', GACH_TUONG, .70))
    for u, v in ((-34, 34), (34, 34), (34, -34)): k.hop(u - 5, v - 5, cao, u + 5, v + 5, cao + 70, vl('go', SON, .56, doc=1))
    mai_cong(k, -34, -34, 34, 34, cao + 62, 62, 34, mai('den'), rg=.6, nhac=16, vach=vl('vua', SON, .5)); treo(k, (62, 62, cao + 64), 'do', 1.); k.sat = [hv(-r - 6, -r - 6, r + 6, r + 6)]; return k


def tuong_san(L, mau='ngoc', cao=64):
    """Tường sân thấp quét vôi, đội ngói hai dốc, chạy theo u."""
    k = Khoi(L + 90, int(L / 2 + cao + 90), 45, cao + 50); d = 9; k.hop(0, -d, 0, L, d, 10, vl('gach', TUONG_DA, .52, h=10, l=30)); k.hop(0, -d + 1, 10, L, d - 1, cao, vl('vua', VOI, .64, mai=cao - 20)); m = vl('ngoi', NGOI[mau], .52, p=15, q=14); i = k.moi()
    for e in (-1, 1): k.luoi([[(-3, 0, cao + 17), (L + 3, 0, cao + 17)], [(-3, e * 21, cao - 2), (L + 3, e * 21, cao - 2)]], [[(0, 0), (L, 0)], [(0, 28), (L, 28)]], m, i)
    k.hop(-3, 20, cao - 8, L + 3, 21, cao - 1, vl('phang', NGOI[mau], .40)); k.thanh((-4, 0, cao + 12), (L + 4, 0, cao + 12), 9, 9, vl('phang', NGOI[mau], .60)); k.sat = [hv(-2, -d, L + 2, d)]; return k


def cong_san(mau='ngoc', cot=SON):
    """Cổng sân nhỏ có mái, đi qua được. Trải theo u, rộng 104."""
    k = Khoi(330, 330, 165, 250); go = vl('go', cot, .56, doc=1)
    for u in (-46, 46): k.hop(u - 7, -7, 0, u + 7, 7, 108, go); k.hop(u - 10, -10, 0, u + 10, 10, 9, vl('phang', TUONG_DA, .6))
    k.thanh((-58, 0, 92), (58, 0, 92), 8, 12, vl('go', cot, .5)); mai_cong(k, -50, -8, 50, 8, 108, 34, 22, mai(mau), rg=1, nhac=10, vach=vl('vua', VOI, .6)); treo(k, (-28, 10, 92), 'do', .85); treo(k, (28, 10, 92), 'do', .85)
    k.sat = [hv(-56, -9, -37, 9), hv(37, -9, 56, 9)]; k.xep = [hv(-56, -9, 56, 9)]; return k


DONG = ramp('#3a2418', '#5e3c20', '#8a5f2c', '#b5873f', '#d8b061', '#f2d896')
def dai_da():
    """Đài thu đồ: ba bậc đá tròn, bia đá cao ở giữa, hai đỉnh đồng."""
    k = Khoi(560, 560, 280, 400); dm = vl('phang', TUONG_DA, .60, nhieu=.2)
    for i, r in enumerate((150, 128, 106)): k.tru(0, 0, i * 11, i * 11 + 11, r / .72, vl('gach', TUONG_DA, .54, h=11, l=36), n=30, nap=vl('gach', TUONG_DA, .66, h=42, l=62))
    k.hop(-46, -30, 33, 46, 30, 48, dm); k.hop(-38, -23, 48, 38, 23, 64, vl('gach', TUONG_DA, .56, h=16, l=76)); da = vl('phang', ramp('#4c4e54', '#696c70', '#878a8a', '#a4a6a2', '#bfc0b8', '#d8d8cc'), .56, nhieu=.34); k.hop(-29, -12, 64, 29, 12, 236, da); k.hop(-23, -10, 236, 23, 10, 246, da); k.hop(-14, -8, 246, 14, 8, 254, da)
    k.moi(); k.tam((-20, 12.8, 92), (40, 0, 0), (0, 0, 126), vl('phang', ramp('#4c4e54', '#696c70', '#878a8a', '#a4a6a2', '#bfc0b8', '#d8d8cc'), .42, nhieu=.2)); vg = vl('phang', VANG, .62)
    for z, w in ((200, 26), (178, 18), (158, 26), (136, 14), (114, 24)): k.moi(); k.tam((-w / 2, 13.6, z), (w, 0, 0), (0, 0, 4), vg); k.tam((-2, 13.6, z - 7), (4, 0, 0), (0, 0, 15), vg)
    for u in (-74, 74):
        for a in (.5, 2.6, 4.7): k.tru(u + math.cos(a) * 13, 40 + math.sin(a) * 13, 33, 48, 4, vl('phang', DONG, .5))
        k.tru(u, 40, 45, 74, 25, vl('phang', DONG, .54), lambda t: .72 + .5 * math.sin(math.pi * (.2 + t * .62)), nap=vl('phang', ramp('#2a1c18', '#3c2a20', '#503824'), .5)); k.tru(u, 40, 70, 75, 25, vl('phang', DONG, .66), nap=vl('phang', ramp('#2a1c18', '#3c2a20', '#6a3c24'), .5))
        for e in (-1, 1): k.hop(u + e * 22 - 3, 38, 70, u + e * 22 + 3, 44, 88, vl('phang', DONG, .6))
        k.khoi.append((u, 40, 90))
    k.sat = [[(152 * math.cos(a), 152 * math.sin(a)) for a in np.linspace(0, math.tau, 25)[:-1]]]; return k


def ren(mau=None):
    """Tiệm rèn: mái ván (hoặc mái ngói màu mau) trên sáu cột, lò đá có lửa và ống khói."""
    k = Khoi(700, 660, 350, 440); a, b = 130, 80; g = g_go; k.hop(-a - 12, -b - 12, 0, a + 12, b + 12, 7, vl('gach', TUONG_DA, .48, h=7, l=30), vl('gach', TUONG_DA, .54, h=36, l=50))
    L = -a + 104; k.hop(L, -b, 7, a, -b + 8, 128, vl('van', GO, .42, p=13, doc=1))
    for u in (L + 6, (L + a) / 2, a - 6):
        for v in (-b + 6, b - 6): k.hop(u - 6, v - 6, 7, u + 6, v + 6, 138, g(.56, doc=1))
    for v in (-b + 6, b - 6): k.thanh((L, v, 126), (a, v, 126), 9, 11, g(.5))
    k.thanh((a - 6, -b, 126), (a - 6, b, 126), 9, 11, g(.5)); lo = vl('gach', TUONG_DA, .46, h=13, l=24); k.hop(-a + 14, -b + 74, 7, -a + 92, -b + 142, 84, lo, vl('gach', TUONG_DA, .58, h=20, l=26)); k.hop(-a + 26, -b + 76, 84, -a + 74, -b + 120, 236, lo, vl('phang', ramp('#1c161c', '#2c2228', '#3c3034'), .5)); k.hop(-a + 22, -b + 72, 220, -a + 78, -b + 124, 230, vl('phang', TUONG_DA, .6))
    k.moi(); A = np.linspace(0, math.pi, 13); v = -b + 143.2; c = -a + 53
    for R, mm in ((27, vl('phang', TUONG_DA, .70)), (20, vl('phang', ramp('#5a1c14', '#a8351a', '#ea6a24', '#ffab42', '#ffe08a'), .70, nhieu=.8))): k.moi(); v += .8; k.luoi([[(c - math.cos(x) * R, v, 28 + math.sin(x) * R) for x in A], [(c - math.cos(x) * R, v, 16) for x in A]], [[(x * R, 40) for x in A], [(x * R, 0) for x in A]], mm, bong=False)
    k.lua = [(c, v + 1, 20)]; k.khoi = [(-a + 50, -b + 98, 236)]; k.dn.append((*k.P((c, v + 30, 30))[:2], 190, .9))
    for u in (30, 72): k.hop(u - 16, -b + 12, 7, u + 16, -b + 30, 60, vl('van', GO, .46, p=12), g(.6)); 
    for i, u in enumerate((24, 40, 56, 72, 88)): k.thanh((u, -b + 9, 72 + i % 2 * 6), (u, -b + 9.5, 112), 4, 5, vl('phang', ramp('#5a6270', '#8a929c', '#b8c0c6', '#e0e6e6'), .6))
    run = b + 26; mai_cong(k, L, -b, a, b, 136, run * .72, 26, mai(mau) if mau else vl('van', GO, .52, p=17, doc=1, noi=1), rg=1, nhac=10 if mau else 0, vach=vl('van', GO, .42, p=12, doc=1), bo=DA if mau else GO, dau=bool(mau))
    # đe trên gốc cây, bàn đồ nghề phía trước
    k.cong = (60, 0, 0)
    k.tru(-20, 34, 7, 32, 20, vl('van', GO, .46, p=7, doc=1), nap=g(.6)); thep = vl('phang', ramp('#23252e', '#393d49', '#565c68', '#7e8590', '#a8aeb4'), .56); k.hop(-30, 28, 32, -10, 40, 40, thep); k.hop(-40, 25, 40, 2, 43, 50, thep); k.thanh((2, 34, 43), (16, 34, 46), 8, 5, thep)
    k.cong = (0, 0, 0)
    k.sat = [hv(-a - 6, -b - 6, a + 6, -b + 8), hv(-a + 8, -b + 66, -a + 98, -b + 150), hv(a - 14, b - 14, a, b), hv((L + a) / 2 - 7, b - 14, (L + a) / 2 + 7, b), hv(L, b - 14, L + 12, b), hv(18, 18, 76, 52), hv(a - 14, -b, a, -b + 14)]; k.xep = [hv(-a - 6, -b - 6, a + 6, b)]; return k


def gia_vk():
    """Giá binh khí."""
    k = Khoi(220, 260, 110, 190); g = g_go
    for u in (-44, 44): k.hop(u - 4, -4, 0, u + 4, 4, 70, g(.54, doc=1)); k.thanh((u, -16, 0), (u, 16, 0), 7, 6, g(.46))
    for z in (26, 62): k.thanh((-48, 0, z), (48, 0, z), 7, 6, g(.56))
    th = vl('phang', ramp('#5a6270', '#8a929c', '#b8c0c6', '#e0e6e6'), .66)
    for i, u in enumerate((-32, -16, 0, 16, 32)): k.thanh((u, 5, 6), (u, 3, 100 + i % 2 * 12), 4, 4, g(.6)); k.hop(u - 2, 1, 6, u + 2, 5, 100 + i % 2 * 12, vl('go', SON if i % 2 else GO, .56, doc=1)); k.hop(u - 4, 1, 100 + i % 2 * 12, u + 4, 4, 122 + i % 2 * 12, th)
    k.sat = [hv(-48, -16, 48, 16)]; return k


def bang_cao():
    """Bảng cáo thị có mái."""
    k = Khoi(320, 330, 160, 250); g = g_go
    for u in (-58, 58): k.hop(u - 6, -6, 0, u + 6, 6, 128, g(.56, doc=1))
    k.hop(-54, -4, 40, 54, 4, 116, vl('van', GO, .46, p=13)); giay = vl('phang', ramp('#a8946c', '#cdb98a', '#e6d6ac', '#f6ecd0'), .72)
    for u, z, w, h in ((-46, 62, 26, 40), (-14, 54, 30, 50), (22, 70, 26, 34)): k.moi(); k.tam((u, 5, z), (w, 0, 0), (0, 0, h), giay); [k.tam((u + 4, 5.6, z + h - 9 - i * 7), (w - 9 - (i % 2) * 5, 0, 0), (0, 0, 2.4), vl('phang', GOTOI, .5)) for i in range(int(h / 7) - 1)]
    k.moi(); k.tam((26, 5.8, 72), (8, 0, 0), (0, 0, 8), vl('phang', SON, .5)); mai_cong(k, -58, -8, 58, 8, 124, 36, 22, mai('xam'), rg=1, nhac=9, vach=vl('vua', VOI, .6)); k.sat = [hv(-64, -10, 64, 10)]; return k


def ban_ghe():
    """Bàn gỗ, hai ghế dài, ấm trà."""
    k = Khoi(240, 180, 120, 110); g = g_go
    for u in (-34, 34):
        for v in (-18, 18): k.hop(u - 4, v - 4, 0, u + 4, v + 4, 36, g(.42, doc=1))
    k.hop(-42, -26, 36, 42, 26, 43, g(.46), vl('van', GO, .60, p=13))
    for v in (-46, 46): k.hop(-36, v - 9, 16, 36, v + 9, 22, g(.46), vl('van', GO, .58, p=9)); [k.hop(u - 4, v - 6, 0, u + 4, v + 6, 16, g(.40)) for u in (-28, 28)]
    k.dan(chum_nho(1), (-8, 0, 45), (.5, .9), 10); k.dan(chum_nho(2), (18, 6, 44), (.5, .9), 10); k.sat = [hv(-42, -54, 42, 54)]; return k


def den_da():
    """Đèn đá trước cửa."""
    k = Khoi(120, 180, 60, 140); d = vl('phang', TUONG_DA, .58, nhieu=.25); k.hop(-16, -16, 0, 16, 16, 9, d); k.hop(-7, -7, 9, 7, 7, 52, d); k.hop(-14, -14, 52, 14, 14, 60, d); k.hop(-11, -11, 60, 11, 11, 82, vl('cua', DENG, .74, w=22, h=22, o=9)); k.hop(-18, -18, 82, 18, 18, 89, d); k.hop(-11, -11, 89, 11, 11, 97, d); k.hop(-4, -4, 97, 4, 4, 108, d)
    k.dn.append((*k.P((11, 11, 70))[:2], 150, .6)); k.sat = [hv(-16, -16, 16, 16)]; return k


def lan_can_da(n=4, buoc=62):
    """Lan can đá của cầu, chạy theo u."""
    L = n * buoc; k = Khoi(L + 90, L // 2 + 130, 45, 80); d = vl('phang', TUONG_DA, .58, nhieu=.22); k.hop(0, -5, 0, L, 5, 34, vl('gach', TUONG_DA, .52, h=34, l=buoc), vl('phang', TUONG_DA, .68))
    for i in range(n + 1): u = i * buoc; k.hop(u - 9, -9, 0, u + 9, 9, 44, d); k.hop(u - 6, -6, 44, u + 6, 6, 52, d)
    k.sat = [hv(-9, -9, L + 9, 9)]; return k


def xe_hang():
    """Xe hàng phủ bạt."""
    k = Khoi(300, 260, 150, 180); g = g_go; k.hop(-52, -30, 26, 52, 30, 34, g(.46), vl('van', GO, .56, p=12)); N = np.linspace(0, math.pi, 13)
    k.moi(); k.luoi([[(u, -math.cos(a) * 32, 34 + math.sin(a) * 54) for a in N] for u in (-54, 54)], [[(a * 40, u) for a in N] for u in (0, 108)], vl('vai', VAI['kem'], .56)); k.moi(); k.luoi([[(54.5, -math.cos(a) * 32, 34 + math.sin(a) * 54) for a in N], [(54.5, -math.cos(a) * 32, 34) for a in N]], [[(a * 20, 30) for a in N], [(a * 20, 0) for a in N]], vl('vai', VAI['kem'], .34))
    for u in (-34, 34):
        i = k.moi(); A = np.linspace(0, math.tau, 21); k.luoi([[(u + math.cos(a) * r, 34, 22 + math.sin(a) * r) for a in A] for r in (22, 16)], [[(a * r, r) for a in A] for r in (22, 16)], g(.40), i); [k.thanh((u - math.cos(a) * 18, 34.5, 21 + -math.sin(a) * 18), (u + math.cos(a) * 18, 34.5, 21 + math.sin(a) * 18), 2, 4, g(.56), i) for a in (0.1, 1.15, 2.2)]
    for v in (-22, 22): k.thanh((54, v, 28), (100, v, 12), 6, 5, g(.52))
    k.sat = [hv(-56, -36, 60, 38)]; return k


def bao_tai(sd=0):
    """Đống bao tải."""
    s = Sprite(96, 70); rp = ramp('#6a4c34', '#8e6c48', '#b48f62', '#d2b384', '#ead4a8'); r = np.random.default_rng(sd)
    for x, y, a, b in ((26, 46, 21, 17), (68, 48, 22, 16), (46, 32, 20, 16), (46, 54, 23, 14)): m = s.ell(x, y, a, b) | s.poly([(x - 6, y - b - 7), (x + 6, y - b - 7), (x + 4, y - b + 4), (x - 4, y - b + 4)], False); s.fill(han(m), VIEN); s.part(m, rp, None, base=.56, vol=2.2, tex=(noise(96, 70, 4, 9, sd + int(x), 2) - .5) * .4); s.fill(s.stroke([(x - 6, y - b + 1), (x + 6, y - b + 1)], 2), rp[0])
    k = Khoi(120, 110, 60, 80); k.dan(s.image(), (0, 0, 0), (.5, .92), 0); k.sat = [hv(-26, -20, 26, 22)]; return k


if __name__ == '__main__':
    import time, concurrent.futures as cf
    def g(f, *a, **q):
        def lam(): k = f(*a, **q); return k
        return lam
    DS = dict(thap=thap_goc, san=g(tuong_san, 240), congsan=cong_san, dai=dai_da, ren=ren, vk=gia_vk, bang=bang_cao, ban=ban_ghe, dda=den_da, lc=lan_can_da, xe=xe_hang, bao=bao_tai, dau=g(lau, 176, 118, 'den', cot=SON, da=True, bo=VANG, gian=(4, 2)), kho=g(nha_nho, 128, 84, 'go', cao=176), cho=g(lau, 136, 98, 'lam', mo=True))
    im = {}; t0 = time.time()
    for n in (sys.argv[2:] or DS): t = time.time(); im[n] = DS[n]().ve(); print(n, im[n].size, im[n].getbbox(), round(time.time() - t, 1))
    W = 2000; X = Y = h = 0; q = Image.new('RGBA', (W, 3000), '#a89a8c')
    for n, g in im.items():
        g = g.crop(g.getbbox())
        if X + g.width > W: X, Y, h = 0, Y + h + 10, 0
        q.alpha_composite(g, (X, Y)); X += g.width + 10; h = max(h, g.height)
    q.crop((0, 0, W, Y + h)).save('/tmp/cheo/nha.png'); print(q.size, Y + h, time.time() - t0)
