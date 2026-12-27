"""Bộ vẽ nhân vật tùy biến (hướng xuong, dáng đứng): mỗi người ghép từ giới tính, độ tuổi, khuôn mặt, tóc, tộc, áo phái, vũ khí.
Chỉ giữ nét vẽ của ba mẫu cũ, không dùng lại người nào. Trục người x=49, chân y=119 như nhanvat_huong.
python3 tuy_bien.py <tệp png> [mau|tuoi]"""
import math
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import nhanvat as nv
import nhanvat2 as n2
import ao_huong
import ao_phai
import toc_huong
from nhanvat import W, H, OX, OY, OUT, LEATHER, CREAM, WHITE, SILVER, SLATE, INK, MOON, BLUE, CRIM, sleeve, lerp
from nhanvat2 import GOLD, AZURE, FUR, HIDE, IRON
from pix import Sprite, ramp, erode, dilate

DA = {'trang': ramp('#c08a6c', '#dcab88', '#f0cba6', '#fbe0c0'), 'hong': ramp('#c98878', '#e6ae9c', '#f8d4c2', '#ffeade'), 'ngam': ramp('#8a4f38', '#b06c49', '#cf8c62', '#e6ab7f'),
      'nau': ramp('#5e3526', '#7f4c34', '#a06747', '#bd8460'), 'tai': ramp('#8e8596', '#b4a9b6', '#d6cbd2', '#efe6e8'),
      'sam': ramp('#3c211b', '#573127', '#734436', '#905c49'), 'lam': ramp('#5f93a8', '#8abccb', '#b4dde2', '#d9f3f1'), 'luc': ramp('#6a9068', '#92b888', '#b9d8aa', '#dcefcc'), 'do': ramp('#7c2e30', '#a4474a', '#c96a64', '#e6948a'), 'am': ramp('#7c86b2', '#a3aed2', '#cad3ea', '#e8eefa')}
TOC = {'den': INK, 'nau': ramp('#2e1d1a', '#452b24', '#603d30', '#7d5440', '#9c7053'), 'bac': SILVER, 'muoi': ramp('#3a3a44', '#55555f', '#74747c', '#96959a', '#bab8b8'), 'lam': AZURE,
       'huyen': ramp('#1a171c', '#272329', '#38323a', '#4e4650', '#6c626c'), 'do': ramp('#32130f', '#541f18', '#7a3022', '#9f4731', '#c26a48'),
       'vang': ramp('#6e4a1c', '#96692a', '#c0913f', '#e0b866', '#f6dc9c'), 'tim': ramp('#2e1f48', '#48326c', '#694c94', '#8f70b8', '#b89cd6'), 'hong': ramp('#7a3350', '#a84e70', '#d07692', '#eba2b4', '#fbd0d8'), 'reu': ramp('#1c2f22', '#2c4a33', '#426a48', '#628c60', '#8eb383')}
P5 = {'vai-tho': (ramp('#3f352c', '#5a4c3f', '#776655', '#93806b', '#ad9a82'), ramp('#352b24', '#4a3d33', '#615244'), ramp('#a39882', '#c4baa2', '#dcd4be'), ramp('#2c2420', '#40352d', '#564839', '#6d5c49')),
      'kiem-tong': (MOON, ramp('#4a6d94', '#6b95bd', '#93bcd9'), ramp('#7b9cc0', '#a9c6de', '#d5e6f1'), BLUE), 'dao-mon': (ramp('#1d3a66', '#2b5489', '#3f72ac', '#5f94c8', '#8bb7dd'), ramp('#c9cfd8', '#e6eaee', '#ffffff'), CREAM, SLATE),
      'phat-mon': (ramp('#8a4e14', '#b87020', '#dc9532', '#f2b850', '#fbd880'), ramp('#6b2a1c', '#8f3d26', '#b05535'), CREAM, ramp('#4e2418', '#6d3522', '#8d4a2e')), 'nho-mon': (ramp('#a29c98', '#c4bfb8', '#e2ded6', '#f3f0ea', '#fffefa'), ramp('#1c1c24', '#2b2b35', '#3d3d49'), ramp('#b9b3ab', '#dcd7ce', '#f3efe6'), SLATE),
      'dan-tong': (ramp('#234a30', '#336842', '#498757', '#6ba873', '#96c896'), ramp('#6e5420', '#9a7a34', '#c9a751'), CREAM, LEATHER), 'khi-tong': (ramp('#3d2618', '#5a3a26', '#7a5236', '#986c49', '#b58b63'), ramp('#a33d14', '#d2621e', '#f08c36'), ramp('#c9b79a', '#e4d6bb', '#f4ebd6'), LEATHER),
      'am-luat': (ramp('#76659c', '#9785bb', '#b6a6d4', '#d0c4e7', '#e8e0f5'), ramp('#4f3d7c', '#6d579f', '#8d77bd'), ramp('#d9dcec', '#eef0f8', '#ffffff'), ramp('#4f3d7c', '#6d579f', '#8d77bd')),
      'huyet-sat': (ramp('#3d0f18', '#5c1822', '#80242f', '#a23a40', '#c25c58'), ramp('#1b1a24', '#2b2a36', '#403e4c'), ramp('#1b1a24', '#2b2a36', '#403e4c'), ramp('#1b1a24', '#2b2a36', '#403e4c', '#595666')),
      'hop-hoan': (ramp('#8c2f52', '#b84a70', '#dc7090', '#f09ab0', '#fbc6d0'), ramp('#7a1828', '#a8263a', '#cf4450'), CREAM, ramp('#7a1828', '#a8263a', '#cf4450')),
      'sat-thu': (ramp('#15151c', '#20202a', '#2e2e3b', '#41414f', '#5a5a69'), ramp('#4c1620', '#6e2230', '#923444'), ramp('#2b2a36', '#403e4c', '#595666'), ramp('#2a2024', '#40333a', '#584850'))} | ao_phai.MAU  # áo, viền, lớp lót, đai: màu theo bảng môn phái trong tài liệu
# tuổi: (hông rộng, vai rộng, cao, đầu to, đầu nhích xuống)
THAN = {('nam', 'thieu'): (.88, .86, .84, .97, 0), ('nu', 'thieu'): (.86, .8, .82, .97, 0), ('nam', 'thanh'): (1, 1.05, 1.03, .97, 0), ('nu', 'thanh'): (.95, .88, .98, .95, 0),
        ('nam', 'trung'): (1.07, 1.16, 1.03, .98, 0), ('nu', 'trung'): (1.0, .95, .99, .96, 0), ('nam', 'lao'): (.98, .95, .95, .97, 3), ('nu', 'lao'): (1, .9, .87, .96, 3)}
VIEN_DA = '#8a5846'


def _duong_dui():
    """Đường giữa của chân khi ngồi nhìn ngang, từ hông (49, 79) xuống bàn chân: đùi đưa ra trước, cẳng chân thõng xuống."""
    x, y, o = 49., 79., []
    for u in range(50):
        g = math.radians(np.interp(u, (0, 4, 15, 22), (20, 74, 74, 8)))
        o.append((x, y, g))
        x, y = x + math.sin(g), y + math.cos(g)
    return o


DUI = _duong_dui()


def gap_chan(x, y, kieu):
    """Gập phần từ hông trở xuống thành dáng ngồi cưỡi."""
    u = y - 79
    if u <= 0:
        return x, y
    if kieu == 'ngang':
        i = min(int(u), 48)
        a, b = DUI[i], DUI[i + 1]
        cx, cy, g = (p + (q - p) * (u - i) for p, q in zip(a, b))
        n = (x - 49) * np.interp(u, (0, 5, 16, 24, 40), (1, .8, .62, .66, .9))
        return cx + n * math.cos(g), cy - n * math.sin(g)
    if kieu == 'xuong':  # đùi hướng về người xem nên ngắn lại, đầu gối dạng ra hai bên
        return 49 + (x - 49) * np.interp(u, (0, 14, 30, 41), (1, 1.3, 1.16, 1.3)), 79 + np.interp(u, (0, 18, 60), (0, 8, 50))
    return 49 + (x - 49) * np.interp(u, (0, 12, 34), (1, 1.3, 1.2)), 79 + min(u, 32) * .5  # nhìn từ lưng: chân khuất phía trước


class Hinh(Sprite):
    """Sprite co giãn riêng cho thân (theo tuổi, giới) và đầu, kèm nhún, chồm, tóc bay, vạt áo xoè."""
    dau = toc = vay = False
    lat = 1  # -1: móc trượng quay ra phía kia, cho khỏi che mặt
    mui = None  # đầu vũ khí
    neo = None  # điểm neo: vẽ vũ khí, bàn tay không bị kéo méo theo thân
    co = (1, 1, 1, 1, 0)
    quy = False  # đang quỳ: đồ gắn ở ống chân không vẽ
    chan = (0, 0, 0, 0)  # bước chân ở mặt trước, lưng
    vay_canh = 0  # góc vẫy cánh, độ
    ngoi = None  # đang ngồi: 'ngang', 'xuong', 'len'; mọi nét từ hông trở xuống tự gập theo chân
    bob = lean = sway = hem = 0.

    def _than(self, x, y):
        kx, kv, ky, kh, dn = self.co
        kep = lambda v: max(0, min(1, v))
        g = lambda v: 120 + (v - 120) * ky
        if self.dau:
            if self.toc:
                x -= self.sway * kep((y - 46) / 24) * 1.2
            return 49 + (x - 49) * kh + self.lean * 1.2, g(54) + (y - 54) * kh + dn + self.bob
        if self.ngoi:
            x, y = gap_chan(x, y, self.ngoi)
        if self.vay:
            q = kep((y - 80) / 32)
            x = 49 + (x - 49) * (1 + self.hem * .026 * q) - self.sway * .25 * q
        t = kep((76 - y) / 14)
        return 49 + (x - 49) * (kx + (kv - kx) * t) + self.lean * kep((112 - y) / 50), g(y) + self.bob * kep((112 - y) / 28)

    def tp(self, x, y):
        if self.guong:
            x = 98 - x
        if self.neo:
            a, b = self._than(*self.neo)
            x, y = a + x - self.neo[0], b + y - self.neo[1]
        else:
            x, y = self._than(x, y)
        deg, dx, dy, px, py = self.xf
        if deg:
            c, d = math.cos(math.radians(deg)), math.sin(math.radians(deg))
            x, y = px + (x - px) * c - (y - py) * d, py + (x - px) * d + (y - py) * c
        return x + dx + self.ox, y + dy + self.oy


# ---------- vũ khí ----------
def _P(x, y, a, k=1.):
    c, d = math.cos(math.radians(a)), math.sin(math.radians(a))
    return lambda t, n=0: (x + c * t * k - d * n, y + d * t * k + c * n)


def dao(s, x, y, a):
    P = _P(x, y, a)
    m = s.poly([(*P(4, -2.6), 1), P(20, -3.4), P(36, -7), (*P(46, -9.5), 1), P(44, 0), P(34, 4.4), P(18, 4), (*P(4, 2.6), 1)])
    s.fill(dilate(m), OUT)
    s.part(m, IRON, None, base=.6, vol=.8)
    s.fill(s.stroke([P(6, 2), P(20, 3), P(34, 3.2), P(43, -1)], 1.4, .8), '#f2f4fa')
    for t in (12, 20, 28):
        s.fill(s.stroke([P(t, -2.4), P(t + 2, -2.6)], 1.6), '#a23a40')
    s.fill(s.stroke([P(-11), P(3)], 3.8), OUT)
    s.fill(s.stroke([P(-10), P(2)], 1.8), '#80242f')
    s.fill(s.stroke([P(4, -4.4), P(4, 4.4)], 2.8), '#d9ae4a')
    e = P(-11)
    s.fill(s.stroke([e, (e[0] + 2, e[1] - 4), (e[0] + 5, e[1] - 4)], 2, 1), '#a23a40')


def truong(s, x, y, a, kieu='phat', k=1., sau=42):
    P = _P(x, y, a, k)
    c = math.cos(math.radians(a))
    if kieu != 'phat' and math.sin(math.radians(a)) < -.3 and abs(c) > .15:  # giơ lên thì móc quay ra phía đang nghiêng, không che mặt
        s.lat = -1 if c > 0 else 1
    if kieu != 'phat':  # chĩa xuống thì thu ngắn (hướng về người xem) để hồ lô không ra khỏi khung
        while k > .25 and max(s.tp(*P(43, -10 * s.lat))[1] + 21, s.tp(*P(49))[1] + 4) > s.h - 1:
            k -= .03
            P = _P(x, y, a, k)
    s.fill(s.stroke([P(-sau), P(38)], 4.2), OUT)
    s.fill(s.stroke([P(1 - sau), P(37)], 2.4), '#8a5a2c' if kieu == 'phat' else '#6b4a30')
    s.fill(s.stroke([P(1 - sau, -.6), P(37, -.6)], .9), '#c08a4a' if kieu == 'phat' else '#a07a50')
    if kieu == 'phat':  # thiền trượng chín vòng
        c = P(46)
        v = s.ell(*c, 8.4, 9.4) & ~s.ell(*c, 4.8, 5.8)
        s.fill(dilate(v), OUT)
        s.part(v, GOLD, None, base=.65, round_=1.2)
        s.part(s.ell(*P(57), 2.2, 3), GOLD, OUT, base=.8, round_=1)
        for g in (-1, 1):
            q = P(43, g * 9)
            s.fill(s.ell(*q, 3, 3) & ~s.ell(*q, 1.6, 1.6), '#f4d983')
    else:  # gậy gỗ cong treo hồ lô
        n = s.lat
        q = [P(36), P(44, n), P(49, -5 * n), P(44, -10 * n)]
        s.fill(s.stroke(q, 5, 3), OUT)
        s.fill(s.stroke(q, 3, 1.4), '#8a6440')
        g = P(43, -10 * n)
        h = (g[0], g[1] + 6)  # hồ lô luôn rủ xuống
        s.fill(s.stroke([g, h], 1), '#c9a751')
        m = s.ell(h[0], h[1] + 3, 2.8, 2.8) | s.ell(h[0], h[1] + 8.4, 4.4, 4.4)
        s.part(m, ramp('#8a4e14', '#c07a26', '#e8a945', '#fbd880'), OUT, base=.62, round_=1.6)


def but(s, x, y, a, k=1.):
    P = _P(x, y, a, k)
    s.fill(s.stroke([P(-16), P(20)], 3.8), OUT)
    s.fill(s.stroke([P(-15), P(20)], 2), '#7a3022')
    s.fill(s.stroke([P(-15, -.5), P(20, -.5)], .8), '#c26a48')
    s.fill(s.stroke([P(18), P(22)], 4.4), '#d9ae4a')
    m = s.poly([P(22, -2.4), P(27, -4), (*P(37), 1), P(27, 4), P(22, 2.4)])
    s.fill(dilate(m), OUT)
    s.part(m, ramp('#d8d2c8', '#f3efe6', '#ffffff'), None, base=.6)
    s.fill(s.poly([P(29, -3.6), (*P(37), 1), P(29, 3.6)]) & m, '#22222c')


def sao(s, x, y, a):
    P = _P(x, y, a)
    s.fill(s.stroke([P(-10), P(24)], 4.4), OUT)
    s.fill(s.stroke([P(-9.4), P(23.4)], 2.6), '#7fb89a')
    s.fill(s.stroke([P(-9.4, -.7), P(23.4, -.7)], .9), '#d8f2e2')
    s.dots([P(t, .2) for t in (3, 7, 11, 15)], '#24564c')
    s.fill(s.stroke([P(21, -2), P(21, 2)], 1.6), '#d9ae4a')
    e = P(24)
    s.fill(s.stroke([e, (e[0] - 1, e[1] + 6), (e[0], e[1] + 12)], 2, 1), '#8d77bd')


def gam(s, x, y, a, ln=19):
    P = _P(x, y, a)
    m = s.poly([P(3, -2), P(ln - 6, -2.2), (*P(ln), 1), P(ln - 6, 1.6), P(3, 2)])
    s.fill(dilate(m), OUT)
    s.fill(m, '#aab0c4')
    s.fill(s.stroke([P(4, -1), P(ln - 3, -.6)], 1), '#ffffff')
    s.fill(s.stroke([P(-5), P(3)], 2.8), OUT)
    s.fill(s.stroke([P(-4), P(2)], 1.1), '#923444')
    s.fill(s.stroke([P(3, -3), P(3, 3)], 1.8), '#77738a')


def bua(s, x, y, a):
    """Ba lá bùa kẹp giữa ngón tay."""
    for d in (-34, 0, 34):
        P = _P(x, y, a + d)
        m = s.poly([P(4, -2.6), P(20, -2.6), P(20, 2.6), P(4, 2.6)], False)
        s.fill(dilate(m), OUT)
        s.fill(m, '#f6dc8c')
        s.fill(s.stroke([P(7, 0), P(11, -1.2), P(13, 1.2), P(18, 0)], 1), '#c03a30')


# ---------- đầu ----------
MAT_HINH = {  # nửa phải khuôn mặt, y tính theo hệ đầu
    'tron': ((9.6, 32), (11.6, 41), (10.6, 47.6), (6, 52.4)), 'trai-xoan': ((9.6, 32), (11, 41), (9.2, 47.6), (4.6, 52)), 'nhon': ((9.6, 32), (11, 40.6), (8.6, 47), (3.4, 52)),
    'vuong': ((10.4, 32), (11.8, 41), (11.4, 48.6), (7.4, 53.4)), 'dai': ((9, 32), (10.2, 42), (8.8, 49.6), (4.8, 54.6))}
CAM = {'tron': 53.2, 'trai-xoan': 53.8, 'nhon': 54.2, 'vuong': 54.6, 'dai': 56.6}


