"""Khu Làng (Trung Châu, khu số 1), bản 2 theo ảnh mẫu của Khang. Đặt đồ vật lên nền, đóng gói cho bản đi thử.
Chạy: python3 nen_lang.py (một lần), rồi python3 lang.py
  ra/lang-ngay.png ... ảnh xem trước các buổi; ra/web/: nen.webp, bong.webp, do.webp, sang.webp, lang.json (chép sang ../choi/ve)"""
from dodac import *
import json, os
W, H = 2800, 1500; os.makedirs('ra/web', exist_ok=True); x, y = grid(W, H); r = np.random.default_rng(5)
O = []
# chỗ chặn chân mặc định, tính từ gốc: (dx, dy, nửa rộng, nửa cao)
def dat(ten, im_goc, X, Y, bong=None, chan=None, dy=0, dong=None):
    """dy: dời thứ tự trước sau; dong: vật cử động ('ga')."""
    g, (a, b) = im_goc; O.append(dict(ten=ten, g=g, goc=(a, b), x=int(X - a), y=int(Y - b), X=X, Y=Y, yb=int(Y + dy), bong=bong, chan=chan, dong=dong))
KHO = {}
def mot(f, *a, **k):         # hình giống nhau chỉ vẽ một lần
    q = (f.__name__, a, tuple(sorted(k.items())))
    if q not in KHO: KHO[q] = f(*a, **k)
    return KHO[q]
def goc_giua(f, *a):
    q = (f.__name__, a)
    if q not in KHO: g = f(*a); KHO[q] = (g, (a[0] / 2, a[1] - (6 if f is cay else 8)))
    return KHO[q]
def dcay(X, Y, w, h, mau, sd): dat('cay', goc_giua(cay, w, h, mau, sd), X, Y, ('tan', w * .46, w * .20), (0, -4, w * .09, 9))
def dbui(X, Y, w, h, mau, sd, hoa=None): dat('bui', goc_giua(bui, w, h, mau, sd, hoa), X, Y, ('tan', w * .46, h * .22), (0, -6, w * .38, 11))
def dtruc(X, Y, w, h, sd): dat('truc', goc_giua(truc, w, h, sd), X, Y, ('tan', w * .36, w * .12), (0, -8, w * .30, 14))
def dnha(ten, g, X, Y, w): dat(ten, g, X, Y, ('nha', w / 2 + 22, 46), (0, -48, w / 2 + 16, 50))
nho = lambda a, b=8: ('tan', a, b)
def do(ten, f, X, Y, rx, ry, *a, bong=None, **k): dat(ten, mot(f, *a), X, Y, nho(rx * 1.08, max(6, ry)) if bong is None else bong, (0, -ry * .6, rx, ry) if rx else None, **k)

def nm(s, cx, y0, y1, L, R): den(s, L - 26, y0 + 20, 'vang', 170, .8); return ong_khoi(s, cx + 118, y0 - 62)
def tl(s, cx, y0, y1, L, R):
    for k in (L - 22, L + 100, L + 196, R - 196, R - 100, R + 22): den(s, k, y0 + 24, 'vang', 160, .6, 1.05)
def nt(s, cx, y0, y1, L, R):
    for k in (L - 20, cx - 62, cx + 62, R + 20): den(s, k, y0 + 22, 'vang', 160, .65, 1.05)
