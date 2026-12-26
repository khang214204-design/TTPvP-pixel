"""Sơn môn nhìn từ trên cao, dùng lúc máy quay bay lên trong chuyển cảnh: giữa hình là cảnh son-<buổi>.png thu còn một phần tư, quanh là rừng, đường lên núi, điện, suối.
python3 nen_cao.py <thư mục ra>. Ra cao-ngay.png, cao-dem.png (960x480, một điểm ảnh bằng bốn điểm của cảnh gần)."""
import sys
RA = sys.argv[1] + '/'  # dodac đổi sys.argv nên lấy trước
import numpy as np
from PIL import Image
import nen_sonmon as S
from dodac import cay, truc, nha
from pix import noise

W, H, CX = 960, 480, 480
yy, xx = np.mgrid[:H, :W].astype(float); C = S.C
bay = S.bay


def nho(im, k=4):
    """Thu nhỏ k lần, giữ mép sắc."""
    a = np.asarray(im.convert('RGBA')).astype(float); h, w = a.shape[0] // k * k, a.shape[1] // k * k; a = a[:h, :w].reshape(h // k, k, w // k, k, 4)
    al = a[..., 3:].sum((1, 3)); c = (a[..., :3] * a[..., 3:]).sum((1, 3)) / np.maximum(al, 1); m = al[..., 0] / k / k > 110; return c, m


def rong_duong(y):  # tim và nửa bề rộng con đường: thẳng qua sơn môn, xuống dưới thì uốn, lên trên hẹp dần
    d = np.clip((y - 300) / 180, 0, 1); u = np.clip((178 - y) / 178, 0, 1)
    return CX + np.sin(d * 3.0) * 46 * d + np.sin(u * 5.2) * 40 * u ** 1.4, np.where(y > 300, 52 - 26 * np.clip((y - 326) / 60, 0, 1), 30.5 - 10 * u)