def mat(s, d, phan=('nen', 'mat', 'may', 'mieng')):
    """phan: vẽ những lớp nào của khuôn mặt; trang ghép nhân vật lấy từng lớp riêng."""
    X = lambda *p: [(q[0], q[1], *q[2:]) for q in p]
    da, hinh, tuoi, nu = DA[d.get('da', 'trang')], d['mat'], d['tuoi'], d['gioi'] == 'nu'
    toi = '#5a3020' if d.get('da') in ('nau', 'ngam', 'sam') else {'do': '#6a2428', 'lam': '#3f6a7c', 'luc': '#4c6a4a'}[d['da']] if d.get('da') in ('do', 'lam', 'luc') else '#6a5a6e' if d.get('da') == 'tai' else VIEN_DA
    nhan = '#%02x%02x%02x' % tuple(int(v) for v in da[1])  # nếp nhăn: tông da đậm
    if d.get('toc_tai') != 'giao' and 'nen' in phan:
        for g in (-1, 1):
            s.part(s.ell(49 + g * 11.6, 44.6, 2.2, 3.4), da, toi, base=.6, round_=1.2)
    h = MAT_HINH[hinh]
    if 'nen' in phan:
        s.part(s.poly([(49 + a, b) for a, b in h] + [(49, CAM[hinh])] + [(49 - a, b) for a, b in h[::-1]]), da, toi, base=.84, vol=1.1)
    # mắt
    vien, trong = d.get('mi', '#221c24'), d.get('trong', '#5a4030')
    kieu = d['mat_kieu']
    for g in (-1, 1):
        ex = 49 + g * 5.4
        if 'mat' not in phan:
            pass
        elif kieu == 'nhay':
            s.fill(s.stroke(X((ex - 2.6, 44), (ex, 45.2), (ex + 2.6, 44)), 1.2), vien)
        elif kieu == 'nham':  # cười híp mắt
            s.fill(s.stroke(X((ex - 2.6, 44.8), (ex, 43.2), (ex + 2.6, 44.8)), 1.2), vien)
        else:
            # (mí trong, mí giữa, mí ngoài, đáy, nửa rộng)
            yi, ym, yo, yd, r = {'tron': (42, 40.6, 42, 47.6, 2.5), 'phuong': (43.8, 42, 40.8, 46, 2.9), 'dao-hoa': (43, 41.4, 42.2, 46.8, 2.8), 'hep': (43, 42.6, 42.4, 45.2, 2.8), 'thuong': (42.4, 41.4, 42.4, 46.6, 2.4), 'sup': (42.6, 42.4, 44.2, 46, 2.5)}[kieu]
            m = s.poly(X((ex - g * r, yi), (ex, ym), (ex + g * r, yo), (ex + g * (r - .5), yd), (ex - g * (r - .5), yd)), False)
            s.fill(m, '#f7efe6')
            s.fill(s.poly(X((ex - 1.5, ym), (ex + 1.5, ym), (ex + 1.5, yd), (ex - 1.5, yd)), False), trong)
            s.fill(s.poly(X((ex - .9, ym + 1.2), (ex + 1, ym + 1.2), (ex + 1, yd - 1), (ex - .9, yd - 1)), False), '#1b1a22')
            if kieu not in ('hep',):
                s.dots(X((ex - 1, ym + 1.2)), '#ffffff')
            dai = 1.1 if nu else .4
            s.fill(s.stroke(X((ex - g * (r + .2), yi), (ex, ym - .4), (ex + g * (r + dai), yo - (.6 if nu else 0))), 1.2), vien)
        # lông mày
        mm = d.get('may_mau', '#2b2428')
        q, w = {'kiem': (((-2.8, 39.6), (.4, 38), (3.6, 36.2)), 1.5), 'lieu': (((-2.6, 39), (0, 37.8), (3, 38.2)), 1), 'ram': (((-3.2, 39.4), (0, 38), (3.6, 38.2)), 2.6), 'cau': (((-3.2, 40.6), (0, 39), (3.4, 37.4)), 2), 'ngang': (((-2.8, 38.8), (0, 38.4), (3.2, 38.8)), 1.5),
                'xuoi': (((-2.4, 38), (.4, 38), (3.2, 40)), 1.2), 'bac-dai': (((-2.4, 39), (2, 38.2), (5, 41), (5.6, 45.6)), 2),
                'dut': (((-2.8, 39.6), (.4, 38), (3.6, 36.2)), 1.8), 'cham': (((-1.6, 37.6), (0, 37), (1.4, 37.4)), 2.8), 'cong': (((-2.8, 39.4), (0, 36.8), (3.6, 39)), 1.1)}[d['may']]
        if d.get('mai') not in ('ngang', 'roi') and 'may' in phan:
            m = s.stroke(X(*[(ex + g * a, b) for a, b in q]), w, w * .6)
            if d['may'] == 'dut' and g > 0:  # một bên mày đứt đoạn
                m = m & ~s.stroke(X((ex + 1.6, 34), (ex + 1, 41)), 1.3)
            s.fill(m, mm)
        # dấu tuổi: bọng mắt, chân chim, rãnh má
        if tuoi in ('trung', 'lao') and 'nen' in phan:
            s.fill(s.stroke(X((ex - g * 1, 48.6), (ex + g * 2, 48)), .9), nhan)
        if tuoi == 'lao' and 'nen' in phan:
            s.fill(s.stroke(X((49 + g * 8.6, 44.6), (49 + g * 10, 45.6)), .8), nhan)
            s.fill(s.stroke(X((49 + g * 3.2, 48.6), (49 + g * 5, 51.4)), .9), nhan)
    if tuoi == 'lao' and 'nen' in phan:
        s.fill(s.stroke(X((45.6, 35.4), (49, 34.8), (52.4, 35.4)), .8), nhan)
    if 'nen' in phan:
        s.dots(X((49, 48)) + (X((48, 47.6), (50, 48.4)) if hinh == 'vuong' else []), nhan)
    if d.get('ma') and 'nen' in phan:
        for g in (-1, 1):
            s.dots(X((49 + g * 6, 48.8), (49 + g * 7, 48.8), (49 + g * 8, 48.4)), d['ma'])
    ym = 51.4 if hinh == 'dai' else 50.8
    mo = d['mieng'] if 'mieng' in phan else ''
    if mo == 'cuoi':
        s.fill(s.stroke(X((46.8, ym - .6), (49, ym + .4), (51.2, ym - .6)), .9), '#a24a44')
    elif mo == 'son':
        s.fill(s.stroke(X((47.8, ym), (50.2, ym)), 1.4), '#b83244')
    elif mo == 'nhech':
        s.fill(s.stroke(X((47.4, ym + .2), (49.6, ym + .2), (51.8, ym - 1)), .9), '#8a4640')
    elif mo == 'ranh':  # nhe răng
        s.fill(s.stroke(X((46.6, ym), (51.6, ym - .4)), 1.9), '#6a2a2a')
        s.dots(X((47, ym), (48, ym), (49, ym), (50, ym), (51, ym)), '#fff6ec')
    elif mo == 'nanh':  # cười lộ răng nanh
        s.fill(s.stroke(X((46.4, ym - .6), (49, ym + .2), (51.6, ym - .6)), 1), '#8a3a3a')
        s.dots(X((47, ym + .8), (51, ym + .8)), '#ffffff')
    elif mo == 'ha':  # há miệng
        s.fill(s.ell(49, ym + .2, 1.8, 1.5), '#7a2f34')
        s.dots(X((49, ym + 1)), '#d9727a')
    elif mo == 'xe':
        s.fill(s.stroke(X((47, ym + .8), (49, ym), (51, ym + .8)), .9), '#8a4a40')
    elif mo == 'mim':
        s.fill(s.stroke(X((47.4, ym), (50.6, ym)), .9), '#9a5648')


def rau(s, d):
    k = d.get('rau')
    if not k:
        return
    rp = TOC[d.get('rau_mau', d['toc_mau'])]
    ln = OUT if d.get('rau_mau', d['toc_mau']) != 'bac' else '#5b5058'
    if k == 'quai-non':
        m = s.poly([(38, 43, 1), (40.4, 48), (44.6, 49.6), (49, 48.8), (53.4, 49.6), (57.6, 48), (60, 43, 1), (60.4, 50), (56, 56.6), (49, 59.4), (42, 56.6), (37.6, 50)])
        s.part(m, rp, ln, base=.5, folds=[(s.stroke([(x, 52), (x, 57)], 1), -.2, .5) for x in (43, 49, 55)])
        s.fill(s.stroke([(46.8, 52), (51.2, 52)], 1.1), '#9a4a40')
    if k == 'ria':
        for g in (-1, 1):
            s.fill(s.stroke([(49 + g * .6, 49.4), (49 + g * 3.4, 49.8), (49 + g * 6, 52)], 2, .9), ln)
            s.fill(s.stroke([(49 + g * .6, 49.2), (49 + g * 3.4, 49.6), (49 + g * 5.4, 51)], .8, .5), tuple(int(v) for v in rp[2]))
    if k == 'de':
        s.part(s.poly([(46.4, 53), (51.6, 53), (50.6, 58), (49, 60.6, 1), (47.4, 58)]), rp, ln, base=.55)
        s.fill(s.stroke([(45.4, 50), (49, 49.4), (52.6, 50)], 1), tuple(int(v) for v in rp[1]))
    if k == 'ba-chom':  # ria và ba chòm râu nho sĩ
        for g in (-1, 1):
            s.fill(s.stroke([(49, 49.6), (49 + g * 3.6, 50.4), (49 + g * 5, 55), (49 + g * 5.2, 63)], 2.8, 1), ln)
            s.fill(s.stroke([(49, 49.6), (49 + g * 3.6, 50.4), (49 + g * 5, 55), (49 + g * 5.2, 62)], 1.3, .7), tuple(int(v) for v in rp[3]))
        s.part(s.poly([(46.6, 54), (51.4, 54), (51, 64), (49, 73, 1), (47, 64)]), rp, ln, base=.6)


KHONG_LON = ('dinh', 'can-ben', 'dung', 'xoan')  # kiểu tóc không có lọn dài hai bên má


def toc_sau(s, d):
    """Lớp tóc nằm sau lưng."""
    k, rp, ln = d['toc'], TOC[d['toc_mau']], '#5b5058' if d['toc_mau'] == 'bac' else OUT
    if k in ('xoa', 'nua-bui', 'mai'):
        y1 = 86 if k != 'mai' else 82
        s.part(s.poly([(34, 36), (64, 36), (67, 56), (65.6, 74), (63, y1, 1), (57, y1 - 7), (49, y1 - 5), (41, y1 - 7), (35, y1, 1), (32.4, 74), (31, 56)]), rp, ln, base=.36)
    elif k == 'duoi-ngua':
        s.part(s.poly([(52, 18), (62, 17), (70, 26), (72, 42), (69, 56), (71, 66, 1), (64, 60), (63, 44), (60, 30)]), rp, ln, base=.45, folds=[(s.stroke([(62, 22), (67, 36), (67, 56)], 1.3), -.26, .6)])
    elif k == 'ngan':
        s.part(s.poly([(33, 34), (65, 34), (67, 50), (64, 57, 1), (60, 54), (38, 54), (34, 57, 1), (31, 50)]), rp, ln, base=.36)
    elif k == 'roi':
        s.part(s.poly([(33, 34), (65, 34), (69, 50), (71, 64, 1), (65, 60), (64, 72, 1), (58, 64), (40, 64), (35, 73, 1), (33, 60), (27, 65, 1), (29, 50)]), rp, ln, base=.36)
    elif k == 'hai-duoi':  # hai đuôi buộc cao hai bên
        for g in (-1, 1):
            P = lambda *p: [(49 + g * a, *b) for a, *b in p]
            s.part(s.poly(P((11, 24), (19, 20), (25.4, 30), (27, 46), (24, 60), (25, 74, 1), (19.6, 66), (18.6, 50), (16, 36))), rp, ln, base=.5,
                   folds=[(s.stroke(P((17, 25), (22, 38), (22, 62)), 1.3), -.26, .6), (s.stroke(P((20, 25), (24.4, 38), (24, 54)), 1), .16, .6)])
    elif k == 'song':  # xoã lượn sóng
        s.part(s.poly([(34, 34), (64, 34), (69, 44), (66, 52), (71, 60), (67, 68), (71, 78), (64, 86, 1), (60, 79), (54, 84, 1), (49, 78), (44, 84, 1), (38, 79), (34, 86, 1), (27, 78), (31, 68), (27, 60), (32, 52), (29, 44)]), rp, ln, base=.42,
               folds=[(s.stroke([(49 + g * 16, 44), (49 + g * 18, 58), (49 + g * 15, 68), (49 + g * 18, 78)], 1.2), -.2, .5) for g in (-1, 1)])
    elif k == 'cat-bang':  # dài thẳng, đuôi cắt bằng
        s.part(s.poly([(33, 34), (65, 34), (67, 54), (67.4, 80, 1), (30.6, 80, 1), (31, 54)]), rp, ln, base=.4, folds=[(s.stroke([(x, 56), (x, 80)], 1), -.16, .5) for x in (34, 38, 60, 64)])
    elif k == 'van-ke':
        s.part(s.poly([(34, 36), (64, 36), (65.6, 56), (63, 74), (59, 84, 1), (55, 72), (43, 72), (39, 84, 1), (35, 74), (32.4, 56)]), rp, ln, base=.38)
    elif k == 'bim-nho':
        s.part(s.poly([(33, 34), (65, 34), (67, 52), (65, 60), (33, 60), (31, 52)]), rp, ln, base=.34)
        for g in (-1, 1):
            for x, y in ((16.6, 66), (13, 71), (9, 73)):
                for i in range(6):
                    s.part(s.ell(49 + g * (x + i * .1), 50 + (y - 50) * i / 5, 2.3 - i * .1, 2.5), rp, ln, base=.5, round_=1)
                s.fill(s.stroke([(49 + g * (x - .8), y + 1.6), (49 + g * (x + 1.6), y + 1.6)], 1.6), d.get('day', '#c49a3c'))
    elif k in ('sam', 'buoc-thap'):
        s.part(s.poly([(34, 34), (64, 34), (65.6, 48), (61, 57), (49, 58), (37, 57), (32.4, 48)]), rp, ln, base=.36)
    elif k == 'dung':
        s.part(s.poly([(33, 32), (65, 32), (69, 44, 1), (64.6, 46), (67, 54, 1), (60, 52), (38, 52), (31, 54, 1), (33.4, 46), (29, 44, 1)]), rp, ln, base=.36)
    elif k == 'xoan':
        m = s.ell(49, 40, 16, 14)
        for x, y in ((33, 34), (30.6, 41), (33, 49), (38, 54), (65, 34), (67.4, 41), (65, 49), (60, 54)):
            m = m | s.ell(x, y, 5, 5)
        s.part(m, rp, ln, base=.4, round_=1.8)
    elif k == 'tet':
        for g in (-1, 1):
            q = [(49 + g * 14, 46), (49 + g * 17, 58), (49 + g * 16, 72)]
            for i in range(7):
                p = lerp(lerp(q[0], q[1], i / 6), lerp(q[1], q[2], i / 6), i / 6)
                s.part(s.ell(p[0], p[1], 3.7 - i * .15, 2.9), rp, ln, base=.55, round_=1.2)
            s.fill(s.stroke([(q[2][0] - 2.4, 74), (q[2][0] + 2.4, 74)], 2.4), d.get('day', '#8d77bd'))
            s.part(s.poly([(q[2][0] - 2, 75), (q[2][0] + 2, 75), (q[2][0], 81, 1)]), rp, ln, base=.5)


def toc_truoc(s, d, phan=('dinh', 'mai', 'bui')):
    k, rp, ln = d['toc'], TOC[d['toc_mau']], '#5b5058' if d['toc_mau'] == 'bac' else OUT
    ba = .64 if d['toc_mau'] in ('bac', 'muoi') else .52
    if k == 'troc':
        da = DA[d.get('da', 'trang')]
        m = s.poly([(49, 22.4), (57, 24), (62, 30), (62.4, 38), (60, 41, 1), (59.6, 35), (49, 33), (38.4, 35), (38, 41, 1), (35.6, 38), (36, 30), (41, 24)])
        s.part(m, da, None, base=.8, vol=1.2)
        s.fill((m & ~erode(m)) & ~s.poly([(39, 32), (59, 32), (59, 44), (39, 44)], False), '#5a3020')
        for x in (45, 49, 53) if not d.get('khong_gioi') else ():
            for y in (26.4, 29.4):
                s.dots([(x, y)], '#7a3a2a')
        s.fill(s.stroke([(41, 27), (43, 25)], 1.4), '#f4c79c')
        return
    dai = {'ngan': 54, 'roi': 58, 'troc': 40, 'bui-cao': 54, 'quan': 58, 'bui-thap': 56, 'duoi-ngua': 53, 'hai-bui': 54, 'tet': 50, 'xoa': 62, 'nua-bui': 60, 'mai': 58, 'song': 60, 'hai-duoi': 53, 'van-ke': 58, 'bim-nho': 56, 'sam': 52, 'buoc-thap': 54}.get(k, 52)
    goc = (47 if d['gioi'] == 'nam' else 52) if k in ('bui-cao', 'quan', 'bui-thap') else 50 if k in ('dung', 'xoan') else 52
    ho = 29.6 if d['tuoi'] != 'lao' else 27.6  # đường chân tóc
    # tóc đỉnh đầu
    cap = s.poly([(49, 20.6), (57.4, 22.6), (63.6, 28.6), (65.6, 37), (64.6, 45), (62, goc, 1), (61, 43), (59.8, 37), (56, 32.6), (51.4, ho + .8), (49, ho, 1), (46.6, ho + .8), (42, 32.6), (38.2, 37), (37, 43), (36, goc, 1), (33.4, 45), (32.4, 37), (34.4, 28.6), (40.6, 22.6)])
    fd = [(s.stroke([(49 - g * 1.4, 22), (49 - g * 8, 28), (49 - g * 13.6, 40)], 1, 1.6), -.28, .55) for g in (-1, 1)] + [(s.stroke([(49 - g * 5, 24), (49 - g * 11, 30), (49 - g * 14.4, 38)], 2, 1), .2, .8) for g in (-1, 1)]
    if k in ('dinh', 'can-ben'):  # tóc rất ngắn, chân tóc cạo sát
        cap = s.poly([(49, 21.6), (57, 23.4), (62.4, 29), (63.4, 36), (62, 42.4, 1), (60.4, 41, 1), (59.8, 36), (56, 32), (49, 30.4), (42, 32), (38.2, 36), (37.6, 41, 1), (36, 42.4, 1), (34.6, 36), (35.6, 29), (41, 23.4)])
        fd = [(s.stroke([(38, 26), (36, 32), (36.6, 42)], 5) | s.stroke([(60, 26), (62, 32), (61.4, 42)], 5), -.2 if k == 'dinh' else -.34, .8)]
    if 'dinh' in phan:
        s.part(cap, rp, ln, base=ba, folds=fd)
    if d.get('soc_bac') and 'dinh' in phan:
        for g in (-1, 1):
            s.fill(s.stroke([(49 + g * 3, 24), (49 + g * 10, 29), (49 + g * 13.6, 40)], 1.8, 1), '#d8d2d0')
    lon = lambda *p, w=3.6: (s.fill(dilate(s.stroke(p, w, 1)) & cap2(s), ln), s.part(s.stroke(p, w, 1), rp, None, base=ba - .02))
    m = d.get('mai') if 'mai' in phan else None
    if m == 'ngang':  # mái bằng
        b = s.poly([(38, 30), (60, 30), (60.6, 38, 1), (57.4, 36.2), (55, 38.4, 1), (52, 36.2), (49, 38.4, 1), (46, 36.2), (43, 38.4, 1), (40.6, 36.2), (37.4, 38, 1)])
        s.part(b, rp, None, base=ba)
        s.fill(dilate(b) & ~b & s.poly([(38, 34), (60, 34), (60, 40), (38, 40)], False), ln)
    elif m == 'lech':  # mái lệch che một bên mắt
        b = s.poly([(44, 27), (56, 28), (61, 34), (61, 47, 1), (57, 44), (54, 38), (46, 33.6), (40, 37, 1), (40, 31)])
        s.part(b, rp, None, base=ba, folds=[(s.stroke([(48, 29), (55, 34), (59, 43)], 1.1), -.26, .5)])
        s.fill(b & ~erode(b) & s.poly([(40, 33), (62, 33), (62, 50), (40, 50)], False), ln)
    elif m == 'roi':
        for p in (((45, 27), (41.6, 32), (39.6, 38.6)), ((49, 26), (47, 31.6), (44.4, 37)), ((50, 26), (51.4, 31.6), (50, 37.4)), ((53, 27), (57.4, 32), (58.8, 38.6))):
            s.fill(s.stroke(p, 5.4, 1.4), ln)
            s.part(s.stroke(p, 4, .8), rp, None, base=ba)
    elif m == 'che-mat':  # mảng tóc dài che hẳn một mắt
        b = s.poly([(45, 26), (56, 27), (62, 34), (62.6, 46), (60, 55, 1), (55.4, 50), (51.4, 46, 1), (50, 38), (45, 33.4), (40, 35.6, 1), (41, 30)])
        s.part(b, rp, None, base=ba, folds=[(s.stroke([(49, 28), (56, 34), (58, 50)], 1.2), -.26, .5), (s.stroke([(47, 30), (52.6, 36), (54, 46)], 1), -.2, .5)])
        s.fill(b & ~erode(b) & s.poly([(38, 32), (64, 32), (64, 57), (38, 57)], False), ln)
    elif m == 'chu-m':  # rẽ ngôi giữa, hai lọn cong ôm mặt
        for g in (-1, 1):
            p = ((49 + g * .6, 26.6), (49 + g * 6, 30.4), (49 + g * 10, 38), (49 + g * 9.6, 47))
            s.fill(s.stroke(p, 5.6, 1.6), ln)
            s.part(s.stroke(p, 4.2, 1), rp, None, base=ba + .04)
    elif m == 'hai-ben':
        for g in (-1, 1):
            p = ((49 + g * 1.4, 28), (49 + g * 6.4, 31.6), (49 + g * 8.4, 38))
            s.part(s.stroke(p, 3.4, 1), rp, None, base=ba)
            s.fill(s.stroke([(a - g * .8, b + 2) for a, b in p[:2]] + [(p[2][0] - g * .4, p[2][1] + .6)], .8), ln)
    if 'bui' not in phan:
        return
    if k in KHONG_LON:
        pass
    elif k == 'cat-bang':  # hai mảng tóc cắt bằng ngang má
        for g in (-1, 1):
            P = lambda *p: [(49 + g * a, *b) for a, *b in p]
            s.part(s.poly(P((10.6, 35), (16, 34), (17, 44), (17, 57, 1), (10, 57, 1), (10.6, 46))), rp, ln, base=ba, folds=[(s.stroke(P((13.4, 42), (13.6, 57)), 1), -.2, .5)])
    elif k not in ('bui-cao', 'quan', 'bui-thap') or d['gioi'] == 'nu' and d['tuoi'] != 'lao':
        for g in (-1, 1):
            s.part(s.stroke([(49 + g * 13, 36), (49 + g * 13.8, 46), (49 + g * 12.8, dai)], 3.6, 1.2), rp, None, base=ba)
            s.fill(s.stroke([(49 + g * 11, 38), (49 + g * 11.8, 46), (49 + g * 11.6, dai - 1)], .9), ln)
    bui(s, d)


