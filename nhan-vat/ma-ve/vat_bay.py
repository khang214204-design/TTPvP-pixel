"""Vật bay riêng của các phái: hồ lô Đan tông, cuộn tranh Nho môn, đài sen Phật môn. Ba hướng (trái là lật của ngang), 8 khung.
Khung 208x208; điểm (104,144) là chỗ bàn chân, giống phi kiếm. Lớp sau vẽ trước người, lớp trước vẽ đè lên chân người.
python3 vat_bay.py <thư mục>  ->  vat-bay/<vật>/sau-<hướng>.png, truoc-<hướng>.png, dai-sen/no-*.png (nở), cuon-tranh/trai-*, cuon-*, nho.png, vat-bay.json"""
import json
import math
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from nhanvat import OUT
from pix import Sprite, dilate, erode, ramp, sheet

HUONG = ('xuong', 'ngang', 'len')
SO, W, H, CX, CY = 8, 208, 208, 104, 144
CAM = ramp('#7a3a14', '#b8641e', '#dc8f34', '#f3b95c', '#fde3a0')
DO = ramp('#7a1c26', '#b23240', '#d95a58', '#f08e7c')
GO = ramp('#4a2a1a', '#74452a', '#a06a40', '#c89660')
NGOC = ramp('#2c6a58', '#4a9c80', '#86d0ac', '#d2f4dc')
LUA = ramp('#cbbd98', '#e4d9b8', '#f4edd6', '#fffbee')
VANG = ramp('#9a5a14', '#cf8a20', '#f0b83c', '#fbdc7c', '#fff6c8')
HONG = ramp('#b8502c', '#e08444', '#f6b45e', '#fcdc94', '#fff4d0')


def tam():
    return Sprite(W, H)


def khoi(s, m, r, base=.6, tron=5., vien=True):
    if vien:
        s.fill(dilate(m), OUT)
    s.part(m, r, None, base=base, round_=tron)


# ---------- hồ lô ----------
NGOI_HO_LO = dict(ngang=(12, -32), xuong=(0, -36), len=(0, -30))  # dời hồ lô để lưng nó vừa chỗ ngồi


