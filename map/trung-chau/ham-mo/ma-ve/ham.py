"""Khu thử Hầm mỏ (Khang đồng ý 29/12/2026): một bố cục, ba máy nhìn để so. Chạy ở ma-ve:
python3 ham.py a (b, c; chạy song song được) -> chép thẳng vào choi/ve/ham-a, ham-b, ham-c
a: chéo 2:1 như mọi khu đang có (chúc 30 độ). b: vẫn chéo nhưng chúc xuống 40 độ: sàn sâu hơn 29%, vật thấp đi 12%, lộ mặt trên. c: nhìn thẳng, chúc 40 độ, cùng tỷ lệ với b, chỉ xoay căn hầm 45 độ (Khang bảo lấy thử 29/12/2026).
Mọi chỗ đặt vật ghi theo sàn (u, v): u chạy xuống phải, v chạy xuống trái."""
import sys, os, shutil; MA = sys.argv.pop() if sys.argv[-1] in 'abc' else 'a'; DAY = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(DAY, p) for p in ('.', '../../bo-ve', '../../lang/ma-ve', '../../ruong-bac-thang/ma-ve', '../../hang-linh-thach/ma-ve')]
import dodac
if MA in 'bc': S40 = dodac.math.sin(dodac.math.radians(40)); dodac.GOC.update(ky=S40, kz=dodac.math.cos(dodac.math.radians(40)) / dodac.math.cos(dodac.math.radians(30)), thang=MA == 'c')
import dat_cheo
from dat_cheo import *
from do_ham import *
from nen_cheo import Nen, da_tang
from nen_hang import o_da, tron_mau
import nen_hang
if GOC['thang']:                 # khung vẽ của từng món đặt cỡ theo góc chéo; nhìn thẳng cần rộng hơn, thừa thì dat_khoi tự cắt
    _init = Khoi.__init__
    def _rong(s, w, h, ox=None, oy=None): ox = w // 2 if ox is None else ox; oy = h - 60 if oy is None else oy; _init(s, w + 300, h + 260, ox + 150, oy + 130)
    Khoi.__init__ = _rong
KY, KZ, THANG = GOC['ky'], GOC['kz'], GOC['thang']; TREN = 1290 if THANG else 860; CAO = round(176 * KZ); W, CX = 2240, 1120; CY = round(TREN * KY + CAO + 70); H = round(CY + (980 if THANG else 860) * KY + 90) // 8 * 8
dat_cheo.CX, dat_cheo.CY = CX, CY; nen_hang.W, nen_hang.H = W, H; xa = nen_hang.xa; XY = dat_cheo.XY
SAN_H = ramp('#2a2422', '#413731', '#584b40', '#6f6050', '#887660', '#a18d72', '#b9a586'); VACH_H = ramp('#171518', '#272427', '#3a3534', '#50483f', '#685d4f', '#827460', '#9f8f76'); DINH_H = ramp('#0e0d11', '#17151a', '#211e23', '#2d282b', '#3a3436'); THAN = ramp('#151217', '#221d21', '#302a2b', '#403836'); NANG = ramp('#7a6748', '#a08a60', '#c4ac7c', '#e3cf9d', '#f6e8c0')


