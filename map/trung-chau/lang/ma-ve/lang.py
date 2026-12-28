"""Đặt nhà cửa, đồ vật Làng góc chéo theo ba ảnh mẫu trong anh-goc/ rồi đóng gói. Chạy nen_lang.py trước."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../bo-ve'))
from dat_cheo import *
from nha_lang import *
from do_lang import dong_rom, mieu, tho_dia, cau_go
from nen_lang import W, H, CX, CY, CONG, SAN, VIEN_LANG, UV, SUOI, CAU, RSUOI, LOI_MIEU, LOI_HANG, MIEU, KHO, curve
o = np.load('ra/o.npy').copy(); mo_khu(o, CX, CY); r = np.random.default_rng(8)
def dac(u, v, w, h, mau, sd): x, y = XY(u, v); dcay(x, y, w, h, mau, sd)
def dday(f, u, v, dai, doc=False, buoc=160, cua=(), ten='rao', *a):
    """Hàng rào dài: chia đoạn, chừa các khoảng cua (theo khoảng cách từ đầu)."""
    q = [0] + [e for c in cua for e in c] + [dai]
    for a0, a1 in zip(q[::2], q[1::2]):
        n = max(1, round((a1 - a0) / buoc)); L = round((a1 - a0) / n)
        for i in range(n): khoi(ten, f, u + (0 if doc else a0 + i * L), v + (a0 + i * L if doc else 0), L, *a, guong=doc)
# cổng làng, sư tử đá, phướn
khoi('cong', cong_lang, 0, CONG)
for u, l in ((-118, False), (118, True)): khoi('su-tu', su_tu_da, u, CONG + 110, l)
khoi('co', phuon, -250, CONG + 30); khoi('co', phuon, 236, CONG + 40, 'kem', 'xanh')
# quảng trường: giếng, bốn ghế đá, biển chỉ đường
khoi('gieng', gieng_cheo, 0, 0)
for u, v, g in ((-165, -110, 1), (150, -150, 0), (165, 130, 1), (-140, 160, 0)): khoi('ghe-da', ghe_da_cheo, u, v, guong=bool(g))
khoi('bien', bien_go, 110, -330, 1); khoi('bien', bien_go, -330, -170, -1); khoi('bien', bien_go, 370, 175, 1); khoi('bien', bien_go, -200, 330, 1, guong=True)
# nhà mình: nhà tranh, chuồng gà, lều trâu, đồ lẻ trước sân
khoi('nha-minh', nha_tranh, -580, -370); khoi('chuong-ga', chuong_ga_cheo, -1080, -420); khoi('leu-trau', leu_cheo, -1010, -200)
for u, v, k in ((-735, -262, 4), (-690, -256, 1), (-455, -250, 1), (-415, -256, 0)): khoi('chum', chum_cheo, u, v, k)
khoi('cui', cui_cheo, -350, -400, guong=True); khoi('ao', phoi_ao, -800, -110); khoi('ban', ban_vuong, -330, 90); khoi('xe', xe_bao, -590, 70)
for u, v, i in ((-520, -110, 0), (-480, -100, 1), (-1130, -90, 2)): x, y = XY(u, v); do('gio', gio, x, y, 20, 8, i)
dday(rao_tre, -1190, -520, 230, buoc=115); dday(rao_tre, -950, -520, 100, True, 100); dday(rao_tre, -1070, 275, 300, buoc=100, cua=[(200, 201)]); dday(rao_tre, -1080, 60, 210, True, 105)
# nhà trưởng làng: tháp đèn, bảng tin, máng nước, hòm thùng, bàn
khoi('truong-lang', lau, 810, -610, 176, 104, 'xam', cot=SON, da=True, gian=(5, 2), mo=True, cao2=84)
khoi('thap', thap_den, 500, -520); khoi('bang-tin', bang_cao, 480, -395); khoi('mang', mang_cheo, 270, -470); khoi('ban', ban_vuong, 1080, -230)
for u, v, k in ((1000, -410, 2), (1090, -440, 0), (1010, -340, 3), (590, -400, 1), (330, -590, 0)): khoi('thung', thung_cheo, u, v, k)
x, y = XY(1130, -350); do('gio', gio, x, y, 20, 8, 2)
# nhà thuốc: hồ lô, giá phơi, cối, chum
khoi('nha-thuoc', lau, -350, 640, 104, 138, 'xanh', tang=1, truc='v', cua='u', da=True, gian=(2, 3), den_='vang')
khoi('ho-lo', ho_lo_cheo, -150, 480, guong=True); khoi('den-duong', den_duong, -120, 860, guong=True)
for u, v, k in ((-640, 640, 0), (-640, 780, 2), (-560, 900, 1)): khoi('gia-thuoc', gia_phoi, u, v, k, guong=k != 1)
for u, v, k in ((-175, 760, 2), (-150, 815, 3), (-300, 835, 0), (-370, 838, 2)): khoi('chum', chum_cheo, u, v, k)
dday(rao_tre, -480, 1058, 300, buoc=100); dday(rao_tre, 30, 786, 210, buoc=105)
# sân tập: rào cọc bốn phía, cửa ở cạnh nhìn về quảng trường
U0, V0, U1, V1 = SAN; dday(rao_coc, U0, V0, U1 - U0, buoc=140, ten='rao-go'); dday(rao_coc, U0, V0, V1 - V0, True, 130, [(80, 230)], 'rao-go'); dday(rao_coc, U1, V0, V1 - V0, True, 125, ten='rao-go'); dday(rao_coc, U0, V1, U1 - U0, buoc=140, ten='rao-go')
for i, (u, v) in enumerate(((520, 325), (620, 325), (720, 325))): khoi('moc-nhan', moc_nhan_cheo, u, v, i)
khoi('bia', bia_cheo, 840, 340); khoi('vu-khi', gia_vk, 900, 610, guong=True); khoi('co', phuon, 445, 725); khoi('co', phuon, 915, 320); khoi('co', phuon, 445, 310, 'kem', 'xanh')
for u, v in ((375, 335), (375, 515), (925, 735), (925, 470)): khoi('duoc', duoc_cheo, u, v)
khoi('den-da', den_da, 300, -190); khoi('den-da', den_da, 1010, 150); khoi('den-da', den_da, 130, -470)
# rìa làng: cầu gỗ qua suối, miếu thổ địa, nhà kho, đống rơm, xe, biển chỉ lối lên hang
cu, cv = UV(*CAU); khoi('cau', cau_go, cu, cv, 'san', 112, 40, guong=True, chan=False, dy=-150)
for p in ('sau', 'truoc'): khoi('cau', cau_go, cu, cv, p, 112, 40, guong=True)
mu, mv = UV(*MIEU); khoi('mieu', mieu, mu - 40, mv - 40); dat('tho-dia', tho_dia(), MIEU[0] - 40 - 10, MIEU[1] - 40 + 11, None, None, dy=34); khoi('den-da', den_da, mu + 128, mv + 40); khoi('ghe-da', ghe_da_cheo, mu + 165, mv - 15, guong=True); khoi('chum', chum_cheo, mu - 130, mv + 60, 2)
khoi('nha-kho', nha_nho, *KHO, 96, 70, 'xam', cao=112); khoi('thung', thung_cheo, KHO[0] + 145, KHO[1] + 70, 1); khoi('thung', thung_cheo, KHO[0] - 150, KHO[1] + 84, 2)
for u, v, w, h, sd in ((1080, -90, 130, 120, 0), (1150, -140, 96, 88, 3), (1500, 200, 130, 120, 1), (1430, 240, 96, 88, 4), (-900, 330, 120, 110, 2)): x, y = XY(u, v); do('rom', dong_rom, x, y, w * .40, w * .15, w, h, sd)
khoi('bien', bien_go, *UV(2830, 500), -1); khoi('bien', bien_go, *UV(1035, 1440), -1, guong=True); dday(rao_tre, 645, -22, 210, buoc=105)
# thú
for u, v, k, l in ((-1010, -350, 0, False), (-960, -400, 1, True), (-1060, -330, 1, False), (-430, -130, 0, False), (-640, -110, 1, True), (-480, -60, 0, True)): x, y = XY(u, v); do('ga', ga, x, y, 0, 0, k, l, bong=False, dong='ga')
for u, v, k, l in ((-250, 420, 0, False), (520, -210, 1, True), (-720, -40, 0, True)): x, y = XY(u, v); do('cho', cho, x, y, 24, 7, k, l)
x, y = XY(690, -330); do('meo', meo, x, y, 14, 6)
# cây trong làng
for c in ((420, -650, 330, 380, 'gia', 8), (-230, -440, 210, 250, 'dao', 5), (-200, -760, 260, 310, 'xanh', 3), (520, -800, 260, 300, 'xanh', 13), (1130, -620, 230, 270, 'dao', 15), (300, 690, 220, 260, 'vang', 32), (-820, 420, 270, 320, 'gia', 33), (-560, 340, 220, 260, 'dao', 34), (-360, -640, 240, 290, 'gia', 35), (700, 170, 190, 230, 'dao', 36), (1330, 400, 240, 290, 'vang', 37), (-760, -640, 250, 300, 'xanh', 39)): dac(*c)
for i, (u, v, w, h) in enumerate(((-330, -590, 180, 270), (-790, 580, 190, 270), (1240, -420, 180, 270), (-60, 1080, 190, 260), (640, -930, 170, 250))): dtruc(*XY(u, v), w, h, 50 + i)
for i, (u, v, w, h, m, c) in enumerate(((120, -190, 90, 62, 'xanh', '#f4b4bd'), (-130, -300, 96, 64, 'gia', None), (150, -560, 100, 66, 'xanh', '#fbf4ea'), (-420, 260, 104, 70, 'xanh', '#b9a6ec'), (620, -30, 90, 60, 'gia', None), (900, 170, 100, 66, 'xanh', '#f4b4bd'), (200, 430, 90, 62, 'gia', '#fbf4ea'), (1040, 760, 96, 64, 'xanh', None), (-20, 640, 96, 62, 'xanh', None), (560, 850, 100, 66, 'gia', None), (820, 860, 90, 62, 'xanh', '#f4b4bd'), (1130, 520, 100, 66, 'xanh', None), (-700, 260, 92, 62, 'gia', '#f6d35c'), (-150, -900, 100, 66, 'gia', None), (170, -960, 96, 64, 'xanh', '#f4b4bd'))): dbui(*XY(u, v), w, h, m, 60 + i % 5, c)
for i, (u, v, w) in enumerate(((210, -240, 64), (430, -90, 54), (-300, 330, 60), (-520, 420, 76), (960, -120, 70), (250, 830, 72), (1200, 190, 60), (-1000, 380, 66))): x, y = XY(u, v); dat('da', mot(da_tang, w, i + 3), x, y, nho(w * .48, w * .16), (0, -6, w * .42, 9))
# rừng quanh làng: dày ở ngoài ranh, chừa hai con đường
PAD = 300; im = Image.new('1', (W + 2 * PAD, H + 2 * PAD)); ImageDraw.Draw(im).polygon([(a + PAD, b + PAD) for a, b in VIEN_LANG], fill=1); TRONG = np.array(im); K = [(250, 290, 'gia', 100), (270, 310, 'xanh', 101), (230, 270, 'gia', 102), (285, 320, 'xanh', 103), (240, 280, 'vang', 104), (260, 300, 'gia', 105), (276, 290, 'xanh', 106), (230, 270, 'dao', 107)]; RIA = [p for P in (LOI_MIEU, LOI_HANG) for p in curve(P, False, 6)]; NUOC_ = curve(SUOI, False, 10)
def ria(x, y, w, h):     # chỗ này có vướng lối mòn, suối, sân miếu không: 2 là không trồng gì, 1 là chỉ bụi thấp (cây cao sẽ che mất)
    if any(math.hypot(x - a, (y - b) * 2) < 92 for a, b in RIA) or any(math.hypot(x - a, (y - b) * 2) < 128 for a, b in NUOC_) or math.hypot(x - MIEU[0], (y - MIEU[1]) * 2) < 250: return 2
    return int(any(abs(x - a) < w * .5 + e and 0 < y - b < h * .80 for P, e in ((RIA, 26), (NUOC_, 20), ([MIEU, (MIEU[0] - 110, MIEU[1]), (MIEU[0] + 110, MIEU[1])], 40)) for a, b in P))
TT = (3, 0, 1, 5, 2, 6, 0, 1, 5, 3, 4, 2, 6, 1, 0, 5, 3, 2, 6, 7, 1, 0, 5, 3); i = 0
for j, y0 in enumerate(range(60, H + 190, 92)):
    for x0 in range(-20 + (j % 2) * 72, W + 80, 146):
        x, y = x0 + r.uniform(-26, 26), y0 + r.uniform(-22, 22); u, v = (y - CY) + (x - CX) / 2, (y - CY) - (x - CX) / 2
        if TRONG[int(y) + PAD, int(x) + PAD] or (abs(u) < 170 and v < 0) or (abs(v - 55) < 165 and u > 0): continue
        q = ria(x, y, 260, 300)
        if q:
            if q == 1 and r.uniform() < .62: dbui(x, y, *[(100, 66), (90, 60), (110, 72)][i % 3], ['xanh', 'gia'][i % 2], 60 + i % 5, [None, '#f4b4bd', None, '#fbf4ea'][i % 4])
            i += 1; continue
        if (0 < u < 440 and v < 0) or (0 < v < 470 and u > 0):       # phía trước hai con đường chỉ để bụi thấp cho khỏi che
            if r.uniform() < .55: dbui(x, y, *[(100, 66), (90, 60), (110, 72)][i % 3], ['xanh', 'gia'][i % 2], 60 + i % 5, [None, '#f4b4bd', None, '#fbf4ea'][i % 4])
            i += 1; continue
        xa = min(math.hypot(x - a, (y - b) * 1.6) for a, b in ((X * (1 - t) + X2 * t, Y * (1 - t) + Y2 * t) for (X, Y), (X2, Y2) in zip(VIEN_LANG, VIEN_LANG[1:] + VIEN_LANG[:1]) for t in (0, .25, .5, .75)))
        if (H - 330 < y < H - 40 and 1500 < x < 2500) or (xa > 520 and (i + j) % 3 == 0): i += 1; continue
        dcay(x, y, *K[TT[i % len(TT)]]); i += 1
for i, (x, y, w) in enumerate(((250, 1660, 62), (560, 1640, 50), (890, 1930, 66), (1010, 1880, 52), (1140, 1960, 60), (330, 1540, 56), (2470, 380, 66), (2790, 250, 58), (2690, 200, 44))): dat('da', mot(da_tang, w, 3 + i % 8), x, y, nho(w * .48, w * .16), (0, -6, w * .42, 9))
dtruc(230, 1900, 180, 270, 51); dtruc(1130, 1800, 190, 260, 53)
if __name__ == '__main__': dong_goi(W, H, dict(o=luoi_o(), tam=[CX, CY], suoi=[[int(a), int(b)] for a, b in curve(SUOI, False, 4)], rSuoi=RSUOI), RW=3000, nua=2, mau='moc'); Image.open('ra/xem.png').resize((1800, 1100), 1).save('/tmp/cheo/x.png')
