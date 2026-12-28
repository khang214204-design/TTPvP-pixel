"""Đặt nhà cửa, đồ vật Kiếm tông theo ảnh mẫu trong anh-goc/ rồi đóng gói. Chạy nen_kiem.py trước.
Cây, đá, mây ở chỗ không ai tới được thì vẽ thẳng vào nền (nuong_nen), chỉ món đứng gần lối đi mới là vật riêng, cho nhẹ máy."""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../lang/ma-ve')]
import dat_cheo
from dat_cheo import *
from do_kiem import *
from nen_kiem import W, H, CX, CY, R_SAN, R_VIEN, R_HO, TC, SAN, BAC, DUONG, THAC, AO
Z = np.load('ra/mat.npz'); F, S, VA, TRUNG_, AO_ = (Z[k] for k in ('F', 'S', 'vach', 'trung', 'ao'))
o = (~F)[4::8, 4::8].copy(); mo_khu(o, CX, CY); r = np.random.default_rng(12); DEN_ = []
UV = lambda X, Y: ((Y - CY) + (X - CX) / 2, (Y - CY) - (X - CX) / 2); XY = dat_cheo.XY
def vat(ten, g, X, Y, a, b, chan=None, dy=0): dat(ten, g, X, Y, nho(a, b), chan, dy)
def trong_bac(u, v, le=6): return any(a - le < u < c + le and b - le < v < d + le for a, b, c, d, _ in BAC + DUONG)
def vien(p, q, den=(), dai=118):
    """Tường viền từ p tới q (u, v), chừa chỗ có bậc hay đường đi qua."""
    p, q = np.array(p, float), np.array(q, float); L = np.hypot(*(q - p)); d = (q - p) / L; t0 = None; doan = []
    for t in np.arange(0, L + 1, 4):
        m = trong_bac(*(p + d * t), 14)
        if not m and t0 is None: t0 = t
        if t0 is not None and (m or t + 4 > L): doan.append((t0, t if m else L)); t0 = None
    for a, b in doan:
        if b - a < 24: continue
        n = max(1, round((b - a) / dai)); l = (b - a) / n; e = np.round(d * l)
        for i in range(n): u, v = p + d * (a + i * l); khoi('vien-da', tuong_vien, round(u), round(v), int(e[0]), int(e[1]), cuoi=i == n - 1, noi=3)
for u0, v0, u1, v1, _ in SAN.values(): e = 13; vien((u0 + e, v0 + e), (u1 - e, v0 + e)); vien((u0 + e, v0 + e), (u0 + e, v1 - e)); vien((u1 - e, v0 + e), (u1 - e, v1 - e)); vien((u0 + e, v1 - e), (u1 - e, v1 - e))
N = 28          # vành sân luyện kiếm
for i in range(N):
    a, b = i * math.tau / N, (i + 1) * math.tau / N; R = R_VIEN - 14; p, q = (R * math.cos(a), R * math.sin(a)), (R * math.cos(b), R * math.sin(b)); m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
    if min(abs(m[0]), abs(m[1])) < 96 or (m[0] < 0 and -150 < m[1] < 40): continue
    khoi('vien-da', tuong_vien, round(p[0]), round(p[1]), round(q[0] - p[0]), round(q[1] - p[1]), cuoi=True, noi=3)
