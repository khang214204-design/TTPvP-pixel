"""Vẽ hình chiêu thức, biểu tượng nút bấm và chữ tựa.
Chạy: python3 chieu.py <thư mục hình>  (FONT_TUA: font Protest Revolution)"""
import math, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pix import Sprite, ramp, noise, erode, dilate, shift, rgb, sheet

OUT = Path(sys.argv[1])
NGOC = ['#0d3a34', '#1c7560', '#3fc79a', '#9cf5cf', '#f4fff8']
LUA = ['#7d1f16', '#c23f1a', '#f2832a', '#ffc94f', '#fff6c8']
KIEM = ['#26346e', '#4a78d0', '#8fc4fa', '#d6eeff', '#ffffff']
LINE = '#1c1218'
TAU = math.tau


def vien_sang(s, m, cs, th=(1, 1, 1)):
    """Tô một mảng từ mép ngoài vào trong: đậm, sáng, trắng."""
    k = m
    for c, t in zip(cs, (*th, 0)):
        s.fill(k, c)
        for _ in range(t):
            k = erode(k)


def kiem_khi(i):
    """Kiếm khí lưỡi liềm bay sang phải, 44x72."""
    s = Sprite(44, 72)
    t = i / 4 * TAU
    a = s.ell(8, 36, 32, 34) & ~s.ell(-2 + math.sin(t) * .8, 36, 32, 40)
    vien_sang(s, a, KIEM[1:], (1, 2, 2))
    for j in range(5):
        y = 12 + j * 12
        L = 10 + 6 * math.sin(t + j * 1.9)
        x = 24 + 10 * math.cos((y - 36) / 34 * 1.4)
        m = s.stroke([(x - L - 8, y), (x - 8, y)], 1)
        s.fill(m & ~a, KIEM[1 + j % 2])
    return s


def ban_tay(s, cx, cy, k, cs, th=(1, 2, 3), xoay=0.):
    """Bàn tay xoè nhìn thẳng, ngón hướng lên."""
    F = [(-15, -8, -17, -33, 7.4), (-5.4, -13, -6, -43, 7.8), (4.6, -13, 5.6, -41, 7.8), (13.6, -8, 16, -31, 7)]
    m = s.poly([(cx - 20 * k, cy - 9 * k), (cx - 8 * k, cy - 14 * k), (cx + 10 * k, cy - 14 * k), (cx + 18 * k, cy - 8 * k), (cx + 18 * k, cy + 12 * k), (cx + 9 * k, cy + 25 * k), (cx - 9 * k, cy + 25 * k), (cx - 18 * k, cy + 12 * k)])
    for a, b, c, d, w in F:
        m |= s.stroke([(cx + a * k, cy + b * k), (cx + c * k, cy + d * k)], w * k, (w - 1.6) * k)
    m |= s.stroke([(cx + 13 * k, cy + 12 * k), (cx + 24 * k, cy + 1 * k), (cx + 28 * k, cy - 9 * k)], 9 * k, 6 * k)
    vien_sang(s, m, cs, th)
    # khe ngón, chỉ tay và xoáy linh lực giữa lòng bàn tay
    for a in (-10, 0, 9.4):
        s.fill(s.stroke([(cx + a * k, cy - 15 * k), (cx + a * k * 1.05, cy - 9 * k)], 1.3) & m, cs[0])
    for a in range(3):
        p = [(cx + math.cos(xoay + a * TAU / 3 + u) * u * 4.2 * k, cy + 4 * k + math.sin(xoay + a * TAU / 3 + u) * u * 4.2 * k) for u in np.linspace(.3, 2.8, 7)]
        s.fill(s.stroke(p, 1.7) & erode(m), cs[0])
    return m


