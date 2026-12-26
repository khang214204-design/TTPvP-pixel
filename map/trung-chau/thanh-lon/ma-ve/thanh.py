"""Đặt nhà cửa, đồ vật Thành lớn góc chéo rồi đóng gói. Chạy nen_thanh.py trước."""
import sys; sys.path.insert(0, '../../bo-ve')
from khu import *
from nha_cheo import *
from nen_thanh import W, H, CX, CY, U0, U1, V0, V1, DAY, HO, HAO, SAN_HOC, SAN_KHO
o = np.load('ra/o.npy').copy(); yy, xx = np.mgrid[:o.shape[0], :o.shape[1]] * 8. + 4; KH = {}
XY = lambda u, v: (u - v + CX, (u + v) / 2 + CY)
def khoi(ten, f, u, v, *a, dy=0, chan=True, guong=False, noi=7, **k):
    """guong: soi gương, vật chạy theo u thành chạy theo v."""
    q = (f.__name__, repr(a), repr(sorted(k.items())), guong)
    if q not in KH: KH[q] = dung(f, a, k, guong)
    for p in dat_khoi(ten, KH[q], *XY(u, v), dy):
        if not chan: continue
        m = np.ones(o.shape, bool); c = np.mean(p, 0)
        for (x0, y0), (x1, y1) in zip(p, p[1:] + p[:1]): n = np.array([y1 - y0, x0 - x1]); n = n / np.hypot(*n); n = n if np.dot(n, np.subtract(c, (x0, y0))) > 0 else -n; m &= (xx - x0) * n[0] + (yy - y0) * n[1] > -noi
        o[m] = True
def dung(f, a, k, guong):
    if not guong: return f(*a, **k)
    cu = Khoi.__init__
    def moi(s, w, h, ox=None, oy=None): cu(s, w, h, None if ox is None else w - ox, oy); s.guong = True
    Khoi.__init__ = moi
    try: return f(*a, **k)
    finally: Khoi.__init__ = cu
TR, NG = 196, 126          # tường sau cao, tường trước thấp để không che phố
def dai_tuong(a0, a1, dat, L=400):
    n = max(1, round((a1 - a0) / L)); b = round((a1 - a0) / n)
    for i in range(n): dat(a0 + i * b, b)
for a0, a1 in ((U0 + 70, -181), (181, U1 - 70)):
    dai_tuong(a0, a1, lambda a, L: khoi('tuong', tuong2, a, V0, L)); dai_tuong(a0, a1, lambda a, L: khoi('tuong', tuong2, a, V1 + DAY, L, NG))
for a0, a1 in ((V0 + 70, -181), (181, V1 - 70)):
    dai_tuong(a0, a1, lambda a, L: khoi('tuong', tuong2, U0, a, L, guong=True)); dai_tuong(a0, a1, lambda a, L: khoi('tuong', tuong2, U1 + DAY, a, L, NG, guong=True))
khoi('cong', cong2, 0, V0 + 36); khoi('cong', cong2, U0 + 36, 0, guong=True); khoi('cong', cong2, 0, V1 + DAY + 40, cao=190); khoi('cong', cong2, U1 + DAY + 40, 0, cao=190, guong=True)
for u, v, c in ((U0, V0, 240), (U1, V0, 220), (U0, V1, 220), (U1, V1, 190)): khoi('thap', thap_goc, u + (10 if u < 0 else 30), v + (10 if v < 0 else 30), c)
# quảng trường: đài thu đồ, tám cờ
khoi('dai', dai_da, 0, 0)
for i in range(8): a = (i + .5) * math.tau / 8; khoi('co-phuon', den_duong, 238 * math.cos(a), 238 * math.sin(a), 'do' if i % 2 else 'xanh', guong=i in (1, 2, 5, 6))
# tây bắc: tửu quán, học đường có sân
khoi('tuu-quan', lau, -880, -390, 136, 98, 'cam'); khoi('hoc-duong', lau, -400, -530, 116, 88, 'ngoc', cot=SON, tang=1, da=True)
def san(r, mau, cua, cot):
    u0, v0, u1, v1 = r; L = lambda a, b, d: [(a + i * (b - a) / max(1, round((b - a) / d)), (b - a) / max(1, round((b - a) / d))) for i in range(max(1, round((b - a) / d)))]
    for a, l in L(u0, u1, 240): khoi('tuong-san', tuong_san, a, v0, round(l), mau)
    for a, l in L(v0, v1, 240): khoi('tuong-san', tuong_san, u0, a, round(l), mau, guong=True); khoi('tuong-san', tuong_san, u1, a, round(l), mau, guong=True)
    for a, l in L(u0, cua - 56, 240) + L(cua + 56, u1, 240): khoi('tuong-san', tuong_san, a, v1, round(l), mau)
    khoi('cong-san', cong_san, cua, v1, mau, cot)