def ho_lo(h, i):
    """Miệng hồ lô quay về sau để phun khói thuốc đẩy đi. Người ngồi cưỡi nên thân hồ lô nâng cao hơn chỗ bàn chân."""
    s, t = Sprite(W, H, *NGOI_HO_LO[h]), i / SO * math.tau
    w = math.sin(t)
    if h == 'ngang':
        khoi(s, s.poly([(40, 158, 1), (50, 160), (50, 170), (40, 172, 1)]), GO, .6, 2)
        khoi(s, s.stroke([(38, 157.6), (37, 165), (38, 172.4)], 4), NGOC, .7, 1.4)
        M = s.poly([(48, 160), (58, 150), (72, 149), (81, 156), (90, 149), (108, 144.6), (128, 146), (144, 155), (148, 166), (142, 178), (126, 187), (108, 188), (92, 183), (81, 175), (72, 181), (58, 180), (48, 171)])
        khoi(s, M, CAM, .6, 6)
        s.fill(s.poly([(62, 153), (72, 152), (70, 156), (62, 158)]), '#fdeab4')
        s.fill(s.poly([(116, 149), (132, 151), (139, 158), (128, 156), (116, 153)]), '#fdeab4')
        # dải lụa thắt eo, đuôi bay ngược hướng đi
        for a, n in ((0, 0), (5, 1.3)):
            P = [(80, 174), (70, 184 + a * .6 + w * 1.6), (58, 184 + a + math.sin(t - 1.2 - n) * 3), (45 + a, 188 + a + math.sin(t - 2.2 - n) * 4)]
            khoi(s, s.stroke(P, 4.4, 2.6), DO, .64, 1.6)
        khoi(s, s.stroke([(81, 155), (84.6, 165), (81, 176)], 5), DO, .66, 1.6)
        khoi(s, s.ell(83.6, 166, 4, 4.4), VANG, .66, 1.6)
        # ấn chữ thập tròn của phái đan: vòng xanh, lá ở giữa
        khoi(s, s.ell(130, 168, 9.4, 9.4), NGOC, .7, 3)
        s.fill(s.ell(130, 168, 6.4, 6.4), '#f4edd6')
        s.fill(s.poly([(130, 162.6, 1), (133.6, 167), (130, 173.4, 1), (126.4, 167)]), '#4a9c80')
    elif h == 'xuong':  # đáy hồ lô hướng về người xem
        khoi(s, s.ell(104, 128, 16, 13), CAM, .5, 5)
        khoi(s, s.ell(104, 138, 13, 6), DO, .55, 2)
        khoi(s, s.ell(104, 164, 31, 23), CAM, .62, 7)
        s.fill(s.poly([(84, 149), (96, 145), (92, 149), (82, 156)]), '#fdeab4')
        khoi(s, s.ell(104, 175.4, 9.4, 8), NGOC, .7, 3)
        s.fill(s.ell(104, 175.4, 6.4, 5.2), '#f4edd6')
        s.fill(s.poly([(104, 171, 1), (107.4, 175), (104, 180, 1), (100.6, 175)]), '#4a9c80')
        for k in (-1, 1):
            P = [(104 + k * 12, 138), (104 + k * 26, 134 + w * k), (104 + k * 37, 137 + math.sin(t - 1) * 3 * k)]
            khoi(s, s.stroke(P, 4, 2.4), DO, .64, 1.6)
    else:  # miệng hồ lô hướng về người xem
        khoi(s, s.ell(104, 152, 31, 22), CAM, .56, 7)
        s.fill(s.poly([(84, 137), (96, 133), (92, 137), (82, 144)]), '#fdeab4')
        khoi(s, s.ell(104, 168, 14, 7), DO, .6, 2)
        for k in (-1, 1):
            P = [(104 + k * 11, 170), (104 + k * 24, 178 + w * k * 1.4), (104 + k * 30, 188 + math.sin(t - 1) * 3 * k)]
            khoi(s, s.stroke(P, 4.2, 2.6), DO, .64, 1.6)
        khoi(s, s.ell(104, 178, 17, 13), CAM, .64, 5)
        khoi(s, s.ell(104, 182, 8.4, 6.8), NGOC, .7, 2)
        s.fill(s.ell(104, 182, 5, 3.8), '#2b2320')
    return s.image(), None