def chuong(i):
    """Thanh mộc chưởng, 56x64."""
    s = Sprite(56, 64)
    for j in range(4):
        y = 18 + j * 10
        L = 6 + 5 * math.sin(i / 4 * TAU + j * 2)
        s.fill(s.stroke([(3, y), (6 + L, y)], 1.6, 1), NGOC[2 if j % 2 else 1])
    ban_tay(s, 28, 40, .82, NGOC, (1, 1, 2), i / 4 * TAU / 3)
    return s


def dai_thu_an(i):
    """Đại thủ ấn từ trời giáng xuống, 190x200."""
    s = Sprite(190, 200)
    ban_tay(s, 92, 122, 2.6, NGOC, (2, 3, 5), i / 4 * TAU / 3)
    a = s.px[..., 3] > 0
    n = noise(190, 200, 20, 26, 3 + i, 3)
    s.fill(erode(erode(erode(a))) & (n > .6), NGOC[4])
    s.fill(erode(erode(erode(a))) & (n < .36), NGOC[2])
    return s


def day_leo(i, n=8):
    """Linh đằng đâm lên từ đất, 84x108, đáy y=106. Khung 0-3 mọc, 4-5 giữ, 6-7 rút."""
    s = Sprite(84, 108)
    g = [.18, .55, .9, 1.04, 1, .96, .6, .22][i]
    rp = ramp('#1a2f22', '#28503a', '#3f7a52', '#66a868', '#a5d989')
    for x0, L, b, w, sg in ((30, 62, -9, 8, 1), (54, 68, 10, 8, -1), (42, 98, 2, 12, 1), (18, 38, -9, 6, -1), (66, 42, 9, 6, 1)):
        L *= g
        q = [(x0 + b * (u ** 1.4) * 1.3 + math.sin(u * 5 + i * .5) * 4.4 * sg, 107 - L * u) for u in np.linspace(0, 1, 7)]
        m = s.stroke(q, w, 1)
        s.part(m, rp, LINE, base=.5, vol=1.3, round_=1.8)
        for u in (.3, .5, .72):
            k = int(u * 6)
            x, y = q[k]
            if L > 26:
                for d in (-1, 1):
                    s.part(s.poly([(x, y, 1), (x + d * 6, y - 6), (x + d * 9, y - 5, 1), (x + d * 6, y - 1)]), rp, LINE, base=.8)
        s.dots([(q[-1][0], q[-1][1] + 1), (q[-1][0], q[-1][1] + 2)], NGOC[4])
    for d in (-1, 1):  # đất vỡ
        for r in (12, 24, 34):
            s.part(s.poly([(42 + d * r - 5, 107), (42 + d * r, 97 - (3 if r == 24 else 0)), (42 + d * r + 6, 107)], False), ramp('#352833', '#61494a', '#927266'), LINE)
    return s


def cau_lua(i):
    """Hoả cầu bay sang phải, 52x34."""
    s = Sprite(52, 34)
    x, y = np.meshgrid(np.arange(52) + .5, np.arange(34) + .5)
    t = i / 4 * TAU
    u = (36 - x) / 34
    wob = np.sin(u * 8 - t) * 2.6 * np.clip(u, 0, 1)
    head = 1 - np.hypot(x - 37, y - 17) / 13
    wd = 11 * np.sqrt(np.clip(1 - u, 0, 1))
    tail = np.where(u > 0, (1 - np.abs(y - 17 - wob) / np.maximum(wd, .1)) * np.maximum(1 - u * .95, .02), -9)
    v = np.maximum(head * 1.5, tail)
    for k, c in zip((.02, .22, .46, .7, .95), LUA):
        s.fill(v > k, c)
    return s


