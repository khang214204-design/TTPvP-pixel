"""Khu Ruộng bậc thang (Trung Châu, khu số 2), vẽ theo ảnh mẫu. Đặt đồ vật lên nền, đóng gói cho bản đi thử.
Chạy: python3 nen_ruong.py (một lần), rồi python3 ruong.py
  ra/xem.png là ảnh xem trước; ra/web/ chép sang ../../choi/ve/ruong/"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../bo-ve'))
from khu import *
from pix import sheet
W, H, F = 3200, 1800, 1800 / 1449; r = np.random.default_rng(5)
XAM = ramp('#2c2d38', '#45474f', '#62656b', '#83867f', '#a3a698', '#c3c5b2'); NAU = ramp('#4a2f28', '#6b4431', '#8a5a3c', '#a8754a', '#c2935e'); hop = lambda s: lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False)


def tang_da(w, h, seed):
    """Tảng đá lớn có mặt vát và rêu, gốc giữa đáy."""
    s = Sprite(w, h); q = np.random.default_rng(seed); P = [(w * .5 + math.cos(a) * w * .46 * q.uniform(.86, 1), h * .54 + math.sin(a) * h * .43 * (q.uniform(.9, 1) if math.sin(a) > 0 else q.uniform(.78, 1.04))) for a in np.linspace(0, math.tau, 10)[:-1]]
    m = s.poly(P); e, val = o_voronoi(w, h, max(16, w * .34), seed + 1, .8); x, y = grid(w, h); v = noise(w, h, 12, 8, seed, 3) - .5
    s.part(m, XAM, VIEN, base=.50, vol=2.2, round_=max(3, w * .06), tex=(val - .5) * .30 + v * .42 - np.where(e < 1.1, .16, 0) - (y / h - .5) * .30 + (x / w - .5) * .16)
    reu = erode(m) & (y < h * .62) & (noise(w, h, 20, 9, seed + 3, 2) > .50) & (v > -.12); s.px[reu, :3] = (s.px[reu, :3] * .45 + np.array([112, 150, 74]) * .55).astype(np.uint8)
    return s.image(), (w / 2, h - 5)


def luong_hoa(w, kieu, seed):
    """Luống hoa thuốc, kieu: danh sách (loại, màu) từ trái sang phải; gốc giữa mép dưới."""
    h = 92; s = Sprite(w, h); q = np.random.default_rng(seed); e, val = o_voronoi(w, h, 14, seed, .7); s.part(s.poly([(5, 52), (w - 5, 52), (w - 2, 72), (w - 6, 88), (6, 88), (2, 72)]), NAU, VIEN, base=.55, vol=.8, tex=(val - .5) * .4 - np.where(e < 1.3, .22, 0)); s.fill(s.poly([(12, 58), (w - 12, 58), (w - 12, 74), (12, 74)]), NAU[0])
    im = s.image(); d = ImageDraw.Draw(im); C = lambda c: tuple(int(v) for v in (rgb(c) if isinstance(c, str) else c)) + (255,)
    MAU = dict(tim=('#5b3f9a', '#8461c8', '#b99aec'), hong=('#a83f74', '#dd6fa0', '#f7b0cc'), trang=('#a9a6b8', '#ece8ee', '#ffffff'))
    cay_ = sorted([(66 + k * 7 + q.uniform(-1, 1), a + q.uniform(-3, 3)) for k in range(2) for a in np.arange(18 + k * 6, w - 12, 15)])
    for Y, X in cay_:
        loai, mau = kieu[min(len(kieu) - 1, int(X / w * len(kieu)))]; M = MAU[mau]
        for a in (-9, -5, -1, 4, 8): l = q.uniform(13, 22); d.line([(X, Y), (X + a * .6, Y - l * .7), (X + a, Y - l)], fill=C(LA['xanh'][1]), width=4); d.line([(X, Y), (X + a * .6, Y - l * .7), (X + a, Y - l)], fill=C(LA['xanh'][3 + (a > 0)]), width=2)
        if loai == 'bong':
            t = q.uniform(34, 50); d.line([(X, Y - 10), (X, Y - t)], fill=C(LA['xanh'][2]), width=2)
            for i, b in enumerate(np.arange(16, t, 4)): c = max(1.6, 5 * (1 - (b - 16) / t * 1.0)); d.ellipse([X - c - 1, Y - b - 3, X + c + 1, Y - b + 3], fill=C(M[0])); d.ellipse([X - c + 1, Y - b - 2, X + c, Y - b + 1], fill=C(M[1])); d.point([(X + 1, Y - b - 2), (X + 2, Y - b - 1)], fill=C(M[2]))
        else:
            for _ in range(3):
                a, b = X + q.uniform(-7, 7), Y - q.uniform(14, 28)
                for i, j in ((-3, 0), (3, 0), (0, -3), (0, 3)): d.ellipse([a + i - 2.4, b + j - 2.4, a + i + 2.4, b + j + 2.4], fill=C(M[0]))
                for i, j in ((-2, 0), (2, 0), (0, -2), (0, 2)): d.ellipse([a + i - 1.6, b + j - 1.6, a + i + 1.6, b + j + 1.6], fill=C(M[1]))
                d.ellipse([a - 1, b - 1, a + 1, b + 1], fill=C('#f2c04a'))
    return im, (w / 2, 86)


def gia_phoi():
    """Giá treo thuốc khô, gốc (55,92)."""
    s = Sprite(112, 98); go_(s, (12, 8), (12, 92), 9, 3); go_(s, (98, 8), (98, 92), 9, 3); go_(s, (4, 18), (107, 18), 8, 3); go_(s, (10, 50), (100, 50), 5, 2)
    for i, (k, rp) in enumerate(((26, TRANH), (40, LA['gia']), (54, TRANH), (68, ramp('#6e2529', '#a84a34', '#d98a5a')), (83, LA['gia']))): s.fill(s.stroke([(k, 20), (k, 28)], 1.6), VIEN); s.part(s.poly([(k - 3, 26), (k + 3, 26), (k + 7, 42 + i % 2 * 6), (k, 50 + i % 3 * 4), (k - 7, 42 + i % 2 * 5)]), rp, VIEN, base=.6, vol=1.2)
    return s.image(), (55, 92)


def thang():
    """Khung tre dựa bờ ruộng, gốc (45,50)."""
    s = Sprite(92, 56)
    for a, b in (((8, 50), (24, 6)), ((66, 50), (82, 6)), ((37, 50), (53, 6))): go_(s, a, b, 5, 3)
    for k in range(4): go_(s, (10 + k * 4.4, 44 - k * 11), (70 + k * 4.4, 44 - k * 11), 4.4, 3)
    return s.image(), (45, 50)


def lan_can(w, tru=4):
    """Một bên lan can cầu, gốc (0,46)."""
    s = Sprite(w, 58)
    for y, d in ((18, 9), (34, 6)): go_(s, (4, y), (w - 4, y), d, 3)
    for k in np.linspace(9, w - 9, tru): s.part(hop(s)(k - 6, 4, k + 6, 54), GO, VIEN, base=.55, vol=1.6); s.part(s.ell(k, 5, 7.4, 4.4), GO, VIEN, base=.85)
    return s.image(), (0, 50)


def san_cau(w, h):
    """Mặt cầu ván dọc, có bóng đổ xuống nước, gốc (0,h)."""
    s = Sprite(w, h + 22); s.fill(hop(s)(6, h, w - 6, h + 18), '#1f3f5e'); t = (noise(w, h + 22, 4, 46, 3, 2) - .5) * .5; s.part(hop(s)(0, h - 6, w, h + 9), GOTOI, VIEN, base=.5, tex=t)
    for i, a in enumerate(np.arange(0, w - 3, 16.6)): s.part(hop(s)(a, 0, min(w, a + 17), h), GO, VIEN, base=.58 + (i * 7 % 5 - 2) * .035, vol=.6, tex=t); s.dots([(a + 8, 7), (a + 9, 7), (a + 8, h - 9), (a + 9, h - 9)], '#3a2226')
    return s.image(), (0, h)


def guong(goc=0.):
    """Guồng nước, xoay goc độ. Gốc (150,296)."""
    s = Sprite(300, 304); cx, cy, R = 150, 146, 122; vet = (noise(300, 304, 7, 7, 4, 2) - .5) * .5
    for Rn, w in ((R, 15), (R * .74, 9)): m = s.ell(cx, cy, Rn, Rn) & ~s.ell(cx, cy, Rn - w, Rn - w); s.part(m, GO, None, base=.60, vol=.9, tex=vet); s.fill(m & ~erode(m), VIEN)
    for k in range(12): a = math.radians(goc + k * 30); c, d = math.cos(a), math.sin(a); go_(s, (cx + c * 12, cy + d * 12), (cx + c * (R - 5), cy + d * (R - 5)), 7, 3)
    for k in range(12):
        a = math.radians(goc + k * 30); c, d = math.cos(a), math.sin(a); s.part(s.poly([(cx + c * p - d * q, cy + d * p + c * q) for p, q in ((R - 13, -13), (R + 11, -15), (R + 11, 15), (R - 13, 13))], False), GO, VIEN, base=.78, vol=.5)
    for d in (-1, 1): s.part(s.poly([(cx + d * 2, cy - 2), (cx + d * 13, cy - 4), (cx + d * 66, 298), (cx + d * 50, 298)], False), GOTOI, VIEN, base=.62, vol=.8, tex=vet)
    s.part(s.ell(cx, cy, 16, 16), XAM, VIEN, base=.72, vol=1.2); s.fill(s.ell(cx, cy, 6, 6), XAM[1]); return s.image(), (150, 296)


p = lambda a, b: (a * F, b * F)
# ---- chòi nghỉ
def ch(s, cx, y0, y1, L, R): den(s, L - 24, y0 + 22, 'vang', 190, .9, 1.15); den(s, R + 24, y0 + 22, 'vang', 190, .9, 1.15)
dnha('choi', nha(276, 112, 3, 'tranh', 122, seed=12, them=ch), *p(395, 1334), 276)
do('cui', cui, *p(212, 1322), 56, 12); do('chum', chum, *p(551, 1328), 22, 9, 1); do('ban', ban, *p(612, 1336), 74, 14); do('thang', thang, *p(596, 1202), 40, 8); do('gio', gio, *p(690, 1322), 20, 7, 1)
# ---- vườn thuốc, guồng nước
do('luong', luong_hoa, *p(1722, 800), 56, 14, 116, (('bong', 'tim'),), 1); do('luong', luong_hoa, *p(1832, 800), 72, 14, 150, (('bong', 'tim'), ('cuc', 'trang')), 2)
do('luong', luong_hoa, *p(1786, 868), 108, 14, 222, (('bong', 'hong'), ('bong', 'hong'), ('cuc', 'hong')), 3); do('luong', luong_hoa, *p(2022, 868), 74, 14, 152, (('cuc', 'trang'),), 4)
do('gia-phoi', gia_phoi, *p(1865, 776), 48, 7); do('chum', chum, *p(1938, 758), 22, 9, 1); do('mang', mang_nuoc, *p(2040, 766), 74, 14)
for a, b, k in ((2150, 772, 1), (2200, 810, 2), (2241, 812, 1)): do('thung', thung, *p(a, b), 23, 9, k)
GX, GY = p(2245, 744); dat('guong', guong(), GX, GY, nho(100, 14), (0, -8, 78, 14), dong='guong')
# ---- cầu
CX, CY = 2776, 1540; dat('san-cau', san_cau(272, 112), CX, CY, dy=-150); dat('lan-can', lan_can(272), CX, CY - 104, dy=0); dat('lan-can', lan_can(272), CX, CY + 10); O[-2]['nhieu'] = [(136, -4, 136, 5)]; O[-1]['nhieu'] = [(136, -2, 136, 5)]
# ---- đá quanh bãi trùm, đầu tường, hai bên thác
def da(a, b, w, h, sd): dat('da', mot(tang_da, w, h, sd), a * F, b * F, nho(w * .48, h * .20), (0, -h * .16, w * .42, h * .18))
for q in ((1862, 138, 118, 82, 1), (1820, 142, 42, 30, 2), (1912, 140, 34, 24, 3), (2108, 148, 150, 104, 4), (2036, 124, 58, 44, 5), (2060, 150, 34, 26, 6), (2142, 146, 62, 56, 7), (2182, 172, 78, 56, 8), (2198, 188, 42, 30, 9), (2220, 208, 48, 36, 10), (1684, 182, 82, 54, 11), (1716, 188, 36, 22, 12), (1664, 210, 34, 22, 13), (1646, 274, 38, 26, 14), (1762, 342, 92, 64, 15), (1808, 345, 40, 30, 16), (1838, 342, 34, 24, 17), (2162, 304, 100, 62, 18), (2106, 320, 42, 24, 19), (2246, 292, 42, 32, 20)): da(*q)
for cx, y0, h, nua in ((2366, 250, 56, 58), (2392, 516, 78, 56), (2364, 914, 72, 54)):
    for d, sd in ((-1, 30), (1, 40)): da(cx + d * (nua + 26), y0 + h * .55, 84, 84, sd + int(y0) % 7); da(cx + d * (nua + 22), y0 + h * 1.1, 66, 64, sd + 1 + int(y0) % 5); da(cx + d * (nua + 60), y0 + h * .95, 54, 44, sd + 2)
for q in ((2236, 602, 96, 92, 50), (2272, 566, 70, 76, 51), (2190, 1000, 84, 56, 52), (2232, 1004, 90, 72, 53), (2246, 950, 70, 78, 54), (478, 736, 56, 36, 55), (514, 730, 28, 20, 56), (886, 752, 60, 36, 57), (938, 762, 34, 24, 58), (20, 346, 86, 90, 60), (120, 272, 62, 42, 61), (328, 80, 84, 42, 62), (104, 852, 50, 38, 63), (38, 912, 44, 28, 64), (102, 1352, 66, 44, 65), (164, 1140, 52, 26, 66), (1400, 1440, 82, 46, 67), (2228, 1362, 74, 60, 68), (2222, 412, 30, 24, 69), (2488, 346, 40, 22, 70), (2300, 770, 44, 18, 71), (2476, 1046, 54, 34, 72), (2224, 1136, 34, 18, 73), (712, 1384, 30, 20, 74)): da(*q)
# ---- cây lớn, tre, bụi
for i, (a, b, w, h, m) in enumerate(((62, 306, 260, 330, 'gia'), (220, 130, 240, 300, 'gia'), (515, 122, 250, 310, 'xanh'), (900, 102, 210, 260, 'gia'), (1802, 104, 210, 270, 'xanh'), (2190, 122, 230, 290, 'gia'), (2524, 306, 240, 306, 'xanh'), (56, 590, 270, 310, 'xanh'), (72, 884, 240, 322, 'gia'), (52, 1382, 270, 330, 'xanh'), (827, 1436, 236, 304, 'xanh'), (1085, 1380, 236, 260, 'vang'), (1988, 1418, 256, 322, 'xanh'), (2542, 642, 250, 320, 'gia'), (2532, 966, 250, 326, 'xanh'), (2540, 1474, 250, 250, 'xanh'))): dcay(a * F, b * F, w, h, m, 400 + i)
dtruc(*p(152, 700), 210, 310, 71); dtruc(*p(2134, 1044), 200, 316, 72)
for i, (a, b, w, h, m, c) in enumerate(((120, 340, 116, 80, 'xanh', '#f4b4bd'), (42, 626, 96, 60, 'gia', '#f4b4bd'), (126, 930, 100, 76, 'gia', '#fbf4ea'), (690, 1042, 100, 76, 'gia', '#f8d9a0'), (2202, 368, 116, 84, 'xanh', '#f4b4bd'), (2238, 172, 88, 76, 'gia', '#f7eeb0'), (1728, 164, 78, 58, 'xanh', None), (1656, 866, 84, 62, 'gia', '#fbf4ea'), (2242, 890, 100, 74, 'gia', '#f0a0a8'), (2284, 832, 66, 50, 'gia', '#f6c8a8'), (2196, 484, 112, 76, 'gia', None), (2238, 492, 84, 60, 'xanh', None), (654, 1218, 90, 66, 'gia', '#fbf4ea'), (170, 1256, 56, 46, 'xanh', '#fbf4ea'), (110, 1148, 76, 56, 'gia', None), (2196, 1118, 80, 60, 'gia', None), (30, 1446, 100, 80, 'xanh', '#f4b4bd'), (150, 1440, 120, 90, 'xanh', '#f0a0a8'), (270, 1462, 150, 120, 'gia', None), (390, 1466, 130, 100, 'gia', None), (560, 1464, 150, 110, 'gia', None), (980, 1450, 120, 90, 'gia', '#d9a0dc'), (1056, 1468, 110, 80, 'gia', None), (1166, 1454, 118, 86, 'gia', '#f4b4bd'), (1600, 1470, 170, 130, 'gia', None), (1690, 1440, 130, 100, 'xanh', None), (2186, 1470, 170, 110, 'gia', None), (2560, 1120, 150, 110, 'gia', None), (2550, 380, 110, 90, 'gia', None), (2556, 80, 110, 90, 'gia', None),
    (40, 84, 140, 90, 'gia', None), (130, 76, 130, 90, 'xanh', None), (345, 60, 130, 90, 'gia', None), (620, 62, 150, 90, 'gia', None), (700, 66, 110, 80, 'xanh', None), (790, 60, 140, 90, 'gia', None), (1058, 72, 140, 90, 'gia', None), (1330, 64, 160, 100, 'gia', None), (1410, 60, 130, 90, 'xanh', None), (1552, 68, 140, 90, 'gia', None), (1660, 66, 130, 86, 'gia', None), (2000, 106, 150, 110, 'gia', None), (1916, 108, 60, 44, 'xanh', None), (2290, 60, 110, 80, 'xanh', None))): dbui(a * F, b * F, w, h, m, 70 + i, c)

if __name__ == '__main__':
    them = json.load(open('ra/o.json')); them['guong'] = [300, 304, 6]; dong_goi(W, H, them)
    sheet([guong(i * 5)[0] for i in range(6)]).save('ra/web/guong.webp', lossless=True, method=4)
