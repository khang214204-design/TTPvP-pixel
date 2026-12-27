"""Nền góc phố Thành lớn nhìn chéo: gạch, phố lát đá, cỏ, hồ. Toạ độ sàn: u = Y + X/2, v = Y - X/2."""
import sys, os, json; sys.path.insert(0, '../../bo-ve')
from cheo import *
W, H = 3000, 1900
TUONG_V = -500                                  # chân mặt trong của tường thành
PHO_U, PHO_V = (1380, 1620), (210, 420)         # phố cổng thành chạy theo v, phố ngang chạy theo u
HO = (400, 560, 1180, 1400)                     # hồ: u0, v0, u1, v1
BO = 26                                         # mặt nước thấp hơn sàn
CO_ = [(1130, -330, 330, 150), (640, -260, 330, 200), (1990, -330, 300, 120), (1840, -180, 120, 90), (2600, -260, 300, 190), (2780, 760, 260, 200), (2500, 1150, 420, 130), (1080, 480, 60, 34), (180, 470, 170, 120), (3050, 90, 200, 120), (820, 480, 150, 30)]   # mảng cỏ (u, v, rộng, sâu)
GACH = ramp('#4a3c3e', '#665455', '#85716e', '#9c8982', '#b09e94', '#c5b4a6', '#d8c9b8'); GACH2 = ramp('#444240', '#5f5c57', '#7c786f', '#949085', '#aba697', '#c2bca9', '#d6d0bc')
LAT = ramp('#5a5652', '#7a756c', '#9a9486', '#b3ac9a', '#c8c1ac', '#dbd4be', '#ebe5d0'); CO3 = ramp('#1f3d33', '#2b5539', '#3c7040', '#558b48', '#76a655', '#9cc068', '#c2d680'); DATT = ramp('#4a3630', '#6b4f3e', '#8c6a4c', '#a9855c', '#c2a072', '#d6b98a')
GACH_TUONG_ = ramp("#2c2f38", "#454a52", "#626870", "#838889", "#a4a69f")
NUOC = ramp('#14304e', '#1b4266', '#25557c', '#336c92', '#4a88a8', '#78aebe', '#b4d8d8')


def uv():
    y, x = np.mgrid[:H, :W].astype(np.float32); return y + x / 2 + .25, y - x / 2 + .25