dnha('nha-minh', nha(330, 118, 3, 'tranh', 124, seed=2, kieu={0: ['toi', 'ngo', 'cai'], 2: ['ot', 'ot', 'toi']}, them=nm), 555, 628, 330)
dnha('truong-lang', nha(480, 132, 5, 'xam', 92, noc=.84, seed=4, cot=SON, them=tl, mo=True, tang2=dict(w=.80, hw=58, hr=104, gian=5)), 2240, 616, 480)
dnha('nha-thuoc', nha(370, 120, 3, 'xanh', 130, seed=6, them=nt), 655, 1186, 370)
do('gieng', gieng2, 1386, 880, 62, 24); dat('cong', cong(), 1384, 262, nho(150, 12)); O[-1]['nhieu'] = [(-108, -6, 20, 10), (-150, -6, 14, 10), (108, -6, 20, 10), (150, -6, 14, 10)]
# cổng: sư tử đá, phướn
do('su-tu', su_tu, 1228, 352, 34, 14); do('su-tu', su_tu, 1540, 352, 34, 14)
do('co', co_phuong, 1168, 300, 8, 6); do('co', co_phuong, 1580, 296, 8, 6, 172, 'lam')
# quảng trường: bốn ghế đá, biển chỉ đường
for X, Y, n in ((1196, 758, -1), (1576, 758, 1), (1196, 962, 1), (1576, 962, -1)): do('ghe-da', ghe_da, X, Y, 54, 13, n)
for X, Y, k in ((1070, 716, 1), (1700, 758, 0), (1838, 1010, 0), (1016, 1196, 1), (1504, 470, 0)): do('bien', bien_duong, X, Y, 12, 6, k)
# nhà mình: chuồng gà, lều trâu, thùng, chum, dây phơi, bàn, xe bò
do('chuong-ga', chuong_ga, 440, 318, 66, 26); do('rao', rao, 336, 384, 56, 6, 110, 3); do('rao', rao, 570, 384, 48, 6, 96, 6)
do('leu-trau', leu_trau, 204, 500, 0, 0, bong=nho(100, 16), dy=-44); do('trau', trau, 206, 506, 58, 16); do('gio', gio, 318, 512, 20, 7, 2)
for X, Y, k in ((356, 646, 0), (404, 652, 1), (446, 648, 3), (650, 650, 2), (696, 646, 1)): do('thung', thung, X, Y, 23, 9, k)
do('chum', chum, 300, 640, 22, 9, 1); do('gio', gio, 440, 706, 20, 7, 0); do('gio', gio, 494, 696, 20, 7, 1); do('cui', cui, 812, 634, 56, 12); do('day-phoi', day_phoi, 236, 742, 92, 6)
do('ban', ban, 640, 846, 74, 14); do('xe', xe_bo, 880, 896, 74, 18)
do('rao', rao, 212, 926, 95, 6, 190, 1); do('rao', rao, 386, 926, 75, 6, 150, 2)
# trưởng làng: tháp đèn đá, bảng tin, máng nước, hòm, thùng, bàn
do('thap', thap_da, 1872, 604, 32, 12); do('bang-tin', bang_tin, 1912, 706, 52, 8); dbui(1984, 640, 100, 66, 'xanh', 3, '#f4b4bd')
do('mang', mang_nuoc, 1716, 700, 74, 14); do('gio', gio, 1596, 660, 20, 7, 2); do('hom', hom, 1560, 636, 26, 10)
do('thung', thung, 2372, 648, 23, 9, 1); do('hom', hom, 2440, 646, 26, 10); do('hom', hom, 2496, 650, 26, 10); do('hom', hom, 2466, 622, 26, 10, dy=30); O[-1]['y'] -= 14; do('thung', thung, 2540, 646, 23, 9, 0); do('thung', thung, 2580, 772, 23, 9, 1); do('thung', thung, 2624, 784, 23, 9, 2); do('ban', ban, 2466, 838, 74, 14)
# nhà thuốc
do('ho-lo', bien_ho_lo, 912, 1206, 8, 6, bong=nho(14, 6)); do('cot-den', cot_den_treo, 968, 1150, 8, 6); do('gia-thuoc', gia_thuoc, 392, 1238, 60, 12, 0); do('gia-thuoc', gia_thuoc, 285, 1190, 60, 12, 2); do('chum', chum, 432, 1176, 22, 9, 1)
for X, Y, f in ((486, 1204, binh_do), (532, 1210, binh_do), (574, 1204, chum)): do('binh', f, X, Y, 21, 8)
do('ghe-dai', ghe_dai, 776, 1218, 54, 11); do('rao', rao, 230, 1408, 100, 6, 200, 4); do('rao', rao, 412, 1408, 90, 6, 180, 5)
# sân tập: rào kín, cửa vào bên trái
SX, SY = 2230, 1190; T, D_, L_, R_ = SY - 152, SY + 176, SX - 338, SX + 338
do('rao-go', rao_go, L_, T, 0, 0, R_ - L_ + 8, 1, bong=False); O[-1]['nhieu'] = [(338, -4, 342, 8)]; do('rao-go', rao_go, L_, D_, 0, 0, R_ - L_ + 8, 2, bong=False); O[-1]['nhieu'] = [(338, -4, 342, 8)]
for k, Y in enumerate(range(T + 36, D_ - 10, 36)):
    if not 1086 < Y < 1200: do('coc', coc_rao, L_ + 8, Y, 9, 18, k % 3)
    do('coc', coc_rao, R_, Y, 9, 18, k % 3)