# ---------- cuộn tranh ----------
def tranh(rong, dinh, trang):
    """Bức tranh thuỷ mặc trải phẳng, cao 64: ba lớp núi mực tan vào sương, mặt trời đỏ, đàn chim."""
    y, x = np.mgrid[:64, :rong].astype(float)
    a = np.zeros((64, rong, 3)) + (246, 239, 218)
    a[((x - trang) ** 2 + (y - 16) ** 2) < 49] = (214, 74, 60)
    for ds, day, mau in zip(dinh, (34, 47, 60), ((172, 180, 182), (112, 122, 132), (52, 58, 72))):
        cao = np.min([day - c + np.abs(x[0] - d) * doc for d, c, doc in ds], 0) + np.round(np.sin(x[0] * .8) * 1.2)
        q = (y >= cao) & (y < day + 6)
        nhat = np.clip((y - cao) / np.maximum(4, day + 6 - cao), 0, 1)[..., None] ** 1.4
        a[q] = (np.array(mau) * (1 - nhat) + np.array((246, 239, 218)) * nhat)[q]
    for bx, by in ((0, 0), (8, 3), (13, -1)):
        for d in (-2, -1, 1, 2):
            a[12 + by - (abs(d) == 2), rong // 2 + bx + d] = (60, 62, 72)
        a[13 + by, rong // 2 + bx] = (60, 62, 72)
    return a


def vien_lua(a):
    """Viền lụa xanh và chỉ vàng dọc hai mép dài."""
    a[[0, 1, 2, -3, -2, -1]], a[[3, -4]] = (92, 128, 156), (214, 180, 96)
    return a.clip(0, 255).astype(np.uint8)


TRANH = vien_lua(tranh(132, (((18, 16, .9), (70, 20, 1), (118, 14, .9)), ((40, 22, 1.1), (92, 18, 1), (4, 12, 1)), ((20, 20, .9), (66, 14, .8), (112, 24, 1))), 98))
DUNG = vien_lua(tranh(64, (((14, 16, 1), (46, 20, 1.1)), ((30, 20, 1), (60, 16, 1)), ((10, 18, .9), (44, 14, .8))), 48).transpose(1, 0, 2)).transpose(1, 0, 2)  # tranh đứng cho mặt trước, lưng


def truc(s, a, b, r=5.4):
    """Trục cuộn tranh, hai đầu núm gỗ."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy)
    e = (dx / n * 4.4, dy / n * 4.4)
    for p, k in ((a, -1), (b, 1)):
        khoi(s, s.ell(p[0] + e[0] * k, p[1] + e[1] * k, 3.6, 3.6), GO, .62, 1.4)
    khoi(s, s.stroke([a, b], r * 1.7), LUA, .56, 3)
    for k in (.12, .88):
        s.fill(s.stroke([(a[0] + dx * k, a[1] + dy * k), (a[0] + dx * (k + .02), a[1] + dy * (k + .02))], r * 1.5), '#5c809c')


def may_muc(s, i, ds):
    """Mây mực dưới cuộn tranh: vài cuộn xoáy trong mờ, trôi lên xuống."""
    y, x = np.mgrid[:H, :W] + .5
    for k, (mx, my, rx, ry) in enumerate(ds):
        t = i / SO * math.tau + k * 1.9
        cx, cy = mx + math.sin(t) * 2.4, my + math.cos(t) * 1.4
        r = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
        g = np.arctan2((y - cy) / ry, (x - cx) / rx)
        r2 = np.sqrt(r) + .13 * np.sin(g * 5 + k + t)
        for ng, mau, do in ((1, (96, 104, 122), 120), (.72, (58, 64, 82), 165)):
            m = (r2 < ng) & (s.px[..., 3] < 200)
            s.px[m] = (*mau, do)
        xoan = np.abs((np.sqrt(r) * 2.6 - g / math.tau - i / SO) % 1 - .5) < .11
        s.px[xoan & (r2 < .66) & (s.px[..., 3] < 200)] = (188, 198, 212, 170)


def cuon(h, i, mo=1., tu=0.):
    """mo: đã trải ra tới đâu; tu: bắt đầu trải từ đâu (0 là đầu sau). Nhìn chéo từ trên nên tấm tranh nằm dẹt."""
    s, t = tam(), i / SO * math.tau
    y, x = np.mgrid[:H, :W] + .5
    if h == 'ngang':
        x0, x1 = 38 + 132 * tu, 38 + 132 * mo
        may_muc(s, i, ((58, 172, 22, 8), (98, 176, 28, 9), (140, 172, 24, 8), (32, 166, 14, 6), (170, 166, 13, 5)))
        song = np.sin(x / 132 * math.tau * 1.2 - t) * 2.6 * np.clip(np.minimum(x - x0, x1 - x) / 30, 0, 1)
        xien = x + (y - 148) * .26  # hai mép tấm tranh hơi xiên
        v = (y - 131 - song) / 34
        m = (xien > x0) & (xien < x1) & (v > 0) & (v < 1)
        day = np.zeros_like(m)
        day[3:] = m[:-3]
        s.fill(dilate(m | day), OUT)
        s.fill(day, '#b7a57e')
        s.px[m, :3] = TRANH[np.clip((v[m] * 64).astype(int), 0, 63), np.clip((xien[m] - 38).astype(int), 0, 131)]
        for xx, day_ in ((x0, tu), (x1, 1 - mo)):
            truc(s, (xx + 4.4, 130), (xx - 4.6, 166), 5 + 3.4 * day_)
    else:
        y0, y1 = 122 + 48 * tu, 122 + 48 * mo
        may_muc(s, i, ((72, 170, 20, 8), (136, 170, 20, 8), (104, 178, 26, 8)))
        q = (y - 122) / 48
        rong = 29 + q * 11  # đầu gần người xem rộng hơn hẳn cho thấy tranh nằm phẳng
        song = np.sin(q * math.tau - t) * 1.6
        m = (y > y0) & (y < y1) & (np.abs(x - 104 - song) < rong)
        s.fill(dilate(m), OUT)
        u = ((x - 104 - song) / rong * .5 + .5)
        s.px[m, :3] = DUNG[np.clip((q[m] * 64).astype(int), 0, 63), np.clip((u[m] * 64).astype(int), 0, 63)]
        for yy, c in ((y0, tu), (y1, 1 - mo)):
            r = 29 + (yy - 122) / 48 * 11
            truc(s, (104 - r - 1, yy), (104 + r + 1, yy), 4.2 + .8 * (yy > 150) + 3.4 * c)
    return s.image(), None


def cuon_nho():
    """Cuộn tranh đang cuộn, buộc dây đỏ, nằm ngang giữa khung."""
    s = tam()
    truc(s, (76, 146), (132, 146), 6.4)
    khoi(s, s.stroke([(104, 141), (105, 146), (104, 151)], 3.4), DO, .66, 1.4)
    khoi(s, s.stroke([(104, 151), (101, 157), (103, 163)], 2.4, 1.6), DO, .66, 1.2)
    return s.image()


# ---------- đài sen ----------
def canh(s, a, mo, vong):
    """Một cánh sen quanh đài. mo 0: búp khép, chụm trên đầu người; mo 1: nở, ngả ra ngoài."""
    c, d = math.cos(a), math.sin(a)
    rx, ry = (30, 12) if vong == 0 else (33, 13.4)
    gx, gy = CX + c * rx * (.72 + .28 * mo), 152 + d * ry * (.72 + .28 * mo) + (0 if vong == 0 else 3)
    dai = 118 - 91 * mo if vong == 0 else 96 - 74 * mo
    k = mo ** .8
    dx, dy = CX + c * (5 + (51 if vong == 0 else 61) * k), 152 + d * (4 + (17 if vong == 0 else 23) * k) - dai * (1 - .12 * d * k) + (0 if vong == 0 else 4 + 5 * k) + max(0, d) * k * (4 if vong == 0 else 11)
    # bụng cánh phình ra khi còn là búp
    bx, by = (gx + dx) / 2 + c * (24 * (1 - mo) + 5 * k), (gy + dy) / 2 + d * 5
    ben = (13 if vong == 0 else 14) * (.52 + .48 * abs(d)) + 7 * (1 - mo) * abs(d)
    nx, ny = -(dy - gy), dx - gx
    n = math.hypot(nx, ny) or 1
    nx, ny = nx / n * ben, ny / n * ben
    m = s.poly([(gx - nx * .55, gy - ny * .55), (bx - nx, by - ny), (dx, dy, 1), (bx + nx, by + ny), (gx + nx * .55, gy + ny * .55)])
    khoi(s, m, HONG if vong else VANG, .66 if d > 0 else .52, 4)
    s.fill(s.stroke([(gx, gy), (bx, by), (dx * .85 + bx * .15, dy * .85 + by * .15)], 1) & erode(m), '#fff6d0' if d > 0 else '#f6c65a')
    s.fill(m & ~erode(m) & s.ell(dx, dy, 7, 7), '#f08a5a')


def sen(mo):
    """Trả về (lớp sau người, lớp trước người)."""
    s, f = tam(), tam()
    N = 8
    A = sorted(((j + .5 * v) / N * math.tau + math.pi / 8, v) for v in (0, 1) for j in range(N))
    ra = []
    for a, v in A:
        muon = (hash((round(a * 100), v)) % 5) * .05  # từng cánh nở lệch nhau một chút
        ra.append((math.sin(a), v, a, max(0, min(1, mo * 1.25 - muon)) if mo < 1 else 1.))
    for z, v, a, k in sorted(ra, key=lambda q: (q[0], q[1])):  # cánh phía sau
        if z < 0:
            canh(s, a, k, v)
    if mo > .15:
        khoi(s, s.ell(CX, 156, 33, 13), NGOC, .55, 4)
        khoi(s, s.ell(CX, 150, 30, 11.4), VANG, .74, 5)
        for j in range(10):
            b = j / 10 * math.tau
            s.fill(s.ell(CX + math.cos(b) * 22, 150 + math.sin(b) * 7.6, 1.8, 1.3), '#b87a1c')
    # nở hẳn thì cánh trước thấp, chỉ che mép đế; còn búp thì bọc kín người
    for z, v, a, k in sorted(ra, key=lambda q: (q[0], q[1])):
        if z >= 0:
            canh(f, a, k, v)
    return s.image(), f.image()


def dai_sen(h, i):
    s, f = SEN[1.0]
    t = i / SO
    a = np.asarray(s).copy()  # vầng sáng thở quanh đài, vài đốm sáng bay lên
    f2 = np.asarray(f).copy()
    co = (a[..., 3] > 0) | (f2[..., 3] > 0)
    for b, do in ((1, 150), (2, 80)):
        moi = dilate(co) & ~co
        a[moi] = (255, 236, 160, int(do * (.7 + .3 * math.sin(t * math.tau + b))))
        co |= moi
    for j in range(6):
        u = (t + j / 6 * 1.0 + j * .37) % 1
        x, y = int(CX + math.cos(j * 2.4) * 44), int(150 + math.sin(j * 2.4) * 12 - u * 40)
        a[y:y + 2, x:x + 2] = (255, 246, 200, int(255 * math.sin(u * math.pi)))
    return Image.fromarray(a), Image.fromarray(f2)


SEN = {1.0: sen(1.0)}
CAO = {'ho-lo': 44, 'cuon-tranh': 48, 'dai-sen': 50}  # độ cao điểm (104,144) khi bay thấp, để đáy vật vẫn cách mặt đất
NGOI = ('ho-lo',)  # vật người ngồi cưỡi, vật còn lại thì đứng
VAT = {'ho-lo': ho_lo, 'cuon-tranh': cuon, 'dai-sen': dai_sen}

if __name__ == '__main__':
    R = Path(sys.argv[1]) / 'vat-bay'
    for ten, f in VAT.items():
        (R / ten).mkdir(parents=True, exist_ok=True)
        for h in HUONG:
            K = [f(h, i) for i in range(SO)]
            sheet([k[0] for k in K]).save(R / ten / f'sau-{h}.png')
            if K[0][1]:
                sheet([k[1] for k in K]).save(R / ten / f'truoc-{h}.png')
    for ten, k in (('sau', 0), ('truoc', 1)):  # đài sen từ búp (khung 0) tới nở hẳn (khung 15)
        sheet([sen(i / 15)[k] for i in range(16)]).save(R / 'dai-sen' / f'no-{ten}.png')
    for h in HUONG:  # cuộn tranh trải ra từ đầu sau tới đầu trước; tự cuộn lại từ đầu sau tới đầu trước
        sheet([cuon(h, i, .06 + .94 * i / 7)[0] for i in range(8)]).save(R / 'cuon-tranh' / f'trai-{h}.png')
        sheet([cuon(h, i, 1, .94 * i / 7)[0] for i in range(8)]).save(R / 'cuon-tranh' / f'cuon-{h}.png')
    cuon_nho().save(R / 'cuon-tranh' / 'nho.png')
    (R / 'vat-bay.json').write_text(json.dumps(dict(ghi_chu='Vẽ theo thứ tự: bóng ở mặt đất, sau, người, truoc (nếu có); vật và người cùng nhấc lên. cao: bàn chân cách mặt đất bao nhiêu điểm ảnh.', khung=[W, H], chan=[CX, CY], cao=CAO, ngoi=NGOI, nhun=2, fps=9, so_khung=SO), ensure_ascii=False, indent=1))
