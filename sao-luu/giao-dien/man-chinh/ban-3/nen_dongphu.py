"""Cảnh màn chính bản 3: đài tu luyện trước động phủ, trên vách núi nhìn ra biển mây. Ba buổi: chieu (lúc chờ), sang (Lịch Luyện), dem (Luận Kiếm).
python3 nen_dongphu.py <thư mục ra>"""
import sys
import numpy as np
from PIL import Image
from pix import Sprite, ramp, noise, dilate, erode, blur

RA = sys.argv[1] + '/'
W, H = 840, 330
TX, TY = 310, 246  # chỗ nhân vật đứng
yy, xx = np.mgrid[:H, :W].astype(float)
bay = np.tile(np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16, (H // 4 + 1, W // 4 + 1))[:H, :W]
BUOI = dict(
    chieu=dict(troi=('#4a4a86', '#6d5a94', '#9a6a98', '#cf8290', '#f0a585', '#ffcf94'), may=('#7d6a9c', '#a87f9f', '#d99a9c', '#f6c09c', '#ffe3b4'), xa=('#76689a', '#8a74a0', '#a083a4'), gan=('#544c7c', '#6a5c8a', '#87709a', '#b08a9e'), dat=(1.0, .82, .78), toi=(.2, .14, .3), den=.8),
    sang=dict(troi=('#4f9cd0', '#6bb2da', '#8bc8e2', '#aedbe6', '#d2ebe2', '#f6f3cf'), may=('#a4c8da', '#c5dee6', '#e2eff0', '#f7f8f0', '#fffdf2'), xa=('#8fb8cc', '#a4c8d4', '#bcd8dc'), gan=('#5b8a9c', '#769fab', '#96b8bb', '#bcd3cc'), dat=(1.08, 1.05, .96), toi=(0, 0, 0), den=.15),
    dem=dict(troi=('#10142e', '#171d40', '#212a54', '#2f3a68', '#43507e', '#5d6c98'), may=('#232c50', '#334069', '#4a5a86', '#6a7ca8', '#9cb0d2'), xa=('#262f55', '#303b63', '#3c4972'), gan=('#161c38', '#1f2848', '#2c385e', '#46557e'), dat=(.42, .48, .74), toi=(.02, .03, .08), den=1.25))


def dat_nen():
    """Đài đá, cây, đồ vật: vẽ một lần theo ánh sáng ban ngày. Trả về Sprite."""
    s = Sprite(W, H)
    mep = 196 + 22 * np.clip((xx - 60) / 420, 0, 1) ** 1.6 + (noise(W, 4, 40, 4, 1)[1][None] - .5) * 7  # mép sau của đài
    phai = 566 + (yy - 220) * .34 + (noise(4, H, 4, 16, 2)[:, 1][:, None] - .5) * 16  # mép phải, đổ xuống vực
    mat = (yy > mep) & (xx < phai)
    vach = (yy > mep + 5) & (xx >= phai - 2) & (xx < phai + 30 + (yy - 215) * .62 + (noise(4, H, 4, 9, 3)[:, 1][:, None] - .5) * 24)
    da = ramp('#4e5560', '#667078', '#828c8e', '#a0a8a2', '#c0c4b6')
    s.part(vach, da, '#343a46', base=.42, vol=1.4, tex=(noise(W, H, 9, 26, 4) - .5) * 1.0)
    # mặt đài: đá lát lớn, cỏ chen ở mép
    u, v = (xx + (yy - 240) * .35) % 74, (yy + (np.floor((xx + (yy - 240) * .35) / 74) % 2) * 13) % 26
    o = np.random.default_rng(6).random((40, 40))[(np.floor((yy + (np.floor((xx + (yy - 240) * .35) / 74) % 2) * 13) / 26)).astype(int) % 40, (np.floor((xx + (yy - 240) * .35) / 74)).astype(int) % 40]
    q = .56 + (o - .5) * .22 + (noise(W, H, 8, 5, 7) - .5) * .34 + (noise(W, H, 60, 30, 8) - .5) * .3
    q[(u < 1.3) | (v < 1.2)] -= .3
    lat = ramp('#6b6f74', '#858a88', '#9ea39b', '#b7bbad', '#d0d2c0')
    s.px[mat, :3] = lat[np.clip((q * 5 + (bay - .5) * .5).astype(int), 0, 4)][mat]; s.px[mat, 3] = 255
    co = ramp('#3f7650', '#549058', '#74aa5e', '#9bc26c')
    g = mat & ((yy < mep + 9 + (noise(W, H, 9, 6, 9) - .5) * 22) | (xx > phai - 14 - (noise(W, H, 7, 9, 10) - .5) * 26) | (noise(W, H, 46, 18, 11) > .69) | (yy > 304 + (noise(W, H, 12, 8, 12) - .5) * 34))
    s.part(g, co, None, base=.55, tex=(noise(W, H, 4, 3, 13) - .5) * .9)
    s.fill(mat & (yy < mep + 1.4), '#c0d884')
    # đài tròn khắc hoa sen, cao hơn mặt đất
    dx, dy = xx - TX, (yy - TY + 2) / .46
    R, th = np.hypot(dx, dy), np.arctan2(dy, dx)
    R2 = np.hypot(dx, dy - 12 / .46)
    s.fill(np.hypot(dx, dy - 17 / .46) < 116, '#5c6460')
    s.part((R2 < 112) & (yy > TY - 6), ramp('#565c64', '#6e767c', '#8a928e'), '#343a46', base=.5, tex=((th * 12 / np.pi) % 1 < .08) * -.4)
    da2 = ramp('#8b9290', '#a4aaa2', '#bdc1b2', '#d4d6c4', '#e6e6d6')
    m = R < 112
    s.part(m, da2, '#3c4450', base=.62, tex=(noise(W, H, 8, 4, 14) - .5) * .4)
    net = (np.abs(R - 104) < 1.6) | (np.abs(R - 98) < .9) | (np.abs(R - 27) < 1.6)
    for n, r0, r1, lech in ((12, 30, 64, 0), (12, 58, 95, np.pi / 12)):  # hai lớp cánh sen
        t = (th + lech) % (2 * np.pi / n) - np.pi / n
        f = np.clip((R - r0) / (r1 - r0), 0, 1)
        rong = np.sin(np.clip(f, 0, 1) ** .72 * np.pi) * np.pi / n * .96
        d = (rong - np.abs(t)) * np.maximum(R, 1)
        net |= (np.abs(d) < 1.5) & (R > r0) & (R < r1) | (np.abs(t) * R < .8) & (R > r0 + 5) & (R < r1 - 12)
    net &= m
    s.px[net, :3] = (s.px[net, :3] * .62).astype('uint8')
    sg = np.roll(net, 1, 0) & ~net & m
    s.px[sg, :3] = np.clip(s.px[sg, :3] * 1.12, 0, 255).astype('uint8')
    # cửa động phủ trong vách đá bên trái
    vm = s.poly([(-6, 236, 1), (-6, 60, 1), (30, 66), (62, 92), (92, 104), (116, 140), (126, 180), (140, 214), (132, 224), (60, 232), (20, 236, 1)])
    s.part(vm, da, '#343a46', base=.56, vol=2.2, round_=5, tex=(noise(W, H, 12, 22, 20) - .5) * 1.0)
    s.part(vm & (yy < 108 + (xx * .55) + (noise(W, H, 8, 7, 21) - .5) * 46) & (noise(W, H, 16, 9, 22) > .44), ramp('#3a6e4e', '#4f8a55', '#72a85e'), None, base=.55, tex=(noise(W, H, 4, 3, 23) - .5))
    cua = s.poly([(38, 232, 1), (38, 186), (52, 164), (72, 158), (92, 166), (104, 188), (104, 229, 1)])
    s.part(dilate(dilate(dilate(dilate(cua)))) & vm, ramp('#787f80', '#9aa099', '#bcc0b0'), '#343a46', base=.6)
    s.fill(cua, '#1c1a28')
    s.cua = cua
    s.part(s.poly([(46, 150, 1), (98, 150, 1), (96, 137, 1), (48, 137, 1)], False), ramp('#5a2e26', '#7a4030', '#9a5a3c'), '#241618', base=.55)
    s.fill((np.abs(yy - 143.5) < 1) & (np.abs(xx - 72) < 17) & ((xx % 9) < 6), '#e8c268')
    # cây tùng nghiêng ra mép vực
    than = ramp('#3a2826', '#553a32', '#74503f', '#956c52')
    for p, a, b in (([(176, 226), (170, 196), (186, 164), (178, 128), (196, 98)], 13, 6), ([(182, 156), (208, 142), (232, 138)], 6, 3), ([(180, 132), (156, 118), (136, 116)], 6, 3), ([(192, 106), (214, 94), (232, 92)], 5, 2.5)):
        m = s.stroke(p, a, b); s.fill(dilate(m), '#241a1e'); s.part(m, than, None, base=.55, tex=(noise(W, H, 3, 8, 30) - .5) * .8)
    la = ramp('#1f4a46', '#2f6650', '#4a8558', '#7aa961')
    for i, (x, y, a) in enumerate(((236, 134, 30), (212, 128, 22), (134, 110, 28), (160, 104, 22), (200, 82, 34), (236, 86, 26), (172, 74, 22), (214, 62, 20))):
        g = np.hypot((xx - x) * .62, (yy - y) * 1.9) < a * .66 + (noise(W, H, 5, 3, 40 + i) - .5) * 9
        g &= yy < y + 7 + (noise(W, H, 4, 3, 50 + i) - .5) * 5
        s.fill(dilate(g) & ~g, '#152c30'); s.part(g, la, None, base=.55, vol=2.2, light=(.4, -1.), tex=(noise(W, H, 3, 3, 60 + i) - .5) * 1.0)
    # ba thanh kiếm cắm trên tảng đá bên phải
    s.fill((((xx - 494) / 40) ** 2 + ((yy - 243) / 8) ** 2) <= 1, '#566a58')
    m = s.poly([(460, 243, 1), (464, 226), (480, 216), (500, 219), (518, 224), (527, 242, 1)])
    s.part(m, da, '#343a46', base=.62, vol=1.9, tex=(noise(W, H, 7, 9, 70) - .5) * .6)
    for x, y, g, c in ((478, 222, -.16, '#9a3c34'), (496, 222, .04, '#3c5a8c'), (512, 228, .2, '#4c7a54')):
        P = lambda k: (x + g * k, y - k)
        s.fill(s.stroke([P(0), P(30)], 4.6), '#2a3038'); s.part(s.stroke([P(1), P(29)], 2.6), ramp('#93a8b2', '#cad9dc', '#f6fcfa'), None, base=.62)
        s.fill(s.stroke([(P(30)[0] - 6, P(30)[1] - g * 6), (P(30)[0] + 6, P(30)[1] + g * 6)], 4), '#2a3038'); s.fill(s.stroke([(P(30)[0] - 5, P(30)[1] - g * 5), (P(30)[0] + 5, P(30)[1] + g * 5)], 1.8), '#d9ae4a')
        s.fill(s.stroke([P(32), P(43)], 4), '#2a3038'); s.fill(s.stroke([P(32), P(42)], 1.9), c)
    # đèn đá hai bên đài
    for x, y in ((196, 250), (430, 238)):
        s.fill((((xx - x) / 15) ** 2 + ((yy - y) / 5) ** 2) <= 1, '#59625c')
        T = lambda *p: s.poly([(x + a, y + b) for a, b in p], False)
        for p in (((-10, 0), (10, 0), (8, -6), (-8, -6)), ((-4, -6), (4, -6), (4, -22), (-4, -22)), ((-9, -22), (9, -22), (7, -27), (-7, -27)), ((-7, -27), (7, -27), (7, -39), (-7, -39)), ((-13, -39), (13, -39), (5, -48), (-5, -48))):
            s.part(T(*p), ramp('#6c7476', '#929a96', '#bcc0b2'), '#343a46', base=.58)
        s.fill(T((-4, -29), (4, -29), (4, -37), (-4, -37)), '#ffe2a0')
    return s


def canh(ten, dat):
    b = BUOI[ten]; s = Sprite(W, H); r = np.random.default_rng(11)
    troi = ramp(*b['troi'])
    s.px[..., :3] = troi[np.clip((yy / 176 * 6 + (noise(W, H, 150, 9, 3) - .5) * 1.2 + (bay - .5) * .8).astype(int), 0, 5)]; s.px[..., 3] = 255
    if ten == 'dem':
        for _ in range(130):
            x, y = r.integers(0, W), int(r.random() ** 1.5 * 130); s.px[y, x, :3] = [(120, 134, 176), (190, 204, 236), (255, 246, 220)][r.integers(0, 3)]
        d = np.hypot(xx - 520, yy - 74); s.px[..., :3] = np.clip(s.px[..., :3] + (np.floor(np.clip(1 - d / 110, 0, 1) ** 1.7 * 7 + bay) / 7)[..., None] * np.array([70, 80, 100]), 0, 255).astype('uint8')
        s.fill(d < 30, '#f6efcf'); s.fill((d < 30) & (noise(W, H, 11, 9, 5) > .58), '#e2d8b4')
    elif ten == 'chieu':
        d = np.hypot(xx - 560, yy - 132); s.px[..., :3] = np.clip(s.px[..., :3] + (np.floor(np.clip(1 - d / 190, 0, 1) ** 1.6 * 8 + bay) / 8)[..., None] * np.array([80, 60, 20]), 0, 255).astype('uint8'); s.fill(d < 23, '#fff0c4')
    may = ramp(*b['may'])

    def cum(ds, day, sd):
        m = np.zeros((H, W), bool); vo = np.zeros((H, W))
        for x, y, a in ds:
            m |= (xx - x) ** 2 + ((yy - y) * 1.1) ** 2 <= a * a
            vo = np.maximum(vo, np.clip(1 - np.hypot(xx - x - a * .3, yy - y + a * .4) / (a * 1.15), 0, 1))
        m &= yy < day + (noise(W, H, 22, 40, sd) - .5) * 5
        s.px[m, :3] = may[np.clip((vo * 3.6 + .8 + (noise(W, H, 9, 5, sd + 1) - .5) * 1.1).astype(int), 0, 4)][m]
    cum([(330, 78, 16), (352, 68, 22), (380, 74, 19), (402, 84, 13), (312, 86, 10)], 93, 5)
    cum([(700, 60, 18), (726, 48, 24), (756, 58, 20), (782, 68, 14), (680, 70, 11)], 78, 8)
    cum([(462, 40, 9), (478, 35, 12), (496, 41, 9)], 47, 12)

    def nui(x, y0, cao, rong, c, sd, cay=True):
        n = noise(4, H, 4, 9, sd, 2)[:, 1]; t = np.clip((yy - (y0 - cao)) / cao, 0, 1)
        nua = rong * (.3 + .7 * t ** .55) * (.86 + .28 * n[:, None]); giua = x + (noise(4, H, 4, 26, sd + 1, 2)[:, 1][:, None] - .5) * rong * .5
        m = (np.abs(xx - giua) < nua) & (yy > y0 - cao) & (yy < y0)
        s.part(m, ramp(*c), None, base=.5, tex=(noise(W, H, 3, 24, sd + 2) - .5) * .8 + (xx - giua) / np.maximum(nua, 1) * .22)
        if cay:
            top = m & (yy < y0 - cao + rong * .42 + (noise(W, H, 5, 4, sd + 3) - .5) * 14)
            xanh = np.array([ramp('#4d8a78', '#69a588', '#8dc09a')]) * (np.array(b['dat']) * .9 + .06)
            s.part(top, np.clip(xanh[0], 0, 255).astype('uint8'), None, base=.55, tex=(noise(W, H, 4, 3, sd + 4) - .5) * .9)
    for x, y, c, w, sd in ((300, 186, 58, 13, 21), (334, 186, 40, 10, 24), (420, 186, 64, 13, 27), (640, 186, 50, 12, 30), (790, 186, 66, 14, 31)): nui(x, y, c, w, b['xa'], sd, False)
    for x, y, c, w, sd in ((374, 200, 104, 18, 33), (470, 204, 74, 15, 37), (604, 210, 92, 19, 41), (764, 214, 118, 24, 45)): nui(x, y, c, w, b['gan'], sd)
    # đảo nổi có gác, nơi các phiến đá bay dẫn tới
    dx = (xx - 690) / 50
    day = 150 + 34 * np.clip(1 - np.abs(dx), 0, 1) ** .7 + (noise(W, 4, 9, 4, 60)[1][None] - .5) * 12
    nhan = lambda c: np.clip(ramp(*c) * np.array(b['dat']) * (1 if ten != 'dem' else 1.05), 0, 255).astype('uint8')
    m = (np.abs(dx) < 1) & (yy > 143) & (yy < day)
    s.part(m, nhan(('#54505e', '#706c74', '#948e8c', '#b8b0a2')), '#2c2c40', base=.5, tex=(noise(W, H, 5, 12, 61) - .5) * .9)
    s.part((np.abs(dx) < 1) & (np.abs(yy - 144 - (noise(W, H, 5, 3, 62) - .5) * 6) < 5), nhan(('#3f7650', '#5b9858', '#8cba66')), None, base=.6)
    for y0, r0 in ((140, 19), (126, 15), (113, 11)):
        s.part((np.abs(xx - 690) < r0 * .62) & (yy > y0 - 12) & (yy < y0), nhan(('#7a3a30', '#a4523c', '#c97450')), '#2a1c26', base=.55)
        s.fill((np.abs(xx - 690) < r0 * .4) & (np.abs(yy - y0 + 5) < 2.5) & ((xx % 4) < 2), '#ffe2a0')
        s.part((np.abs(xx - 690) < r0 * (.55 + (yy - y0 + 15) / 9)) & (yy > y0 - 16) & (yy < y0 - 10), nhan(('#1f4a52', '#2f6e6c', '#57a08c')), '#16242e', base=.6)
    s.fill((np.abs(xx - 690) < 1) & (yy > 90) & (yy < 98), '#d9ae4a')
    # biển mây
    for y0, sd, dy in ((182, 50, 8), (196, 53, 10), (214, 56, 12), (238, 59, 15), (268, 62, 18), (304, 65, 22)):
        t = y0 - (noise(W, 4, 26, 4, sd, 3)[1] - .4) * 34; m = yy > t[None]
        s.px[m, :3] = may[np.clip((4.5 - (yy - t[None]) / dy * 1.35 + (noise(W, H, 14, 5, sd + 1) - .5) * .9).astype(int), 0, 4)][m]
    # phiến đá bay
    for x, y, a in ((604, 224, 19), (640, 204, 14), (664, 186, 10)):
        m = (np.abs(xx - x) < a) & (yy > y - 3) & (yy < y + (1 - np.abs(xx - x) / a) * a * .7 + 2); s.part(m, nhan(('#5a5a66', '#7c7c84', '#a29e98')), '#2c2c40', base=.5)
        s.part((((xx - x) / a) ** 2 + ((yy - y + 2) / (a * .3)) ** 2) < 1, nhan(('#8a8c88', '#b0b2a6', '#d4d4c2')), '#2c2c40', base=.62)
    # đất đá phía trước, nhuộm theo buổi
    m = dat.px[..., 3] > 0; k = np.array(b['dat'])
    v = dat.px[..., :3].astype(float); xa = np.clip((xx - 120) / 460, 0, 1)[..., None]
    v = v * (k * (.8 + .28 * xa)) + np.array(b['toi']) * 60
    den = np.zeros((H, W))
    for x, y, R0, a in ((196, 217, 84, .9), (430, 205, 84, .9), (72, 206, 96, .8)):
        den += np.clip(1 - np.hypot(xx - x, (yy - y) * 1.25) / R0, 0, 1) ** 1.8 * a
    den = np.floor(np.clip(den * b['den'], 0, 1) * 9 + bay * .95) / 9
    v = v * (1 + den[..., None] * .5) + den[..., None] * np.array([96, 54, 14])
    lo = (dat.px[..., 0] == 255) & (dat.px[..., 1] == 226) & (dat.px[..., 2] == 160); v[lo] = (255, 226, 160)
    c = dat.cua; v[c] = np.array([26, 22, 38]) + (np.clip(1 - np.hypot(xx - 72, yy - 214) / 54, 0, 1) * (.4 + b['den'] * .6))[c][:, None] * np.array([190, 116, 44])
    if ten == 'dem': v += (np.clip((noise(W, H, 200, 100, 80)), 0, 1) * 6)[..., None] * np.array([0, .4, 1])
    s.px[m, :3] = np.clip(v, 0, 255).astype('uint8')[m]
    Image.fromarray(s.px[..., :3]).quantize(220, dither=0).save(RA + 'dai-' + ten + '.png')


if __name__ == '__main__':
    d = dat_nen()
    for t in BUOI: canh(t, d)