def tru_lua(i, n=8):
    """Cột lửa phun từ đất, 60x130, đáy y=128."""
    s = Sprite(60, 130)
    x, y = np.meshgrid(np.arange(60) + .5, np.arange(130) + .5)
    g = [.25, .7, 1, 1, 1, .85, .55, .25][i]
    t = i / n * TAU
    u = (128 - y) / (120 * g)
    sw = np.sin(u * 7 - t * 2) * 3.4 * u + np.sin(u * 15 - t * 3) * 1.6
    wd = (19 * (1 - u) ** .45 * (.75 + .25 * np.cos(u * 9 - t * 2))) * (1 if i < 6 else .7) if False else 19 * np.clip(1 - u, 0, 1) ** .45 * (.78 + .22 * np.cos(u * 9 - t * 2)) * (1 if i < 5 else .75)
    v = np.where(u < 1, 1 - np.abs(x - 30 - sw) / np.maximum(wd, .1), -9) * np.maximum(1.2 - u * .55, .05)
    for k, c in zip((.02, .2, .42, .64, .86), LUA):
        s.fill(v > k, c)
    for j in range(7):
        p = (i / n + j / 7) % 1
        s.dots([(30 + math.sin(j * 2.4 + p * 4) * 24, 120 - p * 116 * g), (31 + math.sin(j * 2.4 + p * 4) * 24, 120 - p * 116 * g)], LUA[3 if p < .5 else 2])
    return s


def rong_dau(i):
    """Đầu hoả long quay phải, 92x70, cổ nối ở (14, 40)."""
    s = Sprite(92, 70)
    rp = ramp('#7d1f16', '#b53a1a', '#e8752a', '#ffb547', '#ffe89a')
    o = 5 * (i % 2)
    # bờm lửa
    for a, b, c in (((30, 26), (14, 12), (2, 14)), ((26, 32), (10, 26), (-1, 30)), ((30, 46), (14, 52), (3, 60)), ((36, 22), (24, 6), (12, 2))):
        s.part(s.stroke([a, b, (c[0], c[1] + (i % 2) * 3)], 9, 1), rp, None, base=.4, vol=1)
    s.part(s.poly([(4, 32), (30, 24), (44, 30), (42, 50), (26, 54), (4, 50)]), rp, LINE, base=.5, vol=1.4)
    # hàm dưới, hàm trên
    s.fill(s.poly([(44, 36), (76, 38), (70, 50 + o), (44, 50)], False), '#3e0f10')
    s.part(s.poly([(36, 46), (52, 49 + o * .6), (68, 50 + o), (74, 48 + o, 1), (70, 57 + o), (50, 60 + o * .7), (34, 56)]), rp, LINE, base=.5, vol=1.4)
    s.part(s.poly([(30, 32), (40, 20), (54, 20), (64, 25), (76, 23), (85, 28), (86, 36), (78, 39), (60, 39), (46, 43), (34, 46)]), rp, LINE, base=.62, vol=1.5)
    for x in (54, 61, 68, 76):
        s.fill(s.poly([(x, 38, 1), (x + 5, 38, 1), (x + 2.4, 45, 1)], False), '#fff6c8')
    for x in (56, 63):
        s.fill(s.poly([(x, 50 + o, 1), (x + 5, 50 + o, 1), (x + 2.4, 44 + o, 1)], False), '#fff6c8')
    # sừng, râu, mắt
    for a, b, c in (((42, 21), (32, 10), (20, 8)), ((49, 20), (44, 8), (34, 2))):
        s.fill(s.stroke([a, b, c], 6, 2), LINE)
        s.fill(s.stroke([a, b, c], 3.6, 1), '#ffe89a')
    s.fill(s.stroke([(82, 30), (90, 20 + i % 2 * 3), (80, 11), (68, 13)], 1.8, 1), '#ffd257')
    s.fill(s.poly([(48, 25, 1), (62, 30, 1), (58, 33, 1), (51, 31, 1)], False), LINE)
    s.fill(s.poly([(51, 27, 1), (60, 30.4, 1), (57, 32, 1), (52, 30.4, 1)], False), '#ffffff')
    s.dots([(56, 29), (56, 30)], '#c23f1a')
    s.fill(s.stroke([(46, 23), (54, 24), (63, 28)], 2.2, 1), '#7d1f16')
    s.dots([(80, 28), (81, 28)], LINE)
    return s