if __name__ == '__main__':
    os.makedirs('ra', exist_ok=True); u, v = uv(); n1, n2, n3, n4 = (noise(W, H, a, b, s, 3).astype(np.float32) - .5 for a, b, s in ((420, 230, 1), (110, 60, 2), (34, 20, 3), (7, 5, 4))); np.savez('ra/nhieu.npz', n3=n3, n4=n4)
    px = np.zeros((H, W, 3), np.uint8); to = lambda rp, q, m: px.__setitem__(m, rp[np.clip((q * len(rp)).astype(int), 0, len(rp) - 1)][m])
    # gạch phố: viên dài theo u, so le từng hàng
    p, l = 27., 66.; r = np.floor(v / p); q = u + (r % 2) * l / 2 + bam(r, 7) * 8; c = np.floor(q / l); fv, fu = v - r * p, q - c * l; tone = bam(c, r)
    g = .50 + (tone - .5) * .20 + n1 * .30 + n2 * .16 + n4 * .16 + np.where((fv > p - 3) | (fu > l - 3), -.05, 0) + np.where((fv < 4.6) | (fu < 4.4), .10, 0); k = bam(c, r, 9) < .40 + n1 * 1.2
    to(GACH, g, ~k); to(GACH2, g, k); net = (fv < 2.1) | (fu < 2.2); px[net] = (px[net] * np.array([.52, .47, .50])).astype(np.uint8)
    nut = (np.abs(n3 + n2 * .6) < .008) & (bam(c, r, 4) > .72); px[nut] = (px[nut] * .66).astype(np.uint8)      # vài viên nứt
    # phố lát đá sáng, có hàng đá viền
    a, b = np.abs(u - sum(PHO_U) / 2) - (PHO_U[1] - PHO_U[0]) / 2, np.abs(v - sum(PHO_V) / 2) - (PHO_V[1] - PHO_V[0]) / 2; d = np.where(v > TUONG_V - 400, np.minimum(a, b), b); m = d < 0
    doc = b >= 0; s_, t_ = np.where(doc, v, u), np.where(doc, u - PHO_U[0], v - PHO_V[0]); L = np.where(doc, 60, 52.5); r = np.floor(t_ / L); q = s_ + (r % 2) * 41; c = np.floor(q / 82); f1, f2 = t_ - r * L, q - c * 82; tone = bam(c + 31, r + doc * 9)
    to(LAT, .60 + (tone - .5) * .16 + n1 * .24 + n2 * .16 + n4 * .14 + np.where((f1 < 5) | (f2 < 5), .08, 0), m); e = m & ((f1 < 2) | (f2 < 2)); px[e] = (px[e] * np.array([.62, .59, .60])).astype(np.uint8)
    vien = (d >= 0) & (d < 13); s2 = np.where(a < b, v, u); to(LAT, .66 + (bam(np.floor(s2 / 46), 3) - .5) * .12 + n4 * .1, vien); e = vien & ((d < 1.6) | (d > 11.2) | ((s2 % 46) < 2)); px[e] = (px[e] * .52).astype(np.uint8)
    # cỏ và đất quanh nhà
    co = np.full((H, W), 9., np.float32)
    for cu, cv, ru, rv in CO_: co = np.minimum(co, np.maximum(np.abs(u - cu) / ru, np.abs(v - cv) / rv) + n2 * .55 + n3 * .30 + (1 - min(ru, rv) / 400) * 0)
    ngoai = v < TUONG_V - 40; duong = ngoai & (np.abs(u - 1500 + n2 * 60) < 104); co = np.where(ngoai, np.where(duong, 2, .2), co); cam = (d < 13) & ~ngoai
    dat = (co < 1.10 + n4 * .10) & ~cam; to(DATT, .52 + n2 * .4 + n3 * .3 + n4 * .3, dat | duong)
    c2 = (co < .98 + n4 * .18) & ~cam; e, val = o_voronoi(W, H, 9, 12, .7); to(CO3, .50 + n1 * .34 + n2 * .34 + n3 * .18 + (val - .5) * .20 - np.where(e < 1., .06, 0), c2); rim = c2 & ~shift(c2, 0, -2) & ~shift(c2, 0, -3); px[rim] = CO3[1]
    # rêu bám kẽ gạch gần cỏ, gần hồ
    u0, v0, u1, v1 = HO; dho = np.maximum(np.maximum(u0 - u, u - u1), np.maximum(v0 - v, v - v1)); reu = net & ~cam & ~c2 & ((co < 1.32 + n3) | (dho < 60 + n3 * 160)); px[reu] = CO3[2]
    # hồ: gờ đá, bờ rêu, mặt nước
    go = (dho >= 0) & (dho < 20); s3 = np.where(np.maximum(u0 - u, u - u1) > np.maximum(v0 - v, v - v1), v, u); to(LAT, .50 + (bam(np.floor(s3 / 54), 5) - .5) * .2 + n4 * .16 + n3 * .2, go); e = go & ((dho < 1.6) | (dho > 18.2) | ((s3 % 54) < 2.2)); px[e] = (px[e] * .50).astype(np.uint8)
    nuoc = dho < 0; bo = nuoc & (v < v0 + BO); to(GACH_TUONG_, .34 + n4 * .2 + (bam(np.floor((u + np.floor((v - v0) / 13) * 23) / 46), np.floor((v - v0) / 13)) - .5) * .2, bo); e = bo & ((((v - v0) % 13) < 1.6) | (((u + np.floor((v - v0) / 13) * 23) % 46) < 1.8)); px[e] = (px[e] * .6).astype(np.uint8); e = bo & (v > v0 + BO - 9 + n4 * 14 + n3 * 8); px[e] = CO3[1]
    mn = nuoc & ~bo; sau = np.clip((v - v0 - BO) / 260, 0, 1) * np.clip((u1 - u) / 200, 0, 1); to(NUOC, .62 - sau * .34 + n1 * .2 + n2 * .10, mn)
    son = mn & (np.abs((v * 1.0 + n2 * 90 + n3 * 24) % 74 - 2) < 1.5) & (n3 > .02) & (np.sin(u * .02 + n2 * 9) > -.1); px[son] = NUOC[5]; e = mn & (v < v0 + BO + 4); px[e] = NUOC[5]; e = mn & (v >= v0 + BO + 4) & (v < v0 + BO + 26); px[e] = (px[e] * .78).astype(np.uint8); e = mn & (u > u1 - 14); px[e] = (px[e] * .72).astype(np.uint8)
    Image.fromarray(px).save('ra/nen0.png')
    # ô đi được
    U, V = u[4::8, 4::8], v[4::8, 4::8]; D = dho[4::8, 4::8]; o = (V < TUONG_V + 16) | (D < 16); np.save('ra/o.npy', o)
