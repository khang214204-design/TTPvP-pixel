"""Đặt nhà cửa, đồ vật Ruộng bậc thang góc chéo theo ba ảnh mẫu trong anh-goc/ rồi đóng gói. Chạy nen_ruong.py trước."""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../lang/ma-ve')]
import dat_cheo
from dat_cheo import *
from nha_ruong import *
from do_ruong import choi_canh, bu_nhin, nong_cu, bo_lua, vit, dong_rom, xe_bao
from nen_ruong import W, H, CX, CY, Z, D, XY, UW, bac, song_u, CAU_W, RIA, BAI
dat_cheo.XY = XY; J = json.load(open('ra/o.json')); CHU = np.array([list(h) for h in J['o']]); o = CHU == '#'; mo_khu(o, CX, CY); r = np.random.default_rng(6)
def kh(ten, f, u, w, *a, **k): khoi(ten, f, u, w + float(D(u)), *a, **k)
def nguoc(X, Y):             # điểm trên màn thuộc chỗ nào của ruộng; None nếu là vách
    for z in range(6):
        u = Y - CY + Z[z] + (X - CX) / 2; w = u - (X - CX) - float(D(u))
        if bac(u, w) == z: return u, w
def da(u, w, a, b, sd): X, Y = UW(u, w); dat('da', mot(tang_da, a, b, sd), X, Y, nho(a * .48, b * .20), (0, -b * .16, a * .42, b * .18))
# chòi nghỉ của ông giữ ruộng
kh('choi', nha_tranh, -500, 905, 104, 66, 118); kh('cui', cui_cheo, -690, 960); kh('ban', ban_vuong, -285, 905)
for u, w, k in ((-650, 1015, 1), (-660, 1065, 0), (-350, 815, 2)): kh('chum', chum_cheo, u, w, k)
kh('phoi-lua', thang_tre, -230, 805)
for u, w, i in ((-585, 1010, 0), (-560, 1022, 1), (430, 210, 2), (560, 250, 0)): do('gio', gio, *UW(u, w), 20, 8, i)
# vườn thuốc, máng nước, guồng nước
kh('gia-phoi', gia_phoi, 455, 338, 1); kh('ong-truc', mang_dan, 712, 152); kh('mang', mang_cheo, 640, 225, guong=True)
for u, w, k in ((712, 292, 4), (330, 200, 1)): kh('chum', chum_cheo, u, w, k)
for u, w, k in ((748, 350, 0),): kh('thung', thung_cheo, u, w, k)
GW = 205; GV = GW + float(D(810)); GU = float(song_u(GV)) - 58; GX, GY = XY(GU, GV); KG = [guong_cheo(i * 5) for i in range(6)]; IG = [k.ve() for k in KG]; hop_ = [i.getbbox() for i in IG]; hop_ = (min(b[0] for b in hop_), min(b[1] for b in hop_), max(b[2] for b in hop_), max(b[3] for b in hop_)); IG = [i.crop(hop_) for i in IG]
bm, bg = KG[0].bong(); IG[0].sang = None; dat('guong', (IG[0], (KG[0].ox - hop_[0], KG[0].oy - hop_[1])), GX, GY, ('hinh', bm, (int(GX - bg[0]), int(GY - bg[1]))), (-34, 4, 36, 34), dy=40, dong='guong')
# cầu gỗ
CV = CAU_W + float(D(880)); CU = float(song_u(CV)); kw = dict(b=58)
khoi('san-cau', cau_go, CU, CV, 'san', dy=-170, chan=False, **kw); khoi('lan-can', cau_go, CU, CV, 'sau', noi=2, **kw); khoi('lan-can', cau_go, CU, CV, 'truoc', noi=2, **kw)
for u, w in ((190, -700), (40, -146), (-385, 20), (-160, 526), (165, 735), (740, 535), (1030, 690)): kh('den-da', den_da, u, w)
kh('bien', bien_go, -160, 655, 1); kh('bien', bien_go, 160, 690, -1); kh('bien', bien_go, 165, -770, 1)
# đá quanh bãi trống lớn
A, B, RA, RB = BAI[0]
for i, (g, a, b) in enumerate(((180, 118, 84), (200, 60, 46), (218, 148, 104), (240, 74, 60), (254, 46, 34), (268, 124, 90), (287, 58, 44), (303, 84, 62), (320, 42, 30), (338, 96, 66), (356, 50, 36), (20, 72, 48), (40, 38, 26), (112, 62, 40), (128, 36, 24), (150, 86, 58))): t = math.radians(g); da(A + math.cos(t) * RA * 1.13, B + math.sin(t) * RB * 1.16, a, b, i + 1)
# đá hai bên chân thác, đầu tường
for j, (x0, y0, x1, y1, h) in enumerate(J['thac']):
    if h < 60: continue
    for x, y, d in ((x0, y0 + h, -1), (x1, y1 + h, 1)): dat('da', mot(tang_da, 88, 84, 40 + j + d), x + d * 34, y + 6 + d * 8, nho(40, 14), (0, -10, 36, 13)); dat('da', mot(tang_da, 54, 44, 50 + j + d), x + d * 22 - 30, y + 34 + d * 6, nho(25, 9), (0, -6, 22, 8))