for X, Y in ((L_ - 14, 1092), (L_ - 14, 1216), (R_ - 40, 1104), (R_ - 40, 1330)): do('duoc', duoc, X, Y, 9, 6); 
for X, Y in ((L_ + 52, T + 8), (R_ - 34, T + 8), (L_ + 44, D_ - 26)): do('co', co_phuong, X, Y, 8, 6)
for i, X in enumerate((2064, 2190, 2316)): dat('moc-nhan', mot(moc_nhan, i), X, 1124 + (i % 2) * 12, nho(26, 9), (0, -5, 22, 8))
do('bia', bia, 2478, 1138, 34, 8); do('gia-vu-khi', gia_vu_khi, 2430, 1304, 66, 9)
# thú: đứng yên thì vẽ thường, gà thì đi loanh quanh
for X, Y, k, l in ((404, 352, 0, False), (520, 348, 1, True), (476, 364, 1, False), (700, 752, 0, False), (752, 778, 1, True), (486, 764, 0, True)): do('ga', ga, X, Y, 0, 0, k, l, bong=False, dong='ga')
for X, Y, k, l in ((330, 1040, 0, False), (968, 1040, 1, True), (1500, 560, 0, True)): do('cho', cho, X, Y, 24, 7, k, l)
do('meo', meo, 2240, 812, 14, 6)
# cây lớn
CAY = [(1716, 590, 330, 372, 'gia', 8), (1050, 640, 210, 250, 'dao', 5), (1010, 420, 250, 300, 'xanh', 3), (1770, 330, 260, 300, 'xanh', 13), (2650, 690, 230, 270, 'dao', 15), (2700, 1300, 280, 320, 'xanh', 21), (1450, 1378, 300, 350, 'xanh', 31), (140, 1130, 260, 310, 'gia', 33), (1730, 1300, 200, 240, 'vang', 9), (2620, 470, 240, 290, 'gia', 41), (50, 700, 240, 300, 'xanh', 43)]
for c in CAY: dcay(*c)
BIA = [(250, 290, 'gia', 100), (270, 310, 'xanh', 101), (230, 270, 'gia', 102), (285, 320, 'xanh', 103), (240, 280, 'vang', 104), (260, 300, 'gia', 105), (276, 290, 'xanh', 106)]
def rung(X, Y, i): dcay(X, Y, *BIA[i % 7])
TT = (3, 0, 4, 1, 5, 2, 6, 0, 1, 5, 3, 2, 6, 1, 0, 5, 4, 3, 2, 6, 1, 0, 5)
for i, X in enumerate(range(20, W, 128)):      # rìa bắc
    if abs(X - 1384) >= 210: rung(X + r.uniform(-20, 20), 172 + r.uniform(-34, 30), TT[i % len(TT)])
for i, X in enumerate(range(30, W, 205)): dcay(X + r.uniform(-30, 30), 1588 + r.uniform(-6, 22), *((260, 220, 'xanh', 200), (280, 230, 'gia', 201), (240, 210, 'gia', 202), (250, 230, 'xanh', 203))[i % 4])
for i, (X, Y) in enumerate(((30, 420), (30, 560), (140, 330), (2760, 420), (2776, 560), (2700, 330), (24, 960), (30, 1330), (2790, 1420), (2660, 1450), (900, 246), (1930, 300), (700, 270))): rung(X, Y, (0, 1, 5, 3, 0, 6, 2, 1, 5, 6, 3, 0, 5)[i])
for i, (X, Y, w, h) in enumerate(((880, 560, 220, 300), (1180, 1290, 200, 270), (1660, 1440, 220, 290), (2740, 800, 200, 280), (96, 1260, 210, 290))): dtruc(X, Y, w, h, 50 + i)
for i, (X, Y, w, h, m_, c_) in enumerate(((1200, 560, 90, 62, 'xanh', '#f4b4bd'), (1570, 500, 104, 70, 'gia', None), (1130, 420, 96, 64, 'gia', '#fbf4ea'), (1650, 372, 96, 64, 'xanh', '#f4b4bd'), (770, 980, 100, 66, 'xanh', '#b9a6ec'), (560, 990, 86, 60, 'gia', None), (1200, 1130, 110, 74, 'gia', '#fbf4ea'), (1620, 1130, 96, 64, 'xanh', '#f6d35c'), (2640, 1000, 110, 72, 'gia', None), (1290, 1400, 90, 60, 'xanh', '#f4b4bd'), (2110, 830, 90, 60, 'xanh', '#fbf4ea'), (2340, 806, 84, 58, 'gia', '#f4b4bd'))): dbui(X, Y, w, h, m_, 70 + i, c_)
for i, (X, Y, w) in enumerate(((1180, 690, 60), (1640, 1016, 72), (1010, 884, 54), (1880, 440, 66), (1140, 1390, 78), (2700, 970, 70))): dat('da', mot(da_tang, w, i + 3), X, Y, nho(w * .48, w * .16), (0, -6, w * .42, 9))