# trụ đèn đầu bậc, cửa sân
for u, v in ((-122, -660), (122, -660), (-122, -960), (122, -960), (-640, -166), (-640, 56), (-122, 520), (-122, 706), (660, -124), (690, 124), (410, -124), (410, 124), (122, 420), (-124, 420), (600, -1324), (600, -1126), (-124, 1700), (124, 1700), (124, 1240), (820, -205)): khoi('den-da', tru_den, u, v)
# ---- cổng, kiếm đá khổng lồ
khoi('cong-mon', cong_mon, 0, 900); X, Y = KX, KY = XY(-300, 1190); dat('kiem-da', mot(kiem_da), int(X), int(Y), nho(150, 46), (0, -10, 128, 34))
# ---- chính điện và hai điện bên
D_ = dict(cot=SON, da=True); khoi('chinh-dien', lau, -110, -1490, 186, 118, 'tong', cao2=74, gian=(5, 3), **D_); BEN = dict(tang=1, san=20, cao1=112, ra=42, **D_)
khoi('dien-ben', lau, -270, -1120, 82, 60, 'tong', cua='u', gian=(2, 2), **BEN); khoi('dien-ben', lau, 236, -1660, 66, 92, 'tong', cua='u', truc='v', gian=(2, 3), **BEN)
khoi('dinh-huong', dinh_huong, -60, -1190)
for u, v in ((-160, -1240), (60, -1240)): khoi('den-da', tru_den, u, v)
for i, (u, v) in enumerate(((310, -1080), (310, -1370), (-330, -1330))): X, Y = XY(u, v); vat('cay', mot(tung_chau, i), X, Y, 70, 26, (0, -4, 52, 17))
# ---- khu đệ tử: bốn nhà quanh sân giếng, hành lang nối
for u, v, a, b, k in ((-1400, -270, 74, 98, dict(cua='u', truc='v', gian=(2, 3))), (-1290, -520, 100, 66, dict(gian=(3, 2))), (-985, -500, 66, 88, dict(truc='v', gian=(2, 3))), (-1130, -74, 98, 62, dict(cua='u', gian=(3, 2)))): khoi('nha-de-tu', lau, u, v, a, b, 'tong', **k, **BEN)
khoi('hanh-lang', hanh_lang, -1130, -560, 70, noi=2); khoi('hanh-lang', hanh_lang, -935, -350, 190, guong=True, noi=2)
def phoi_thoang():
    """Dây phơi áo, chỉ hai chân cột chặn đường: đi luồn dưới áo vào sân sau được."""
    k = phoi_ao(); k.xep = k.sat; k.sat = [hv(-107, -7, -93, 7), hv(93, -7, 107, 7)]; return k
khoi('gieng', gieng_cheo, -1165, -300); khoi('phoi-lua', phoi_thoang, -1400, 30); khoi('vu-khi', gia_kiem, -1470, -60, guong=True); khoi('ban', ban_ghe, -1050, -225)
for i, (u, v) in enumerate(((-1240, -390), (-1500, -560))): X, Y = XY(u, v); vat('bui', goc_giua(bui, 92, 62, 'reu', 4 + i), X, Y, 40, 14, (0, -6, 34, 10))
# ---- lò rèn
khoi('ren', ren, -590, 470, 'tong'); khoi('vu-khi', gia_kiem, -380, 400); khoi('vu-khi', gia_kiem, -650, 740)
for u, v, k in ((-330, 460, 3), (-330, 760, 1), (-420, 770, 2), (-730, 700, 0)): khoi('thung', thung_cheo, u, v, k)
khoi('cui', cui_cheo, -520, 740); khoi('xe', xe_hang, -400, 610)
# ---- ba nhà lẻ
khoi('nha-dong', lau, 740, -1290, 84, 62, 'tong', gian=(3, 2), **BEN); khoi('nha-tay', lau, 385, -690, 88, 58, 'tong', gian=(3, 2), **BEN); khoi('vu-khi', gia_kiem, 505, -540, guong=True)
khoi('nha-nam', lau, 630, 370, 84, 62, 'tong', gian=(3, 2), **BEN)
for u, v, k in ((520, 535, 0), (570, 540, 2), (800, 540, 1)): khoi('thung', thung_cheo, u, v, k)
khoi('vu-khi', gia_vk, 690, 548)
# ---- sân luyện kiếm: mộc nhân quanh vành
for i in range(7): a = (i + .28) * math.tau / 7 + .1; khoi('moc-nhan', moc_nhan_cheo, round(286 * math.cos(a)), round(286 * math.sin(a)), i % 2)
# ---- Kiếm trủng: ba thanh kiếm chọn chủ, hàng trăm kiếm cũ
BA = [('sang', -.02, .80), ('gay', -.55, .78), ('gi', .50, .80)]; CHU = []
for k, a, b in BA: X, Y = XY(*TC); X += a * R_HO * 1.414; Y -= b * R_HO * .707; vat('kiem-linh', mot(kiem_linh, k), int(X), int(Y), 84, 26, (0, -6, 66, 22)); CHU.append([k, int(X), int(Y)])
DEN_ += [[CHU[0][1], CHU[0][2] - 80, 420, 1, 'lam'], [CHU[0][1], CHU[0][2], 260, .7, 'lam']]; TX, TY = XY(*TC)
def kiem(X, Y, i): vat('kiem-cu', mot(kiem_cam, (84, 96, 108, 90)[i % 4], i % 11), int(X), int(Y), 12, 6)
DS = []
for vong, m in ((1.02, 34), (1.14, 38)):        # cắm trên vách sau và hai bên
    for i in range(m):
        a = math.pi + (i + .5 + r.uniform(-.3, .3)) * math.pi / m * 1.14 - .22; X = TX + math.cos(a) * R_HO * 1.414 * vong; Y = TY + math.sin(a) * R_HO * .707 * vong - (56 if vong < 1.1 else 116) * min(1, max(.15, -math.sin(a) * 1.4)); DS.append((Y, X))