def bui(s, d):
    k, rp, ln = d['toc'], TOC[d['toc_mau']], '#5b5058' if d['toc_mau'] == 'bac' else OUT
    ba = .64 if d['toc_mau'] in ('bac', 'muoi') else .52
    day = d.get('day', '#8c2733')
    if k in ('bui-cao', 'quan', 'nua-bui'):
        if k != 'quan' and not d.get('khong_tram'):
            s.fill(s.stroke([(37, 17.6), (61, 17.6)], 2.8), OUT)
            s.fill(s.stroke([(37.6, 17.6), (60.4, 17.6)], 1.1), d.get('tram', '#c98a4a'))
        s.part(s.poly([(43, 21.6), (42.4, 16), (45.4, 12.4), (52.6, 12.4), (55.6, 16), (55, 21.6), (49, 23.4)]), rp, ln, base=ba, folds=[(s.stroke([(44, 18.8), (49, 15.4), (54, 18.8)], 1), -.3, .5)])
        s.fill(s.stroke([(43.6, 21.8), (49, 23.4), (54.4, 21.8)], 1.8), day)
        if k == 'quan':  # đạo quan bạc
            s.part(s.poly([(43.4, 22, 1), (42, 14.4, 1), (46, 16.6), (49, 9, 1), (52, 16.6), (56, 14.4, 1), (54.6, 22, 1), (49, 23.8)], False), ramp('#6c7486', '#a0a9ba', '#d6dce6', '#ffffff'), OUT, base=.6)
            s.dots([(49, 17), (49, 18), (48, 18), (50, 18)], '#3f72ac')
            s.fill(s.stroke([(38, 19.6), (60, 19.6)], 1.2), '#dfe5ee')
    elif k == 'bui-thap':  # búi lệch sau đầu, trâm gỗ
        s.part(s.ell(63, 27, 7, 6.4), rp, ln, base=ba, folds=[(s.stroke([(58, 27), (63, 24), (68, 28)], 1), -.26, .5)])
        s.fill(s.stroke([(55, 32), (72, 21)], 2.8), OUT)
        s.fill(s.stroke([(55.6, 31.6), (71.4, 21.4)], 1.1), '#c9a751')
        s.dots([(72, 21), (73, 20), (72, 20)], '#7fd0a0')
    elif k == 'van-ke':  # búi hai vòng như tiên nữ
        for g in (-1, 1):
            P = lambda *p: [(49 + g * a, *b) for a, *b in p]
            v = s.stroke(P((2, 21), (3, 11), (9, 4.6), (15, 8.6), (13.6, 17), (6, 22)), 4.4, 4)
            s.fill(dilate(v), ln)
            s.part(v, rp, None, base=ba + .04, round_=1.6)
        s.part(s.ell(49, 20.6, 4.4, 3.6), rp, ln, base=ba)
        s.fill(s.stroke([(35, 25), (42, 22)], 1.2), '#e6c462')
        s.fill(s.stroke([(63, 25), (56, 22)], 1.2), '#e6c462')
        s.part(s.ell(49, 23, 2.4, 2.4), ramp('#c25c70', '#f09ab0', '#ffe0e6'), OUT, base=.7, round_=1)
        s.dots([(49, 23)], '#f4d983')
        for g in (-1, 1):
            s.fill(s.stroke([(49 + g * 14.6, 25.6), (49 + g * 15.6, 32)], .9), '#e6c462')
            s.dots([(49 + g * 15.6, 33), (49 + g * 15.6, 34)], '#f09ab0')
    elif k == 'hai-duoi':
        for g in (-1, 1):
            s.fill(s.stroke([(49 + g * 12.4, 22.6), (49 + g * 15, 28)], 4), OUT)
            s.fill(s.stroke([(49 + g * 12.6, 23), (49 + g * 14.8, 27.6)], 2.2), day)
    elif k == 'sam':  # một bím to vắt qua vai
        for i in range(10):
            a = i / 9
            x, y = 60.6 - 6.4 * min(1, a * 3) + a * 1.4, 47 + a * 34
            s.part(s.ell(x, y, 4.4 - a * 1.2, 2.9), rp, ln, base=ba + .04, round_=1.3, folds=[(s.stroke([(x - 3, y - 1.4), (x, y + .8), (x + 3, y - 1.4)], .9), -.2, 0)])
        s.fill(s.stroke([(53.6, 83), (57.4, 83)], 2.6), day)
        s.part(s.poly([(53.4, 84), (57.6, 84), (58, 89), (55.4, 93, 1), (53, 88)]), rp, ln, base=ba)
    elif k == 'buoc-thap':  # đuôi thấp vắt trước vai
        s.part(s.poly([(57, 47), (64, 48), (62.6, 56), (59, 64), (58.6, 74), (55, 86, 1), (52.6, 74), (53, 62), (55.6, 54)]), rp, ln, base=ba, folds=[(s.stroke([(58.6, 57), (56, 66), (55.4, 80)], 1.2), -.24, .6)])
        s.fill(s.stroke([(55, 54), (62.6, 57)], 2.8), OUT)
        s.fill(s.stroke([(55.4, 54.2), (62.2, 56.8)], 1.4), day)
    elif k == 'bim-nho':
        s.fill(s.stroke([(34, 33), (41, 28.6), (49, 27.4), (57, 28.6), (64, 33)], 3), OUT)
        s.fill(s.stroke([(34.6, 33), (41, 28.6), (49, 27.4), (57, 28.6), (63.4, 33)], 1.4), day)
        s.fill(s.stroke([(43, 22.4), (42, 27)], 1) | s.stroke([(49, 21.4), (49, 26)], 1) | s.stroke([(55, 22.4), (56, 27)], 1), tuple(int(v) for v in rp[0]))
    elif k == 'can-ben':  # cạo hai bên, búi nhỏ trên đỉnh
        s.part(s.poly([(43, 30), (42.4, 22), (49, 19.4), (55.6, 22), (55, 30), (49, 28.6)]), rp, ln, base=ba, folds=[(s.stroke([(46, 21), (46, 29)], .9), -.2, .4), (s.stroke([(52, 21), (52, 29)], .9), -.2, .4)])
        s.part(s.poly([(45.6, 19.6), (44.4, 14.6), (47, 11), (52, 11), (54, 14.6), (52.6, 19.6)]), rp, ln, base=ba)
        s.fill(s.stroke([(45.6, 19.4), (52.6, 19.4)], 2), day)
    elif k == 'dung':  # dựng ngược
        s.part(s.poly([(34, 36), (30, 27, 1), (37, 28), (35, 17, 1), (42.4, 22), (44, 11, 1), (49.6, 19), (56, 10.6, 1), (56.4, 21), (64, 16.4, 1), (61.6, 27), (69, 26.6, 1), (64, 36), (58, 31), (49, 29), (40, 31)]), rp, ln, base=ba,
               folds=[(s.stroke(p, 1.1), -.24, .5) for p in ([(41, 30), (38, 22)], [(47, 28), (45.4, 16)], [(53, 28), (55, 15)], [(58, 30), (62, 21)])])
    elif k == 'xoan':  # xoăn bồng
        m = s.poly([(38, 32), (60, 32), (60, 24), (38, 24)], False)
        for x, y in ((36, 31), (37.6, 24.6), (43, 20.6), (49, 19), (55, 20.6), (60.4, 24.6), (62, 31), (43, 29), (49, 28), (55, 29)):
            m = m | s.ell(x, y, 4.8, 4.6)
        s.part(m, rp, ln, base=ba, round_=2, folds=[(s.ell(x, y, 3.4, 3.4) & ~s.ell(x + .4, y - .8, 2.8, 2.8), -.26, 0) for x, y in ((40, 26), (47, 23), (54, 23), (59, 28), (45, 30), (52, 30))])
    elif k == 'hai-bui':
        for g in (-1, 1):
            s.part(s.ell(49 + g * 13.4, 21.6, 6, 6), rp, ln, base=ba, folds=[(s.stroke([(49 + g * 9.6, 22), (49 + g * 13.4, 18.8), (49 + g * 17, 22)], 1), -.28, .5)])
            s.fill(s.stroke([(49 + g * 9.4, 25.4), (49 + g * 14, 27.4)], 2.2), day)
            s.fill(s.stroke([(49 + g * 14, 27.4), (49 + g * 18, 33), (49 + g * 17.4, 41)], 2.6, 1.6), OUT)
            s.fill(s.stroke([(49 + g * 14, 27.4), (49 + g * 18, 33), (49 + g * 17.4, 40)], 1.2, .8), day)
    elif k == 'duoi-ngua':
        s.part(s.poly([(48, 21), (50, 15), (57, 13.6), (62, 18), (58, 23), (52, 24)]), rp, ln, base=ba)
        s.fill(s.stroke([(50, 22), (55, 21), (58, 23)], 2.4), day)
    elif k == 'roi':
        for g in (-1, 1):
            s.part(s.poly([(49 + g * 4, 21), (49 + g * 9, 17, 1), (49 + g * 10, 22.4), (49 + g * 16, 22, 1), (49 + g * 15, 29), (49 + g * 19, 33, 1), (49 + g * 14, 34), (49 + g * 9, 27)]), rp, ln, base=ba)
    elif k == 'tet':
        s.fill(s.stroke([(34, 33), (41, 29.6), (49, 28.6), (57, 29.6), (64, 33)], 2.8), OUT)
        s.fill(s.stroke([(34.6, 33), (41, 29.6), (49, 28.6), (57, 29.6), (63.4, 33)], 1.2), day)


def cap2(s):
    return s.px[..., 3] > 0


def la(s):
    """Lá và hoa mọc trên tóc Linh tộc."""
    for x, y, a in ((37, 24, 215), (42, 19, 250), (57, 19.6, 292)):
        P = _P(x, y, a)
        s.part(s.poly([(*P(0), 1), P(5, -3.2), (*P(12), 1), P(5, 3.2)]), ramp('#2f6b34', '#4d9348', '#7cbc5e', '#b4e07c'), OUT, base=.6)
        s.fill(s.stroke([P(2), P(9)], .8), '#2f6b34')
    s.part(s.ell(37, 28, 3, 3), ramp('#d08a9a', '#f0b4bc', '#ffe0e0'), '#7a3a4a', base=.7, round_=1)
    s.dots([(37, 28)], '#f4d983')


def net_toc(s, d):
    """Dấu vết của tộc và dấu riêng trên mặt."""
    t = d['toc_nguoi']
    if t == 'ho':
        lg = TOC[d['toc_mau']]
        for g in (-1, 1):
            q = lambda *p: [(49 + g * a, y, 1) for a, y in p]
            s.part(s.poly(q((4.4, 23), (12.6, 7.4), (16, 28))), lg, OUT, base=.6)
            s.part(s.poly(q((7.4, 22.6), (12, 12.6), (13.8, 25))), ramp('#a24a5c', '#d07a86', '#f0a8ac'), None, base=.6)
    elif t == 'ma':
        for g in (-1, 1):
            m = s.stroke([(49 + g * 8, 25), (49 + g * 11, 18), (49 + g * 9.4, 11.6)], 5.4, 1.2)
            s.fill(dilate(m), OUT)
            s.part(m, ramp('#3a1518', '#6a2224', '#a03a34', '#d8705a'), None, base=.6, round_=1.2)
            s.dots([(49 + g * 8, 47), (49 + g * 8, 48), (49 + g * 7, 49), (49 + g * 7, 50)], '#c8302c')
        s.dots([(49, 33), (49, 34), (49, 35), (49, 36)], '#c8302c')
    elif t == 'giao':
        for g in (-1, 1):
            m = s.poly([(49 + g * 11, 40, 1), (49 + g * 22, 34, 1), (49 + g * 19, 41.6), (49 + g * 23, 44.6, 1), (49 + g * 18, 47), (49 + g * 19, 52, 1), (49 + g * 11, 49, 1)], False)
            s.part(m, ramp('#3a7f9a', '#62b0c0', '#9adbd8', '#d2f6ee'), OUT, base=.6)
            for y in (36.6, 44, 49.6):
                s.fill(s.stroke([(49 + g * 12, 44.6), (49 + g * 19, y)], .8), '#3a7f9a')
            s.dots([(49 + g * 8, 47.4), (49 + g * 9, 48.4), (49 + g * 7, 48.4)], '#62b0c0')
    elif t == 'linh':
        la(s)
    if d.get('dac_diem'):
        dac_diem(s, d['dac_diem'], TOC[d['toc_mau']], DA[d.get('da', 'trang')], '#5a3020' if d.get('da') in ('nau', 'ngam', 'sam') else None)
    dau_rieng(s, d.get('dau', ()))


def canh_vu(s, lung=False, ben=(-1, 1), dat=None):
    """Đôi cánh khép. s.vay_canh: góc vẫy (độ); dat: phép dời điểm riêng cho hướng ngang; lung: nhìn từ sau thì gốc cánh sát sống lưng."""
    c, e = math.cos(math.radians(s.vay_canh)), math.sin(math.radians(s.vay_canh))

    def doi(a, y):
        if s.vay_canh:
            a, y = 8 + (a - 8) * c - (y - 60) * e, 60 + (a - 8) * e + (y - 60) * c
        return (a - 5 if lung else a), y
    TREN, DUOI = ramp('#9fb2c8', '#cfdbe7', '#eef3f8', '#ffffff'), ramp('#6385ad', '#8fafce', '#bdd1e4', '#e6eff7')
    for g in ben:
        F = dat or (lambda a, y: (49 + g * a, y))
        P = lambda *p: [(*F(*doi(a, y)), *r) for a, y, *r in p]
        for bo, w, mau, ngon in ((((10, 66, 17, 92), (14, 62, 22, 99), (18, 57, 27, 104), (23, 53, 32, 107), (28, 49, 37, 107), (33, 47, 41, 102), (37, 47, 44, 93)), 7.4, DUOI, '#5476a3'), (((11, 60, 16, 80), (15, 56, 21, 83), (20, 52, 26, 85), (25, 48, 31, 84), (30, 45, 35.6, 80), (35, 44, 40, 74)), 7, TREN, '#bdd1e4')):
            for x0, y0, x1, y1 in bo:
                giua = ((x0 + x1) / 2 + 1.4, (y0 + y1) / 2)
                m = s.stroke(P((x0, y0), giua, (x1, y1)), w, 2.6)
                s.fill(dilate(m), OUT)
                s.part(m, mau, None, base=.62, round_=1.6, folds=[(s.stroke(P((x0, y0 + 6), giua, (x1, y1)), .9), -.18, 0)])
                s.fill(s.stroke(P(((x0 + x1 * 5) / 6, (y0 + y1 * 5) / 6), (x1, y1)), 3, 2), ngon)
        m = s.poly(P((6, 60, 1), (12, 48), (21, 36), (30, 31.6), (37, 35), (40, 44), (37, 54), (29, 57), (20, 63), (10, 70)))
        s.part(m, TREN, OUT, base=.72, round_=2.4, folds=[(s.stroke(P((x - 3, y - 1), (x, y + 3), (x + 4, y + 1)), 1), -.24, 0) for x, y in ((12, 60), (18, 54), (24, 49), (30, 45), (35, 44), (18, 45), (25, 40), (31, 37))])