def ve(buoi, giua):
    n1, n2, n3 = noise(W, H, 4, 3, 2), noise(W, H, 70, 44, 3), noise(W, H, 26, 18, 4); r = np.random.default_rng(12)
    xanh = np.array([C(40, 66, 54), C(54, 84, 58), C(74, 106, 64), C(98, 130, 74)]); a = xanh[np.clip((n2 * 2.2 + n1 * 2.2 - .2).astype(int), 0, 3)].copy()
    # suối bên phải, đổ từ núi xuống
    sx = 770 + np.sin(yy / 62) * 44 + np.sin(yy / 23) * 9; ds = np.abs(xx - sx); rs = 13 + yy / 40; nc = ds < rs; bo = (ds >= rs) & (ds < rs + 4)
    a[nc] = np.where(((np.sin(yy * .5 + n1 * 9 + xx * .08) > .75))[..., None], C(150, 206, 208), C(70, 132, 158))[nc]; a[bo] = C(120, 116, 112)
    # đường đá
    tx, nr = rong_duong(yy); u = np.abs(xx - tx); d = u < nr; k = np.abs(yy - 178); a[d] = (C(212, 200, 174) * (1 + (n1 - .5) * .22)[..., None])[d]
    a[d & (u < 8)] *= .86; a[d & (yy < 178) & (yy % 3 < 1)] *= .62; a[d & (yy >= 300) & ((yy % 7 < 1) | ((xx + yy // 7 * 9) % 17 < 1))] *= .8; a[(u >= nr) & (u < nr + 3)] = C(148, 140, 126); a[(u >= nr + 3) & (u < nr + 5)] *= .5
    vat = []; loai = [nho(cay(w, h, m, sd)) for w, h, m, sd in ((180, 220, 'gia', 61), (170, 208, 'xanh', 62), (190, 232, 'gia', 63), (180, 220, 'xanh', 64), (200, 240, 'gia', 65))]; dao = [nho(cay(176, 196, 'dao', s)) for s in (71, 72)]; tre = nho(truc(130, 210, 73))
    dien = nho(nha(420, 118, 7, 'xam', 118, seed=4)[0], 4)
    for x, y in ((250, 132), (668, 96), (596, 420), (330, 60), (300, 404)): vat.append((y, x, dien, 1))
    cho = [(x, y) for y, x, *_ in vat]
    for _ in range(5200):
        x, y = r.integers(-10, W + 10), r.integers(6, H + 40); q, n = rong_duong(np.array(float(y)))
        if abs(x - q) < n + 17 or 350 < x < 610 and 176 < y < 312 or abs(x - (770 + np.sin(y / 62) * 44)) < 13 + y / 40 + 16: continue
        if any(abs(x - a0) < 92 and -56 < y - b0 < 44 for a0, b0 in cho) or n2[min(H - 1, y), min(W - 1, max(0, x))] < .36: continue
        if any(abs(x - b) < 19 and abs(y - c) < 11 for c, b, _, k in vat[-900:] if k == 0): continue
        s = tre if n3[min(H - 1, y), min(W - 1, max(0, x))] > .66 and x > 560 else dao[r.integers(2)] if r.random() < .1 else loai[r.integers(5)]; vat.append((y, x, s, 0))
    vat.sort(key=lambda v: v[0]); bong = np.zeros((H, W), bool)
    dan = lambda X, Y, m: (np.s_[max(0, Y):min(H, Y + m.shape[0]), max(0, X):min(W, X + m.shape[1])], np.s_[max(0, -Y):max(0, H - Y), max(0, -X):max(0, W - X)])
    for y, x, (c, m), k in vat:
        h, w = m.shape; b = np.zeros((h, w + 16), bool)
        for j in range(8): b[h // 2 + j:, 14 - j * 2:14 - j * 2 + w] |= m[h // 2:h - j]
        o, i = dan(int(x - w / 2 - 16), int(y - h + 4), b)
        if o[0].stop > o[0].start and o[1].stop > o[1].start: bong[o] |= b[i]
    a[bong] *= .55
    for y, x, (c, m), k in vat:
        h, w = m.shape; o, i = dan(int(x - w / 2), int(y - h + 2), m)
        if o[0].stop <= o[0].start or o[1].stop <= o[1].start: continue
        a[o][m[i]] = c[i][m[i]]
    s = .74 + .26 * noise(W, H, 90, 50, 9)
    a = a * (C(1.0, .93, .82) * (np.floor(s * 12 + bay * .9) / 12)[..., None] + C(.0, .02, .05)) if buoi == 'ngay' else a * (C(.13, .18, .36) + C(.2, .22, .3) * (np.floor(s * 10 + bay * .9) / 10)[..., None])
    if buoi == 'dem':
        for x, y in [(p[0] + dx, p[1] - 8) for p in cho for dx in (-24, 0, 24)] + [(int(rong_duong(np.array(float(y)))[0] + k * (float(rong_duong(np.array(float(y)))[1]) + 3)), y) for y in range(8, 480, 24) if not 170 < y < 310 for k in (-1, 1)]:
            g = np.floor(np.clip(1 - np.hypot(xx - x, (yy - y) * 1.3) / 22, 0, 1) ** 1.6 * 6 + bay * .9) / 6; a += g[..., None] * C(70, 38, 10)
            if 0 < x < W - 2 and 0 < y < H - 2: a[y:y + 2, x:x + 2] = C(255, 220, 150)
    # cảnh gần ở giữa, mép tan chấm lưới vào rừng
    g, _ = nho(Image.fromarray(giua).convert('RGBA')); me = np.minimum(np.minimum(np.arange(240), 239 - np.arange(240))[None] / 46, np.minimum(np.arange(120), 119 - np.arange(120))[:, None] / 10)
    m = me + (n1[180:300, 360:600] - .5) * 1.2 > bay[180:300, 360:600]; m |= (np.abs(np.arange(240) - 120)[None] < 60); a[180:300, 360:600][m] = g[m]
    # sương mỏng viền ngoài
    f = np.clip(np.hypot((xx - CX) / 560, (yy - 240) / 300) - .62, 0, 1) * 1.1 * (.5 + n2); f = (np.floor(np.clip(f, 0, .8) * 9 + bay * .95) / 9)[..., None]; a = a * (1 - f) + (C(246, 232, 206) if buoi == 'ngay' else C(44, 56, 104)) * f
    Image.fromarray(np.clip(a, 0, 255).astype('uint8')).quantize(128, dither=0).save(RA + f'cao-{buoi}.png')


if __name__ == '__main__':
    a, net = S.nen()
    for b in ('ngay', 'dem'): ve(b, S.ve(b, a, net, True))