for i in range(30): a = .16 + i / 29 * 2.35; DS.append((TY + math.sin(a) * (R_HO + 26) * .707 + r.uniform(-4, 10), TX + math.cos(a) * (R_HO + 26) * 1.414))
for i, (Y, X) in enumerate(DS):
    if not trong_bac(*UV(X, Y), 24) and all(abs(X - c[1]) > 60 or Y > c[2] for c in CHU): kiem(X, Y, i)
for i in range(17):      # mép trước hố: đá thấp, không che người
    a = .10 + i / 16 * 2.45; X, Y = TX + math.cos(a) * (R_HO + 34) * 1.414, TY + math.sin(a) * (R_HO + 34) * .707 + 16
    if not trong_bac(*UV(X, Y), 40): dat('da', mot(da_nui, 104, 58, 60 + i % 5, .3), int(X), int(Y), nho(48, 12))
# ================================================================ núi rừng chung quanh
free = ~(F | VA | AO_); near = F.copy(); QUA = np.zeros((H, W), bool); c = np.full(W, 9999.); LEN = np.zeros((H, W), np.float32)       # LEN: từ đây lên tới mép sân gần nhất
for j in range(H): c = np.where(F[j] | AO_[j], 0, c + 1); LEN[j] = c
cam = np.zeros((H, W), bool)
for x0, y0, x1, y1, h in THAC: cam[y0 - 20:y1 + h + 20, x0 - 34:x1 + 34] = True
CH = []
def trong_(X, Y, k):
    return all(((X - a) / (k + b)) ** 2 + ((Y - c) * 2 / (k + b)) ** 2 > 1 for a, c, b in CH)
def len_(X, Y, w): a, b = max(0, int(X - w * .4)), min(W, int(X + w * .4) + 1); return LEN[min(H - 1, max(0, int(Y)))][a:b].min() if b > a else 0
def vuong_thac(X, Y, w, h): return any(X + w * .5 > x0 - 26 and X - w * .5 < x1 + 26 and Y > y0 - 30 and Y - h < y0 + q + 40 for x0, y0, x1, _, q in THAC) or X + w * .5 > KX - 190 and X - w * .5 < KX + 190 and Y > KY - 20 and Y - h < KY + 40
def cho(X, Y, w): y0 = int(min(max(Y, 0), H - 1)); a, b = max(0, int(X - w * .36)), min(W, int(X + w * .36) + 1); return b > a and free[max(0, y0 - 10):y0 + 1, a:b].all() and not cam[max(0, y0 - 40):y0 + 1, a:b].any()
def bien(X, Y): return min(X, W - X, (H - Y) * 1.3, Y * 1.3 + 60)
# vách có ba vết chém và cụm núi lớn phía sau
def vach_chem():
    g, p = da_nui(420, 520, 71, .6); a = np.array(g); d = ImageDraw.Draw(L := Image.new('L', g.size))
    for i in range(3): x, y = 120 + i * 34, 210 + i * 62; P = [(x, y + 74), (x + 80, y + 34), (x + 190, y - 34), (x + 96, y + 48)]; d.polygon(P, fill=1)
    m = (np.array(L) > 0) & (a[..., 3] > 0); a[m, :3] = rgb('#12122a'); tr = m & shift(m, 0, 4) & shift(m, 0, -4); a[tr, :3] = rgb('#2f79cc'); tr = m & shift(m, 0, 7) & shift(m, 0, -7); a[tr, :3] = rgb('#a8ecff'); q = shift(m, 0, 3) & ~m & (a[..., 3] > 0); a[q, :3] = NUI[6]; return Image.fromarray(a), p