def sau_nguoi(s, ten, rp, lung=False):
    """Đuôi, cánh vẽ sau lưng, trước cả tóc. rp: màu tóc."""
    TRANG = ramp('#c9b4b8', '#eadde0', '#fffafa')
    if ten == 'duoi-cao':
        for a, ln in ((200, 46), (238, 44), (302, 44), (340, 46)):
            r = math.radians(a)
            c, e = math.cos(r), math.sin(r)
            o = (49 + c * 3, 92)
            m1, m2, t = (o[0] + c * ln * .45, o[1] + e * ln * .45 + 5), (o[0] + c * ln * .82, o[1] + e * ln * .82), (o[0] + c * ln, o[1] + e * ln - 8)
            m = s.stroke([o, m1, m2], 5, 15) | s.stroke([m2, lerp(m2, t, .5), t], 15, 2)
            s.fill(dilate(m), OUT)
            s.part(m, rp, None, base=.5, round_=2.6, folds=[(s.stroke([m1, m2, t], 1.2), -.2, .6)])
            s.part(s.stroke([lerp(m2, t, .1), t], 13, 2) & m, TRANG, None, base=.7, round_=2)
    elif ten == 'duoi-meo':  # một đuôi dài cong
        q = [(52, 94), (68, 98), (77, 88), (74, 74), (80, 64)]
        m = s.stroke(q, 6, 4.4)
        s.fill(dilate(m), OUT)
        s.part(m, rp, None, base=.56, round_=1.6, folds=[(s.stroke([(x - 3, y), (x + 3, y - 1)], 1.6), -.26, .3) for x, y in ((62, 98), (73, 94), (76, 84), (75, 76))])
        s.part(s.stroke([(76, 69), (80, 64)], 4.6), TRANG, None, base=.6, round_=1.2)
    elif ten == 'duoi-rong':
        q = [(50, 84)] * lung + [(48, 94), (30, 104), (17, 97), (16, 82), (22, 74)]
        XANH = ramp('#234a5e', '#38708a', '#5e9cb4', '#94c8d4')
        gai = np.zeros((s.h, s.w), bool)
        for x, y, a in ((36, 105, 100), (27, 105, 115), (18, 100, 140), (12.6, 91, 180), (13, 82, 195)):
            c, e = math.cos(math.radians(a)), math.sin(math.radians(a))
            gai |= s.poly([(x - e * 3, y + c * 3, 1), (x + e * 3, y - c * 3, 1), (x + c * 6, y + e * 6, 1)], False)
        chom = s.poly([(18.6, 80, 1), (14, 70, 1), (20, 72), (23, 62, 1), (26, 72), (32, 70, 1), (25, 80, 1)])
        m = s.stroke(q, 11, 5)
        s.fill(dilate(m | gai | chom), OUT)
        s.part(gai | chom, ramp('#8d7a62', '#dccdb0', '#f3ead4'), None, base=.6, round_=1)
        s.part(m, XANH, None, base=.56, round_=2, folds=[(s.stroke([(x - 2, y - 3), (x, y), (x - 2, y + 3)], 1), -.2, 0) for x, y in ((40, 99), (34, 102), (28, 102), (22, 99))])
    elif ten == 'duoi-soi':  # đuôi sói xù, buông xuống bên hông
        q = [(52, 90), (62, 93), (73, 99), (82, 108), (86, 116)]
        m = s.stroke(q[:4], 5, 15) | s.stroke(q[3:], 14, 2)
        for x, y, a, ln in ((66, 89, -20, 5), (75, 93, -14, 5), (84, 100, 4, 5), (89, 108, 30, 5), (64, 101, 120, 5), (71, 107, 116, 6), (78, 114, 110, 6)):
            c, e = math.cos(math.radians(a)), math.sin(math.radians(a))
            m |= s.poly([(x - e * 3 - c * 3, y + c * 3 - e * 3), (x + c * ln, y + e * ln, 1), (x + e * 3 - c * 3, y - c * 3 - e * 3)], False)
        s.fill(dilate(m), OUT)
        s.part(m, rp, None, base=.5, round_=2.6, folds=[(s.stroke(P, 1.3, .7), a, .5) for P, a in (([(60, 95), (70, 101), (76, 108)], -.24), ([(64, 91), (75, 97), (82, 106)], .2), ([(74, 104), (80, 111), (84, 116)], -.24))])
    elif ten == 'canh-vu':  # đôi cánh khép: lông trắng phía trên, lông dài ngả lam phía dưới
        canh_vu(s, lung)


def duoi(s, d, lung=False, goc=0., dx=0., dy=0.):
    """Đuôi vẫy theo góc (độ); lung: thấy từ sau hoặc ngang thì lật sang bên kia."""
    giu, s.guong = (s.xf, s.ox, s.oy), lung and (d['sau_nguoi'] != 'duoi-rong' or not dx)  # đuôi rồng vốn đã cong về bên trái
    if goc:
        s.xf = (goc, 0, 0, 98 - 52 if s.guong else 52, s._than(49, 90)[1])
    s.ox, s.oy = s.ox + dx, s.oy + dy
    ngoi, s.ngoi = s.ngoi, None  # đuôi không gập theo chân
    sau_nguoi(s, d['sau_nguoi'], TOC[d['toc_mau']], lung)
    (s.xf, s.ox, s.oy), s.guong, s.ngoi = giu, False, ngoi


def dac_diem(s, ten, rp, da, vien_da=None, lung=False):
    """Tai, sừng, vây, lá trên đầu. rp: màu tóc, da: dải màu da; lung: nhìn từ sau nên không thấy lòng tai."""
    G = (-1, 1)
    vien_da = vien_da or VIEN_DA
    P = lambda g, *p: [(49 + g * a, *b) for a, *b in p]

    def sung(cac, mau, vong=()):
        m = np.zeros((s.h, s.w), bool)
        for p, w, w2 in cac:
            m |= s.stroke(p, w, w2)
        s.fill(dilate(m), OUT)
        s.part(m, mau, None, base=.62, round_=1.2, folds=[(v, -.2, 0) for v in vong])
    TIM = ramp('#2c2140', '#4a3a6c', '#6f5a9c', '#a08cc8')
    DO = ramp('#3a1518', '#6a2224', '#a03a34', '#d8705a')
    NAU = ramp('#3a2a20', '#5f4736', '#8a6c50', '#bb9c78')
    SUNG = ramp('#8d7a62', '#b9a688', '#dccdb0', '#f3ead4')
    LAM = ramp('#2f6388', '#4d8cb4', '#7db6d4', '#b2dbe8')
    HONG = ramp('#a24a5c', '#d07a86', '#f0a8ac')
    for g in G:
        q = lambda *p: P(g, *p)
        if ten == 'tai-cao':
            s.part(s.poly(q((4.4, 23, 1), (12.6, 7.4, 1), (16, 28, 1))), rp, OUT, base=.6)
            if not lung:
                s.part(s.poly(q((7.4, 22.6, 1), (12, 12.6, 1), (13.8, 25, 1))), HONG, None, base=.6)
        elif ten == 'tai-meo':
            s.part(s.poly(q((5, 22.6, 1), (13.6, 13, 1), (16.4, 27.6, 1))), rp, OUT, base=.62)
            if not lung:
                s.part(s.poly(q((8, 22.4, 1), (12.8, 16.8, 1), (14.2, 25, 1))), HONG, None, base=.6)
        elif ten == 'tai-soi':  # tai sói cao, lông xám trong tai
            m = s.poly(q((4, 23, 1), (8.6, 14), (15.4, 7.4, 1), (18.4, 17), (17.6, 29, 1), (15, 27, 1)))
            s.part(m, rp, OUT, base=.6)
            if lung:
                continue
            s.part(s.poly(q((8, 22.6, 1), (11.4, 15.6), (14.4, 11.6, 1), (15.8, 18), (15, 25.6, 1))), ramp('#6a605c', '#9c918a', '#cdc4ba'), None, base=.58)
            s.fill(s.stroke(q((9.4, 23), (12.6, 17.6)), 1.4, .7), '#e9e2d8')
        elif ten == 'tai-tho':
            s.part(s.poly(q((3.6, 22), (3, 10), (7, -1), (11.4, 4), (11.6, 14), (10, 23))), ramp('#b9aeb0', '#ddd4d2', '#f5f0ec', '#ffffff'), OUT, base=.66)
            if not lung:
                s.part(s.stroke(q((7, 18), (7.6, 5)), 3.2, 2), HONG, None, base=.66, round_=1)
        elif ten == 'tai-gau':
            s.part(s.ell(49 + g * 12, 20.6, 5.4, 5.4), rp, OUT, base=.62)
            if not lung:
                s.part(s.ell(49 + g * 12, 21.2, 2.8, 2.8), NAU, None, base=.72, round_=1)
        elif ten == 'tai-ho':  # tai hổ: tròn, có đốm trắng
            s.part(s.poly(q((5, 23, 1), (7, 14), (13, 12.6), (17, 20), (16, 28, 1))), ramp('#8a4e14', '#c0732a', '#e89a45', '#f8c883'), OUT, base=.62)
            s.part(s.ell(49 + g * 12, 20, 2.8, 3.2), ramp('#cfc3b4', '#f3ece2'), None, base=.7, round_=1)
            s.fill(s.stroke(q((8, 15), (9, 18)), 1), OUT)
        elif ten == 'tai-nhon':
            m = s.poly(q((10.6, 41, 1), (19.6, 35, 1), (15.6, 45), (11, 48, 1)))
            s.part(m, da, vien_da, base=.62, round_=1.3)
        elif ten == 'tai-vay':
            m = s.poly(q((11, 40, 1), (22, 34, 1), (19, 41.6), (23, 44.6, 1), (18, 47), (19, 52, 1), (11, 49, 1)), False)
            s.part(m, ramp('#3a7f9a', '#62b0c0', '#9adbd8', '#d2f6ee'), OUT, base=.6)
            for y in (36.6, 44, 49.6):
                s.fill(s.stroke(q((12, 44.6), (19, y)), .8), '#3a7f9a')
        elif ten == 'tai-vu':  # chùm lông vũ sau tai
            for a, ln in ((-52, 13), (-26, 14), (2, 11)):
                r = math.radians(a)
                b = (12.4 + math.cos(r) * ln, 42 + math.sin(r) * ln)
                m = s.stroke(q((12.4, 42), ((12.4 + b[0]) / 2, (42 + b[1]) / 2), b), 3.6, 1.6)
                s.fill(dilate(m), OUT)
                s.part(m, ramp('#9db4c8', '#cfdde8', '#f3f7fa', '#ffffff'), None, base=.66, round_=1)
                s.fill(s.stroke(q((12.4 + (b[0] - 12.4) * .7, 42 + (b[1] - 42) * .7), b), 1.8, 1), '#5b8fc0')
        elif ten == 'cai-vu':  # lông vũ cài hai bên tóc, bên phải hình dài hơn
            for x, y, a, ln in ((11.4, 28, -100, 10), (13, 29.4, -72, 14), (14.4, 32, -42, 10.6)) if g > 0 else ((12.4, 29.6, -86, 7.4), (14, 32, -50, 8)):
                r = math.radians(a)
                b = (x + math.cos(r) * ln, y + math.sin(r) * ln)
                m = s.stroke(q((x, y), ((x + b[0]) / 2, (y + b[1]) / 2), b), 3.8, 1.4)
                s.fill(dilate(m), OUT)
                s.part(m, ramp('#9db4c8', '#cfdde8', '#f3f7fa', '#ffffff'), None, base=.68, round_=1)
                s.fill(s.stroke(q((x + (b[0] - x) * .6, y + (b[1] - y) * .6), b), 2.2, 1), '#5b83b8')
        elif ten == 'sung-ma':
            sung([(q((8, 25), (11, 18), (9.4, 11.6)), 5.4, 1.2)], DO)
        elif ten == 'sung-cong':  # sừng dài uốn ra ngoài
            sung([(q((8, 25), (15, 20.6), (20, 12), (17, 3)), 5.4, 1)], TIM, [s.stroke(q(a, b), .8) for a, b in (((9, 19), (13, 26)), ((14, 15), (19, 21)), ((17, 10), (23, 13)))])
        elif ten == 'sung-cuu':  # sừng cừu cuộn
            sung([(q((8, 23), (15, 18.6), (20.4, 23.6), (18.6, 31), (13.6, 30), (14.4, 25.6)), 5.4, 1.6)], NAU, [s.stroke(q(a, b), .8) for a, b in (((12, 16), (12.6, 23)), ((17, 17), (15.6, 22)), ((22.4, 24), (17.6, 25)), ((20, 32), (17, 28)))])
        elif ten == 'sung-rong':  # gạc rồng nhiều nhánh
            sung([(q((6.4, 27), (9.4, 20.5), (14.4, 15.4)), 4.4, 3.2), (q((14.4, 15.4), (17.4, 9.4), (15.4, 1.6)), 3, 1), (q((13.4, 16.4), (18.6, 14.6), (22.4, 9.6)), 2.4, 1), (q((8, 24), (14.4, 24.4), (20, 20.6)), 2.2, 1)], SUNG)
            s.part(s.stroke(q((17, 10.6), (16.8, 6), (15.4, 1.6)), 2.8, 1.2) | s.stroke(q((19.6, 13.4), (22.4, 9.6)), 2.2, 1), LAM, None, base=.62, round_=1.1)
        elif ten == 'sung-giao':  # giao long: sừng thẳng vuốt ra sau
            sung([(q((7, 25), (10.4, 16), (15.6, 8.6)), 4.6, 1)], LAM, [s.stroke(q((6.6, 21), (11.6, 22)), .8), s.stroke(q((8, 16), (13, 17.6)), .8)])
    import ba_toc
    if ten == 'long-chim':  # lông chim và băng da
        s.part(s.stroke([(35.4, 31), (42, 27), (49, 25.6), (56, 27), (62.6, 31)], 2.2), ba_toc.DA_NAU, OUT, base=.6)
        for g in G:
            ba_toc.long_chim(s, 49 + g * 14, 33, 90 - g * 42, 11)
            ba_toc.long_chim(s, 49 + g * 13.4, 35, 90 - g * 18, 10)
    elif ten == 'tram-xuong':
        b = s.stroke([(38, 18.6), (60, 16)], 1.8)
        for x, y in ((37.4, 17.6), (37.8, 20), (60.6, 14.8), (60.8, 17.2)):
            b = b | s.ell(x, y, 1.6, 1.4)
        s.fill(dilate(b), OUT)
        s.part(b, ba_toc.XUONG, None, base=.72, round_=1)
    elif ten == 'tram-da':  # trâm đá hai đầu tròn
        s.fill(s.stroke([(35.6, 17.6), (62.4, 15)], 2.8), OUT)
        s.fill(s.stroke([(36, 17.6), (62, 15)], 1.1), '#b2c8b8')
        for x, y in ((35.6, 17), (62.8, 14)):
            m = s.ell(x, y, 2.3, 2.3)
            s.fill(dilate(m), OUT)
            s.part(m, ba_toc.DA_XANH, None, base=.66, round_=1)
    elif ten == 'la-hoa':
        la(s)
    elif ten == 'mot-sung':  # một sừng giữa trán
        sung([([(49, 30), (49.6, 21), (49, 10.6)], 5, 1)], SUNG, [s.stroke([(46, 27), (52, 25)], .8), s.stroke([(46.6, 22), (52, 20)], .8), s.stroke([(47, 17), (51, 15.4)], .8)])
    elif ten == 'hoa-sen':  # hoa sen cài bên tóc
        for a in (200, 235, 270, 305, 340):
            r = math.radians(a)
            x, y = 62.4, 27
            s.part(s.poly([(x, y, 1), (x + math.cos(r - .4) * 5, y + math.sin(r - .4) * 5), (x + math.cos(r) * 9, y + math.sin(r) * 9, 1), (x + math.cos(r + .4) * 5, y + math.sin(r + .4) * 5)]), ramp('#c96a88', '#f0a5b8', '#ffdbe2', '#ffffff'), OUT, base=.62, round_=1.2)
        s.part(s.ell(62.4, 27.6, 2.4, 1.8), ramp('#a87a2e', '#f4d983'), OUT, base=.7)


def dau_rieng(s, dau):
    G = (-1, 1)
    for ten, mau in (('phan-do', '#d2524e'), ('phan-tim', '#8f62b8')):
        if ten in dau:  # phấn quanh đuôi mắt
            for g in G:
                s.fill(s.stroke([(49 + g * 9, 41.6), (49 + g * 10.4, 40.4)], 1.6), mau)
                s.dots([(49 + g * 9.6, 43), (49 + g * 4, 47.6), (49 + g * 7, 47.8)], mau)
    if 'chu-sa' in dau:  # một chấm đỏ giữa trán
        s.fill(s.ell(49, 35, 1.2, 1.2), '#c8302c')
    if 'hoa-dien' in dau:  # hoa vẽ giữa trán
        s.fill(s.ell(49, 32.6, 1, 1.4) | s.ell(46.8, 34.8, 1.3, 1) | s.ell(51.2, 34.8, 1.3, 1) | s.ell(49, 37, 1, 1.2), '#d8344a')
        s.dots([(49, 34.8)], '#f4d983')
    if 'son-mat' in dau:  # kẻ đen dài xuống má
        for g in G:
            s.fill(s.stroke([(49 + g * 6, 47.4), (49 + g * 6, 52)], 1), '#2b2428')
    if 'vay-ma' in dau:
        for g in G:
            s.dots([(49 + g * a, b) for a, b in ((10, 46.6), (9, 48), (8, 49.4), (10, 44.8))], '#6fa9c6')
            s.dots([(49 + g * a, b) for a, b in ((9, 46.8), (8, 48.2))], '#9cc9dc')
    if 'xam-vu' in dau:
        for g in G:
            s.fill(s.stroke([(49 + g * 10, 45), (49 + g * 5.6, 47.4)], 1) | s.stroke([(49 + g * 9.6, 48), (49 + g * 6, 50)], 1) | s.stroke([(49 + g * 7.4, 34), (49 + g * 6, 38)], 1), '#a5382c')
        s.fill(s.stroke([(49, 33), (49, 37)], 1), '#a5382c')
    if 'xam-ma' in dau:  # vân đỏ ma tộc
        for g in G:
            s.dots([(49 + g * 8, 47), (49 + g * 8, 48), (49 + g * 7, 49), (49 + g * 7, 50)], '#c8302c')
        s.dots([(49, 33), (49, 34), (49, 35), (49, 36)], '#c8302c')
    if 'van-da' in dau:  # vân đá Cự nhân
        s.fill(s.stroke([(53, 32), (54.6, 34.6), (54, 38), (56, 41)], .8) | s.stroke([(40, 45), (43, 47.4), (43.4, 51)], .8) | s.stroke([(43, 47.4), (45, 48)], .8), '#9a6a50')
    if 'vet-lua' in dau:  # vệt lửa một bên má
        s.fill(s.poly([(38.6, 52, 1), (38.4, 45, 1), (40.4, 47.6), (41, 42.6, 1), (43, 47), (45, 45.6, 1), (44, 51), (41.6, 53, 1)]), '#c9502c')
        s.dots([(41, 49), (42, 50), (41, 51)], '#f0a04a')
    if 'ma-hong' in dau:
        for g in (-1, 1):
            s.dots([(49 + g * 6, 48.8), (49 + g * 7, 48.8), (49 + g * 8, 48.4)], '#ee9a90')
    if 'van-tran' in dau:  # vân nhỏ giữa trán
        s.fill(s.poly([(49, 31.4, 1), (50.9, 34, 1), (49, 37, 1), (47.1, 34, 1)]), '#5a8fc0')
    if 'seo-mat' in dau:
        s.fill(s.stroke([(56.6, 36), (55, 41), (54.4, 49.6)], 1), '#a8483c')
    if 'seo-ma' in dau:
        s.fill(s.stroke([(40.6, 46), (45, 49.4)], 1), '#a8483c')
    if 'tan-nhang' in dau:
        s.dots([(42, 47.8), (44, 48.8), (54, 48.8), (56, 47.8), (47, 47.4), (51, 47.4)], '#c98a66')
    if 'not-ruoi' in dau:
        s.dots([(53, 52)], '#4a2a24')
    if 'le-ruoi' in dau:
        s.dots([(57, 48.6)], '#4a2a24')
    if 'dien' in dau:
        s.dots([(49, 34), (49, 35), (49, 36), (48, 35), (50, 35)], '#d8344a')
    if 'nhọ' in dau:
        s.fill(s.stroke([(41, 47), (44, 48)], 1.4), '#6a4a3c')
    if 'bang-tran' in dau:
        s.fill(s.stroke([(34.4, 34), (42, 32), (49, 31.4), (56, 32), (63.6, 34)], 4), OUT)
        s.fill(s.stroke([(34.8, 34), (42, 32), (49, 31.4), (56, 32), (63.2, 34)], 2.2), '#d2621e')
    if 'khan-che' in dau:  # khăn che nửa mặt
        m = s.poly([(37, 46, 1), (49, 47.6), (61, 46, 1), (60, 53), (55, 58), (49, 60.6), (43, 58), (38, 53)])
        s.part(m, ramp('#4c1620', '#6e2230', '#923444', '#b04c58'), OUT, base=.6, folds=[(s.stroke([(41, 50), (49, 53), (57, 50)], 1.1), -.24, .6), (s.stroke([(43, 55), (49, 57), (55, 55)], 1), -.2, .5)])


