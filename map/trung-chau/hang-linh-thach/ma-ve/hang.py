"""Đặt đồ vật Hang linh thạch theo ảnh mẫu trong anh-goc/ rồi đóng gói. Chạy nen_hang.py trước."""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../lang/ma-ve')]
import dat_cheo
from dat_cheo import *
from do_hang import *
from nen_hang import W, H, CX, CY, XY, UV, BE_LO, HO
dat_cheo.XY = XY; J = json.load(open('ra/o.json')); o = np.array([list(h) for h in J['o']]) == '#'; mo_khu(o, CX, CY); r = np.random.default_rng(6); DEN_ = []      # đèn: x, y, bán kính, độ mạnh, màu
def tai(ten, f, X, Y, *a, **k): khoi(ten, f, *UV(X, Y), *a, **k)
def da(X, Y, a, b, sd): dat('da', mot(da_hang, a, b, sd), X, Y, nho(a * .48, b * .20), (0, -b * .16, a * .42, b * .18))
def tinh(X, Y, c, sd): dat('linh-thach', mot(linh_thach, c, sd), X, Y, nho(c * .9, c * .24), (0, -4, c * .82, c * .22)); DEN_.append([X, Y - round(c * .5), round(c * 4.4 + 90), min(1, .78 + c / 300), 'lam'])
# linh thạch: [x, y, cỡ], toạ độ ảnh mẫu nhân 1,49
for i, (x, y, c) in enumerate(((340, 1676, 64), (464, 1600, 42), (530, 1812, 42), (910, 1744, 50), (1090, 1548, 58), (1000, 1404, 38),
        (1124, 940, 80), (1284, 800, 58), (1520, 690, 86), (1742, 680, 52), (1640, 1276, 52), (1990, 1204, 40), (2100, 1108, 62), (1300, 1196, 38),
        (2390, 1180, 64), (2520, 1052, 50), (2700, 976, 58), (2664, 1560, 50), (3232, 1580, 62), (3520, 1400, 72), (3596, 1240, 48), (1756, 1734, 44), (1402, 1824, 30), (2150, 240, 32), (2360, 262, 34))): tinh(x, y, c, i)
# lò thuốc giữa bệ
LX, LY = XY(*BE_LO); tai('lo', lo_thuoc, LX, LY); DEN_ += [[LX, LY - 150, 560, 1, 'luc'], [LX, LY + 10, 330, .8, 'luc']]
# mỏ: khung chống hai cửa hầm, xe goòng trên ray
tai('khung-ham', khung_ham, 1190, 1310); tai('khung-ham', khung_ham, 2090, 718); tai('xe-mo', xe_mo, 1840, 984); DEN_.append([1840, 930, 200, .6, 'lam'])
for x, y, k in ((2120, 868, 1), (2040, 1010, 0), (1930, 1080, 0), (1230, 730, 0), (2330, 1300, 2), (2470, 1410, 0), (3410, 1476, 0), (3530, 1110, 0), (3596, 1156, 1)): tai('thung', thung_cheo, x, y, k)
for x, y, k in ((2600, 968, 1), (2380, 1400, 1), (2452, 1100, 0), (3060, 978, 0), (3180, 990, 1), (2990, 1640, 0), (3062, 1622, 0), (3340, 1552, 2), (3500, 1498, 0)): tai('chum', chum_cheo, x, y, k)
tai('go-gay', go_gay, 1770, 752, 2); tai('cuoc', cuoc_chim, 1350, 720)
# rương ẩn, hồ linh nhũ
tai('ruong', ruong_an, 2256, 268); DEN_.append([2256, 220, 230, .7, 'vang']); HX, HY = XY(*HO); DEN_ += [[HX, HY - 10, 420, .8, 'trang'], [HX, HY, 240, .4, 'trang']]
dat('nhu-da', mot(nhu_da), 3510, 556, dy=130)
# đống đá sập ở ngã rẽ cụt: xếp từ trong ra ngoài
q = [(x, y, a) for y, n, a0, a1 in ((985, 4, 128, 100), (1014, 4, 124, 96), (1050, 5, 104, 74), (1084, 5, 80, 54), (1112, 5, 54, 32)) for i in range(n) for x, a in [(420 + (i + .5) * 250 / n + r.uniform(-14, 14), r.uniform(a1, a0))]]
for i, (x, y, a) in enumerate(q): da(int(x), int(y + r.uniform(-8, 8)), int(a), int(a * .74), 20 + i)
# đá lẻ
for i, (x, y, a, b) in enumerate(((790, 1520, 116, 82), (270, 1270, 52, 38), (720, 1370, 60, 42), (890, 1390, 42, 30), (1400, 756, 88, 62), (2180, 974, 78, 54), (1470, 1262, 76, 52), (1590, 720, 40, 28), (2230, 616, 62, 44), (2360, 520, 50, 34), (2540, 524, 72, 50), (2690, 536, 54, 38), (2470, 584, 42, 28), (2800, 660, 62, 44), (3700, 852, 56, 40), (3620, 1120, 50, 36), (1256, 1718, 52, 36), (1458, 1744, 48, 32), (140, 1784, 60, 42), (90, 1900, 44, 30))): da(x, y, a, b, 60 + i)
DEN_ += [[60, 1960, 760, 1, 'nang'], [300, 1840, 620, .85, 'nang'], [560, 1700, 460, .5, 'nang']]
if __name__ == '__main__':
    J.update(o=luoi_o(), tam=[CX, CY], denMau=DEN_, lo=[round(LX), round(LY)], ho=[round(HX), round(HY)]); dong_goi(W, H, J, RW=2048, nua=2); lua_xanh().save('ra/web/lua-xanh.webp', lossless=True, method=6); Image.open('ra/xem.png').resize((1920, 1080), 1).save('/tmp/cheo/hx.png')