for X, Y, w, h, s in ((2250, 170, 300, 300, 72), (2440, 200, 260, 280, 73), (1560, 330, 230, 270, 76)): dat('da', mot(da_nui, w, h, s, .7), X, Y, nho(w * .4, w * .1)); CH.append((X, Y, w * .30))
dat('da', mot(vach_chem), 2260, 520, nho(180, 40)); CH.append((2260, 500, 170))
# núi kiếm: rừng tùng và cụm núi đá, bằng màu của Làng (Khang dặn 28/12/2026: giữ nét màu, mỗi nơi có nét riêng). Gom thành khối ở rìa, quanh sân và lối đi để cỏ trống cho mắt nghỉ.
ys, xs = np.mgrid[:H:16, :W:16]; g_ = F[::16, ::16]; GAN = np.full(g_.shape, 999., np.float32)       # GAN: khoảng cách tới chỗ đi được (tính trên màn, chiều dọc nhân đôi)
for i in range(1, 26): m = shift(g_, i, 0) | shift(g_, -i, 0) | shift(g_, 0, i // 2) | shift(g_, 0, -(i // 2)) | shift(g_, int(i * .7), int(i * .35)) | shift(g_, -int(i * .7), int(i * .35)) | shift(g_, int(i * .7), -int(i * .35)) | shift(g_, -int(i * .7), -int(i * .35)); GAN = np.where(m & (GAN > i * 16), i * 16, GAN)
gan = lambda X, Y: GAN[min(H - 1, max(0, int(Y))) // 16, min(W - 1, max(0, int(X))) // 16]
DINH = []        # cụm núi đá: đứng thành dãy ở lưng khu và hai bên, mỗi cụm một ngọn cao kèm ngọn thấp
for X, Y, w, h, k in ((1330, 190, 300, 330, 1), (1130, 170, 280, 300, 2), (1560, 330, 230, 270, 3), (2560, 230, 260, 300, 4), (260, 300, 280, 330, 5), (120, 760, 260, 300, 6), (3960, 330, 280, 330, 7), (3990, 1180, 260, 320, 8), (3760, 1960, 280, 300, 9), (1330, 1010, 170, 150, 10), (2350, 960, 180, 170, 11), (3380, 1190, 150, 130, 12), (760, 2160, 260, 230, 13), (2560, 2150, 270, 240, 14), (3080, 2100, 280, 260, 15), (1500, 2120, 280, 240, 16)):
    if h > len_(X, min(Y, H - 1), w) + 40: h = int(max(90, len_(X, min(Y, H - 1), w)))
    if not cho(X, min(Y, H - 1), w) or vuong_thac(X, Y, w, h): continue
    dat('da', mot(da_nui, w, h, 200 + k, .75), X, Y, nho(w * .44, w * .13)); CH.append((X, Y, w * .34)); DINH.append((X, Y))
i = 0
for j, y0 in enumerate(range(40, H + 200, 112)):
    for x0 in range(-20 + (j % 2) * 92, W + 80, 184):
        X, Y = x0 + r.uniform(-28, 28), y0 + r.uniform(-20, 20); L = len_(X, Y, 130); i += 1; w = (240, 210, 260, 190, 230)[i % 5]; h = int(w * 1.12)
        if gan(X, Y) < 100 or not cho(X, min(Y, H - 1), 60) or CX - 900 < X < CX - 420 and CY + 330 < Y < CY + 620: continue
        if h > L + 40: w, h = 160, 180
        if h > L + 40 or vuong_thac(X, Y, w, h) or not trong_(X, Y, w * .2): continue
        if i % 6 == 0: dcay(X, Y, min(w, 200), min(h, 236), 'gia', 100 + i % 3)
        else: dat('cay', mot(tung, w, h, i % 6), int(X), int(Y), ('tan', w * .40, w * .14), (0, -4, 12, 8))
CB = []
for lan in range(700):         # bụi thấp, ít đá lẻ ở bìa rừng và chân vách
    X, Y = r.uniform(0, W), r.uniform(30, H - 10); w = int(r.choice([72, 90, 100])); h = int(w * .68)
    if not 40 < gan(X, Y) < 260 or h > len_(X, Y, w) + 10 or not cho(X, Y, w) or vuong_thac(X, Y, w, h) or any(math.hypot(X - a, (Y - b) * 2) < 190 for a, b in CB): continue
    CB.append((X, Y)); k = len(CB)
    if k % 5 == 0: dat('da', mot(da_tang, 70, 3 + k % 4), int(X), int(Y), nho(34, 11))
    else: dbui(int(X), int(Y), w, h, ['xanh', 'gia'][k % 2], 60 + k % 3, [None, '#f4b4bd', None, '#fbf4ea'][k % 4])
# mây quanh chân núi: dày ở mép khu, chừa lối vào
QM = []
for lan in range(2400):
    X, Y = r.uniform(-80, W + 80), r.uniform(-30, H + 90); m = min(X, W - X, (H - Y) * 1.25, Y * 1.5); g = 74 + 46 * math.sin(X / 310 + 1) * math.sin(Y / 230 + X / 700)
    if m > g or abs(UV(X, Y)[0]) < 330 and UV(X, Y)[1] > 1250: continue
    w = int(r.choice([300, 380, 460])); h = int(w * .46); y0, y1, x0, x1 = max(0, int(Y - h * .9)), min(H, int(Y + h * .1)), max(0, int(X - w / 2)), min(W, int(X + w / 2))
    if y1 <= y0 or x1 <= x0 or F[y0:y1, x0:x1].any() or vuong_thac(X, Y, w, h) or X < KX + 300 and KY - 560 < Y < KY + 150 and X > 130 or any(((X - a) / 130) ** 2 + ((Y - c) / 60) ** 2 < 1 for a, c in QM): continue
    O.append(dict(ten='may', g=mot(may, w, h, lan % 5)[0], goc=(w / 2, h * .9), x=int(X - w / 2), y=int(Y - h * .9), X=int(X), Y=int(Y), yb=int(Y) + 3000, bong=None, chan=None, dong=None)); QM.append((X, Y))


def nuong_nen():
    """Món nào hình không chạm chỗ đi được và không chạm vật riêng nào đứng sau nó thì vẽ luôn vào nền."""
    A = np.array(Image.open('ra/nen0.png').convert('RGB')); che = np.zeros((H, W), bool); giu, nuong = [], []
    di = F.copy()
    for i in range(1, 30): di |= shift(F, 0, -i) if i % 6 == 0 else False       # người cao, đứng sát mép sân
    ld = np.array([[c == '.' for c in h] for h in LUOI])       # ô đi được sau khi đặt đủ đồ
    def sau_lung(a, x0, y0):       # có chỗ nào người đứng phía sau món này không: xét từng cột, từ đỉnh tới chân của cột đó
        for x in range(x0 // 8, (x0 + a.shape[1] - 1) // 8 + 1):
            c = np.flatnonzero(a[:, max(0, x * 8 - x0):max(1, x * 8 + 8 - x0)].any(1))
            if len(c) and x < ld.shape[1] and ld[(y0 + c[0]) // 8:max(0, (y0 + c[-1] - 14) // 8), x].any(): return True
        return False
    for q in sorted(O, key=lambda q: q['yb']):
        a = np.array(q['g'])[..., 3] > 0; X, Y = q['x'], q['y']; x0, y0, x1, y1 = max(0, X), max(0, Y), min(W, X + a.shape[1]), min(H, Y + a.shape[0])
        if x1 <= x0 or y1 <= y0: continue
        a = a[y0 - Y:y1 - Y, x0 - X:x1 - X]; k = np.s_[y0:y1, x0:x1]
        if q['ten'] in ('da', 'cay', 'bui', 'may', 'kiem-cu') and not (a & (di[k] | che[k])).any() or q['ten'] == 'vien-da' and not (a & che[k]).any() and not sau_lung(a, x0, y0): nuong.append((q, a, k, X, Y))
        else: che[k] |= a; giu.append(q)
    y, x = np.mgrid[:H, :W]
    for q, *_ in nuong:
        if not q['bong']: continue
        if q['bong'][0] == 'hinh': m, (a, c) = q['bong'][1:]; h, w = m.shape; x0, y0, x1, y1 = max(0, a), max(0, c), min(W, a + w), min(H, c + h); k = np.s_[y0:y1, x0:x1]; m = m[y0 - c:y1 - c, x0 - a:x1 - a]; A[k][m] = (A[k][m] * np.array([.60, .62, .76])).astype(np.uint8); continue
        _, a, b = q['bong']; X, Y = q['X'], q['Y']; k = np.s_[max(0, int(Y - b * 2)):max(0, int(Y + b * 2)), max(0, int(X - a * 1.6)):max(0, int(X + a * 1.4))]
        if A[k].size: m = np.hypot((x[k] - X + a * .18) / a, (y[k] - Y - b * .25) / b) < 1; A[k][m] = (A[k][m] * np.array([.60, .62, .76])).astype(np.uint8)
    for q, a, k, X, Y in nuong: g = np.array(q['g'])[k[0].start - Y:k[0].stop - Y, k[1].start - X:k[1].stop - X]; A[k][a] = g[a][:, :3]
    O[:] = giu; Image.fromarray(A).save('ra/nen0.png'); print('vẽ vào nền', len(nuong), 'giữ riêng', len(giu))


if __name__ == '__main__':
    import shutil; LUOI = luoi_o(); shutil.copy('ra/nen0.png', 'ra/nen-goc.png'); nuong_nen()
    dong_goi(W, H, dict(o=LUOI, tam=[CX, CY], denMau=DEN_, thac=THAC, ao=AO, kiem=CHU), RW=3000, nua=2); shutil.copy('ra/nen-goc.png', 'ra/nen0.png'); Image.open('ra/xem.png').resize((2048, 1152), 1).save('/tmp/cheo/kx.png')