# ---------- thân ----------
def quy_goi(s, C, G, sau):
    """Quỳ hai gối (thân đã hạ xuống nhờ xf): nhìn trước thấy gối đẩy vạt áo, nhìn sau thấy đế giày."""
    for x in (42.4, 55.6):
        if sau:
            s.part(s.ell(x, 104.4, 5, 3.4), G, OUT, base=.42, round_=1.6)
            s.fill(s.stroke([(x - 2.6, 105), (x + 2.6, 105)], 1.2), '#1e1a20')
        else:
            s.part(s.ell(49 + (x - 49) * 1.12, 97, 6.6, 5), C, OUT, base=.66, round_=2.4)


def quy_ngang(s, C, G, b, L):
    """Quỳ nhìn ngang: gối phía trước, cẳng chân duỗi ra sau sát đất."""
    for x, tt in ((4, .42), (0, .58)):
        m = s.poly([(43 + x, 84 + b, 1), (55 + x, 84 + b, 1), (59 + x, 97), (57 + x, 104, 1), (38 + x, 104.6, 1), (38 + x, 98.6), (46 + x, 97)])
        s.part(m, C, OUT, base=tt)
        s.part(s.poly([(41 + x, 98, 1), (41 + x, 104.6, 1), (31 + x, 105), (28.6 + x, 101.6), (31 + x, 98.4)]), G, OUT, base=tt, round_=1.8)


def ong(s, x0, x1, C, G, sole, y1=104, feet=(0, 0, 0, 0)):
    """Quần và ủng cho áo ngắn."""
    for g, bx, dy in ((-1, x0 + feet[0], feet[1]), (1, x1 + feet[2], feet[3])):
        hx = 49 + g * 5.4
        s.part(s.poly([(hx - 5.6, 84, 1), (hx + 5.6, 84, 1), (bx + 5.4, 108 + dy), (bx - 5.4, 108 + dy)]), C, OUT, base=.5, folds=[(s.stroke([(hx, 92), (bx + 1, 105 + dy)], 1.2), -.2, .6)])
        s.part(s.poly([(a, b + dy, *c) for a, b, *c in ((bx - 4.8, y1, 1), (bx + 4.8, y1, 1), (bx + 4.8, 113), (bx + 5.8, 117.6), (bx + 4, 119.8), (bx - 4, 119.8), (bx - 5.8, 117.6), (bx - 4.8, 113))]), G, OUT, base=.55)
        s.fill(s.stroke([(bx - 4, 118.8 + dy), (bx + 4, 118.8 + dy)], 1.1), sole)
        s.fill(s.stroke([(bx - 4.2, y1 + 2 + dy), (bx + 4.2, y1 + 2 + dy)], 1.2), sole)


KY = .7  # một px ra trước mặt đổi thành 0,7 px dọc màn hình


def ve(d, sau=False, q=None):
    """Mặt trước hoặc lưng. q: tư thế như trong dongtac_huong (tay, phu, vk theo hệ của người); None là dáng đứng làm mẫu."""
    if d['ao'] in ('long', 'vu', 'cu'):  # áo Long tộc, Vu tộc, Cự nhân vẽ riêng
        import ba_toc
        return ba_toc.ve_dong(d, sau, q)
    s = Hinh(W, H, OX, OY)
    s.co = d.get('dang') or THAN[d['gioi'], d['tuoi']]  # dang: tỉ lệ người riêng của NPC
    p = q or {}
    s.xf, s.bob, s.lean, s.sway, s.hem = p.get('xf', nv.NO), p.get('bob', 0), p.get('lean', 0), p.get('sway', 0), p.get('hem', 0)
    s.vay_canh, s.quy, s.ngoi = p.get('canh', 0), p.get('quy'), p.get('ngoi')
    if p.get('cui'):  # cúi đầu
        s.co = (*s.co[:4], s.co[4] + p['cui'])
    feet, ben = p.get('feet', (0, 0, 0, 0)), 1 if sau else -1
    s.chan = feet
    if p.get('blink'):
        d = d | dict(mat_kieu='nhay')
    nu = d['gioi'] == 'nu'
    C, T, U, G = P5[d['phai']]
    da = DA[d.get('da', 'trang')]
    kieu, Ct, ro_tay = d['ao'], d.get('mau_tay', C), d.get('tay_tran')
    tay, phu = d.get('tay', (-15, 80)), d.get('phu', (15, 80))
    vk, vk2, v0, v1 = d.get('vk'), d.get('vk2'), 0, 0
    if q:
        import nhanvat_huong as nh
        vu = VU[d['vu_khi']] if p.get('vk') else None  # tay không thì không vẽ vũ khí
        cho = lambda h3, chinh: nh.loe(sau, h3, p['vk'][0] if chinh and vu else 0)
        dat = lambda h3, g: (g * h3[0], 80 - h3[2] + h3[1] * KY * (-1 if sau else 1))
        t3, p3 = cho(p['tay'], True), cho(p['phu'], False)
        tay, phu, v0, v1 = dat(t3, ben), dat(p3, -ben), t3[1], p3[1]
        s.lat = -1 if sau else 1
        vk = vk2 = None
        if vu:
            nc = nh.ngang_len(sau, t3, p['vk'])
            goc, co_k = nh.huong_vk(sau, *nc)
            vk = (lambda s, x, y: (vu(s, x, y, goc, co_k, nc[1]), ghi_mui(s, d, x, y, goc, co_k)),)

    def canh(h, trai, vu_khi):
        x, y = 49 + h[0], h[1]
        if vu_khi:
            s.neo = (x, y)
            vu_khi[0](s, x, y, *vu_khi[1:])
            s.neo = None
        s.guong = not trai
        q = (x, y) if trai else (98 - x, y)
        sh = (39.4, 59)
        dd = max(0, 1 - math.hypot(q[0] - sh[0], q[1] - sh[1]) / 34)
        el = lerp(sh, q, .5)
        el = (el[0] - 3 - 7 * dd, el[1] + 2 + 3 * dd)
        k = math.hypot(q[0] - el[0], q[1] - el[1]) or 1
        w = (q[0] - (q[0] - el[0]) / k * 2.6, q[1] - (q[1] - el[1]) / k * 2.6)
        if kieu == 'vo' and ro_tay or (kieu == 'ca-sa' and trai != sau and not nu):  # tay trần
            to = 5.6 if d['gioi'] == 'nam' else 4.6
            m = s.stroke([sh, el], to * 2, to * 1.7) | s.stroke([el, w], to * 1.7, to * 1.3)
            s.part(m, da, OUT, base=.6, round_=2.2)
            s.part(s.stroke([lerp(el, w, .55), w], to * 1.7, to * 1.5), G, OUT, base=.6, round_=1.6)
        elif kieu == 'ca-sa' and trai != sau:  # nữ mặc áo lót kem dưới cà sa
            sleeve(s, sh, el, w, 4.8, 5.4, 5.6, U, OUT, T, 3)
        elif kieu == 'vo' and not d.get('tay_xan') and not d.get('tay_gon'):
            sleeve(s, sh, el, w, 4.8, 4.6, 3.8, Ct, OUT, G, 0)
        elif d.get('tay_xan'):  # tay áo xắn tới khuỷu, để lộ cẳng tay
            g = lerp(el, w, .06)
            m = s.stroke([el, (x if trai else 98 - x, y)], 8, 6)
            s.part(m, da, OUT, base=.6, round_=2)
            sleeve(s, sh, lerp(sh, g, .55), g, 4.8, 5.4, 5.6, Ct, OUT, None, 0)
            s.part(s.stroke([lerp(sh, el, .88), lerp(el, w, .02)], 10.4, 9.6), d.get('mep_tay', T), OUT, base=.66, round_=1.6)
        elif d.get('tay_gon'):  # áo dài tay gọn, có giáp cổ tay
            sleeve(s, sh, el, w, 4.8, 5.4, 4.2, Ct, OUT, None, 0)
            s.part(s.stroke([lerp(el, w, .4), w], 8.4, 7), d.get('bao_tay', G), OUT, base=.62, round_=1.6)
        else:
            sleeve(s, sh, el, w, 4.8, 5.8, d.get('tay_rong') or (6.8 if kieu != 'vay' else 7.4), Ct, OUT, d.get('mep_tay', T), 3 if kieu != 'vay' else 5)
        s.guong = False
        s.part(s.ell(x, y, 3.3, 3.3), da, OUT, base=.7, round_=1.4)

    hai = [(phu, not (ben < 0), vk2, v1), (tay, ben < 0, vk, v0)]
    hai.sort(key=lambda h: -h[3] if sau else h[3])
    khuat = lambda h: h[3] > 5 if sau else h[3] < -9
    for h in hai:
        if q and khuat(h):
            canh(*h[:3])

    if d.get('sau_nguoi') and not sau:
        duoi(s, d, False, p.get('canh', 0) if d['sau_nguoi'] != 'canh-vu' else 0)
    if d['toc_nguoi'] == 'ho':  # hai đuôi cáo cùng màu tóc
        for a, ln in ((200, 46), (238, 44), (302, 44), (340, 46)):
            r = math.radians(a)
            c, e = math.cos(r), math.sin(r)
            o = (49 + c * 3, 92)
            m1, m2, t = (o[0] + c * ln * .45, o[1] + e * ln * .45 + 5), (o[0] + c * ln * .82, o[1] + e * ln * .82), (o[0] + c * ln, o[1] + e * ln - 8)
            m = s.stroke([o, m1, m2], 5, 15) | s.stroke([m2, lerp(m2, t, .5), t], 15, 2)
            s.fill(dilate(m), OUT)
            s.part(m, TOC[d['toc_mau']], None, base=.5, round_=2.6, folds=[(s.stroke([m1, m2, t], 1.2), -.2, .6)])
            s.part(s.stroke([lerp(m2, t, .1), t], 13, 2) & m, ramp('#c9b4b8', '#eadde0', '#fffafa'), None, base=.7, round_=2)
    if not sau:
        s.dau = s.toc = True
        toc_sau(s, d)
        s.dau = s.toc = False
    mau = d['phai'] in ao_phai.MAU  # áo vẽ theo ảnh
    if mau and not sau:
        ao_phai.sau_chan(s, d)
    # giày
    if p.get('quy') and (kieu == 'vo'):
        if sau:
            quy_goi(s, d.get('quan', U), G, True)
    elif kieu == 'vo':
        ong(s, 41 if d.get('dung_rong') else 43, 57 if d.get('dung_rong') else 55, d.get('quan', U if d['phai'] != 'khi-tong' else SLATE), G, d.get('de', '#1e1a20'), feet=feet)
    else:
        for x, y in ((43 + feet[0], feet[1]), (55 + feet[2], feet[3])):
            s.part(s.poly([(x - 4, 105, 1), (x + 4, 105, 1), (x + 4.8, 115 + y), (x + 5, 118 + y), (x + 3.4, 119.6 + y), (x - 3.4, 119.6 + y), (x - 5, 118 + y), (x - 4.8, 115 + y)]), G, OUT, base=.6 if not sau else .5)
    # váy áo
    s.vay = True
    if mau and sau:
        ao_phai.sau_chan(s, d, True)
    eo = 74 if kieu != 'vay' else 66
    if kieu == 'vo':
        if d.get('vat_dai') or mau and sau:  # vạt liền tới gối
            m = s.poly([(40.6, 74, 1), (57.4, 74, 1), (61, 88), (63, 101, 1), (56, 102.6), (49, 103), (42, 102.6), (35, 101, 1), (37, 88)])
            vien = ([(33, 99.6), (49, 101.6), (65, 99.6)],)
        else:
            m = s.poly([(40.6, 74, 1), (57.4, 74, 1), (61, 86), (63.4, 97, 1), (57, 99), (51.6, 97.4, 1), (49, 90), (46.4, 97.4, 1), (41, 99), (34.6, 97, 1), (37, 86)])
            vien = [(33, 95.4), (41, 97), (47, 95.4)], [(51, 95.4), (57, 97), (65, 95.4)]
        fx = (42.6, 55.4)
        y2 = 97
    elif kieu == 'vay':
        m = s.poly([(42, 66, 1), (56, 66, 1), (60, 82), (65.4, 100), (67.6, 112, 1), (58, 114), (49, 114.6), (40, 114), (30.4, 112, 1), (32.6, 100), (38, 82)])
        vien = ([(29, 110), (49, 112.6), (69, 110)],)
        fx = (39, 45, 53, 59)
        y2 = 111
    else:
        m = s.poly([(41, 74, 1), (57, 74, 1), (60.5, 88), (64, 101), (65.4, 112, 1), (57, 113.6), (49, 114), (41, 113.6), (32.6, 112, 1), (34, 101), (37.5, 88)])
        vien = ([(31, 110), (49, 112.4), (67, 110)],)
        fx = (39.4, 58.6)
        y2 = 111
    if d.get('rach'):  # gấu áo rách
        for x in (35.4, 40.6, 45.6, 52.4, 57.4, 62.6):
            m = m & ~s.poly([(x - 1.7, y2 + 5), (x + 1.7, y2 + 5), (x, y2 - 3.6 + x * 7 % 3)], False)
        vien = ()
    fd = [(s.stroke([(49 + (x - 49) * .5, eo + 6), (49 + (x - 49) * .8, (eo + y2) / 2 + 3), (x, y2)], 1, 2.2), -.24, .7) for x in fx]
    fd += [(s.stroke([(49 + (x - 49) * .3, eo + 8), (49 + (x - 49) * .55, (eo + y2) / 2 + 3), (49 + (x - 49) * .7, y2)], 1.3, 2.2), .13, 1) for x in fx]
    s.part(m, C if kieu != 'vay' else U, OUT, base=.6, folds=fd)
    ins = erode(m)
    if kieu == 'dai' and not sau and not d.get('ta_lien'):
        o = s.poly([(47, 78, 1), (51, 78, 1), (54.6, 96), (57.4, 115, 1), (40.6, 115, 1), (43.4, 96)]) & ins if not nu else s.poly([(48, 78, 1), (51, 78, 1), (58, 96), (62, 115, 1), (47, 115, 1), (47, 96)]) & ins
        s.part(o, d.get('mau_ta', U), None, base=.66)
        for a, bx, e in (((47, 78), 43.4, 40.8), ((51, 78), 54.6, 57.2)) if not nu else (((48, 78), 47, 47), ((51, 78), 58, 62)):
            s.part(s.stroke([a, (bx, 96), (e, 114)], 2.2) & ins, T, None, base=.55)
    if kieu == 'vay' and sau:  # nhìn từ lưng thì áo lụa ngoài phủ kín
        s.part(ins, C, None, base=.6, folds=fd)
    if kieu == 'vay' and not sau:  # vạt lụa phủ ngoài váy
        for g in (-1, 1):
            q = s.poly([(49 + g * 3, 66, 1), (49 + g * 8, 66, 1), (49 + g * 12, 84), (49 + g * 18, 108, 1), (49 + g * 10, 111, 1), (49 + g * 6, 86)]) & ins
            s.part(q, C, None, base=.62, folds=[(s.stroke([(49 + g * 6, 70), (49 + g * 10, 90), (49 + g * 14, 108)], 1.1), -.22, .6)])
            s.fill(s.stroke([(49 + g * 3, 67), (49 + g * 6, 86), (49 + g * 10, 111)], .9) & ins, tuple(int(v) for v in T[1]))
    if kieu != 'ca-sa':
        for v in vien:
            s.part(s.stroke(v, 3) & ins, T, None, base=.6)
    s.fill(m & ~ins, OUT)
    if mau and sau:
        (ao_huong if d['phai'] in ao_huong.LUNG else ao_phai).lung_vay(s, d, ins, T)
    else:
        hoa_van(s, d, ins, T)
    s.vay = False
    if p.get('quy') and not sau:
        quy_goi(s, C, G, False)
    if s.ngoi == 'xuong':  # hai đầu gối nhô về phía người xem
        for x in (41, 57):
            s.part(s.ell(x, 96, 6.6, 4.8), C if kieu != 'vo' else d.get('quan', U), OUT, base=.68, round_=2.4)
    # thân
    if nu:
        th = s.poly([(43, 53), (49, 52.4), (55, 53), (60.4, 56.4), (60.6, 64), (56.4, 76, 1), (41.6, 76, 1), (37.4, 64), (37.6, 56.4)])
        fd = [(s.stroke([(41, 65.4), (45, 66.6), (48, 65)], 1.1), -.2, .6), (s.stroke([(57, 65.4), (53, 66.6), (50, 65)], 1.1), -.2, .6)]
    else:
        th = s.poly([(43, 53), (49, 52.4), (55, 53), (61, 56.4), (62, 63), (58.6, 76, 1), (39.4, 76, 1), (36, 63), (37, 56.4)])
        fd = [(s.stroke([(42, 66), (45, 73)], 1.3), -.2, .7), (s.stroke([(56, 66), (53, 73)], 1.3), -.2, .7)]
    s.part(th, C if mau and sau else d.get('mau_than', C), OUT, base=.62, folds=fd)
    if not sau:
        s.part(s.poly([(44.6, 47), (53.4, 47), (53.4, 54), (49, 59.6), (44.6, 54)]), da[:3], None, base=.38)
    if sau:
        s.part(s.stroke([(49, 58), (49, 73)], 1.2) & th, C[:3], None, base=.5)
        s.part(s.stroke([(42, 53.6), (49, 55.6), (56, 53.6)], 3.2) & th, T, None, base=.6)
    elif kieu == 'ca-sa':  # cà sa vắt chéo, hở vai phải
        v = s.poly([(35, 54), (45, 51), (58, 72), (58, 78), (36, 78)]) & th
        s.part(v, U if nu else da, None, base=.62, round_=3, folds=[(s.stroke([(38, 63), (43, 66), (48, 64)], 1.2), -.28, .6)])
        v2 = s.poly([(50, 51), (63, 54), (63, 78, 1), (38, 78, 1), (42, 70), (47, 60)]) & th
        s.part(v2, C, None, base=.62, folds=[(s.stroke([(54, 56), (48, 66), (42, 76)], 1.3), -.24, .7), (s.stroke([(59, 58), (54, 68), (50, 77)], 1.3), -.22, .7)])
        s.part(s.stroke([(50.4, 52), (46.4, 61), (39, 73)], 3) & th, T, None, base=.6)
    elif d.get('co') == 'tron':
        ao_phai.co_tron(s, d, th)
    else:
        for q, c, w in (([(44.4, 52.4), (46.6, 57), (49, 61)], U, 2.6), ([(53.6, 52.4), (50, 58.4), (47, 63)], U, 2.6), ([(42.4, 52.6), (44.6, 58), (47.4, 63)], d.get('mau_co', T), 3.2), ([(55.6, 52.6), (51, 60.6), (43, 74)], d.get('mau_co', T), 3.4)):
            s.part(s.stroke(q, w) & th, c, None, base=.68)
    s.fill(th & ~erode(th), OUT)
    if d.get('vai_giap'):
        for g in (-1, 1):
            q = lambda *p: [(49 + g * a, y, *r) for a, y, *r in p]
            s.part(s.poly(q((6, 55), (11, 52.4), (17, 55), (19, 61, 1), (15, 60.6), (13.6, 64, 1), (9.6, 61))), ramp('#1b1a24', '#2b2a36', '#403e4c', '#595666'), OUT, base=.6)
            s.fill(s.stroke(q((8, 57), (12.4, 55.6), (16.4, 58)), .9), '#8a8698')
    # đai
    D = d.get('dai', G)
    if kieu == 'vay':
        s.part(s.poly([(41, 63), (57, 63), (57, 69), (41, 69)], False), T, OUT, base=.6)
        for g in (-1, 1):
            s.part(s.poly([(49 + g * 1, 69), (49 + g * 3.6, 69), (49 + g * 5, 92), (49 + g * 1.4, 93)], False), T, OUT, base=.55)
        s.part(s.ell(46.4, 68, 3, 2.2) | s.ell(51.6, 68, 3, 2.2), T, OUT, base=.75, round_=1.2)
    else:
        s.part(s.poly([(40, 72.6), (58, 72.6), (58.4, 79), (39.6, 79)], False), D, OUT, base=.55)
        s.vay = True
        for x0, ln in ((47.4, 14), (50.6, 11)) if not d.get('khong_that') else ():
            s.part(s.poly([(x0 - 1.6, 78.4), (x0 + 1.6, 78.4), (x0 + 2, 78 + ln), (x0 - 1.4, 79 + ln)], False), T, OUT, base=.55)
        s.vay = False
        if sau:
            s.part(s.ell(49, 76, 3.4, 2.8), D, OUT, base=.75, round_=1.4)
    s.guong = sau
    if mau and sau:
        (ao_huong if d['phai'] in ao_huong.LUNG else ao_phai).lung_phu_kien(s, d)
    elif sau and set(d.get('phu_kien', ())) & {'trang-hat', 'tap-de'}:
        ao_huong.lung_do_deo(s, d)
    else:
        phu_kien(s, d)
    s.guong = False

    if mau and (q or not sau):  # áo có món phủ vai: tay, rồi món phủ, rồi mới tới đầu
        for h in hai:
            if not khuat(h):
                canh(*h[:3])
        ao_phai.vai_ngoai(s, d, sau)
        if sau and d.get('sau_nguoi'):  # nhìn từ lưng thì cánh nằm ngoài cùng, chỉ tóc đè lên
            if d['sau_nguoi'] == 'canh-vu':
                sau_nguoi(s, 'canh-vu', None, True)
            else:
                duoi(s, d, True, -p.get('canh', 0))
        dau_day_du(s, d, sau)
    elif q:
        if not sau:
            dau_day_du(s, d, sau)
        for h in hai:
            if not khuat(h):
                canh(*h[:3])
        if sau:
            dau_day_du(s, d, sau)
    else:
        for h, trai, v in ((phu, False, vk2), (tay, True, vk)):
            canh(h, trai, v)
        dau_day_du(s, d, sau)
        for h, trai, v in ((phu, False, vk2), (tay, True, vk)):
            if d.get('tay_truoc') == ('trai' if trai else 'phai'):  # tay giơ trước mặt thì vẽ lại sau cùng
                canh(h, trai, v)
    s.outline(OUT)
    return s


