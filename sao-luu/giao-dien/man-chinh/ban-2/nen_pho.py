"""Cảnh màn chính bản 2: con đường đá trước tông môn nhìn từ trên xuống, trời vừa tạnh mưa, nắng xiên. python3 nen_pho.py <thư mục ra>"""
import sys
import numpy as np
from PIL import Image
from pix import Sprite, ramp, noise, blur

RA = sys.argv[1] + '/'
W, H = 960, 640
yy, xx = np.mgrid[:H, :W].astype(float)
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
bay = np.tile(B, (H // 4, W // 4))
r = np.random.default_rng(5)
u = xx + (yy - 320) * .13 + (noise(W, H, 90, 90, 1) - .5) * 3  # các dải đá hơi xiên
MEP = 424  # mép lề đường
a = np.zeros((H, W, 3))
n1, n2, n3 = noise(W, H, 7, 5, 2), noise(W, H, 40, 26, 3), noise(W, H, 3, 2, 4)

# mặt đường: dải đá sáng xen dải đá xanh
P, S = 104, 58
k = np.floor((u - MEP - 26) / P).astype(int)
v = (u - MEP - 26) % P
sang = v < S
dai = np.where(sang, 88, 46)
lech = (k * 37 % 80) + np.where(sang, 0, 19)
o = np.floor((yy + lech) / dai).astype(int)
vy = (yy + lech) % dai
tone = r.random((60, 40))[(k + 5) % 60, (o + 5) % 40]
mau_s, mau_t = np.array([226, 214, 190.]), np.array([112, 112, 122.])
q = np.where(sang[..., None], mau_s, mau_t)
q = q * (1 + ((tone - .5) * .16 + (n1 - .5) * .16 + (n2 - .5) * .14)[..., None])
khe = np.where(sang, (v < 2) | (v > S - 2.2) | (vy < 1.6), (vy < 1.6) | (np.abs(v - S - 23) < .9))
q[khe] *= .58
sut = sang & (((v < 7) | (v > S - 7) | (vy < 5)) & (n1 > .66))  # mép đá sứt
q[sut] = q[sut] * .72
nut = (np.abs(noise(W, H, 34, 30, 9) - .5) < .005) & (noise(W, H, 50, 50, 10) > .62)
q[nut & sang] *= .72
ngam = np.clip((noise(W, H, 60, 34, 12) - .52) * 5, 0, 1)  # chỗ còn ướt
q *= (1 - ngam * .22)[..., None]
a[:] = q
# trận pháp khắc trên đường: hai vòng, tám quẻ và hình thái cực, nét khắc lõm
CX, CY = 700, 330
dx, dy = xx - CX, (yy - CY) / .48
R, goc = np.hypot(dx, dy), np.arctan2(dy, dx)
net = (np.abs(R - 196) < 2.4) | (np.abs(R - 184) < 1.1) | (np.abs(R - 128) < 1.8) | (np.abs(R - 62) < 1.8)
QUE = (7, 3, 5, 1, 0, 4, 2, 6)
for i, b in enumerate(QUE):
    g0 = (goc - i * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi
    ng = np.sin(g0) * R
    for j in range(3):
        m = (np.abs(R * np.cos(g0) - (142 + j * 13)) < 3.4) & (np.abs(ng) < 25) & (np.cos(g0) > 0)
        net |= m & ((np.abs(ng) > 4) | bool(b >> j & 1))
am = (R < 62) & (((dx > 0) & (np.hypot(dx, dy + 31) > 31)) | (np.hypot(dx, dy - 31) < 31)) & (np.hypot(dx, dy - 31) > 8) | (np.hypot(dx, dy + 31) < 8)
net |= am & (R < 60)
a[net] *= .55
sangnet = np.roll(net, 1, 0) & ~net
a[sangnet] = a[sangnet] * .7 + np.array([200, 190, 168]) * .3
# lề đường bên trái: gạch vuông dẹt theo góc nhìn
le = u < MEP
gx, gy = (u + 8) % 62, (yy + (np.floor((u + 8) / 62) % 2) * 15) % 30
t2 = r.random((40, 40))[(np.floor((u + 8) / 62).astype(int)) % 40, (np.floor((yy + (np.floor((u + 8) / 62) % 2) * 15) / 30).astype(int)) % 40]
g = np.array([104, 96, 98.]) * (1 + ((t2 - .5) * .3 + (n1 - .5) * .22 + (n2 - .5) * .2)[..., None])
g[(gx < 1.6) | (gy < 1.4)] *= .55
reu = le & (n2 + n3 * .25 > .74)
g[reu] = g[reu] * .5 + np.array([58, 84, 58]) * .5
a[le] = g[le]
kn = (u >= MEP) & (u < MEP + 14)  # bó vỉa
a[kn] = np.array([196, 182, 160]) * (1 + (n1[kn] - .5)[:, None] * .2)
a[(u >= MEP + 14) & (u < MEP + 20)] = (58, 56, 68)
a[kn & ((yy % 76) < 1.6)] *= .6
a[(u >= MEP - 2) & (u < MEP)] *= .5

# ánh sáng: nắng xiên từ trên phải, tối dần về trái và xuống dưới
L = np.clip((u - 360) / 210, 0, 1) * np.clip(1.18 - yy / 900, 0, 1)
L *= .74 + .5 * np.clip(1 - np.abs((xx - 720) + (yy - 120) * .5) / 380, 0, 1)
tia = np.clip((noise(W, 8, 60, 8, 21)[3][np.clip((xx + yy * .35).astype(int) % W, 0, W - 1)] - .42) * 2.4, 0, 1)  # vệt nắng
L = np.clip(L * (.7 + .42 * tia) + .06, 0, 1)
L = np.floor(L * 14 + bay * .9) / 14
toi, sg = np.array([.17, .19, .3]), np.array([1.1, 1.0, .84])
a = a * (toi + (sg - toi) * L[..., None])
anh = np.clip((noise(W, H, 5, 46, 31) - .56) * 4, 0, 1) * ngam * L  # mặt đá ướt bắt nắng
a += (np.floor(anh * 4 + bay) / 4)[..., None] * np.array([90, 78, 54])
# ánh đèn lồng đỏ
for x, y, R, c in ((386, 206, 190, (104, 14, 18)), (362, 440, 140, (74, 12, 16))):
    d = np.clip(1 - np.hypot(xx - x, (yy - y) * 1.25) / R, 0, 1) ** 1.6
    a += (np.floor(d * 9 + bay) / 9)[..., None] * np.array(c)
m = net & ~am  # nét khắc còn chút linh khí, sáng xanh ngọc ở chỗ khuất nắng
a[m] = a[m] * .75 + np.array([70, 190, 170]) * (.34 * (1 - L[m]) + .08)[:, None]
# cánh đào rơi trên đường
for _ in range(150):
    x, y = r.integers(4, W - 6), r.integers(4, H - 4)
    c = np.array([236, 150, 160.]) * (.25 + .8 * L[y, x])
    a[y, x:x + 3] = c; a[y + 1, x + r.integers(0, 2):x + 2] = c * .82
a = np.clip(a, 0, 255).astype('uint8')
Image.fromarray(a).quantize(200, dither=0).save(RA + 'pho.png')

# cột đèn lồng, đứng ở mép đường
s = Sprite(110, 330)
Y, X = np.mgrid[:330, :110].astype(float)
go = ramp('#17131c', '#2a2129', '#43323a', '#6a4a48')
s.part((np.abs(X - 40) < 5.2) & (Y > 26) & (Y < 316), go, '#0e0b12', base=.5)
s.part((np.abs(Y - 36 - (X - 40) * -.06) < 3.6) & (X > 18) & (X < 92), go, '#0e0b12', base=.55)
s.part(s.poly([(43, 72), (43, 64), (66, 39), (72, 39)], False), go, '#0e0b12')
s.part(s.poly([(12, 28), (40, 14), (70, 28), (62, 30), (20, 30)], False), ramp('#141a26', '#222c3c', '#3a475a'), '#0e0b12')
s.part((np.abs(X - 40) < 14) & (Y > 304) & (Y < 324), ramp('#2a2a34', '#454552', '#6b6a74'), '#0e0b12')
s.fill((np.abs(X - 78) < .8) & (Y > 38) & (Y < 50), '#c79a4c')
den = ((X - 78) / 21) ** 2 + ((Y - 76) / 24) ** 2 < 1
s.part(den, ramp('#8e1420', '#c4202a', '#ee3e34', '#ff7a4e'), '#3a0a14', base=.72, vol=1.1)
s.fill(den & (np.abs(((X - 78) / np.sqrt(np.clip(1 - ((Y - 76) / 24) ** 2, .02, 1))) % 9 - 4.5) < .55), '#a31a24')
s.fill(den & (((X - 78) / 9) ** 2 + ((Y - 76) / 14) ** 2 < 1) , '#ffb070')
s.fill(den & (((X - 78) / 5) ** 2 + ((Y - 76) / 9) ** 2 < 1) , '#ffe2a8')
for y0, y1 in ((49, 54), (98, 103)): s.fill((np.abs(X - 78) < 9) & (Y >= y0) & (Y < y1), '#d8a850'); s.fill((np.abs(X - 78) < 9) & (Y == y1 - 1), '#8a5f26')
for i, x in enumerate((74, 76, 78, 80, 82)): s.fill((X == x) & (Y >= 103) & (Y < 124 - abs(i - 2) * 2), '#c4202a')
s.image().save(RA + 'cot.png')

# ô giấy dầu nhìn chếch từ trên, 3 màu
IM = []
for c in (('#7c3a20', '#b3602c', '#dc9047', '#f4c67c'), ('#5a1420', '#93202c', '#c73c3a', '#ee7a5c'), ('#1e3350', '#34587e', '#5c89ac', '#a2c6d4')):
    s = Sprite(96, 60); Y, X = np.mgrid[:60, :96].astype(float)
    m = (((X - 48) / 44) ** 2 + ((Y - 34) / 24) ** 2 < 1) & (Y < 35 + 5 * np.abs(np.sin(np.arctan2(Y - 30, X - 48) * 5)))
    goc = np.arctan2((Y - 15) * 1.6, X - 48)
    s.part(m, ramp(*c), '#1a1220', base=.6, vol=1.4)
    s.fill(m & (np.abs(np.sin(goc * 6)) < .1) & (np.hypot(X - 48, (Y - 15) * 1.6) > 6), c[0])
    s.fill(m & (np.abs(np.hypot(X - 48, (Y - 15) * 1.7) - 32) < .8), c[3])
    s.fill(((X - 48) / 4) ** 2 + ((Y - 11) / 3) ** 2 < 1, '#2a1c20')
    IM.append(s.image())
o = Image.new('RGBA', (288, 60))
for i, im in enumerate(IM): o.paste(im, (i * 96, 0))
o.save(RA + 'o.png')
