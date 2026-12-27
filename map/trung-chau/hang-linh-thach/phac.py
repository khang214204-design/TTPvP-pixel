"""Phác bố cục khu Hang linh thạch, góc chéo 2:1, 1920x1080 (map thật gấp đôi). Ra phac-1.png (gửi Gemini) và phac-1-chu-thich.png (có số để đọc)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont
W, H, CAO = 1920, 1080, 92
random.seed(5)
san = Image.new('L', (W, H), 0); d = ImageDraw.Draw(san)
def phong(x, y, r, meo=.1, k=0): # phòng hang: hình bầu dục dẹt 2:1, mép lồi lõm
    p = []
    for i in range(72):
        a = i / 72 * 2 * math.pi; q = r * (1 + meo * math.sin(a * 3 + k) + meo * .7 * math.sin(a * 5 + k * 2)); p.append((x + math.cos(a) * q, y + math.sin(a) * q / 2))
    d.polygon(p, fill=255)
def ham(ds, r): # đường hầm nối các điểm
    for (a, b), (c, e) in zip(ds, ds[1:]):
        n = int(math.hypot(c - a, e - b) / 6) + 1
        for i in range(n + 1): x, y = a + (c - a) * i / n, b + (e - b) * i / n; d.ellipse((x - r, y - r * .5, x + r, y + r * .5), fill=255)
ham([(-60, 1010), (150, 905), (330, 815)], 105); phong(350, 800, 215, .08, 1)                      # cửa hang
ham([(270, 740), (170, 640), (250, 540)], 62); phong(270, 520, 95, .1, 2)                          # ngã rẽ cụt
ham([(450, 740), (600, 650), (700, 580)], 78); phong(810, 480, 335, .07, .4)                       # mỏ linh thạch
ham([(1010, 380), (1130, 290), (1290, 235), (1400, 300), (1440, 400), (1450, 500)], 56); phong(1225, 250, 80, .1, 3) # ngách tối
phong(1130, 128, 78, .08, 1)                                                                       # ngách kín có rương
phong(1470, 640, 365, .06, 2.2); phong(1745, 420, 135, .08, .5); ham([(1620, 520), (1720, 440)], 80) # hang lò thuốc, hồ linh nhũ
ham([(1290, 790), (1090, 880), (850, 905), (620, 880), (480, 830)], 58)                            # lối tắt ra
F = np.asarray(san) > 0; rng = np.random.default_rng(3)
def nhieu(o): a = rng.random((H // o + 2, W // o + 2)).astype('f4'); return np.asarray(Image.fromarray(a).resize((W + o, H + o), Image.BICUBIC))[:H, :W]
n = nhieu(60) * .5 + nhieu(18) * .3 + nhieu(5) * .2
mat = np.zeros((H, W), bool); sau = np.zeros((H, W), 'f4')                                        # vách đá phía sau mỗi phòng
for k in range(1, CAO + 1): s = np.zeros_like(F); s[:-k] = F[k:]; moi = s & ~F & ~mat; mat |= moi; sau[moi] = k / CAO
A = np.zeros((H, W, 3), 'f4'); A[:] = (38, 40, 58); A *= (.75 + n * .5)[..., None]
A[F] = (np.array((104, 100, 112)) * (.72 + n[F][:, None] * .55)); soc = .78 + .22 * np.sin(np.arange(W) / 9 + nhieu(30) * 9)
A[mat] = np.array((82, 80, 100)) * ((.55 + .6 * sau[mat]) * soc[mat])[:, None]
im = Image.fromarray(A.clip(0, 255).astype('u1')); g = ImageDraw.Draw(im)
def tinh(x, y, c, m=('#2c7fd0', '#6cc4ff', '#d4f4ff')): # cụm linh thạch
    for dx, t, w in ((-.5, .62, .2), (.5, .7, .2), (0, 1, .26), (.24, .45, .16)):
        a, h, r = x + dx * c, c * 1.5 * t, c * w; g.polygon([(a - r, y), (a - r * .8, y - h * .7), (a, y - h), (a, y)], fill=m[1], outline='#10203c'); g.polygon([(a, y), (a, y - h), (a + r * .8, y - h * .7), (a + r, y)], fill=m[0], outline='#10203c'); g.line([(a - r * .3, y - 4), (a - r * .3, y - h * .7)], fill=m[2], width=2)
def da(x, y, r): g.polygon([(x - r, y), (x - r * .7, y - r * .7), (x, y - r), (x + r * .8, y - r * .6), (x + r, y), (x + r * .3, y + r * .3), (x - r * .5, y + r * .3)], fill='#6d6a7c', outline='#1c1b28'); g.polygon([(x - r * .6, y - r * .6), (x, y - r), (x + r * .2, y - r * .4), (x - r * .3, y - r * .2)], fill='#918da0')
def go(x, y, h=110, w=120, dy=-60): # khung gỗ chống hầm, bắc chéo
    for a, b in ((x, y), (x + w, y + dy)): g.rectangle((a - 7, b - h, a + 7, b), fill='#8a5c34', outline='#2a1a10')
    g.polygon([(x - 14, y - h), (x + w + 14, y + dy - h - 7), (x + w + 14, y + dy - h + 12), (x - 14, y - h + 19)], fill='#a87444', outline='#2a1a10')
def thung(x, y, c=26, m=('#b98650', '#8a5c34', '#6b4526')): g.polygon([(x, y), (x + c, y - c / 2), (x + c, y - c * 1.4), (x, y - c * .9)], fill=m[1], outline='#2a1a10'); g.polygon([(x, y), (x - c, y - c / 2), (x - c, y - c * 1.4), (x, y - c * .9)], fill=m[2], outline='#2a1a10'); g.polygon([(x, y - c * .9), (x + c, y - c * 1.4), (x, y - c * 1.9), (x - c, y - c * 1.4)], fill=m[0], outline='#2a1a10')
def ray(ds): # đường ray xe mỏ
    for (a, b), (c, e) in zip(ds, ds[1:]):
        L = math.hypot(c - a, e - b); m = int(L / 20)
        for i in range(m): x, y = a + (c - a) * i / m, b + (e - b) * i / m; g.line([(x - 13, y - 9), (x + 13, y + 9)] if (c - a) * (e - b) < 0 else [(x - 13, y + 9), (x + 13, y - 9)], fill='#6b4526', width=6)
        for s in (-1, 1): q = 6 * s if (c - a) * (e - b) < 0 else 6 * s; g.line([(a + q, b + 5 * s * (1 if (c - a) * (e - b) < 0 else -1)), (c + q, e + 5 * s * (1 if (c - a) * (e - b) < 0 else -1))], fill='#b8bcc8', width=3)
# cửa hang: ánh ngày tràn vào
sangg = Image.new('L', (W, H), 0); q = ImageDraw.Draw(sangg); q.polygon([(0, 900), (0, 1080), (150, 1080), (420, 830), (330, 760)], fill=95); from PIL import ImageFilter; sangg = sangg.filter(ImageFilter.GaussianBlur(40)); im = Image.composite(Image.new('RGB', (W, H), '#ffe9b0'), im, Image.composite(sangg, Image.new('L', (W, H), 0), san)); g = ImageDraw.Draw(im)
for x, y, c in ((170, 838, 44), (232, 800, 30), (265, 905, 30), (455, 872, 34), (545, 775, 40), (500, 700, 26)): tinh(x, y, c)
da(395, 760, 34); da(300, 480, 30); da(235, 500, 26); da(265, 540, 22)
# mỏ
ray([(560, 672), (800, 552), (1010, 447)]); ray([(800, 552), (930, 617)]); x, y = 905, 498; g.polygon([(x - 34, y), (x + 14, y - 24), (x + 40, y - 10), (x + 40, y - 40), (x + 14, y - 54), (x - 34, y - 32)], fill='#7a6a5c', outline='#1c1b28'); tinh(x + 2, y - 28, 20)
go(520, 700, 120, 110, -58); go(950, 420, 120, 110, -50)
for x, y, c in ((560, 470, 56), (640, 400, 40), (760, 345, 60), (870, 340, 36), (1060, 560, 44), (640, 600, 30), (820, 640, 36), (985, 610, 28)): tinh(x, y, c)
for x, y, r in ((700, 380, 26), (1090, 490, 24), (735, 630, 22), (600, 545, 22)): da(x, y, r)
thung(1045, 520); thung(1000, 545, 20)
# ngách tối: đá rơi, vách nứt, rương
for x, y, r in ((1115, 310, 18), (1180, 262, 15), (1270, 262, 20), (1345, 268, 15), (1400, 335, 18), (1235, 290, 12)): da(x, y, r)
g.line([(1165, 168), (1176, 186), (1166, 200), (1184, 216), (1178, 230)], fill='#0a0a12', width=6); g.line([(1176, 186), (1192, 194)], fill='#0a0a12', width=4)
x, y = 1125, 140; g.rectangle((x - 24, y - 26, x + 24, y), fill='#8c2f2a', outline='#1a0c0a', width=2); g.rectangle((x - 24, y - 36, x + 24, y - 22), fill='#b04a34', outline='#1a0c0a', width=2); g.rectangle((x - 5, y - 28, x + 5, y - 16), fill='#f0cd6c'); tinh(1075, 132, 20); tinh(1180, 118, 18)
# hang lò thuốc
for r, m in ((190, '#5b5868'), (160, '#807c8e'), (118, '#6a6678')): g.ellipse((1470 - r, 640 - r / 2, 1470 + r, 640 + r / 2), fill=m, outline='#1c1b28', width=3)
hao = Image.new('L', (W, H), 0); ImageDraw.Draw(hao).ellipse((1290, 480, 1650, 720), fill=120); hao = hao.filter(ImageFilter.GaussianBlur(45)); im = Image.composite(Image.new('RGB', (W, H), '#5cf0a0'), im, hao); g = ImageDraw.Draw(im); x, y = 1470, 652
for a in (-36, 0, 36): g.polygon([(x + a - 7, y - 30), (x + a + 7, y - 30), (x + a * 1.25 + 4, y + (8 if a == 0 else 0)), (x + a * 1.25 - 4, y + (8 if a == 0 else 0))], fill='#5a4632', outline='#14100c')
g.ellipse((x - 58, y - 108, x + 58, y - 14), fill='#7d6240', outline='#14100c', width=3); g.ellipse((x - 46, y - 118, x + 46, y - 90), fill='#3a2c1c', outline='#14100c', width=3)
for a, h in ((-26, 40), (-8, 66), (12, 54), (28, 34)): g.polygon([(x + a - 14, y - 102), (x + a, y - 104 - h), (x + a + 14, y - 102)], fill='#46e08c'); g.polygon([(x + a - 7, y - 102), (x + a, y - 104 - h * .6), (x + a + 7, y - 102)], fill='#d8ffe6')
g.ellipse((x - 20, y - 66, x + 20, y - 34), fill='#46e08c', outline='#14100c', width=3)
for x, y, c in ((1190, 590, 44), (1260, 530, 34), (1350, 490, 40), (1330, 780, 34), (1620, 790, 42), (1760, 700, 48), (1800, 620, 32)): tinh(x, y, c)
for x, y in ((1230, 710), (1700, 745)): thung(x, y, 24)
for x, y in ((1290, 700), (1310, 712)): g.ellipse((x - 11, y - 26, x + 11, y), fill='#8c4a34', outline='#1a0c0a')
# hồ linh nhũ
g.ellipse((1660, 385, 1835, 468), fill='#e8fbff', outline='#8fd0e8', width=6); g.ellipse((1690, 400, 1790, 440), outline='#b0e4f4', width=3)
for x, h in ((1690, 70), (1730, 92), (1775, 64), (1810, 48)): g.polygon([(x - 11, 330), (x + 11, 330), (x, 330 + h * .6)], fill='#a8b8d0', outline='#1c1b28')
# lối tắt: thềm đá tụt xuống
for i in range(3): g.polygon([(1080 - i * 34, 846 + i * 17), (1150 - i * 34, 881 + i * 17), (1116 - i * 34, 898 + i * 17), (1046 - i * 34, 863 + i * 17)], fill=('#a09cb0', '#8a869a', '#747084')[i], outline='#1c1b28')
for x, y, c in ((880, 868, 26), (700, 915, 20)): tinh(x, y, c)
im.save('phac-1.png')
F1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
for s, x, y in (('1', 330, 855), ('2', 200, 610), ('3', 740, 480), ('4', 1290, 215), ('5', 1130, 62), ('6', 1470, 735), ('7', 1750, 500), ('8', 960, 900)): g.ellipse((x - 27, y - 27, x + 27, y + 27), fill='#8c2f2a', outline='#ffe9b8', width=4); g.text((x, y), s, font=F1, fill='#ffe9b8', anchor='mm')
im.save('phac-1-chu-thich.png')