def nen():
    A = noise(W, 1200, 420, 230, 71, 3).astype(np.float32) - .5; n = Nen(W, H, CX, CY, 70); y, x = np.mgrid[:H, :W].astype(np.float32); S = (y - CY) / KY; n.u, n.v = ((x - CX) / 2 ** .5, S / 2 ** .5) if THANG else ((S + x - CX) / 2 + .25, (S - x + CX) / 2 + .25); u, v = n.u, n.v
    hang = np.clip((S * .5 + 600).astype(int), 0, 1199); cot = np.arange(W)[None].repeat(H, 0); S_ = S
    if THANG: S_ = u + v; hang = np.clip((S_ * .5 + 600).astype(int), 0, 1199); cot = np.clip((u - v + CX).astype(int), 0, W - 1)
    n.n1 = A[hang, cot]                                # nhiễu lớn lấy theo sàn, góc nào cũng ra cùng một căn hầm
    n.n2, n.n3 = ((noise(W, 1200, a, b, k, 3).astype(np.float32) - .5)[hang, cot] for a, b, k in ((110, 60, 72), (34, 20, 73)))
    meo = n.n2 * 60 + n.n3 * 34; hop = lambda a, b, c, d, r: np.hypot(np.maximum(np.abs(u - (a + c) / 2) - (c - a) / 2 + r, 0), np.maximum(np.abs(v - (b + d) / 2) - (d - b) / 2 + r, 0)) - r
    d = np.minimum.reduce([hop(-400, -420, 410, 420, 170), hop(-105, -900, 105, -300, 40), hop(-112, 300, 108, 690, 60), hop(300, -90, 560, 100, 70)]) + meo; F = d < 0; F[:CAO + 30] = False; F[-60:] = False
    duoi = np.zeros((H, W), np.int32); c = np.full(W, 9999)
    for j in range(H - 1, -1, -1): c = np.where(F[j], 0, c + 1); duoi[j] = c
    dinh = CAO + (n.n2 * 40 + n.n3 * 18) * KZ; V = ~F & (duoi <= dinh); T = ~F & ~V; t = np.clip(duoi / dinh, 0, 1); trong = xa(~F, 200)
    # sàn đất nện lẫn đá, hai bên lối ván đen bụi quặng
    e, id_, hx, hy = o_da((u + n.n2 * 40) / 104, (v + n.n1 * 60) / 104, 3); n.to(SAN_H, .54 + (id_ - .5) * .13 + n.n1 * .30 + n.n2 * .36 + n.n3 * .26 + n.n4 * .22, F)
    q = F & (e < .034) & (n.n2 > -.12); n.px[q] = SAN_H[0]; q = F & (e >= .034) & (e < .066) & (n.n2 > -.12); n.px[q] = np.minimum(255, n.px[q] * 1.16).astype(np.uint8)
    e, id_, *_ = o_da(u / 58, v / 58, 12); lat = F & (hop(-330, -330, -60, -70, 40) + n.n2 * 90 + n.n3 * 40 < 0); n.to(LAT_H, .54 + (id_ - .5) * .26 + n.n1 * .2 + n.n4 * .22, lat); n.px[lat & (e < .08)] = LAT_H[0]; q = lat & (e >= .08) & (e < .15); n.px[q] = np.minimum(255, n.px[q] * 1.12).astype(np.uint8)
    ben = np.minimum(np.abs(u) + np.maximum(0, v - 640), np.abs(v) + np.maximum(0, -u) * 9 + np.maximum(0, u - 350)); k = np.clip(1 - ben / 78 + n.n3 * 1.1 + n.n4 * .4, 0, 1) * .60; tron_mau(n.px, F & (k > .06), '#1c1719', k)
    for a, b, r in ((250, 190, 120), (-230, 260, 90)): k = np.clip(1 - np.hypot(u - a, v - b) / r + n.n3 * 1.3 + n.n2 * .8, 0, 1) * .55; tron_mau(n.px, F & (k > .06), '#19161a', k)
    sang = np.clip(1.15 - np.hypot(u / 250, (v + 880) / 420), 0, 1); m = F & (sang + n.n2 * .4 + n.n3 * .3 > .50); n.to(NANG, .30 + sang * .4 + n.n2 * .4 + n.n3 * .3 + n.n4 * .25, m)
    # trận văn khắc trên sàn đá, đã mòn, còn ánh lam mờ
    R = np.hypot(u + 215, v - 40); G = np.arctan2(v - 40, u + 215); tv = (np.abs(R - 78) < 2.2) | (np.abs(R - 66) < 1.4) | (np.abs(R - 30) < 1.8); tv |= (R > 34) & (R < 62) & (np.abs(np.sin(G * 4)) * R < 6.5) & (np.floor(R / 7) % 2 == 0); tv |= (R > 68) & (R < 76) & (np.abs(np.sin(G * 12)) < .22); tv &= F & (n.n3 + n.n2 * .5 > -.17)
    tron_mau(n.px, F & (R < 82) & ~tv, '#2a3a44', np.clip(1.1 - R / 82, 0, 1) * .35); n.px[np.roll(tv, 1, 0) & F & ~tv] = SAN_H[0]; tron_mau(n.px, tv, '#5cc0da', np.full(R.shape, .66))
    VS = np.zeros((H, W), np.float32); k = np.full(W, 999.)
    for j in range(H): k = np.where(F[j], k + 1, 0); VS[j] = k
    k = 1 - .48 * np.clip(1 - VS / ((46 + n.n3 * 40) * KY * 2), 0, 1) - .22 * np.clip(1 - trong / 30, 0, 1); n.px[F] = (n.px[F] * k[F][:, None]).astype(np.uint8)
    # vách: tảng đứng, có lớp, mặt trên hắt sáng
    e, id_, hx, hy = o_da((x + n.n3 * 26 + n.n2 * 20) / 54, (duoi / KZ + n.n3 * 22) / 96, 21, .8); e2, i2, *_ = o_da((x + n.n4 * 6) / 22, duoi / KZ / 40, 27, .8)
    s = .42 + (id_ - .5) * .24 + np.where(hx - hy * .22 + n.n4 * .16 > .04, .16, -.05) + (i2 - .5) * .13 + n.n4 * .16 + (t - .45) * .28; n.to(VACH_H, s, V); n.px[V & (e < .085)] = VACH_H[0]; q = V & (e >= .085) & (e < .15) & (hx < 0); n.px[q] = np.minimum(255, n.px[q] * 1.2).astype(np.uint8); n.px[V & (e2 < .05) & (e > .15) & (i2 > .6)] = VACH_H[1]
    q = V & (t < .13 + n.n3 * .2); n.px[q] = (n.px[q] * .62).astype(np.uint8); n.px[V & (duoi <= 2)] = VACH_H[0]
    k = np.clip(sang * 1.0, 0, .55) * (n.n3 * .8 + .7).clip(0, 1); tron_mau(n.px, V, '#e2c78c', np.where(V, k, 0))
    # khối đá đặc phía trên
    e, id_, hx, hy = o_da((x + n.n3 * 34 + n.n2 * 30) / 128, (S * .5 + n.n3 * 26) / 84, 41, .85); s = .34 + (id_ - .5) * .30 - hy * .40 + n.n4 * .12 + n.n1 * .3; n.to(DINH_H, s.clip(0, .99), T); n.px[T & (e < .06)] = DINH_H[0]
    ria = T & (xa(F | V, 24) < 9); n.px[ria] = (n.px[ria] * .4 + np.array(rgb('#75695a')) * .6).astype(np.uint8); q = T & dilate(dilate(~T)); n.px[q] = (12, 11, 13)
    # sỏi, mẩu quặng
    r = np.random.default_rng(9); so = [da_tang(int(q), i)[0] for i, q in enumerate((11, 14, 17, 21, 26))]; ds = []
    while len(ds) < 210:
        a, b = r.uniform(-420, 560), r.uniform(-860, 690); X, Y = XY(a, b); i, j = int(Y), int(X)
        if 0 <= i < H and 0 <= j < W and F[i, j] and trong[i, j] > 14 and abs(a) > 44 and (trong[i, j] < 80 or n.n2[i, j] > .16): ds.append((Y, X, so[int(5 * r.uniform() ** 1.7)]))
    for b, a, g in sorted(ds, key=lambda q: q[0]): n.dan_(g, int(a - 8), int(b - 8))
    k = loi_van(); X, Y = map(round, XY(0, 0)); m, (gx, gy) = k.bong(); X0, Y0 = X - gx, Y - gy; h, w = m.shape; a0, b0, a1, b1 = max(0, X0), max(0, Y0), min(W, X0 + w), min(H, Y0 + h); q = n.px[b0:b1, a0:a1]; mm = m[b0 - Y0:b1 - Y0, a0 - X0:a1 - X0]; q[mm] = (q[mm] * .62).astype(np.uint8); g = np.array(k.ve()); X0, Y0 = X - k.ox, Y - k.oy; h, w = g.shape[:2]; a0, b0, a1, b1 = max(0, X0), max(0, Y0), min(W, X0 + w), min(H, Y0 + h); g = g[b0 - Y0:b1 - Y0, a0 - X0:a1 - X0]; mm = (g[..., 3] > 0) & F[b0:b1, a0:a1]; n.px[b0:b1, a0:a1][mm] = g[mm][:, :3]
    n.luu(); return (~F | (trong < 12))[4::8, 4::8]
