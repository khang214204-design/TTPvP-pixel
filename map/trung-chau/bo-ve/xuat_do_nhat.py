"""Đồ nhỏ người chơi đi nhặt khi giúp việc (choi/ve/do-nhat.webp): mỗi món 64x64, gốc ở (32, 52). Thứ tự khớp LOAI trong choi/dan.js.
Chạy: python3 xuat_do_nhat.py"""
from pix import *
VIEN = '#1b1a2c'; GO = ramp('#4a2c22', '#6e4028', '#935a32', '#b87a44', '#d9a565'); THEP = ramp('#3a4256', '#5d6880', '#8893a8', '#b4bdca', '#e6ecf0'); VANG = ramp('#6a4420', '#a8742c', '#dca848', '#f6d98a'); THAN = ramp('#15161e', '#23252f', '#383b47', '#5a5e6c'); BAO = ramp('#5a4632', '#80664a', '#a68a64', '#cbb288', '#e4d2ab')
LAK = ramp('#5e2c1c', '#944420', '#c86c2a', '#e89c40', '#f6cc6c'); XANH = ramp('#24406a', '#345c90', '#5686b8', '#86b0d6', '#bcd8ec'); GOM = ramp('#2c4a4c', '#3f6c68', '#5f948a', '#8cbcaa', '#c4e0ce'); TIM = ramp('#3c2a4a', '#5c3f68', '#805a88', '#a880a8')
def kiem(luoi, w): 
    s = Sprite(64, 64); s.part(s.poly([(12, 50), (15, 53), (45, 25), (41, 21)], False), luoi, base=.6, vol=2); s.part(s.stroke([(37, 17), (49, 29)], w), VANG if luoi is THEP else GO); s.part(s.stroke([(44, 22), (53, 13)], 4.2), GO, base=.4); s.part(s.ell(54, 12, 3.4, 3.4), VANG if luoi is THEP else GO); return s
def coc():
    s = Sprite(64, 64)
    for x, y in ((0, 0), (4, -9)): s.part(s.stroke([(12 + x, 48 + y), (46 + x, 40 + y)], 10), GO, base=.55); s.part(s.ell(48 + x, 39.5 + y, 4.5, 5.5), ramp('#a8743c', '#d9a565', '#f0cc90')); s.fill(s.ell(48 + x, 39.5 + y, 1.6, 2), '#935a32')
    return s
def la():
    s = Sprite(64, 64); r = np.random.default_rng(4); s.part(s.poly([(10, 52), (18, 42), (32, 36), (46, 42), (54, 52), (32, 55)]), LAK, base=.4, tex=(noise(64, 64, 4, 4, 3) - .5) * .8)
    for i in range(34):
        x = r.uniform(12, 52); y = r.uniform(39 + abs(x - 32) * .4, 53); a = r.uniform(0, 3.1); s.fill(s.stroke([(x - 3 * np.cos(a), y - 2 * np.sin(a)), (x + 3 * np.cos(a), y + 2 * np.sin(a))], 2.6, 1), LAK[r.integers(1, 5)])
    return s
def than():
    s = Sprite(64, 64)
    for x, y, q in ((26, 30, 6), (36, 28, 7), (32, 24, 5), (42, 32, 5)): s.part(s.poly([(x - q, y), (x - q * .3, y - q), (x + q, y - q * .4), (x + q * .6, y + q)], False), THAN, base=.7)
    s.part(s.poly([(15, 50), (16, 34), (24, 30), (42, 30), (49, 34), (50, 50), (33, 55)]), BAO, base=.5, tex=(noise(64, 64, 3, 3, 5) - .5) * .35); s.fill(s.stroke([(17, 35), (32, 37), (48, 35)], 2), BAO[0]); return s
def ao():
    s = Sprite(64, 64); s.part(s.poly([(10, 44), (18, 33), (28, 30), (36, 30), (46, 33), (55, 44), (47, 48), (44, 43), (46, 54), (18, 54), (20, 43), (16, 48)], False), XANH, base=.55, tex=(noise(64, 64, 5, 9, 7) - .5) * .4); s.fill(s.stroke([(28, 31), (33, 42), (31, 53)], 2.4), '#f0ead8'); s.fill(s.stroke([(36, 31), (33, 41)], 2.4), '#f0ead8'); s.fill(s.stroke([(20, 44), (45, 44)], 3), XANH[0]); return s
def tra():
    s = Sprite(64, 64); s.part(s.stroke([(22, 26), (32, 14), (42, 26)], 2.6), GO); s.part(s.stroke([(44, 42), (51, 38), (54, 30)], 5, 3), GOM); s.part(s.ell(32, 40, 15, 13), GOM, base=.55, vol=2.4); s.part(s.ell(32, 28, 9, 3.6), GOM, base=.7); s.part(s.ell(32, 24, 2.6, 2.4), VANG); s.fill(s.stroke([(19, 43), (32, 47), (45, 43)], 1.6), GOM[4]); return s
def tui():
    s = Sprite(64, 64); s.part(s.poly([(12, 48), (16, 34), (27, 29), (38, 29), (49, 34), (53, 48), (44, 54), (20, 54)]), TIM, base=.52, vol=2.2, tex=(noise(64, 64, 6, 6, 9) - .5) * .25); s.part(s.poly([(24, 30), (17, 20), (29, 25), (33, 29), (38, 25), (49, 19), (42, 30)]), TIM, base=.7); s.part(s.stroke([(25, 30), (41, 30)], 4), VANG); return s
DS = [kiem(GO, 4), coc(), kiem(THEP, 4.5), la(), than(), ao(), tra(), tui()]; t = Image.new('RGBA', (64 * len(DS), 64))
for i, s in enumerate(DS): s.outline(VIEN); t.paste(s.image(), (i * 64, 0))
t.save('../choi/ve/do-nhat.webp', lossless=True); print(t.size)