for i, (u, w, a, b) in enumerate(((-700, 300, 72, 48), (-760, 110, 56, 38), (-190, 330, 44, 30), (735, -240, 50, 34), (-60, 740, 40, 28), (-820, 680, 78, 54), (-980, 720, 50, 36), (1050, -500, 84, 58), (1070, 330, 70, 48), (1010, 960, 64, 44), (150, 1120, 70, 48), (700, 1110, 60, 42), (-200, 660, 36, 24), (560, -960, 66, 44))): da(u, w, a, b, 70 + i)
# cây trong ruộng
for u, w, a, b, m, s in ((-1010, 700, 250, 300, 'gia', 8), (-780, 815, 230, 280, 'xanh', 3), (-690, 150, 210, 250, 'vang', 32), (-880, -960, 260, 310, 'gia', 33), (-420, -985, 230, 280, 'xanh', 21), (1060, -200, 230, 280, 'xanh', 39), (300, 1130, 240, 290, 'gia', 15)): dcay(*UW(u, w), a, b, m, s)
for i, (u, w, a, b) in enumerate(((-1150, 330, 200, 300), (770, 90, 150, 230), (-1080, 830, 190, 290), (1090, 90, 180, 280), (-730, 1090, 180, 270))): dtruc(*UW(u, w), a, b, 70 + i)
for i, (u, w, a, b, m, c) in enumerate(((210, -990, 100, 66, 'xanh', '#f4b4bd'), (340, -880, 96, 64, 'gia', None), (-160, 330, 84, 56, 'xanh', '#fbf4ea'), (-700, 210, 100, 66, 'gia', '#f4b4bd'), (-1130, -640, 110, 72, 'xanh', '#f4b4bd'), (770, -560, 90, 62, 'gia', '#f7eeb0'), (800, 420, 88, 58, 'xanh', '#f4b4bd'), (680, 90, 80, 54, 'gia', None), (30, 740, 84, 56, 'xanh', '#f4b4bd'), (-300, 745, 92, 60, 'gia', '#f8d9a0'), (-560, 780, 96, 62, 'xanh', None), (1040, 420, 96, 64, 'gia', '#fbf4ea'), (1000, -760, 100, 66, 'xanh', None), (1090, 710, 90, 60, 'gia', '#f4b4bd'), (120, 1060, 96, 62, 'xanh', None), (560, 1110, 100, 66, 'gia', '#f4b4bd'), (780, 1080, 96, 64, 'xanh', None), (-150, 1130, 90, 60, 'gia', '#fbf4ea'), (-900, 1000, 100, 66, 'xanh', None), (470, 740, 70, 46, 'gia', '#f4b4bd'))): dbui(*UW(u, w), a, b, m, 60 + i % 5, c)
# dấu vết người làm ruộng (28/12/2026), toạ độ ghi theo màn: chòi canh, bù nhìn, đống rơm, bó lúa, xe, nông cụ, trâu, vịt, cây lẻ
def kx(ten, f, X, Y, *a, **k): u, w = nguoc(X, Y); kh(ten, f, u, w, *a, **k)
kx('choi-canh', choi_canh, 2850, 440); kx('choi-canh', choi_canh, 800, 905)
for i, (X, Y) in enumerate(((2230, 300), (1500, 700), (1860, 790), (840, 1170), (780, 1640), (1140, 1800), (1460, 1930), (2680, 1290), (560, 700), (2700, 960))): do('bu-nhin', bu_nhin, X, Y, 7, 5, i)
for X, Y, w, h, sd in ((3150, 520, 130, 120, 0), (3240, 480, 96, 88, 3), (905, 1510, 120, 110, 1), (1700, 1860, 130, 120, 2), (1800, 1885, 96, 88, 4)):
    do('rom', dong_rom, X, Y, w * .40, w * .15, w, h, sd)
