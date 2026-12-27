"""Đặt nhà cửa, đồ vật góc phố Thành lớn nhìn chéo rồi đóng gói. Chạy nen_thanh.py trước."""
import sys; sys.path.insert(0, '../../bo-ve')
from khu import *
from nha_cheo import *
from nen_thanh import W, H, TUONG_V, HO
o = np.load('ra/o.npy').copy(); yy, xx = np.mgrid[:o.shape[0], :o.shape[1]] * 8. + 4; KH = {}
def khoi(ten, f, u, v, *a, dy=0, chan=True, rong=0, **k):
    q = (f.__name__, a, repr(sorted(k.items()))); K = KH.get(q) or f(*a, **k); KH[q] = K
    for p in dat_khoi(ten, K, u - v, (u + v) / 2, dy):
        if not chan: continue
        m = np.ones(o.shape, bool); c = np.mean(p, 0)      # chặn trong đa giác chân, nới ra một chút
        for (x0, y0), (x1, y1) in zip(p, p[1:] + p[:1]): n = np.array([y1 - y0, x0 - x1]); n = n / np.hypot(*n); n = n if np.dot(n, np.subtract(c, (x0, y0))) > 0 else -n; m &= (xx - x0) * n[0] + (yy - y0) * n[1] > -7 - rong
        o[m] = True
XY = lambda u, v: (u - v, (u + v) / 2)
# tường thành phía sau và cổng
L_ = 400
for i in range(9):
    a = 460 + i * L_
    if a + L_ <= 1330: khoi('tuong', tuong_thanh, a, TUONG_V, L_)
khoi('tuong', tuong_thanh, 1260, TUONG_V, 72)
for i in range(5): khoi('tuong', tuong_thanh, 1672 + i * L_, TUONG_V, L_)
khoi('cong', cong_thanh, 1500, TUONG_V + 40)
# nhà
khoi('tuu-quan', lau, 1130, -20, 136, 98, 'cam'); khoi('khach-diem', lau, 2230, -30, 130, 100, 'ngoc', da=True)
khoi('hoc-duong', lau, 2780, -20, 118, 90, 'lam', cot=SON, tang=1); khoi('nha', nha_nho, 650, -60, 96, 70, 'xam'); khoi('nha', nha_nho, 1190, -330, 80, 60, 'xam', 'v', 'u'); khoi('nha', nha_nho, 1870, -330, 62, 84, 'xam', 'v', 'u', rom=True); khoi('nha', nha_nho, 2760, 700, 96, 70, 'xam')
khoi('gieng', gieng_cheo, 1880, 40)
# chợ
QN = [(1790, 600, 'u', 'kem', 'qua', None), (2070, 600, 'u', 'do', 'gom', (16, 'kem')), (2350, 600, 'u', 'xanh', 'vai', (16, 'kem')), (1790, 900, 'v', 'kem', 'thuoc', None), (2070, 920, 'u', 'cam', 'qua', (22, 'kem')), (2360, 900, 'u', 'kem', 'gom', None)]
for i, (u, v, t, m, h, s) in enumerate(QN): khoi('quay', quay, u, v, m, h, t, soc=s, sd=i)
for u, v, k in ((1660, 640, 2), (1890, 700, 0), (2200, 640, 3), (2470, 690, 2), (1950, 860, 1), (2240, 980, 0), (1390 - 60, -40, 3), (930, 110, 1), (960, 130, 1), (1690, 60, 2), (2420, 120, 0), (790, 40, 3), (1330, 470, 0)): khoi('thung', thung_cheo, u, v, k)
for u, v, c in ((1352, 182, None), (1316, -440, 'do'), (1692, -440, 'xanh'), (820, 182, None), (2010, 182, None), (2560, 182, None), (2640, 448, None), (1352, 960, None), (1648, 1080, None), (700, 448, None)): khoi('den-duong', den_duong, u, v, c)
# hồ: rào cọc dây, bến gỗ
u0, v0, u1, v1 = HO
for u in range(u1 - 64 + 10, u0, -64): khoi('rao', coc_day, u, v0 - 10, 64, 0, chan=False)
B = 800
for v in range(v0 - 10, v1, 64):
    if B - 110 < v < B + 40: continue
    khoi('rao', coc_day, u1 + 10, v, 0, 64 if not B - 110 < v + 64 < B + 40 else 0, chan=False)
khoi('ben', ben_go, u1 - 236, B, 6, dy=-2000, chan=False)
U, V = yy + xx / 2, yy - xx / 2; o[(U > u1 - 236) & (U < u1 + 30) & (np.abs(V - B) < 24)] = False
# cây cối
for u, v, w, h, m, s in ((880, -260, 210, 230, 'xanh', 3), (1290, -170, 150, 170, 'dao', 5), (820, -90, 140, 160, 'dao', 8), (430, -200, 200, 220, 'gia', 4), (2060, -200, 170, 190, 'xanh', 6), (2080, -330, 170, 190, 'dao', 7), (1690, -60, 150, 170, 'dao', 7), (2380, -330, 200, 220, 'gia', 9), (2660, -230, 180, 200, 'xanh', 10), (2900, -60, 160, 180, 'dao', 5), (1300, 520, 150, 170, 'dao', 5), (2620, 1040, 180, 200, 'xanh', 10), (2300, 1160, 200, 220, 'gia', 4), (2700, 1180, 210, 230, 'xanh', 3), (3000, 560, 160, 180, 'dao', 8)): x, y = XY(u, v); dcay(x, y, w + 24, h + 50, m, s)
for u, v, s in ((560, -300, 3), (2560, -380, 4), (2900, 880, 5), (1050, -390, 6)): x, y = XY(u, v); dtruc(x, y, 160, 260, s)
r = np.random.default_rng(4)
for i in range(46):      # ngoài thành: rừng cây thưa
    u, v = r.uniform(700, 3300), r.uniform(-1500, -640); x, y = XY(u, v)
    if 0 < x < W and -40 < y < H and abs(u - 1500) > 190: dcay(x, y, *[(200, 250), (240, 290), (180, 220)][i % 3], ['xanh', 'gia', 'xanh', 'vang'][i % 4], 3 + i % 3)
for u, v in ((960, -300), (1080, -200), (720, -230), (1760, -120), (2260, -240), (2500, -230), (2650, 1080), (2900, 700), (2420, 1100), (2840, 200)): x, y = XY(u, v); dbui(x, y, 70, 50, 'xanh', 3)
q = [''.join('#' if c else '.' for c in h) for h in o]
dong_goi(W, H, dict(o=q, ho=[u0, v0, u1, v1], ben=[u1 - 236, B - 40, u1 + 10, B + 40], nuocTu=v0 + 26))