def dau_day_du(s, d, sau):
    """Cả đầu: mặt, tóc, tai, sừng, đồ cài."""
    s.dau = True
    if sau:
        dd = d.get('dac_diem') or ''
        goc = dd.startswith(('sung-', 'tai-', 'mot-'))  # tai, sừng mọc phía trước nên tóc sau đầu che chân
        for truoc in (True, False):
            if dd and truoc == goc:
                s.guong = True
                dac_diem(s, dd, TOC[d['toc_mau']], DA[d.get('da', 'trang')], None, True)
                s.guong = False
            if truoc:
                dau_sau(s, d)
                buoc_sau(s, d.get('dau') or ())
                ao_phai.rieng('lung_dau', s, d)
    else:
        mat(s, d)
        s.toc = True
        rau(s, d)
        s.toc = False
        toc_truoc(s, d)
        net_toc(s, d)
        ao_phai.tren_dau(s, d)
        if d['may'] == 'bac-dai':
            for g in (-1, 1):
                s.fill(s.stroke([(49 + g * 3, 39), (49 + g * 7.4, 38.2), (49 + g * 10.4, 41), (49 + g * 11, 47)], 2, 1), '#fbf8f2')
    s.dau = False


def buoc_sau(s, dau):
    """Dây băng trán, dây khăn che mặt vòng ra sau đầu, buộc ở giữa."""
    for ten, y, mau in (('bang-tran', 35, '#d2621e'), ('khan-che', 45, '#923444')):
        if ten in dau:
            for w, c in ((3.8, OUT), (2, mau)):
                s.fill(s.stroke([(33.4, y), (42, y + 2), (49, y + 2.6), (56, y + 2), (64.6, y)], w) | s.stroke([(49, y + 3), (46, y + 11)], w) | s.stroke([(49, y + 3), (52.4, y + 9)], w), c)


def dau_sau(s, d):
    """Đầu nhìn từ sau lưng."""
    k, rp, ln = d['toc'], TOC[d['toc_mau']], '#5b5058' if d['toc_mau'] == 'bac' else OUT
    da, ba = DA[d.get('da', 'trang')], .64 if d['toc_mau'] in ('bac', 'muoi') else .52
    s.part(s.poly([(44.6, 46), (53.4, 46), (53.6, 56), (44.4, 56)]), da[:3], None, base=.36)
    for x in (34.6, 63.4):
        s.part(s.ell(x, 44.6, 2, 3.2), da, VIEN_DA, base=.5, round_=1.2)
    if k == 'troc':
        s.part(s.poly([(49, 22.4), (57, 24), (62.6, 30), (64, 38), (62.4, 45), (57, 50.4), (49, 52), (41, 50.4), (35.6, 45), (34, 38), (35.4, 30), (41, 24)]), da, '#8a5846' if d.get('da') not in ('nau', 'ngam', 'sam') else '#5a3020', base=.72, vol=1.2, folds=[(s.stroke([(43, 49), (49, 50.4), (55, 49)], 1.1), -.2, .5)])
        return
    if k in toc_huong.LUNG:
        toc_huong.LUNG[k](s, d, toc_huong.Mau(d, TOC))
        if d['toc_nguoi'] == 'linh':
            s.guong = True
            la(s)
            s.guong = False
        return
    gay = 47 if k in ('bui-cao', 'quan', 'bui-thap', 'duoi-ngua') else 55
    m = s.poly([(49, 20.6), (57.4, 22.6), (63.6, 28.6), (65.6, 37), (64.4, 44), (60, gay), (55, gay + 3.4), (49, gay + 4.4), (43, gay + 3.4), (38, gay), (33.6, 44), (32.4, 37), (34.4, 28.6), (40.6, 22.6)])
    if gay == 47:  # tóc vuốt ngược lên búi
        o = {'bui-cao': (49, 22), 'quan': (49, 22), 'bui-thap': (36, 28), 'duoi-ngua': (43, 21)}[k]
        fd = [(s.stroke([(x, 48 - abs(x - 49) * .3), ((x * 1.4 + o[0]) / 2.4, 36), o], 1.1, .8), a, .55) for x, a in ((37, -.22), (43, .18), (47, -.26), (52, .18), (56, -.24), (61, .16))]
    else:
        fd = [(s.stroke([(49 + x * .25, 23), (49 + x * .9, 34), (49 + x, 54)], 1, 1.5), a, .55) for x, a in ((-13, -.26), (-7, -.28), (0, -.28), (7.6, -.28), (13.4, -.24), (-10, .18), (4, .16), (10.6, .16))]
    if k in ('xoa', 'nua-bui'):  # tóc dài buông xuống lưng, thuôn dần để còn thấy vai áo
        s.toc = True
        day = 84 if k == 'xoa' else 76
        g = 1 if k == 'xoa' else .82
        m = s.poly([(49, 20.6), (57.4, 22.6), (63.6, 28.6), (65.6, 37), (64.6, 46), (49 + 12.6 * g, 56), (49 + 10.6 * g, 66), (49 + 9 * g, day - 5), (49 + 6 * g, day, 1), (51, day - 3), (47.6, day + 2, 1), (45, day - 3), (49 - 6.6 * g, day - .6, 1), (49 - 9.4 * g, day - 6), (49 - 10.8 * g, 66), (49 - 12.8 * g, 56), (33.4, 46), (32.4, 37), (34.4, 28.6), (40.6, 22.6)])
        s.part(m, rp, ln, base=ba, folds=[(s.stroke([(49 + x * .3, 24), (49 + x * 1.15, 40), (49 + x * .9 * g, 58), (49 + x * .66 * g, day - 4)], 1, 1.4), a, .55) for x, a in ((-13, -.26), (-8, .16), (-3.4, -.26), (1.6, .14), (6, -.26), (12.4, -.22))])
        s.toc = False
    elif k == 'roi':  # tóc rối dài tới vai, đuôi tua tủa
        s.toc = True
        m = s.poly([(49, 20.6), (57.4, 22.6), (63.6, 28.6), (66, 37), (68, 48), (71, 60, 1), (65, 57), (63.6, 68, 1), (58.4, 61.6), (55, 71, 1), (50.6, 63), (46.6, 72, 1), (42.4, 62), (36.4, 69, 1), (34.6, 57.6), (27.6, 62, 1), (30.4, 48), (32, 37), (34.4, 28.6), (40.6, 22.6)])
        s.part(m, rp, ln, base=ba, folds=[(s.stroke([(49 + x * .3, 24), (49 + x * 1.05, 42), (49 + x * 1.2, 62)], 1.1, 1.5), a, .55) for x, a in ((-13, -.26), (-8.4, .16), (-4, -.26), (2, .16), (6.4, -.26), (12.4, -.22))])
        s.toc = False
    elif k == 'bim-nho':  # nhiều bím nhỏ thả sau lưng
        s.toc = True
        for i, x in enumerate((-13.6, 13.6, -8.4, 8.4, -2.9, 2.9)):
            y1 = 66 + i * 1.6
            for j in range(7):
                s.part(s.ell(49 + x * (1 - j * .03), 48 + (y1 - 48) * j / 6, 2.6 - j * .1, 2.4), rp, ln, base=.5, round_=1)
            s.fill(s.stroke([(49 + x * .82 - 1.2, y1 + 1.6), (49 + x * .82 + 1.2, y1 + 1.6)], 1.6), d.get('day', '#c49a3c'))
        s.toc = False
        s.part(m, rp, ln, base=ba, folds=fd)
    else:
        s.part(m, rp, ln, base=ba, folds=fd)
    s.guong = True
    if k == 'duoi-ngua':
        s.toc = True
        s.part(s.poly([(50, 20), (60, 17), (67, 26), (68, 42), (65, 56), (66, 68, 1), (59, 61), (57, 46), (54, 30)]), rp, ln, base=.5, folds=[(s.stroke([(58, 22), (62.4, 36), (62, 58)], 1.3), -.26, .6), (s.stroke([(55, 24), (59, 40), (60, 56)], 1.2), .18, .6)])
        s.toc = False
    bui(s, d)
    if d['toc_nguoi'] == 'linh':
        la(s)
    s.guong = False


VU = {  # vũ khí theo tư thế: (s, x, y, góc, độ co, góc ngẩng)
    'kiem': lambda s, x, y, a, k, cao: nv.sword(s, x, y, a, max(16, 44 * k)),
    'but': lambda s, x, y, a, k, cao: but(s, x, y, a, max(.45, k)),
    'truong': lambda s, x, y, a, k, cao: truong(s, x, y, a, 'dan', max(.45, k * (1 if cao > 55 else .84)), 42 if cao > 55 else 26),
}


def ghi_mui(s, d, x, y, a, k):
    """Nhớ điểm đầu vũ khí trong khung, game dùng làm chỗ phóng đạn."""
    s.mui = s.tp(*_P(x, y, a, k)({'but': 36, 'phi-tieu': 17, 'kim': 16, 'kiem-linh-gay': 32}.get(d['vu_khi'], 46)))


def hoa_van(s, d, ins, T):
    p = d['phai']
    ao_phai.hoa_van(s, d, ins, T)
    if p == 'kiem-tong':  # mây
        for x, y in ((37.6, 104), (58, 104)) if d['ao'] == 'dai' else ():
            s.fill(s.stroke([(x - 1, y + 1), (x + 1, y - 1.6), (x + 3.4, y), (x + 1.4, y + 1)], .9) & ins, '#6b95bd')
    elif p == 'dao-mon':  # quẻ
        for x in (37.4, 60.6):
            for i in range(3):
                s.fill(s.stroke([(x - 2, 99 + i * 2.6), (x + 2, 99 + i * 2.6)], 1) & ins, '#e6eaee')
    elif p == 'nho-mon':  # trúc mực
        s.fill(s.stroke([(36.6, 108), (38, 100), (38.6, 92)], .9) & ins, '#55555f')
        for a, b in (((38, 100), (35.4, 97)), ((38, 98), (41.4, 95)), ((37.4, 104), (40.6, 102))):
            s.fill(s.stroke([a, b], 1.5, .8) & ins, '#3d3d49')
    elif p == 'dan-tong':
        for x, y in ((38, 103), (60, 102), (40, 95)):
            s.dots([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], '#c9a751')
            s.dots([(x, y)], '#f3eedb')
    elif p == 'hop-hoan':
        for x, y in ((38, 104), (60, 104), (40.4, 96), (58, 95)):
            s.dots([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], '#fff0ee')
            s.dots([(x, y)], '#d9ae4a')
    elif p == 'huyet-sat':
        for x in (37, 61):
            s.fill(s.stroke([(x, 108, 1), (x - 1.6, 102, 1), (x + 1, 99, 1), (x, 93, 1)], .9) & ins, '#c8302c')


def phu_kien(s, d):
    ao_phai.phu_kien(s, d)
    pk = d.get('phu_kien', ())
    if 'trang-hat' in pk:  # chuỗi hạt
        for i in range(13):
            a = math.pi * i / 12
            s.part(s.ell(49 - math.cos(a) * 9.4, 54 + math.sin(a) * 15, 2, 2), ramp('#4e2418', '#7a3a24', '#a85a38'), OUT, base=.7, round_=.8)
    if 'ho-lo' in pk:
        s.part(s.ell(59, 82, 2.4, 2.4) | s.ell(59, 87, 3.8, 3.8), ramp('#8a4e14', '#c07a26', '#e8a945', '#fbd880'), OUT, base=.62, round_=1.6)
    if 'ngoc-boi' in pk:
        s.fill(s.stroke([(41, 79), (41, 84)], .9), '#d8c27a')
        s.part(s.ell(41, 87, 2.6, 2.6), ramp('#4fa28a', '#8fdcbc', '#d8fbe6'), '#24564c', round_=1.2)
        s.fill(s.stroke([(41, 90), (41, 95)], 1.6, .8), '#4a6d94')
    if 'tap-de' in pk:  # tạp dề da thợ rèn
        m = s.poly([(42, 62, 1), (56, 62, 1), (59, 76), (58, 95, 1), (40, 95, 1), (39, 76)])
        s.part(m, HIDE, OUT, base=.6, folds=[(s.stroke([(44, 80), (43, 92)], 1.2), -.2, .6)])
        s.fill(s.stroke([(43, 62), (45, 54)], 1.6), '#3d2a20')
        s.fill(s.stroke([(55, 62), (53, 54)], 1.6), '#3d2a20')
        s.fill(s.stroke([(39.6, 76.4), (58.4, 76.4)], 2.8), '#3d2a20')
        s.dots([(49, 76), (50, 76), (49, 77), (50, 77)], '#f4d983')
    if 'phi-tieu' in pk:
        s.fill(s.stroke([(38.6, 58), (57, 75)], 3.4), OUT)
        s.fill(s.stroke([(39, 58.4), (56.6, 74.6)], 1.8), '#584850')
        for t in (.25, .45, .65):
            x, y = 39 + 17.6 * t, 58.4 + 16.2 * t
            s.fill(s.stroke([(x + 1.6, y - 2), (x - 1, y + 2)], 1.3), '#c0c5d2')


# ---------- hướng ngang (quay phải) ----------
def dau_rieng_ngang(s, dau):
    """Trang điểm, dấu riêng nhìn ngang; món ở một bên má thì vẽ luôn vì hướng trái chỉ là hình lật."""
    net = lambda P, w, mau: s.fill(s.stroke(P, w), mau)
    for ten, mau in (('phan-do', '#d2524e'), ('phan-tim', '#8f62b8')):
        if ten in dau:
            net([(54, 41.6), (52.6, 40.4)], 1.6, mau)
            s.dots([(53.4, 43), (56, 47.8), (59, 47.6)], mau)
    if 'chu-sa' in dau:
        s.fill(s.ell(61, 35, .9, 1.2), '#c8302c')
    if 'hoa-dien' in dau:
        s.fill(s.ell(61, 32.8, .9, 1.3) | s.ell(59.4, 34.8, 1.2, 1) | s.ell(61, 37, .9, 1.1), '#d8344a')
        s.dots([(61, 34.8)], '#f4d983')
    if 'van-tran' in dau:
        s.fill(s.poly([(61.2, 31.6, 1), (62.4, 34, 1), (61.6, 37, 1), (59.6, 34, 1)]), '#5a8fc0')
    if 'son-mat' in dau:
        net([(57.4, 47.4), (57.4, 52)], 1, '#2b2428')
    if 'xam-ma' in dau:
        s.dots([(54, 47), (54, 48), (55, 49), (55, 50)], '#c8302c')
        s.dots([(61, 33), (61, 34), (61, 35), (61, 36)], '#c8302c')
    if 'vet-lua' in dau:
        s.fill(s.poly([(50.6, 52, 1), (50.4, 45.6, 1), (52, 47.8), (52.6, 43.4, 1), (54.4, 47), (56, 46.2, 1), (55.4, 51), (53.4, 53, 1)]), '#c9502c')
        s.dots([(53, 49), (54, 50), (53, 51)], '#f0a04a')
    if 'ma-hong' in dau:
        s.dots([(54, 48.4), (55, 48.8), (56, 48.8)], '#ee9a90')
    if 'seo-mat' in dau:
        net([(57, 36), (55.6, 41), (55, 49.6)], 1, '#a8483c')
    if 'seo-ma' in dau:
        net([(52, 46), (56.4, 49.4)], 1, '#a8483c')
    if 'not-ruoi' in dau:
        s.dots([(58, 52)], '#4a2a24')
    if 'le-ruoi' in dau:
        s.dots([(54, 48.6)], '#4a2a24')


def ngoai_mat_ngang(s, dau):
    """Băng trán, khăn che mặt nhìn ngang, đè lên tóc."""
    if 'bang-tran' in dau:
        P = [(34.6, 36.6), (42, 34), (52, 32.4), (62.6, 32.6)]
        s.fill(s.stroke(P, 4), OUT)
        s.fill(s.stroke(P, 2.2), '#d2621e')
    if 'khan-che' in dau:
        m = s.poly([(47.6, 45.8, 1), (56, 47.8), (65, 45.6, 1), (65, 50), (61.6, 54.6), (56.6, 58.4), (50.6, 56), (47.4, 51)])
        s.part(m, ramp('#4c1620', '#6e2230', '#923444', '#b04c58'), OUT, base=.6, folds=[(s.stroke([(50, 49.6), (57, 52.6), (63, 50)], 1.1), -.24, .6), (s.stroke([(51.6, 53.4), (57, 55.6), (61, 53)], 1), -.2, .5)])