for i, (X, Y) in enumerate(((1340, 1640), (1000, 1545), (2090, 1000), (1740, 940), (2680, 700), (880, 1735), (720, 1790))): do('bo-lua', bo_lua, X, Y, 24, 8, i % 3)
kx('xe', xe_bao, 2470, 1975, guong=True); kx('xe', xe_bao, 3330, 440); do('nong-cu', nong_cu, 720, 1490, 44, 8); do('nong-cu', nong_cu, 2080, 1530, 44, 8)
for X, Y, i in ((3050, 560, 0), (1390, 1665, 1), (2140, 1530, 2), (1850, 1900, 0), (2420, 2020, 1), (900, 1700, 2)): do('gio', gio, X, Y, 20, 8, i)
do('trau', trau, 1085, 1490, 52, 18)
for X, Y, k, l in ((1480, 350, 0, False), (1540, 380, 1, True), (1430, 400, 2, False), (860, 480, 1, False), (930, 510, 0, True), (2060, 560, 1, False), (2110, 600, 2, True), (1590, 1160, 0, False), (1640, 1190, 1, False), (1700, 1330, 2, True), (1760, 1350, 1, True), (1330, 1410, 0, False), (1650, 2000, 1, False), (720, 1290, 1, True)): do('vit', vit, X, Y, 0, 0, k, l, bong=False)
for X, Y, a, b, m, s_ in ((3090, 300, 210, 250, 'dao', 41), (1960, 1890, 180, 220, 'dao', 42)):
    dcay(X, Y, a, b, m, s_)
# rừng quanh khu, chừa bốn con đường; phía gần người xem chỉ để bụi thấp cho khỏi che ruộng
K = [(250, 290, 'gia', 100), (270, 310, 'xanh', 101), (230, 270, 'gia', 102), (285, 320, 'xanh', 103), (240, 280, 'vang', 104), (260, 300, 'gia', 105), (276, 290, 'xanh', 106), (230, 270, 'dao', 107)]; TT = (3, 0, 1, 5, 2, 6, 0, 1, 5, 3, 4, 2, 6, 1, 0, 5, 3, 2, 6, 7, 1, 0, 5, 3); i = 0; u0, u1, w0, w1 = RIA
for j, y0 in enumerate(range(60, H + 190, 92)):
    for x0 in range(-20 + (j % 2) * 72, W + 80, 146):
        x, y = x0 + r.uniform(-26, 26), y0 + r.uniform(-22, 22); q = nguoc(x, y)
        if q is None: continue
        u, w = q; ngoai = max(u0 - u, w0 - w, u - u1, w - w1)
        if ngoai < 0 or (abs(u - 205) < 150 and w < 0) or (abs(w - 600) < 130 and abs(u) > 1000) or (abs(u - 5) < 150 and w > 0) or abs(u - song_u(w + float(D(u)))) < 150: continue
        thap = (w > 0 and 0 < w - w1 < 150) or 0 < u - u1 < 95 or (0 < u - 205 < 400 and w < 0) or (0 < w - 600 < 420 and abs(u) > 1000) or (0 < u < 420 and w > w1) or (0 < u - 880 < 330 and w > w1)
        if thap:
            if r.uniform() < .6: dbui(x, y, *[(100, 66), (90, 60), (110, 72)][i % 3], ['xanh', 'gia'][i % 2], 60 + i % 5, [None, '#f4b4bd', None, '#fbf4ea'][i % 4])
        elif ngoai < 480 or (i + j) % 3: dcay(x, y, *K[TT[i % len(TT)]])
        i += 1
if __name__ == '__main__':
    CHU[np.array([list(h) for h in luoi_o()]) == '#'] = '#'; G = IG[0].size; sh = Image.new('RGBA', (G[0] * 6, G[1])); [sh.paste(g, (i * G[0], 0)) for i, g in enumerate(IG)]; J.update(o=[''.join(h) for h in CHU], guong=[*G, 6], tam=[CX, CY]); dong_goi(W, H, J, RW=3000, nua=2, mau='moc'); to_mau(sh, 'moc').save('ra/web/guong.webp', lossless=True, method=4)
    Image.open('ra/xem.png').resize((1800, 1100), 1).save('/tmp/cheo/x.png')
    P = lambda u, w: [round(c) for c in UW(u, w)]
    print(dict(lang=P(-5, 1560), tuLang=P(30, 1330), thanh=P(1420, 612), tay=P(-1290, 592), nho=P(200, -1330), choi=P(-420, 1010), ong=P(-395, 1000), duoi=P(430, 620), giua=P(-470, 215), tren=P(610, -820), vuon=P(560, 200), guong=[round(GX), round(GY)], cau=[round(c) for c in XY(CU, CV)], tren1=P(262, -560), nuoc=P(-250, -450), chin=P(-420, -790), non=P(-1000, 200), qua=P(1080, 612), song=P(885, 200), thuoc=P(520, 180), ruongDuoi=P(300, 900)))