LAT_H = ramp('#26252a', '#3b3a3e', '#525054', '#696668', '#827e7a', '#9c978d')

if __name__ == '__main__':
    noi_ra = os.path.join(DAY, 'ra', MA); os.makedirs(noi_ra, exist_ok=True); os.chdir(noi_ra); o = nen(); mo_khu(o, CX, CY); dat_cheo.VO |= {'rom', 'vai', 'coc-go'}; r = np.random.default_rng(6); DEN_ = []
    def den(u, v, z, ban, a, mau): X, Y = XY(u, v); DEN_.append([round(X), round(Y - z * KZ), ban, a, mau])
    def tho(u, v): khoi('den-tho', den_tho, u, v)
    # lối ra: khung gỗ bắc ngang lối ván, nắng rọi vào
    khoi('khung-ham', khung_go, 0, -560); khoi('khung-ham', khung_go, 0, -330); den(0, -900, 60, 620, 1, 'nang'); den(0, -700, 10, 460, .7, 'nang')
    # đầu hầm sập: đá chồng từ trong ra ngoài, di hài ngồi tựa đá, ống thông gió gãy bên cạnh
    khoi('khung-ham', khung_go, 0, 330)
    for i, (u, v, a, b, c) in enumerate(((-70, 640, 66, 52, 92), (20, 660, 70, 50, 108), (84, 630, 50, 50, 78), (-78, 560, 52, 44, 60), (0, 580, 60, 46, 84), (74, 556, 48, 40, 54), (-34, 510, 40, 32, 40), (40, 512, 34, 28, 32), (92, 492, 24, 20, 20))): khoi('da', da_khoi, u, v, a, b, c, i)
    khoi('di-hai', di_hai, -72, 404)
    # ống thông dọc vách phải trên, rồi các góc: lán rơm (trái trên), đống cọc (phải), kho chum (dưới)
    khoi('ong-thong', ong_thong, 250, -352, 96); khoi('ong-thong', ong_thong, -352, 96, 118, guong=True)
    khoi('rom', dong_rom, -262, -262, 54, 60, 0); khoi('rom', dong_rom, -168, -292, 40, 44, 2); khoi('vai', vai_phoi, -196, -150, 'do'); khoi('bao', bao_tai, -300, -150); khoi('ban', ban_tho, -120, -210) ; khoi('chum', chum_cheo, -92, -120, 0)
    khoi('coc-go', coc_go, 240, -210, (3, 2, 1)); khoi('coc-go', coc_go, 300, -128, (2, 1)); khoi('thung', hom_sot, 150, -290, 1); khoi('chum', lu_nuoc, 160, -150)
    khoi('xe-mo', xe_go, 0, -60); khoi('xe-mo', xe_go, 246, 0, guong=True); khoi('rao-go', rao_go, 190, 120); khoi('rao-go', rao_go, 346, 120); khoi('go-gay', go_gay, 262, 196, 2); khoi('cuoc', cuoc_chim, 120, 190)
    for u, v, k in ((-300, 250, 1), (-244, 292, 0), (-196, 346, 2), (150, 330, 0)): khoi('thung', hom_sot, u, v, k)
    for u, v in ((-306, 170), (210, 270)): khoi('chum', lu_nuoc, u, v)
    for u, v, k in ((-150, 268, 0), (430, 40, 1)): khoi('chum', chum_cheo, u, v, k)
    khoi('rom', dong_rom, -226, 214, 38, 40, 3)
    for i, (u, v, a, b, c) in enumerate(((340, 330, 60, 48, 66), (270, 352, 34, 30, 34), (-330, -330, 44, 40, 60), (356, -330, 46, 40, 58), (-336, 338, 40, 38, 48), (500, -48, 34, 30, 40), (505, 58, 30, 30, 30), (92, 96, 18, 14, 14))): khoi('da', da_khoi, u, v, a, b, c, 30 + i)
    for u, v in ((-78, -400), (84, 384), (-300, 20), (330, 236), (96, -230), (384, -70)): tho(u, v)
    for i, (u, v, c) in enumerate(((330, -270, 40), (468, 20, 34), (-250, -330, 30), (330, 270, 34), (-340, 240, 32))): X, Y = XY(u, v); dat('linh-thach', mot(linh_thach, c, i), X, Y, nho(c * .9, c * .24), (0, -4, c * .82, c * .22)); DEN_.append([round(X), round(Y - c * .5), round(c * 4.4 + 90), .8, 'lam'])
    den(0, 0, 0, 620, .34, 'trang')
    s = lambda u, v: [round(q) for q in XY(u, v)]
    J = dict(o=luoi_o(), tam=[CX, CY], denMau=DEN_, ky=round(KY, 4), moc=dict(batDau=s(56, -420), raHam=s(0, -800), diHai=s(-72, 404)))
    dong_goi(W, H, J, RW=2048, nua=2, nung=.75); R = os.path.join(DAY, f'../../choi/ve/ham-{MA}'); os.makedirs(R, exist_ok=True)
    for f in os.listdir('ra/web'): shutil.copy('ra/web/' + f, R)