def mat_ngang(s, d, nhay):
    da, tuoi, nu, hinh = DA[d.get('da', 'trang')], d['tuoi'], d['gioi'] == 'nu', d['mat']
    toi = '#5a3020' if d.get('da') in ('nau', 'ngam', 'sam') else {'do': '#6a2428', 'lam': '#3f6a7c', 'luc': '#4c6a4a'}[d['da']] if d.get('da') in ('do', 'lam', 'luc') else '#6a5a6e' if d.get('da') == 'tai' else VIEN_DA
    nhan = '#%02x%02x%02x' % tuple(int(v) for v in da[1])
    cam = {'tron': [(61.4, 51.4), (56.8, 52.8), (51, 50.6)], 'trai-xoan': [(61, 51.8), (56.8, 53), (51, 50.3)], 'nhon': [(60.8, 52.2), (57.4, 53.2), (51, 49.6)], 'vuong': [(62, 52.4), (56.4, 54.4), (50.4, 51.6)], 'dai': [(61, 54), (57, 55.6), (51, 52)]}[hinh]
    s.part(s.poly([(49, 32), (62, 31), (63.4, 37.8), (63.2, 42), (64.6, 45), (63, 48)] + cam + [(47, 45)]), da, toi, base=.82, vol=1.1)
    s.part(s.ell(47, 46, 2.7, 3.7), da, toi, base=.6, round_=1.2)
    vien, k = d.get('mi', '#221c24'), d['mat_kieu']
    if nhay or k == 'nham':
        s.fill(s.stroke([(55, 44.4), (57.6, 45.6 if nhay else 43), (60.4, 44.4)], 1.2), vien)
    elif k != 'bo-trong':  # bo-trong: khuôn mặt chưa vẽ mắt, để tách lớp
        ym, yt, yd = {'tron': (41.2, 42, 47.4), 'phuong': (42, 41, 46), 'dao-hoa': (41.6, 42, 46.6), 'hep': (42.6, 42.6, 45.2), 'thuong': (41.6, 42, 46.6), 'sup': (42.4, 44, 46)}[k]  # mí giữa, đuôi mắt, đáy
        s.fill(s.poly([(55.4, yt), (57.6, ym), (60.6, ym), (60.2, yd), (56, yd)], False), '#f7efe6')
        s.fill(s.poly([(57.2, ym), (60.2, ym), (60.2, yd), (57.2, yd)], False), d.get('trong', '#5a4030'))
        s.fill(s.poly([(58.2, ym + 1.2), (59.8, ym + 1.2), (59.8, yd - 1), (58.2, yd - 1)], False), '#1b1a22')
        if k != 'hep':
            s.dots([(57.4, ym + 1.2)], '#ffffff')
        s.fill(s.stroke([(54.4 if nu else 55.4, yt), (57.4, ym - .3), (61, ym)], 1.2), vien)
    if d.get('mai') not in ('ngang', 'roi'):
        q, w = {'kiem': ([(54, 36.6), (58, 38), (61.6, 39.8)], 1.5), 'lieu': ([(54.4, 38), (57.6, 37.6), (61.4, 39)], 1), 'ram': ([(54, 38), (58, 38), (62, 39.4)], 2.5), 'cau': ([(54, 37.6), (58, 39), (61.8, 40.6)], 2), 'ngang': ([(54.4, 38.6), (58, 38.4), (61.4, 38.8)], 1.5),
                'xuoi': ([(54, 40), (57.4, 38), (61.4, 38)], 1.2), 'cong': ([(54.2, 39.2), (57.8, 36.8), (61.4, 39.2)], 1.1), 'cham': ([(56.6, 37.4), (58.2, 37), (59.6, 37.4)], 2.8), 'dut': ([(54, 36.6), (58, 38), (61.6, 39.8)], 1.8), 'bac-dai': ([(53.4, 44), (54.6, 39.6), (58, 37.6), (62.6, 38)], 1.9)}[d['may']]
        s.fill(s.stroke(q, w, w * .8), d.get('may_mau', '#2b2428'))
    if tuoi in ('trung', 'lao'):
        s.fill(s.stroke([(56, 48.4), (59, 48.4)], .9), nhan)
    if tuoi == 'lao':
        s.dots([(54, 44), (53.4, 45.6)], nhan)
        s.fill(s.stroke([(60.4, 48.8), (59.4, 51)], .9), nhan)
        s.fill(s.stroke([(58, 34.8), (62, 35)], .8), nhan)
    if d.get('ma'):
        s.dots([(55, 48.6), (56, 48.8), (57, 48.6)], d['ma'])
    ym = 50.8 if hinh == 'dai' else 49.4
    mau = {'son': '#b83244', 'cuoi': '#a24a44'}.get(d['mieng'], '#9a5648')
    if d['mieng']:
        s.dots([(61, ym), (62, ym - (1 if d['mieng'] == 'xe' else 0))] + ([(60, ym - 1)] if d['mieng'] in ('cuoi', 'nhech') else []), mau)
    if 'tan-nhang' in d.get('dau', ()):
        s.dots([(56, 48), (58, 48.8), (60, 47.8)], '#c98a66')
    if 'vay-ma' in d.get('dau', ()):
        s.dots([(52, 46), (53, 47.4), (54, 48.8), (52, 48.4)], '#6fa9c6')
        s.dots([(53, 46.2), (54, 47.6)], '#9cc9dc')
    if 'xam-vu' in d.get('dau', ()):
        s.fill(s.stroke([(52, 45.6), (56.6, 47.6)], 1) | s.stroke([(52.4, 48.6), (56.4, 50)], 1) | s.stroke([(58, 34), (59, 37)], 1), '#a5382c')
    if 'van-da' in d.get('dau', ()):
        s.fill(s.stroke([(57, 32), (58.6, 34.6), (58, 37)], .8) | s.stroke([(52, 45), (54, 47.4), (54.4, 50.6)], .8), '#9a6a50')
    dau_rieng_ngang(s, d.get('dau') or ())


def rau_ngang(s, d):
    k = d.get('rau')
    rp = TOC[d.get('rau_mau', d['toc_mau'])]
    ln = OUT if d.get('rau_mau', d['toc_mau']) != 'bac' else '#5b5058'
    if k == 'ba-chom':
        s.part(s.poly([(56.6, 52.6), (61.4, 52), (61.6, 62), (59, 72, 1), (57, 63)]), rp, ln, base=.6)
        s.fill(s.stroke([(63, 48.6), (59.4, 49.6), (57, 54), (56.4, 62)], 2.8, 1), ln)
        s.fill(s.stroke([(63, 48.6), (59.4, 49.6), (57, 54), (56.4, 61)], 1.3, .7), '#%02x%02x%02x' % tuple(int(v) for v in rp[3]))
    elif k == 'quai-non':
        s.part(s.poly([(49.6, 44, 1), (53, 49), (58, 50), (63.4, 48.6), (62.6, 55), (57, 58.6), (51, 55)]), rp, ln, base=.5)
    elif k == 'ria':
        s.fill(s.stroke([(63.4, 48.4), (60, 49), (57, 51.4)], 2, .9), ln)
        s.fill(s.stroke([(63, 48.2), (60, 48.8), (57.6, 50.6)], .8, .5), '#%02x%02x%02x' % tuple(int(v) for v in rp[2]))
    elif k == 'de':
        s.part(s.poly([(57.4, 52.4), (61.4, 52), (61, 57), (59, 60, 1), (57.6, 56.6)]), rp, ln, base=.55)
        s.fill(s.stroke([(63, 48.6), (59.4, 49.2)], 1), '#%02x%02x%02x' % tuple(int(v) for v in rp[1]))


def cai_vu_ngang(s):
    for x, y, a, ln in ((40, 32, 200, 9), (41, 30, 226, 12), (43.4, 28.6, 254, 9)):
        c, e = math.cos(math.radians(a)), math.sin(math.radians(a))
        m = s.stroke([(x, y), (x + c * ln, y + e * ln)], 3.8, 1.4)
        s.fill(dilate(m), OUT)
        s.part(m, ramp('#9db4c8', '#cfdde8', '#f3f7fa', '#ffffff'), None, base=.68, round_=1)
        s.fill(s.stroke([(x + c * ln * .6, y + e * ln * .6), (x + c * ln, y + e * ln)], 2.2, 1), '#5b83b8')


def toc_ngang(s, d, sau_lung):
    """sau_lung True: phần tóc nằm sau thân; False: tóc trên đầu."""
    k, rp, ln = d['toc'], TOC[d['toc_mau']], '#5b5058' if d['toc_mau'] == 'bac' else OUT
    ba, day = .62 if d['toc_mau'] in ('bac', 'muoi') else .52, d.get('day', '#8c2733')
    s.toc = True
    if sau_lung:
        if k in toc_huong.NGANG:
            toc_huong.NGANG[k](s, d, toc_huong.Mau(d, TOC), 'sau')
        elif k == 'duoi-ngua':
            s.part(s.poly([(41, 18), (34, 15), (27, 22), (25, 36), (27, 50), (24, 64, 1), (31, 58), (34, 44), (37, 30)]), rp, ln, base=.46, folds=[(s.stroke([(34, 20), (30, 34), (29, 54)], 1.3), -.26, .6), (s.stroke([(37, 22), (32, 38), (31, 52)], 1.2), .18, .6)])
        elif k in ('xoa', 'nua-bui', 'mai'):
            s.part(s.poly([(36, 34), (47, 44), (44.5, 58), (43, 74), (40, 90, 1), (36, 84), (32, 86, 1), (31, 64), (31, 50)]), rp, ln, base=.42)
        elif k == 'roi':
            s.part(s.poly([(36, 34), (48, 44), (47, 56), (44, 60), (43, 68, 1), (38.6, 62), (35, 72, 1), (32.6, 61), (26, 65, 1), (29, 52), (24.6, 52, 1), (30, 42)]), rp, ln, base=.42, folds=[(s.stroke([(36, 44), (34, 56), (34, 68)], 1.2), -.24, .6), (s.stroke([(41, 48), (40, 62)], 1.2), .16, .6)])
        elif k == 'bim-nho':
            for x, y1 in ((33, 70), (38, 73), (43, 70)):
                for j in range(7):
                    s.part(s.ell(x - j * .1, 48 + (y1 - 48) * j / 6, 2.7 - j * .1, 2.5), rp, ln, base=.48, round_=1)
                s.fill(s.stroke([(x - 2, y1 + 1.6), (x + 1, y1 + 1.6)], 1.6), d.get('day', '#c49a3c'))
        s.toc = False
        return
    s.toc = False
    if k == 'troc':
        da, toi = DA[d.get('da', 'trang')], '#8a5846' if d.get('da') not in ('nau', 'ngam', 'sam') else '#5a3020'
        s.part(s.poly([(49, 22.6), (56.6, 24), (61.6, 28.6), (63, 34, 1), (58, 35), (53.4, 38), (51.4, 44, 1), (49, 42), (45.4, 41.8), (43.6, 45), (44, 49.6, 1), (38.4, 48.4), (34.6, 43), (33.4, 36), (35.6, 28.8), (41.4, 24)]), da, toi, base=.74, vol=1.2)
        s.fill(s.stroke([(53, 38), (51.4, 43)], 1.4), '#%02x%02x%02x' % tuple(int(v) for v in da[2]))
        return
    if d.get('dac_diem') in ao_huong.DAU_NGANG:  # tai, sừng: phần xa vẽ trước tóc
        ao_huong.DAU_NGANG[d['dac_diem']](s, rp, True)
    mai = toc_huong.mai_ngang(d)
    gay = [(43.4, 49.6, 1), (38, 48.6), (33.4, 44)] if k != 'ngan' else [(44, 55, 1), (37, 56), (31.6, 48)]
    m = s.poly([(49, 20.8), (57, 22)] + mai + [(52.8, 41), (52, 50 if k == 'duoi-ngua' else 48, 1), (49.4, 44), (46.4, 41.4), (43.8, 44)] + gay + [(31.8, 36), (34, 28), (41, 22.4)])
    dinh = {'duoi-ngua': (39, 21), 'bui-thap': (34, 31)}.get(k, (46, 20))
    fd = [(s.stroke([a, (lerp(a, dinh, .5)[0], lerp(a, dinh, .5)[1] + c), dinh], 1.6, 1), v, .55) for a, c, v in (((60, 28), -2, -.26), ((55, 32), -1, .16), ((53, 38), 0, -.28), ((46, 41), 1, .16), ((41, 46), 2, -.26), ((35, 42), 1, .14))]
    if k in toc_huong.NGANG:
        toc_huong.NGANG[k](s, d, toc_huong.Mau(d, TOC), 'truoc')
    else:
        s.part(m, rp, ln, base=ba, folds=fd)
    if d.get('soc_bac'):
        s.fill(s.stroke([(58, 26), (48, 28), (38, 26)], 1.6, 1), '#d8d2d0')
    if k == 'duoi-ngua':
        s.part(s.poly([(43, 22), (42, 15.6), (36, 13.6), (31.6, 17.6), (34, 23), (39, 25)]), rp, ln, base=ba)
        s.fill(s.stroke([(42.6, 22), (38, 22.6), (35, 25)], 2.4), day)
    elif k == 'bui-thap':
        s.part(s.ell(33, 30, 7, 6.6), rp, ln, base=ba, folds=[(s.stroke([(28, 30), (33, 27), (38, 31)], 1), -.26, .5)])
        s.fill(s.stroke([(24, 25), (42, 34)], 2.8), OUT)
        s.fill(s.stroke([(24.6, 25.4), (41.4, 33.6)], 1.1), '#c9a751')
        s.dots([(24, 25), (23, 24), (24, 24)], '#7fd0a0')
    elif k in ('bui-cao', 'quan', 'nua-bui'):
        if not d.get('khong_tram'):
            s.fill(s.stroke([(34, 17.8), (58, 19.4)], 2.8), OUT)
            s.fill(s.stroke([(34.6, 17.8), (57.4, 19.3)], 1.1), d.get('tram', '#c98a4a'))
        s.part(s.poly([(41.4, 21.4), (40.8, 16), (44.4, 12.6), (50, 12.4), (54, 15.8), (53.4, 21.4), (47, 23.2)]), rp, ln, base=ba, folds=[(s.stroke([(43, 18.6), (47, 15.4), (52, 17)], 1), -.3, .5)])
        s.fill(s.stroke([(41.8, 21.6), (47, 23.2), (53, 21.6)], 1.8), day)
    if d.get('dac_diem') in ao_huong.DAU_NGANG:
        ao_huong.DAU_NGANG[d['dac_diem']](s, rp, False)
    ngoai_mat_ngang(s, d.get('dau') or ())
    if k == 'bim-nho':  # một bím trước tai
        for j in range(7):
            s.part(s.ell(46 - j * .2, 47 + j * 3.2, 2.6 - j * .1, 2.3), rp, ln, base=.52, round_=1)
        s.fill(s.stroke([(43.6, 68.6), (46.4, 68.6)], 1.6), day)
    if d.get('dac_diem') == 'cai-vu':
        cai_vu_ngang(s)
    if d.get('dac_diem') in ('tai-nhon', 'tai-vay'):
        toc_huong.tai_ngang(s, d['dac_diem'], DA[d.get('da', 'trang')], '#5a3020' if d.get('da') in ('nau', 'ngam', 'sam') else VIEN_DA)
    if d['toc_nguoi'] == 'linh':
        for x, y, a in ((38, 23, 230), (45, 19.6, 262), (55, 21, 300)):
            P = _P(x, y, a)
            s.part(s.poly([(*P(0), 1), P(5, -3.2), (*P(12), 1), P(5, 3.2)]), ramp('#2f6b34', '#4d9348', '#7cbc5e', '#b4e07c'), OUT, base=.6)
            s.fill(s.stroke([P(2), P(9)], .8), '#2f6b34')
        s.part(s.ell(41, 29, 3, 3), ramp('#d08a9a', '#f0b4bc', '#ffe0e0'), '#7a3a4a', base=.7, round_=1)
        s.dots([(41, 29)], '#f4d983')


