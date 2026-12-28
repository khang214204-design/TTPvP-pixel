"""Nền Làng (Vãn Hòa thôn) góc chéo: cỏ, đường đất, quảng trường giếng, sân tập, luống rau.
Trục v là đường qua cổng làng (v âm lên phía cổng), trục u là đường ra phía đông; gốc ở giếng.
Chạy: python3 nen_lang.py  -> ra/nen0.png, ra/nhieu.npz, ra/o.npy (dùng cho lang.py)"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../bo-ve'))
from nen_cheo import *
W, H, CX, CY = 3600, 2200, 1750, 1060
CAT = ramp('#8a6a50', '#a98560', '#c5a172', '#dcbc88', '#ecd3a2'); LUONG = ramp('#3c2a2c', '#553a34', '#70503e', '#8c694c')
CONG = -720                                     # cổng làng nằm ở v này
SAN = (400, 270, 960, 770)                      # sân tập: u0, v0, u1, v1; cửa ở cạnh u0
VUON = [(-1050, 60, -780, 260, ('cai', 'hanh', 'cai', 'cu')), (-470, 900, -190, 1040, ('linh', 'nam', 'linh')), (40, 640, 230, 770, ('nam', 'linh', 'hanh'))]     # luống rau, hai luống thuốc
VIEN_LANG = [(430, 700), (640, 330), (1230, 200), (1900, 250), (2230, 470), (2800, 520), (3420, 840), (3560, 1330), (3500, 1700), (2700, 1800), (2240, 2060), (1650, 2060), (1200, 1840), (640, 1800), (200, 1500), (150, 1080)]      # ranh giới làng trên màn, ngoài là rừng
DUONG = [([(0, 0), (10, -300), (-8, -620), (0, -1000), (0, -2300)], 60), ([(0, 0), (-220, -40), (-420, -110), (-560, -170)], 42), ([(0, 0), (300, -120), (560, -270), (800, -380)], 48), ([(0, 0), (-40, 220), (-90, 420), (-150, 610)], 44), ([(0, 0), (240, 40), (700, 70), (1300, 60), (2300, 40)], 54), ([(80, 60), (220, 230), (330, 400), (420, 420)], 40)]
SANNHA = [(-560, -190, 190, 70), (800, -400, 230, 84), (-140, 640, 80, 170)]
UV = lambda X, Y: ((Y - CY) + (X - CX) / 2, (Y - CY) - (X - CX) / 2)      # điểm trên màn ra toạ độ sàn
# rìa làng (28/12/2026): suối chảy qua rừng tây nam, lối mòn qua cầu gỗ tới miếu thổ địa, lối mòn lên hang ở phía bắc. Điểm ghi theo màn
SUOI = [(-160, 1500), (120, 1560), (420, 1650), (620, 1730), (770, 1790), (930, 1865), (1080, 1990), (1190, 2130), (1240, 2320)]; CAU = (770, 1790); RSUOI = 46
LOI_MIEU = [(950, 1370), (965, 1550), (905, 1722), (770, 1790), (640, 1855), (500, 1930)]; MIEU = (440, 1945)
LOI_HANG = [(2760, 560), (2735, 440), (2660, 330), (2600, 210), (2560, 60), (2540, -120)]
KHO = (1400, -150)
VUON.append((640, -165, 860, -40, ('cu', 'cai', 'hanh')))
XY = lambda u, v: (u - v + CX, (u + v) / 2 + CY)
def rau(k, sd):
    s = Sprite(26, 28); rr = np.random.default_rng(sd)
    if k == 'cai': s.part(s.ell(13, 18, 11, 7), LA['xanh'], VIEN, base=.6, vol=1.6); s.part(s.ell(13, 15, 7, 6), LA['truc'], '#27523c', base=.85, vol=1.4)
    elif k == 'cu':
        for a in (-7, -3, 1, 5): s.fill(s.stroke([(13, 24), (13 + a, 9 + abs(a) * .6)], 3.6, 2), LA['gia'][2 + (a > 0) * 2])
        s.part(s.ell(13, 24, 5, 3.4), ramp('#a84a34', '#e07a45', '#f7a865'), VIEN)
    elif k == 'hanh':
        for a in (-6, -3, 0, 3, 6): s.fill(s.stroke([(13 + a * .4, 25), (13 + a, 6 + abs(a))], 2.6, 1.4), LA['truc'][3 + (a > 0)])
    elif k == 'linh':
        for a in (-8, -4, 0, 4, 8): s.fill(s.stroke([(13, 25), (13 + a * .6, 16), (13 + a, 11 + abs(a) * .5)], 3, 2), LA['xanh'][3 + (a > 0)])
        s.fill(s.stroke([(13, 25), (13, 11)], 2.4), LA['xanh'][2])
        s.part(s.ell(13, 8, 5.6, 5.2), (ramp('#6b4a9a', '#9a76c8', '#cdb0ea'), ramp('#3f7fa8', '#6fb8d0', '#bdeaf0'), ramp('#b84a5c', '#e88490', '#ffc8c6'))[sd % 3], VIEN, base=.65)
    else: 
        for a, b, q in ((8, 20, 6), (17, 22, 5)): s.fill(s.stroke([(a, b), (a, b + 5)], 4), '#eadcc0'); s.part(s.ell(a, b - 2, q, q * .7), ramp('#8c3a34', '#bf5a44', '#e88a5c'), VIEN, base=.65, vol=1.4)
    return s.image()


if __name__ == '__main__':
    n = Nen(W, H, CX, CY, 20); u, v = n.u, n.v; r = np.random.default_rng(5); wob = n.n2 * 50 + n.n3 * 34 + n.n4 * 12; n.co_day()
    def kc(pts):
        q = np.array(curve(pts, False, 6), np.float32); d = np.full((H, W), 1e9, np.float32)
        for a, b in zip(q, q[1:]): e = b - a; t = np.clip(((u - a[0]) * e[0] + (v - a[1]) * e[1]) / max((e * e).sum(), 1e-6), 0, 1); d = np.minimum(d, np.hypot(u - a[0] - t * e[0], v - a[1] - t * e[1]))
        return d
    d = np.minimum.reduce([kc(p) - k for p, k in DUONG]); q = n.tron(0, 0, 268); d = np.minimum(d, q)
    for p, k in ((LOI_MIEU, 30), (LOI_HANG, 34)): d = np.minimum(d, kc([UV(*c) for c in p]) - k)
    for a, b, ra, rb in SANNHA + [(*UV(*MIEU), 150, 120), (KHO[0], KHO[1] + 120, 120, 46)]: d = np.minimum(d, (np.hypot((u - a) / ra, (v - b) / rb) - 1) * min(ra, rb))
    d = d + wob; n.duong(d)
    # quảng trường đá tự nhiên, kẽ cỏ rêu
    lat = q + wob * 1.1 < -46; n.da_cuoi(lat, co=62, base=.60); n.reu(lat & (n.n3 + n.n2 > .02)); n.px[(shift(lat, 0, 1) | shift(lat, 0, 2) | shift(lat, 0, 3)) & ~lat] = DAT[0]
    # sân tập cát, vòng vôi
    s = n.chu_nhat(*SAN) + n.n2 * 12 + n.n3 * 8; n.duong(s, CAT); cu, cv = (SAN[0] + SAN[2]) / 2, (SAN[1] + SAN[3]) / 2; k = np.hypot(u - cu, v - cv); vs = ((np.abs(k - 190) < 5.5) | (np.abs(k - 46) < 4.5)) & (n.n4 + n.n3 > -.16); n.px[vs] = rgb('#f6ead0')
    # phiến đá lót đường ra cổng và vào các nhà
    for i, a in enumerate(np.arange(-250, -1500, -46)): x, y = XY((-20 if i % 2 else 22) + r.uniform(-6, 6), a); n.phien(x, y, r.uniform(24, 32), r.uniform(12, 15), i)
    for (a0, b0), (a1, b1) in (((-210, -44), (-560, -180)), ((230, -96), (760, -370)), ((-44, 230), (-140, 610))):
        L = math.hypot(a1 - a0, b1 - b0)
        for i in range(int(L / 64)): t = i * 64 / L; e = 12 if i % 2 else -12; x, y = XY(a0 + (a1 - a0) * t + e * (b1 - b0) / L, b0 + (b1 - b0) * t - e * (a1 - a0) / L); n.phien(x, y, r.uniform(20, 26), r.uniform(10, 13), 40 + i + int(abs(a1)))
    for P, sd in ((LOI_MIEU, 200), (LOI_HANG, 300)):
        q = curve(P, False, 7)
        for i, (x, y) in enumerate(q[::3]):
            if math.hypot(x - CAU[0], (y - CAU[1]) * 2) > 190: n.phien(x + r.uniform(-14, 14), y + r.uniform(-6, 6), r.uniform(18, 25), r.uniform(9, 12), sd + i)
    # suối: bờ sỏi, nước nông sáng giữa sậm mép, vệt sóng theo dòng
    ds = kc([UV(*c) for c in SUOI]) - RSUOI + n.n3 * 22 + n.n2 * 26; bo = (ds >= 0) & (ds < 15); n.to(DABO, .62 + n.n3 * .9 + n.n4 * .8, bo); n.px[(ds >= 13) & (ds < 17)] = CO[0]; nuoc = ds < 0
    n.to(NUOC, .60 + np.clip(ds / 60, -1, 0) * .30 + n.n1 * .2 + n.n3 * .25, nuoc); n.px[nuoc & (ds > -4)] = NUOC[5]; n.toi(nuoc & (ds <= -4) & (ds > -11), .74); n.px[nuoc & (ds < -12) & (np.abs((ds + n.n2 * 60) % 17 - 3) < 1.1) & (np.sin(u * .045 + n.n2 * 14) > .25)] = NUOC[5]
    # luống rau
    vuon = np.zeros((H, W), bool); cay = []
    for a0, b0, a1, b1, ki in VUON:
        c = n.chu_nhat(a0, b0, a1, b1) + n.n4 * 10; m = c < 0; vuon |= c < 26; b = (b1 - b0) / len(ki); f = np.mod(v - b0, b) / b; n.px[(c < 5) & ~m] = CO[0]; n.to(LUONG, .38 + .42 * np.sin(np.clip(f, 0, 1) * math.pi) + n.n3 * .4 + n.n4 * .5, m)
        for i, kk in enumerate(ki):
            for a in np.arange(a0 + 14, a1 - 6, 27): x, y = XY(a + r.uniform(-3, 3), b0 + (i + .55) * b + r.uniform(-2, 2)); cay.append((x, y, kk, int(r.integers(3))))
    n.rai(r, (d > 6) & (s > 8) & ~vuon & (ds > 16), ((d < -8) | (np.abs(d) < 8)) & ~lat & (s > 0) & ~vuon)
    for x, y, kk, i in sorted(cay, key=lambda t: t[1]): n.dan_(rau(kk, i), int(x - 13), int(y - 25))
    for a, b, c in ((-760, -260, 2), (-300, -330, 0), (-420, 330, 2), (300, -330, 4), (1150, 190, 1), (150, -900, 0), (-700, 420, 4), (560, 900, 0), (300, 560, 1), (1180, -260, 5), (200, 960, 5), (*UV(330, 1850), 0), (*UV(600, 2010), 2), (*UV(1050, 1760), 1), (*UV(2480, 330), 4), (*UV(2850, 330), 0), (*UV(2950, 1900), 4), (*UV(3150, 1720), 1)): n.khom_hoa(r, *XY(a, b), c)
    # ngoài ranh làng là rừng, chỉ hai con đường đi qua được
    im = Image.new('1', (W, H)); ImageDraw.Draw(im).polygon(VIEN_LANG, fill=1); trong = np.array(im); o = ~trong & (np.minimum(kc(DUONG[0][0]), kc(DUONG[4][0])) > 92); mu, mv = UV(*MIEU)
    o &= (np.minimum(kc([UV(*c) for c in LOI_MIEU]), kc([UV(*c) for c in LOI_HANG])) > 66) & (np.hypot((u - mu) / 215, (v - mv) / 190) > 1); cau = (np.abs(u - UV(*CAU)[0]) < 34) & (np.abs(v - UV(*CAU)[1]) < 125); o |= (ds < 8) & ~cau; n.luu(o)