def rong_dot():
    """Đốt thân hoả long, 44x44, xoay lúc chạy (hướng phải)."""
    s = Sprite(44, 44)
    rp = ramp('#7d1f16', '#b53a1a', '#e8752a', '#ffb547', '#ffe89a')
    s.part(s.poly([(4, 13, 1), (16, 2), (12, 12), (26, 3), (23, 13), (36, 6), (32, 16)], False), rp, None, base=.8, vol=0)
    s.part(s.ell(22, 24, 18, 13), rp, LINE, base=.5, vol=1.5)
    for x in (10, 17, 24, 31):
        s.fill(s.stroke([(x, 16), (x + 4, 21), (x, 27)], 1), '#8f2a16')
    s.fill(s.stroke([(7, 31), (22, 34), (37, 31)], 2.4), '#ffe89a')
    return s


def phi_kiem():
    """Phi kiếm quay phải, 70x15."""
    s = Sprite(70, 15)
    s.fill(s.poly([(14, 4), (58, 4.4), (69, 7.5), (58, 10.6), (14, 11)], False), KIEM[1])
    s.fill(s.poly([(14, 5), (58, 5.4), (67, 7.5), (58, 9.6), (14, 10)], False), KIEM[3])
    s.fill(s.poly([(14, 6.4), (62, 6.8), (62, 8.2), (14, 8.4)], False), KIEM[4])
    s.fill(s.stroke([(13, 1), (13, 14)], 3), '#c08a2c')
    s.fill(s.stroke([(3, 7.5), (12, 7.5)], 3.4), '#26346e')
    s.dots([(2, 7), (1, 7)], '#dc6a60')
    return s


def no(i, cs, n=7, w=96):
    """Nổ sáng, 96x96."""
    s = Sprite(w, w)
    c, p = w / 2, (i + 1) / n
    r = 42 * (1 - (1 - p) ** 2.4)
    th = 11 * (1 - p) + .6
    for d, q in ((0, 1), (1, 2), (3, 3)):
        s.fill(s.ell(c, c, r - d, r - d) & ~s.ell(c, c, r - th + d * .6, r - th + d * .6), cs[q])
    for k in range(14):
        a = k / 14 * TAU + (k % 2) * .2
        r0, r1 = r * .5, min(47, r * (1.12 if k % 2 else .82) + 4)
        if p < .9:
            s.fill(s.stroke([(c + math.cos(a) * r0, c + math.sin(a) * r0), (c + math.cos(a) * r1, c + math.sin(a) * r1)], 3.4 * (1 - p) + .8, .8), cs[4 if k % 3 else 3])
    if p < .5:
        s.fill(s.ell(c, c, 22 * (1 - p * 1.8), 22 * (1 - p * 1.8)), cs[4])
    return s


def cham(i, w=72):
    """Tia va chạm khi trúng đòn, 72x72, 5 khung."""
    s = Sprite(w, w)
    c, p = w / 2, i / 5
    r = np.random.default_rng(7)
    for k in range(9):
        a = k / 9 * TAU + r.uniform(-.2, .2)
        L = r.uniform(16, 34)
        a0, a1 = L * (p ** .6) * .9, L * (.45 + p * .55)
        if a1 > a0 + 1:
            s.fill(s.stroke([(c + math.cos(a) * a0, c + math.sin(a) * a0), (c + math.cos(a) * a1, c + math.sin(a) * a1)], 4.6 * (1 - p) + .6, .8), '#ffffff' if k % 2 else '#ffe6a6')
    if i < 2:
        s.fill(s.ell(c, c, 12 - i * 5, 12 - i * 5), '#ffffff')
    return s


