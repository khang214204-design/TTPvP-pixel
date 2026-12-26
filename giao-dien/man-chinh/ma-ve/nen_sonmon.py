"""Cảnh màn chính bản 4: con đường đá của bản 2 thành đường lên sơn môn, nhìn chếch từ trên xuống.
Hai buổi: ngay (Lịch Luyện, nắng xiên), dem (Luận Kiếm, đèn lồng và vòng khắc phát sáng). Ra son-<buổi>.png và cong-<buổi>.png (phần cổng, vẽ đè lên người đi phía sau).
python3 nen_sonmon.py <thư mục ra>. Cây, cổng, giá binh khí lấy từ dodac.py của khu Làng."""
import sys
RA = sys.argv[1] + '/'
import numpy as np
from PIL import Image
from dodac import cay, bui, truc, cong, gia_vu_khi, da_tang
from pix import Sprite, ramp, noise

W, H, CX, TY = 960, 480, 480, 345  # CX, TY: tâm vòng khắc, chỗ nhân vật đứng
RONG, SAN, GOC = 122, 208, 275  # nửa bề rộng đường, nửa bề rộng sân đá trước cổng, chân cổng
yy, xx = np.mgrid[:H, :W].astype(float)
bay = np.tile(np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16, (H // 4, W // 4))
r = np.random.default_rng(5)
NUA = np.where(yy > GOC + 17, SAN, RONG)
n1, n2, n3 = noise(W, H, 7, 5, 2), noise(W, H, 60, 34, 3), noise(W, H, 3, 2, 4)
C = lambda *c: np.array(c, float)


def lat(cao, dai, sd, mau, lech=.2):
    """Đá lát theo hàng, mỗi hàng chia khối dài ngắn khác nhau."""
    q = np.random.default_rng(sd); a = np.zeros((H, W, 3)); khe = np.zeros((H, W), bool); y = 0
    while y < H:
        h = int(cao * q.uniform(.85, 1.2)); x = -int(q.integers(0, dai))
        while x < W:
            w = int(dai * q.uniform(.6, 1.45)); c = np.s_[y:y + h, max(0, x):max(0, x + w)]
            a[c] = mau * (1 + (q.random() - .5) * lech); khe[y, max(0, x):max(0, x + w)] = True; khe[y:y + h, min(W - 1, max(0, x))] = True; x += w
        y += h
    a *= (1 + (n1 - .5) * .2 + (n2 - .5) * .22)[..., None]
    s = np.roll(khe, 1, 0) & ~khe; a[s] *= 1.1; a[khe] *= .55; return a


def nen():
    le = lat(21, 58, 8, C(112, 106, 112), .26)
    a = le.copy()
    co = np.abs(xx - CX) - SAN - 34 - (noise(W, H, 40, 30, 14) - .5) * 90  # cỏ rêu lấn dần ra hai bên
    m = co > 0; xanh = np.array([C(62, 92, 66), C(78, 114, 70), C(98, 138, 76), C(128, 162, 86)])
    a[m] = xanh[np.clip(((noise(W, H, 5, 4, 15) * .6 + n2 * .5) * 4 - .3 + (bay - .5) * .5).astype(int), 0, 3)][m]
    reu = ~m & (co > -46) & (n2 * .5 + n1 * .6 > .56); a[reu] = a[reu] * .45 + C(74, 104, 66) * .55
    d = lat(27, 66, 9, C(222, 210, 186), .17)  # mặt đường đá sáng của bản 2
    u = np.abs(xx - CX); duong = u < NUA
    a[duong] = d[duong]
    lane = u < 34  # dải giữa khắc mây
    vy = yy % 11; hg = np.floor(yy / 11) % 2; vx = (xx - CX + hg * 14 + 280) % 28 - 14; rv = np.hypot(vx, (11 - vy) * 1.27)
    may = (u < 28) & ((np.abs(rv - 13.4) < .8) | (np.abs(rv - 8) < .7) | (rv < 2.4))  # vân sóng khắc
    a[lane] = (C(206, 192, 166) * (1 + (n1 - .5) * .16 + (n2 - .5) * .2)[..., None])[lane]
    v = (u > 33) & (u < 35.5) | (u > 29.5) & (u < 30.6) | may; a[v] *= .62; w = np.roll(v, 1, 0) & ~v & lane; a[w] *= 1.1
    nut = duong & (np.abs(noise(W, H, 34, 30, 9) - .5) < .005) & (noise(W, H, 50, 50, 10) > .6); a[nut] *= .7
    # bậc đá sau cổng, lên núi
    b = duong & (yy < 236); k = (236 - yy) % 13
    a[b & (k < 4)] *= .5; a[b & (k >= 11.6)] *= 1.14
    b2 = (u < SAN) & (yy > GOC + 1) & (yy < GOC + 17); k = (yy - GOC - 1) % 8; a[b2] = d[b2]; a[b2 & (k > 5)] *= .55; a[b2 & (k < 1)] *= 1.14
    # lan can đá hai mép
    q = u - NUA; bo = (q >= 0) & (q < 13); a[bo] = (C(196, 186, 166) * (1 + (n1 - .5) * .2)[..., None])[bo]; a[bo & (yy % 58 < 1.4)] *= .6; a[(q >= 13) & (q < 18)] *= .45; a[(q >= -2) & (q < 0)] *= .6
    # vòng khắc hoa sen với tám quẻ
    dx, dy = xx - CX, (yy - TY) / .48; R, th = np.hypot(dx, dy), np.arctan2(dy, dx)
    net = (np.abs(R - 108) < 2) | (np.abs(R - 101) < 1) | (np.abs(R - 72) < 1.4) | (np.abs(R - 22) < 1.5)
    for n, r0, r1, lc in ((10, 24, 52, 0), (10, 46, 70, np.pi / 10)):
        t = (th + lc) % (2 * np.pi / n) - np.pi / n; f = np.clip((R - r0) / (r1 - r0), 0, 1); ro = np.sin(f ** .72 * np.pi) * np.pi / n * .95
        net |= (np.abs(ro - np.abs(t)) * np.maximum(R, 1) < 1.4) & (R > r0) & (R < r1)
    for i, bit in enumerate((7, 3, 5, 1, 0, 4, 2, 6)):
        g = (th - i * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi; ng = np.sin(g) * R
        for j in range(3): net |= (np.abs(R * np.cos(g) - 79 - j * 8) < 2.1) & (np.abs(ng) < 15) & (np.cos(g) > 0) & ((np.abs(ng) > 3) | bool(bit >> j & 1))
    tr = R < 110; a[tr & lane] = d[tr & lane]; a[net] *= .55; s = np.roll(net, 1, 0) & ~net & tr; a[s] *= 1.12
    return a, net


def den_da():
    s = Sprite(44, 74); T = lambda *p: s.poly([(22 + a, 70 + b) for a, b in p], False); vang = np.zeros((74, 44), bool)
    for p in (((-15, 0), (15, 0), (12, -8), (-12, -8)), ((-5, -8), (5, -8), (5, -30), (-5, -30)), ((-13, -30), (13, -30), (10, -37), (-10, -37)), ((-10, -37), (10, -37), (10, -53), (-10, -53)), ((-19, -52), (19, -52), (7, -64), (-7, -64)), ((-3, -63), (3, -63), (2, -69), (-2, -69))): s.part(T(*p), ramp('#5d636c', '#858b8e', '#aeb2ab', '#d0d2c4'), '#2c2a38', base=.55)
    s.fill(T((-6, -40), (6, -40), (6, -50), (-6, -50)), '#ffe2a0'); return s.image(), (22, 69)


def co_hieu(k):
    """Cờ dài hai bên đường, chỉ dựng buổi đêm."""
    s = Sprite(56, 190); h = lambda a, b, c, d: s.poly([(a, b), (c, b), (c, d), (a, d)], False)
    s.part(h(25, 4, 30, 186), ramp('#3a2226', '#7a4a33', '#bd8750'), '#231824', base=.5); s.part(h(8, 12, 47, 17), ramp('#3a2226', '#7a4a33', '#bd8750'), '#231824', base=.6)
    vai = s.poly([(11, 18, 1), (44, 18, 1), (45, 80), (43, 132, 1), (28, 122, 1), (12, 134, 1), (10, 80)]); s.part(vai, ramp('#5a1622', '#8a222c', '#b83836', '#dc6248'), '#231824', base=.52, tex=np.sin(np.arange(56) * .42 + k)[None] * .16)
    for y in (24, 112): s.fill(h(13, y, 42, y + 2), '#e2b95a')
    for k in (-1, 1): s.fill(s.stroke([(28 + k * 12, 72), (28 + k * 6, 56), (28, 68)], 3.4, 2.4), '#f0cd8c')  # hình núi như trên biển cổng
    s.fill(s.ell(28, 53, 2.6, 2.6), '#f0cd8c')
    return s.image(), (28, 186)


def do_vat(buoi):
    d = lambda f: f if isinstance(f, tuple) else (f, (f.width / 2, f.height - 7))
    ds = [('cay', d(cay(190, 236, 'gia', 31)), 190, 214), ('cay', d(cay(170, 210, 'xanh', 32)), 300, 176), ('cay', d(cay(180, 226, 'gia', 33)), 92, 256), ('cay', d(cay(180, 220, 'xanh', 34)), 690, 170), ('cay', d(cay(200, 240, 'gia', 35)), 800, 206), ('cay', d(cay(180, 220, 'gia', 36)), 920, 238),
          ('dao', d(cay(176, 196, 'dao', 37)), 752, 286), ('dao', d(cay(168, 190, 'dao', 38)), 196, 322), ('truc', d(truc(130, 210, 39)), 900, 318), ('cay', d(cay(180, 220, 'xanh', 40)), 60, 420),
          ('bui', d(bui(54, 42, 'xanh', 41, '#f4b4bd')), 326, 252), ('bui', d(bui(60, 46, 'gia', 42)), 636, 250), ('da', da_tang(50, 43), 212, 404), ('da', da_tang(64, 44), 806, 372), ('bui', d(bui(56, 44, 'xanh', 45)), 846, 392), ('cay', d(cay(190, 230, 'gia', 46)), 930, 452),
          ('den', den_da(), CX - SAN - 24, 316), ('den', den_da(), CX + SAN + 24, 316), ('den', den_da(), CX - SAN - 24, 446), ('den', den_da(), CX + SAN + 24, 446), ('cong', cong(), CX, GOC)]
    if buoi == 'dem': ds += [('co', co_hieu(0), CX - 176, 288), ('co', co_hieu(2), CX + 176, 288), ('gia', gia_vu_khi(), 770, 352)]
    return sorted(ds, key=lambda d: d[3])


def ve(buoi, a, net, cao=False):  # cao: trả về hình không sương, sáng đều, để nen_cao.py thu nhỏ
    a = a.copy(); ds = do_vat(buoi); bong = np.zeros((H, W), bool); tuoi = np.zeros((H, W)); lo = np.zeros((H, W), bool); mc = np.zeros((H, W), bool)
    kx, ky = (.62, .3) if buoi == 'ngay' else (.12, .16)  # nắng từ trên phải nên bóng đổ xuống trái
    for ten, (im, (gx, gy)), X, Y in ds:
        A = np.asarray(im)[..., 3] > 127; k = (yy - Y + 3) / ky; sx, sy = np.round(xx - X + gx + k * kx).astype(int), np.round(gy - k).astype(int)
        t = (k >= 0) & (sx >= 0) & (sx < A.shape[1]) & (sy >= 0) & (sy < A.shape[0]); bong[t] |= A[sy[t], sx[t]]
    a[bong] *= .46 if buoi == 'ngay' else .7
    for ten, (im, (gx, gy)), X, Y in ds:
        B = np.asarray(im); x0, y0 = int(X - gx), int(Y - gy); h, w = B.shape[:2]; c = np.s_[max(0, y0):min(H, y0 + h), max(0, x0):min(W, x0 + w)]; B = B[max(0, -y0):H - y0, max(0, -x0):W - x0]; m = B[..., 3] > 127
        a[c][m] = B[..., :3][m]; lo[c] &= ~m; lo[c] |= m & (B[..., 0] > 250) & (B[..., 1] > 200) & (B[..., 2] > 120) & (B[..., 2] < 190) & (ten in ('den', 'cong')); mc[c] &= ~m
        if ten == 'cong': mc[c] |= m
        if ten != 'den': tuoi[c][m] = 1
    dat = tuoi == 0; ngam = np.clip((noise(W, H, 60, 34, 12) - .5) * 5, 0, 1) * (np.abs(xx - CX) < NUA)
    tia = np.clip((noise(W, 8, 60, 8, 21)[3][np.clip((xx + yy * .8).astype(int) % W, 0, W - 1)] - .4) * 2.6, 0, 1)
    if buoi == 'ngay':
        L = .34 + .66 * np.clip(1.06 - np.abs(xx - CX - 60 + (yy - 240) * .35) / 420, 0, 1) * (.72 + .4 * tia)
        if cao: L = .62 + .38 * tia
        L = np.floor(np.clip(L, 0, 1) * 14 + bay * .9) / 14; toi, sg = C(.24, .29, .44), C(1.12, 1.0, .86)
        a = a * (toi + (sg - toi) * L[..., None])
        b = np.clip((noise(W, H, 5, 46, 31) - .54) * 4, 0, 1) * ngam * dat * ~bong; a += (np.floor(b * 4 + bay) / 4)[..., None] * C(80, 66, 40)
        suong, mau = np.clip((150 - yy) / 150, 0, 1) ** 1.3 * .8, C(250, 226, 184)
        den, he = ((CX - 74, 176, 90), (CX + 74, 176, 90)), .28
    else:
        L = np.floor(np.clip(.6 + (n2 - .5) * .5 - yy / 1600, 0, 1) * 12 + bay * .9) / 12
        a = a * (C(.13, .18, .36) + C(.24, .26, .34) * L[..., None])
        suong, mau = np.clip((130 - yy) / 130, 0, 1) ** 1.3 * .8, C(40, 52, 96)
        den, he = ((CX - 74, 176, 150), (CX + 74, 176, 150), (CX - 232, 276, 150), (CX + 232, 276, 150), (CX - 232, 406, 150), (CX + 232, 406, 150)), 1.
    g = np.zeros((H, W))
    for x, y, R in den: g += np.clip(1 - np.hypot(xx - x, (yy - y - 8) * 1.25) / R, 0, 1) ** 1.7
    g = np.floor(np.clip(g * he, 0, 1.1) * 10 + bay * .95) / 10
    a = a * (1 + g[..., None] * C(1.5, .9, .4)) + g[..., None] * C(52, 24, 6)
    if buoi == 'dem':  # vòng khắc phát sáng ngọc bích
        R = np.hypot(xx - CX, (yy - TY) / .48); q = np.floor(np.clip(1 - np.abs(R - 60) / 110, 0, 1) * 6 + bay * .95) / 6; a += (q * dat)[..., None] * C(6, 44, 44)
        a[net & dat] = C(126, 240, 214); h = (np.roll(net, 1, 1) | np.roll(net, -1, 1) | np.roll(net, 1, 0) | np.roll(net, -1, 0)) & ~net & dat; a[h] = a[h] * .55 + C(48, 150, 140) * .55
    if cao: suong = suong * 0
    f = (np.floor(suong * 10 + bay * .95) / 10)[..., None]; a = a * (1 - f) + mau * f
    a[lo] = C(255, 226, 160)
    if buoi == 'dem':  # đèn lồng treo cổng sáng lên
        for x in (CX - 75, CX + 75):
            d = np.hypot(xx - x, yy - 153); q = (d < 13) & mc & (a[..., 0] > a[..., 2] * 1.25); a[q] = np.clip(a[q] * C(1.7, 1.5, 1.1) + C(60, 26, 0), 0, 255); a[q & (d < 5)] = C(255, 214, 140)
    q = np.random.default_rng(3)
    for _ in range(170):  # cánh đào rơi
        x, y = q.integers(120, W - 20), q.integers(180, H - 4)
        if dat[y, x]: a[y, x:x + 3] = C(240, 156, 168) * (1 if buoi == 'ngay' and not bong[y, x] else .45); a[y + 1, x:x + 2] = C(206, 116, 136) * (1 if buoi == 'ngay' and not bong[y, x] else .45)
    a = np.clip(a, 0, 255).astype('uint8')
    if cao: return a
    Image.fromarray(a).quantize(230, dither=0).save(RA + f'son-{buoi}.png')
    x0, y0 = CX - 170, GOC - 258; k = np.zeros((262, 340, 4), 'uint8'); s = np.s_[y0:y0 + 262, x0:x0 + 340]; k[..., :3] = a[s]; k[..., 3] = mc[s] * 255; k[~mc[s]] = 0; Image.fromarray(k).save(RA + f'cong-{buoi}.png')


if __name__ == '__main__':
    a, net = nen()
    for b in ('ngay', 'dem'): ve(b, a, net)