if __name__ == '__main__':
    z = np.load('ra/nhieu.npz'); n3, n4 = z['n3'].astype(np.float32), z['n4'].astype(np.float32)
    # bóng: nguồn sáng trên phải, bóng ngả xuống trái
    bg = np.zeros((H, W), bool)
    for o in O:
        b = o['bong']
        if not b: continue
        k, a, c = b; cx, yb = o['X'] + (14 if o['ten'] == 'co' else 0), o['Y']; y0, y1, x0, x1 = max(0, int(yb - 70)), int(min(H, yb + c * 1.6 + 8)), max(0, int(cx - a * 1.7 - 50)), int(min(W, cx + a * 1.6))
        if y1 <= y0 or x1 <= x0: continue
        q = np.s_[y0:y1, x0:x1]; X, Y = x[q], y[q]
        bg[q] |= np.hypot((X - cx + a * .18) / a + n3[q] * .25, (Y - yb - c * .25) / c + n4[q] * .2) < 1 if k == 'tan' else (Y > yb - 60) & (Y < yb + c * .55) & (X > cx - a - 44 + (Y - yb) * .5) & (X < cx + a - 8)
    nen0 = Image.open('ra/nen0.png').convert('RGB')
    # đóng gói hình: mỗi hình một ô trong tấm do.webp, phần tự sáng ở cùng ô trong sang.webp (cỡ riêng)
    def xep(ds, RW=2048):
        P, X, Y, hh = {}, 0, 0, 0
        for i, g in sorted(ds, key=lambda t: -t[1].height):
            if X + g.width > RW: X, Y, hh = 0, Y + hh + 1, 0
            P[i] = (X, Y); X += g.width + 1; hh = max(hh, g.height)
        t = Image.new('RGBA', (RW, Y + hh))
        for i, g in ds: t.paste(g, P[i])
        return t, P
    H_, vi = [], {}
    for o in O:
        if id(o['g']) not in vi: vi[id(o['g'])] = len(H_); H_.append(o['g'])
    t1, P1 = xep(list(enumerate(H_))); S_ = [(i, g.sang.crop(g.sang.getbbox())) for i, g in enumerate(H_) if getattr(g, 'sang', None)]; t2, P2 = xep(S_, 1024); SG = dict(S_)
    hinh = []
    for i, g in enumerate(H_): b = g.sang.getbbox() if i in SG else None; hinh.append([*P1[i], g.width, g.height] + ([*P2[i], *SG[i].size, b[0], b[1]] if b else []))
    vat = []
    for o in sorted(O, key=lambda o: o['yb']):
        g = o['g']; v = dict(t=o['ten'], h=vi[id(g)], x=o['x'], y=o['y'], c=o['yb'])
        if o['dong']: v['dong'] = o['dong']
        ch = o.get('nhieu') or ([o['chan']] if o['chan'] else [])
        if ch: v['va'] = [[round(o['X'] + a), round(o['Y'] + b), round(c), round(d)] for a, b, c, d in ch]
        if getattr(g, 'den', None): v['den'] = [[round(o['X'] + a), round(o['Y'] + b), c, d] for a, b, c, d in g.den]
        if getattr(g, 'khoi', None): v['khoi'] = [[round(o['X'] + a), round(o['Y'] + b)] for a, b in g.khoi]
        if getattr(g, 'lua', None): v['lua'] = [round(o['X'] + g.lua[0]), round(o['Y'] + g.lua[1])]
        vat.append(v)
    json.dump(dict(w=W, h=H, hinh=hinh, vat=vat), open('ra/web/lang.json', 'w'), separators=(',', ':'))
    bo = np.zeros((H, W, 4), np.uint8); bo[bg] = (153, 158, 194, 255)
    nen0.save('ra/web/nen.webp', lossless=True, quality=60, method=3); Image.fromarray(bo).save('ra/web/bong.webp', lossless=True); t1.save('ra/web/do.webp', lossless=True, quality=60, method=3); t2.save('ra/web/sang.webp', lossless=True)
    # ảnh xem trước
    A = np.array(nen0); A[bg] = (A[bg] * np.array([.60, .62, .76])).astype(np.uint8); full = Image.fromarray(A).convert('RGBA'); E_ = Image.new('RGBA', (W, H))
    for o in sorted(O, key=lambda o: o['yb']):
        g, X, Y = o['g'], o['x'], o['y']; c = (max(0, -X), max(0, -Y), min(g.width, W - X), min(g.height, H - Y))
        if c[2] <= c[0] or c[3] <= c[1]: continue
        full.alpha_composite(g.crop(c), (max(0, X), max(0, Y)))
    full.convert('RGB').save('ra/lang-ngay.png'); print(len(O), len(H_), t1.size, t2.size, {f: os.path.getsize('ra/web/' + f) // 1024 for f in os.listdir('ra/web')})