# ---------------------------------------------------------------- biểu tượng 28x28
def bt(ten):
    s = Sprite(28, 28)
    S = lambda pts, w, c, w2=None: s.fill(s.stroke(pts, w, w2), c)
    if ten == 'kiem':
        S([(6, 22), (22, 6)], 5, KIEM[1], 2); S([(7, 21), (22, 6)], 2.6, KIEM[4], 1); S([(5, 15), (13, 23)], 2.6, '#e2b95a'); S([(3, 25), (7, 21)], 3, '#c08a2c')
    elif ten == 'chuong':
        ban_tay(s, 13, 16, .42, NGOC, (1, 1, 1))
    elif ten == 'gay':
        S([(5, 24), (18, 10)], 3.6, '#6e4329'); S([(6, 23), (18, 10)], 1.4, '#c98a4a')
        for r, c in ((7, LUA[1]), (5, LUA[2]), (3, LUA[3]), (1.4, LUA[4])):
            s.fill(s.poly([(20, 1 + 7 - r, 1), (20 + r, 9), (20, 9 + r), (20 - r, 9)]), c)
    elif ten == 'kiem-khi':
        a = s.ell(8, 14, 15, 13) & ~s.ell(2, 14, 15, 16)
        vien_sang(s, a, KIEM[1:], (1, 1, 1)); S([(3, 9), (11, 9)], 1.4, KIEM[2]); S([(2, 18), (12, 18)], 1.4, KIEM[2])
    elif ten == 'thuan-tram':
        S([(2, 24), (26, 4)], 5, KIEM[1], 1); S([(4, 22.6), (25, 5)], 2.4, KIEM[4], 1)
        for d in (0, 5):
            S([(2 + d, 12), (11 + d, 5)], 1.4, KIEM[2]); S([(14 + d, 24), (22 + d, 17)], 1.4, KIEM[2])
    elif ten == 'van-kiem':
        for x, y in ((7, 3), (14, 8), (21, 3), (10, 14), (18, 14)):
            S([(x, y - 2), (x, y + 10)], 3.6, KIEM[1], 1.4); S([(x, y - 1), (x, y + 9)], 1.4, KIEM[4]); S([(x - 2.6, y), (x + 2.6, y)], 1.6, '#e2b95a')
    elif ten == 'linh-dang':
        rp = ramp('#28503a', '#3f7a52', '#66a868', '#a5d989')
        for q, w in (([(8, 27), (5, 18), (10, 11), (6, 4)], 5), ([(20, 27), (24, 19), (18, 12), (22, 5)], 5), ([(14, 27), (11, 18), (16, 10), (14, 1)], 6)):
            s.part(s.stroke(q, w, 1), rp, '#12241a', base=.7)
    elif ten == 'dai-thu-an':
        ban_tay(s, 13, 17, .5, NGOC, (1, 1, 2)); S([(1, 26.4), (27, 26.4)], 2, NGOC[3])
    elif ten == 'hoa-cau':
        im = cau_lua(1).px[4:30, 8:52]
        s.px[2:28][:, :28] = np.asarray(Image.fromarray(im).resize((28, 26), 0))
    elif ten == 'hoa-tru':
        im = Image.fromarray(tru_lua(3).px[20:130, 4:56]).resize((28, 28), 0)
        s.px[:] = np.asarray(im)
    elif ten == 'hoa-long':
        s.px[3:25] = np.asarray(Image.fromarray(rong_dau(1).px[0:66, 8:92]).resize((28, 22), Image.BOX))
        s.px[..., 3] = np.where(s.px[..., 3] > 120, 255, 0)
    elif ten == 'do':
        m = s.poly([(14, 2, 1), (24, 6, 1), (23, 16), (14, 26, 1), (5, 16), (4, 6, 1)])
        vien_sang(s, m, ['#5e3b20', '#e2b95a', '#5e3b20', '#b88439'], (1, 1, 1)); s.fill(s.ell(14, 13, 5, 5) & ~s.ell(14, 13, 3.4, 3.4), '#fbe79a'); s.fill(s.ell(14, 13, 1.6, 1.6), '#fbe79a')
    elif ten == 'ne':
        for y, a, b in ((8, 4, 20), (14, 1, 25), (20, 7, 18)):
            S([(a, y), (b, y)], 2.6, '#6d95c8', 2.6); S([(a + 2, y), (b, y)], 1.2, '#eef4fb')
        S([(20, 7), (26, 14), (20, 21)], 3, '#eef4fb')
    elif ten == 'nhay':
        S([(6, 14), (14, 5), (22, 14)], 4, '#d6b083'); S([(6, 14), (14, 5), (22, 14)], 1.8, '#fff6e0'); S([(8, 22), (14, 15), (20, 22)], 3, '#927266')
    elif ten == 'dot-mach':
        m = s.poly([(14, 1, 1), (19, 10), (22, 17), (20, 24), (14, 27), (8, 24), (6, 17), (9, 10)])
        vien_sang(s, m, ['#5e1a24', '#b3262c', '#e8433a'], (1, 2))
        s.fill(s.poly([(14, 10, 1), (17, 16), (18, 20), (14, 24), (10, 20), (11.4, 17), (13, 18)]), '#ffb347'); s.fill(s.ell(14, 21, 2, 2.4), '#fff6c8')
    return s