san(SAN_HOC, 'ngoc', -400, SON); san(SAN_KHO, 'lam', -420, GO)
khoi('nha', nha_nho, -900, -770, 88, 64, 'xam')
# đông bắc: đấu giá hội, nhà tranh, giếng, bảng cáo thị
khoi('dau-gia', lau, 780, -430, 176, 112, 'den', cot=SON, da=True, bo=VANG, gian=(4, 2)); khoi('nha', nha_nho, 330, -740, 84, 62, 'xam', rom=True); khoi('gieng', gieng_cheo, 340, -420); khoi('bang', bang_cao, 420, -170)
# tây nam: khách điếm, kho
khoi('khach-diem', lau, -935, 420, 98, 130, 'xanh', truc='v', cua='u', gian=(2, 3), da=True); khoi('kho', nha_nho, -420, 340, 124, 78, 'go', cao=170)
# đông nam: phường thị, chợ, tiệm rèn
khoi('phuong-thi', lau, 850, 300, 130, 92, 'lam', mo=True); khoi('ren', ren, 310, 760)
for i, (u, v, tr, m, h, s) in enumerate(((400, 280, 'u', 'kem', 'qua', None), (600, 250, 'u', 'do', 'gom', (16, 'kem')), (225, 500, 'v', 'xanh', 'vai', (16, 'kem')), (425, 500, 'u', 'cam', 'qua', (22, 'kem')), (600, 460, 'v', 'kem', 'thuoc', None))): khoi('quay', quay, u, v, m, h, tr, soc=s, sd=i)
# đồ lẻ
for u, v, k in ((-1060, -400, 3), (-1050, -330, 1), (-690, -240, 2), (1010, -300, 2), (590, -240, 0), (440, -690, 1), (470, -660, 1), (220, -650, 0), (-590, 560, 2), (-240, 560, 2), (-560, 260, 0), (-300, 830, 3), (-540, 830, 2), (320, 400, 0), (570, 720, 3), (310, 240, 1), (500, 200, 2), (1050, 380, 1), (150, 640, 3), (-1010, 610, 0)): khoi('thung', thung_cheo, u, v, k)
for u, v, g in ((-960, -170, 0), (-790, -165, 0), (-560, -270, 0)): khoi('ban', ban_ghe, u, v, guong=bool(g))
for u, v in ((700, -190), (860, -190), (-470, -340), (-330, -340)): khoi('den-da', den_da, u, v)
for u, v, g in ((160, 730, 1), (490, 700, 1)): khoi('vu-khi', gia_vk, u, v, guong=bool(g))
khoi('xe', xe_hang, -290, 660); khoi('xe', xe_hang, 560, -800, guong=True)
for i, (u, v) in enumerate(((-560, 640), (-270, 470), (700, 470), (510, 380))): khoi('bao', bao_tai, u, v, i % 3)
for u, v, c in ((-130, -480, None), (130, -480, None), (-130, -760, None), (130, -760, None), (-130, 620, None), (130, 620, None), (-480, -130, None), (-1000, -130, None), (520, -130, None), (960, -130, None), (-520, 130, None), (-1000, 130, None), (620, 130, None), (1000, 130, None), (560, 560, None)): khoi('den-duong', den_duong, u, v, c, guong=abs(u) == 130)
# hào nước: cầu đá
for u in (-113, 113): khoi('lan-can', lan_can_da, u, HAO[0] - 12, 4, 62, guong=True)
# ao: bến gỗ, rào dây
khoi('ben', ben_go, HO[2] - 190, 690, 5, dy=-2400, chan=False); U, V = (yy - CY) + (xx - CX) / 2, (yy - CY) - (xx - CX) / 2; o[(U > HO[2] - 190) & (U < HO[2] + 40) & (np.abs(V - 690) < 24)] = False
for i in range(6): khoi('rao', coc_day, HO[0] - 20 + i * 64, HO[1] - 34, 64 if i < 5 else 0, 0, chan=False)
# cây cối trong thành
for u, v, w, h, m, s in ((-1080, -800, 210, 270, 'xanh', 3), (-760, -860, 200, 260, 'gia', 4), (-1090, -560, 190, 240, 'xanh', 6), (-560, -700, 170, 210, 'dao', 5), (-230, -260, 170, 200, 'dao', 8), (170, -600, 190, 240, 'xanh', 10), (560, -650, 170, 210, 'dao', 7), (1060, -780, 210, 270, 'gia', 9), (820, -840, 200, 250, 'xanh', 3), (1080, -520, 180, 220, 'dao', 5), (-1070, 170, 180, 220, 'dao', 8), (-980, 830, 200, 260, 'xanh', 6), (-170, 440, 160, 190, 'dao', 7), (1070, 560, 190, 240, 'gia', 4), (640, 850, 180, 230, 'xanh', 10), (1070, 380, 160, 190, 'dao', 5), (-750, 860, 180, 230, 'gia', 9), (1080, 880, 170, 210, 'xanh', 6)): x, y = XY(u, v); dcay(x, y, w, h, m, s)
for u, v, s in ((-1090, -160, 3), (-660, -860, 4), (980, -860, 3)): x, y = XY(u, v); dtruc(x, y, 160, 260, s)
r = np.random.default_rng(4); n = 0; dat_ = []
while n < 74:           # ngoài thành: rừng thưa
    x, y = r.uniform(-20, W + 20), r.uniform(20, H + 120); u, v = (y - CY) + (x - CX) / 2, (y - CY) - (x - CX) / 2
    if U0 - 90 < u < U1 + 190 and V0 - 90 < v < HAO[1] + 60 or abs(u) < 230 and abs(v) > V1 or abs(v) < 230 and abs(u) > U1 or HAO[0] - 60 < v < HAO[1] + 60 or any(math.hypot(x - a, (y - b) * 2) < 170 for a, b in dat_): n += .02; continue
    i = int(n); dat_.append((x, y)); dcay(x, y, *[(200, 250), (240, 290), (180, 220)][i % 3], ['xanh', 'gia', 'xanh', 'vang', 'dao'][i % 5], 3 + i % 3); n += 1
for i, (u, v) in enumerate(((-1000, -640), (-700, -760), (-1090, -690), (240, -840), (460, -850), (900, -720), (1090, -640), (1090, -330), (-1060, 700), (-860, 860), (-420, 880), (330, 900), (820, 880), (1080, 780), (600, 560), (1040, 860))): x, y = XY(u, v); dbui(x, y, [70, 90, 80][i % 3], [50, 62, 56][i % 3], ['xanh', 'gia'][i % 2], 3 + i % 3, [None, '#f4b4bd', None, '#fbf4ea'][i % 4])
q = [''.join('#' if c else '.' for c in h) for h in o]
dong_goi(W, H, dict(o=q, nuoc=[[HO[0], HO[1] + 22, HO[2], HO[3]], [-2000, HAO[0] + 32, 1900, HAO[1]]], tam=[CX, CY]), RW=3000, nua=2)
if __name__ == '__main__': Image.open('ra/xem.png').resize((2048, 1200), 1).save('/tmp/cheo/x.png')