def ve_ngang(d, q, trai=False):
    """Hướng ngang; q: tư thế như trong nhanvat (near, far, nel, fel, feet, ang...).
    trai: vẽ cho hướng quay trái. Hình vẫn quay phải, nhưng vũ khí nằm ở cánh tay phía xa, sau thân; lật hình lại thì vũ khí vẫn ở tay phải."""
    if d['ao'] in ('long', 'vu', 'cu'):
        import ba_toc
        d = ba_toc.do_ngang(d)
    s = Hinh(W, H, OX, OY)
    s.co = d.get('dang') or THAN[d['gioi'], d['tuoi']]
    p = dict(bob=0, lean=0, sway=0, hem=0, nel=None, fel=None, feet=(0, 0, 0, 0), ang=0, xf=nv.NO) | q
    s.xf, s.sway, s.quy, s.ngoi = p['xf'], p['sway'], p.get('quy'), p.get('ngoi')
    if p.get('cui'):
        s.co = (*s.co[:4], s.co[4] + p['cui'])
    b, L, near, far, feet, hem = p['bob'], p['lean'], p['near'], p['far'], p['feet'], p['hem']
    C, T, U, G = P5[d['phai']]
    da, vo, nu = DA[d.get('da', 'trang')], d['ao'] == 'vo', d['gioi'] == 'nu'
    r1, r2, tua, ro = (5, 4, G, 0) if vo else (6.4, 6.6, d.get('mep_tay', T), 5)
    if trai:  # đổi vai hai tay: tay xa cầm vũ khí theo thế của tay gần, tay gần để trống theo thế của tay xa
        k = 11 * max(.35, min(1, 1 - (near[0] - 48) / 40))
        cam, khuyu = (near[0] + k, near[1] - 2), p['nel'] and (p['nel'][0] + 12, p['nel'][1] - 1)
        near, far, p['nel'], p['fel'] = (far[0] - 12, far[1] + 2), (50 + L, 74 + b), p['fel'] and (p['fel'][0] - 12, p['fel'][1] + 1), (52 + L, 66 + b)

    def dau(sau_lung):
        s.dau, s.bob, s.lean = True, b, L * 1.1
        if sau_lung:
            toc_ngang(s, d, True)
        else:
            if d['toc'] in ('sam', 'buoc-thap'):
                s.toc = True
                toc_huong.NGANG[d['toc']](s, d, toc_huong.Mau(d, TOC), 'nguc')
                s.toc = False
            mat_ngang(s, d, p.get('blink'))
            s.toc = True
            rau_ngang(s, d)
            s.toc = False
            toc_ngang(s, d, False)
            ao_phai.rieng('ngang_dau', s, d)
        s.dau, s.bob, s.lean = False, 0, 0
    nam = lambda h, r=3.3: s.part(s.ell(*h, r, r), da, OUT, base=.7, round_=1.4)

    def cam_vu_khi(h):
        s.neo, s.lat = h, -1 if -120 < p['ang'] < -60 else 1
        if d.get('vu_khi'):
            VU[d['vu_khi']](s, *h, p['ang'], 1, 90 if abs(p['ang'] + 86) < 12 else 0)
        ghi_mui(s, d, *h, p['ang'], 1)
        s.neo = None
    mau, canh = d['phai'] in ao_phai.MAU, d.get('sau_nguoi') == 'canh-vu'  # áo vẽ theo ảnh; có cánh
    Ct = d.get('mau_tay', C)
    s.vay_canh = p.get('canh', 0)
    if canh:  # cánh bên kia ló ra phía sau
        canh_vu(s, ben=(-1,), dat=lambda a, y: (50 + L - a * .78, y - 4 + b))
    else:
        dau(True)
    if mau:
        ao_phai.ngang_sau_chan(s, d, b, L, hem)
    if d.get('sau_nguoi') and not canh:  # đuôi
        s.bob, s.lean = b, L * .5
        duoi(s, d, True, -p.get('canh', 0), -3)
        s.bob = s.lean = 0
    s.chan_ngang = feet
    if trai:
        cam_vu_khi(cam)
        sh = (56 + L, 60 + b)
        sleeve(s, sh, khuyu or lerp(sh, (cam[0] - 4, cam[1] + 3), .5), (cam[0] - 2.3, cam[1] + .5), 4.4, r1 * .92, r2 * .92, C[:4], OUT, tua, ro)
        nam(cam)
    bao, to = None if d.get('khong_bao') else d.get('bao_tran', G), d.get('to', ao_huong.TO[d['gioi']])
    D = d.get('dai', G)
    tran = d.get('tay_tran')  # tay trần
    if not vo:
        tay = (4.8, 4.2, Ct[:4], None, 0) if d.get('tay_gon') else (5.2, 5.6, Ct[:4], d.get('mep_tay', T), 5)
        if tran:
            tay = lambda sh, el, h: ao_huong.canh_tran(s, sh, el, h, to * .92, da[:3], bao)
        n2.ao(s, b, L, hem, p['sway'], feet, near, far, p['nel'], p['fel'], C, T if d['ao'] != 'ca-sa' else C[:3], U, D if len(D) > 3 else np.vstack([D, D[-1:]]), None if d.get('khong_that') else T, '#%02x%02x%02x' % tuple(int(v) for v in G[0]), G,
              ke='#%02x%02x%02x' % tuple(int(v) for v in (G[-1] if d['ao'] != 'ca-sa' else C[1])), da=da, lot=C[:3] if d.get('ta_lien') or d['ao'] == 'ca-sa' else d.get('mau_ta'), co=d.get('mau_co'), rach=d.get('rach', False), tay=tay, cao=8 if d['ao'] == 'vay' else 0)
        if not trai:
            nam(far)
    else:
        sh = (57 + L, 60 + b)
        if tran:
            ao_huong.canh_tran(s, sh, p['fel'] or lerp(sh, (far[0] - 4, far[1] + 4), .5), far, to * .92, da[:3], bao)
        else:
            sleeve(s, sh, p['fel'] or lerp(sh, (far[0] - 4, far[1] + 4), .5), (far[0] - 3.3, far[1] + .3), 4, 4.2, 3.6, Ct[:4], OUT, G, 0)
        if not trai:
            nam(far)
        if p.get('quy'):
            quy_ngang(s, d.get('quan', U), G, b, L)
        for i, (x, y, tt) in enumerate(((54 + feet[2], feet[3], .42), (47 + feet[0], feet[1], .56)) if not p.get('quy') else ()):
            hx = 51.4 if i == 0 else 48
            s.part(s.poly([(hx - 5.4, 82 + b, 1), (hx + 5.6, 82 + b, 1), (x + 5, 107 + y), (x - 5, 107 + y)]), d.get('quan', U if d['phai'] != 'khi-tong' else SLATE), OUT, base=tt)
            s.part(s.poly([(x - 4.8, 103 + y, 1), (x + 4.6, 103 + y, 1), (x + 4.4, 113 + y), (x + 8, 116 + y), (x + 7.8, 119.4 + y, 1), (x - 5, 119.4 + y, 1), (x - 4.6, 112 + y)]), G, OUT, base=tt)
            s.fill(s.stroke([(x - 4, 118.4 + y), (x + 7, 118.4 + y)], 1.1), '#1e1a20')
        m = s.poly([(41 + L * .5, 74 + b, 1), (58 + L * .5, 74 + b, 1), (60.4 + hem * .3, 86 + b), (62.6 + hem * .6, 97, 1), (54, 98.6), (45, 98.4), (35.4 - hem * .9, 96, 1), (38.6 - hem * .4, 85 + b)])
        gau = [(34 - hem, 94.6), (45, 97), (64 + hem, 95.4)]
        if d.get('vat_dai'):  # vạt liền tới gối
            m = s.poly([(41 + L * .5, 74 + b, 1), (58 + L * .5, 74 + b, 1), (60.4 + hem * .3, 88 + b), (62.4 + hem * .7, 101, 1), (54, 102.6), (45, 102.4), (34.6 - hem, 100, 1), (38.4 - hem * .4, 86 + b)])
            gau = [(33 - hem, 98.6), (45, 101), (64 + hem, 99.4)]
        if d.get('rach'):
            for i, x in enumerate((37, 41.4, 46.4, 51.4, 56, 60)):
                x += hem * (.5 if x > 50 else -.7)
                m = m & ~s.poly([(x - 1.8, 103), (x + 1.8, 103), (x + .4, 90.6 + i * 7 % 3)], False)
        s.part(m, C, OUT, base=.6, folds=[(s.stroke([(46, 80 + b), (42 - hem * .3, 96)], 1, 2), -.24, .7), (s.stroke([(54, 80 + b), (56, 96)], 1, 2), -.2, .7)])
        ins = erode(m)
        if not d.get('rach'):
            s.part(s.stroke(gau, 3) & ins, T, None, base=.6)
        s.fill(m & ~ins, OUT)
        th = s.poly([(43 + L, 53 + b), (53 + L, 52 + b), (59.6 + L, 57 + b), (60 + L * .8, 66 + b), (58.4 + L * .5, 76 + b, 1), (41 + L * .5, 76 + b, 1), (38.4 + L, 64 + b), (38.8 + L, 57 + b)])
        s.part(th, d.get('mau_than', C), OUT)
        s.part(s.poly([(46 + L, 47 + b), (55 + L, 47 + b), (55 + L, 55 + b), (51 + L, 57 + b), (46 + L, 53 + b)]), da[:3], None, base=.35)
        s.part(s.stroke([(46.4 + L, 52.4 + b), (51 + L, 56.4 + b), (56.6 + L, 67 + b)], 3) & th, U, None, base=.8)
        s.part(s.stroke([(43.6 + L, 53.6 + b), (49.5 + L, 58.6 + b), (54.8 + L, 72 + b)], 3.6) & th, d.get('mau_co', T), None, base=.6)
        s.fill(th & ~erode(th), OUT)
        s.part(s.poly([(41 + L * .5, 72 + b), (58.8 + L * .5, 72 + b), (58.8 + L * .5, 78.4 + b), (40.6 + L * .5, 78.4 + b)], False), D, OUT, base=.55)
        if not d.get('khong_that'):
            s.part(s.poly([(52.4 + L * .5, 78 + b), (55.6 + L * .5, 78 + b), (56.4 + hem * .5, 91 + b), (53 + hem * .4, 92 + b)], False), T, OUT, base=.55)
    if mau:
        m = s.poly([(28, 78 + b), (70, 78 + b), (70, 113), (24, 113)], False) & (ins if vo else True)
        ao_phai.ngang_than(s, d, b, L, hem, m)
    if d['phai'] in ao_huong.NGANG:
        ao_huong.NGANG[d['phai']](s, d, b, L, hem, ins if vo else s.poly([(20, 78 + b), (80, 78 + b), (80, 114), (20, 114)], False) & (s.px[..., 3] > 0))
    pk = d.get('phu_kien', ())
    if 'ho-lo' in pk:
        s.part(s.ell(45 + L * .5, 82 + b, 2.4, 2.4) | s.ell(45 + L * .4 - hem * .2, 87 + b, 3.8, 3.8), ramp('#8a4e14', '#c07a26', '#e8a945', '#fbd880'), OUT, base=.62, round_=1.6)
    if 'ngoc-boi' in pk:
        x = 47 - hem * .2
        s.fill(s.stroke([(47, 79 + b), (x, 84 + b)], .9), '#d8c27a')
        s.part(s.ell(x, 87 + b, 2.6, 2.6), ramp('#4fa28a', '#8fdcbc', '#d8fbe6'), '#24564c', round_=1.2)
    if d['phai'] == 'dan-tong':
        for x, y in ((39, 103), (45, 98), (54, 103)):
            s.dots([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], '#c9a751')
            s.dots([(x, y)], '#f3eedb')
    elif d['phai'] == 'nho-mon':
        for a, w in (([(38, 107), (39.6, 100), (40.4, 92)], (.9, .9)), ([(39.6, 100), (36.6, 97)], (1.5, .8)), ([(40, 98), (43.6, 95)], (1.5, .8)), ([(38.8, 104), (42.4, 101.6)], (1.5, .8))):
            s.fill(s.stroke(a, *w), '#4a4a55')
    if canh:
        canh_vu(s, ben=(-1,), dat=lambda a, y: (46 + L - a * .82, y + b))
        dau(True)
    dau(False)
    if d.get('vu_khi') and p.get('co_vk', True) and not trai:
        cam_vu_khi(near)
    sh = (44 + L, 59.5 + b)
    el = p['nel'] or (40 + L * .5, 71 + b)
    ha = (near[0] - (2.3 if near[0] > 44 else -1), near[1] + .5)
    if tran or d['ao'] == 'ca-sa' and not nu:
        ao_huong.canh_tran(s, sh, el, near, to, da, bao)
    elif d['ao'] == 'ca-sa':
        sleeve(s, sh, el, ha, 5, r1, r2, U, OUT, T, 4)
    elif d.get('tay_gon'):
        sleeve(s, sh, el, ha, 5, 5.6, 4.4, Ct, OUT, None, 0)
        s.part(s.stroke([lerp(el, near, .4), lerp(el, near, .9)], 8.8, 7.2), d.get('bao_tay', G), OUT, base=.62, round_=1.6)
    else:
        sleeve(s, sh, el, ha, 5, r1, r2, Ct, OUT, tua, ro)
    if vo and mau and not tran:  # giáp cổ tay
        s.part(s.stroke([lerp(el, near, .5), lerp(el, near, .86)], 8, 7), G, OUT, base=.62, round_=1.6)
    nam(near)
    if mau:
        ao_phai.ngang_vai(s, d, b, L, el)
    if d['phai'] in ao_huong.VAI:
        ao_huong.VAI[d['phai']](s, d, b, L, el, near)
    s.outline(OUT)
    return s


# ---------- mười mẫu, mỗi người lấy tộc, phái, kiểu tu, vũ khí từ bảng trong tài liệu ----------
MAU = [
    ('Kiếm tông', 'Nam, 15 tuổi, Nhân tộc', 'kiếm tu, kiếm', dict(gioi='nam', tuoi='thieu', phai='kiem-tong', toc_nguoi='nhan', da='trang', mat='tron', mat_kieu='tron', trong='#6a4a2c', may='ngang', mieng='cuoi', dau=('tan-nhang',), ma='#eeb092', toc='duoi-ngua', toc_mau='nau', mai='roi', day='#6b95bd', ao='vo', vu_khi='kiem', phu_kien=('ngoc-boi',),
                                                               tay=(-15, 78), phu=(14, 79), vk=(nv.sword, 118, 38))),
    ('Đạo môn', 'Nữ, trung niên, Nhân tộc', 'phù tu, lá bùa', dict(gioi='nu', tuoi='trung', phai='dao-mon', toc_nguoi='nhan', da='trang', mat='trai-xoan', mat_kieu='phuong', trong='#3f5f86', may='lieu', mieng='son', toc='quan', toc_mau='den', mai='hai-ben', soc_bac=True, day='#dfe5ee', ao='dai', tay=(-17, 62), phu=(10, 79), vk=(bua, 236), tay_truoc='trai')),
    ('Phật môn', 'Nam, trung niên, Nhân tộc', 'Phật tu, trượng', dict(gioi='nam', tuoi='trung', phai='phat-mon', toc_nguoi='nhan', da='ngam', mat='vuong', mat_kieu='hep', trong='#3a2418', may='ram', mieng='mim', toc='troc', toc_mau='den', ao='ca-sa', phu_kien=('trang-hat',), tay=(-22, 78), phu=(4, 66), vk=(truong, 270))),
    ('Nho môn', 'Nam, lão niên, Nhân tộc', 'Nho tu, bút', dict(gioi='nam', tuoi='lao', phai='nho-mon', toc_nguoi='nhan', da='trang', mat='dai', mat_kieu='sup', trong='#4a4a52', may='xuoi', may_mau='#74747c', mieng='', toc='bui-cao', toc_mau='muoi', rau='ba-chom', day='#2b2b35', tram='#e8e2d4', ao='dai', vu_khi='but', tay=(-17, 74), phu=(9, 78), vk=(but, 248))),
    ('Đan tông', 'Nữ, lão niên, Linh tộc', 'đan tu, trượng hồ lô', dict(gioi='nu', tuoi='lao', phai='dan-tong', toc_nguoi='linh', da='hong', mat='tron', mat_kieu='nham', may='lieu', may_mau='#b8b0ac', mieng='cuoi', ma='#f0a898', toc='bui-thap', toc_mau='bac', day='#498757', ao='dai', vu_khi='truong', phu_kien=('ho-lo',), tay=(-20, 80), phu=(9, 78), vk=(truong, 270, 'dan'))),
    ('Khí tông', 'Nữ, trung niên, Nhân tộc', 'thể tu, chùy', dict(gioi='nu', tuoi='trung', phai='khi-tong', toc_nguoi='nhan', da='ngam', mat='tron', mat_kieu='phuong', trong='#5a3018', may='kiem', mieng='nhech', dau=('bang-tran',), toc='tet', toc_mau='do', day='#d2621e', ao='vo', tay_tran=True, dung_rong=True, phu_kien=('tap-de',), tay=(-19, 79), phu=(17, 77), vk=(n2.chuy, 128, 26))),
    ('Âm luật môn', 'Nữ, 14 tuổi, Giao nhân', 'âm tu, sáo', dict(gioi='nu', tuoi='thieu', phai='am-luat', toc_nguoi='giao', toc_tai='giao', da='hong', mat='tron', mat_kieu='tron', trong='#2f9aa8', may='lieu', may_mau='#2f7a8e', mieng='cuoi', ma='#f2a0a0', toc='hai-bui', toc_mau='lam', mai='ngang', day='#d0c4e7', ao='vay', tay=(-9, 70), phu=(12, 74), vk=(sao, 8))),
    ('Huyết sát tông', 'Nam, thanh niên, Ma tộc', 'huyết tu, đao', dict(gioi='nam', tuoi='thanh', phai='huyet-sat', toc_nguoi='ma', da='tai', mat='nhon', mat_kieu='phuong', trong='#e03a2c', may='cau', mieng='ranh', toc='roi', toc_mau='huyen', mai='hai-ben', ao='vo', vai_giap=True, dung_rong=True, tay=(-19, 78), phu=(18, 78), vk=(dao, 122))),
    ('Hợp Hoan tông', 'Nam, thanh niên, Hồ tộc', 'huyễn tu, quạt', dict(gioi='nam', tuoi='thanh', phai='hop-hoan', toc_nguoi='ho', da='hong', mat='trai-xoan', mat_kieu='dao-hoa', trong='#c8862c', may='lieu', mieng='cuoi', dau=('dien',), toc='nua-bui', toc_mau='huyen', mai='hai-ben', day='#d9ae4a', tram='#f4d983', ao='dai', tay=(-15, 68), phu=(14, 80), vk=(n2.quat, 236, 21), tay_truoc='trai')),
    ('Sát thủ lâu', 'Nữ, thanh niên, Nhân tộc', 'ám tu, song dao găm', dict(gioi='nu', tuoi='thanh', phai='sat-thu', toc_nguoi='nhan', da='trang', mat='nhon', mat_kieu='phuong', trong='#7a8ea8', may='kiem', mieng='', dau=('khan-che',), toc='ngan', toc_mau='huyen', mai='lech', ao='vo', phu_kien=('phi-tieu',), tay=(-17, 78), phu=(17, 78), vk=(gam, 118), vk2=(gam, 62))),
]
# cùng một phái, chỉ đổi giới tính, tuổi, mặt và tóc
_K = dict(phai='kiem-tong', toc_nguoi='nhan', tay=(-15, 79), phu=(14, 79), vk=(nv.sword, 116, 40))
TUOI = [
    ('Nam, thiếu niên', '', '', MAU[0][3]),
    ('Nam, thanh niên', '', '', dict(_K, gioi='nam', tuoi='thanh', da='trang', mat='trai-xoan', mat_kieu='phuong', trong='#4a4a5a', may='kiem', mieng='mim', toc='nua-bui', toc_mau='den', mai='hai-ben', day='#4a6d94', tram='#dfe5ee', ao='dai')),
    ('Nam, trung niên', '', '', dict(_K, gioi='nam', tuoi='trung', da='ngam', mat='vuong', mat_kieu='thuong', trong='#4a3020', may='ram', mieng='', dau=('seo-ma',), toc='bui-cao', toc_mau='huyen', rau='quai-non', day='#4a6d94', ao='dai')),
    ('Nam, lão niên', '', '', dict(_K, gioi='nam', tuoi='lao', da='hong', mat='dai', mat_kieu='sup', trong='#5a6a7a', may='bac-dai', may_mau='#e6dfd8', mieng='', toc='quan', toc_mau='bac', rau='ba-chom', day='#6b95bd', ao='dai')),
    ('Nữ, thiếu niên', '', '', dict(_K, gioi='nu', tuoi='thieu', da='hong', mat='tron', mat_kieu='tron', trong='#7a4a2c', may='ngang', mieng='cuoi', ma='#f2a0a0', toc='tet', toc_mau='nau', mai='ngang', day='#6b95bd', ao='vo')),
    ('Nữ, thanh niên', '', '', dict(_K, gioi='nu', tuoi='thanh', da='trang', mat='nhon', mat_kieu='dao-hoa', trong='#4a6f98', may='lieu', mieng='son', dau=('not-ruoi',), toc='duoi-ngua', toc_mau='den', mai='lech', day='#93bcd9', ao='dai')),
    ('Nữ, trung niên', '', '', dict(_K, gioi='nu', tuoi='trung', da='ngam', mat='trai-xoan', mat_kieu='phuong', trong='#3a2a24', may='lieu', mieng='son', toc='bui-thap', toc_mau='huyen', mai='hai-ben', soc_bac=True, day='#4a6d94', ao='dai')),
    ('Nữ, lão niên', '', '', dict(_K, gioi='nu', tuoi='lao', da='trang', mat='tron', mat_kieu='sup', trong='#4a4a52', may='ngang', may_mau='#a89c9c', mieng='xe', toc='bui-thap', toc_mau='bac', day='#4a6d94', ao='dai')),
]


def bang(ds, cot, tep, S=4, nen='#6f665e'):
    font = lambda n, b=True: ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if b else ""}.ttf', n)
    w, h = 116, 128
    ct = 100 if ds[0][1] else 56
    hang = -(-len(ds) // cot)
    im = Image.new('RGB', (cot * w * S, hang * (h * S + ct)), nen)
    dr = ImageDraw.Draw(im)
    for i, (a, b, c, d) in enumerate(ds):
        x, y = i % cot * w * S, i // cot * (h * S + ct)
        q = ve(d).image().crop((104 - w // 2, 152 - h, 104 + w // 2, 152))
        dr.ellipse((x + (w // 2 - 24) * S, y + (h - 14) * S, x + (w // 2 + 24) * S, y + (h - 3) * S), fill='#514a45')
        q = q.resize((w * S, h * S), 0)
        im.paste(q, (x, y), q)
        cx = x + w * S // 2
        dr.text((cx, y + h * S + 20), a, font=font(28), fill='#ffe9bf', anchor='mm')
        if b:
            dr.text((cx, y + h * S + 50), b, font=font(20, False), fill='#f3ece2', anchor='mm')
            dr.text((cx, y + h * S + 76), c, font=font(20, False), fill='#f3ece2', anchor='mm')
    im.save(tep)


if __name__ == '__main__':
    k = sys.argv[2] if len(sys.argv) > 2 else 'mau'
    bang(*((MAU, 5) if k == 'mau' else (TUOI, 4)), sys.argv[1])