BT = ['kiem', 'chuong', 'gay', 'kiem-khi', 'thuan-tram', 'van-kiem', 'linh-dang', 'dai-thu-an', 'hoa-cau', 'hoa-tru', 'hoa-long', 'do', 'ne', 'nhay', 'dot-mach']


def tua(txt, size, ten):
    """Chữ tựa cọ: tô vàng xuống đỏ, viền tối."""
    f = ImageFont.truetype(os.environ.get('FONT_TUA', 'ProtestRevolution-Regular.ttf'), size)
    b = f.getbbox(txt)
    w, h = b[2] - b[0] + 10, b[3] - b[1] + 10
    m = Image.new('L', (w, h))
    ImageDraw.Draw(m).text((5 - b[0], 4 - b[1]), txt, font=f, fill=255)
    a = np.asarray(m) > 120
    o = np.zeros((h, w, 4), np.uint8)
    v = dilate(dilate(a))
    o[v | shift(v, 0, 2)] = (*rgb('#1a0a10'), 255)
    o[shift(a, 0, 2) | shift(a, 0, 1)] = (*rgb('#7d1f1c'), 255)
    c = np.array([rgb(q) for q in ('#fff3c4', '#ffdf8a', '#ffbe55', '#f58f38', '#dd5a2a')], np.uint8)
    y = np.repeat(np.arange(h)[:, None], w, 1)
    i = np.clip((y / h * 5 + ((y + np.arange(w)) % 2) * .3 - .15).astype(int), 0, 4)
    o[a, :3] = c[i][a]
    Image.fromarray(o, 'RGBA').save(OUT / f'{ten}.png')


def luu(fr, ten):
    sheet([f.image() for f in fr]).save(OUT / f'{ten}.png')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    luu([kiem_khi(i) for i in range(4)], 'kiem-khi')
    luu([dai_thu_an(i) for i in range(4)], 'dai-thu-an')
    luu([day_leo(i) for i in range(8)], 'linh-dang')
    luu([tru_lua(i) for i in range(8)], 'hoa-tru')
    luu([rong_dau(i) for i in range(2)], 'rong-dau')
    luu([rong_dot()], 'rong-dot')
    luu([phi_kiem()], 'phi-kiem')
    for t, c in (('ngoc', NGOC), ('lua', LUA), ('kiem', KIEM)):
        luu([no(i, c) for i in range(7)], f'no-{t}')
    luu([cham(i) for i in range(5)], 'cham')
    luu([bt(t) for t in BT], 'bieu-tuong')
    tua('Sinh Tử  Đài', 62, 'tua')
    tua('Sinh Tử  Chiến', 46, 'chu-chien')
    tua('Thắng', 58, 'chu-thang')
    tua('Bại', 58, 'chu-bai')
