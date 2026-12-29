"""Mẫu thử nhân vật pixel 3D (29/12/2026, chờ Khang duyệt, chưa dùng trong game).
Dựng người bằng khối tròn ba chiều có xương, rồi vẽ ra pixel có bậc màu và viền, đúng cỡ khung 208x176, chân ở (104, 144).
python3 nguoi_3d.py <thư mục ra>   -> chay-<hướng 0..7>.png (dải ngang), dung.png, xoay.png
Hệ trục người: x sang phải tay người, y ra trước mặt, z lên. Đơn vị: pixel."""
import sys, os, math, numpy as np
from multiprocessing import Pool
from PIL import Image
W, H, CX, CY = 208, 176, 104, 144; TO = 1.17
hexa = lambda s: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in s.split()], float)
MAU = dict(da=hexa('#8f4f45 #c07a62 #e6a886 #f8cda9 #ffe3c6'), toc=hexa('#12142b #1c2145 #2b3466 #41508c #6a7fbd'), ao=hexa('#5d6f9d #8b9fc6 #b9cae4 #e0eaf6 #ffffff'), vien=hexa('#1c3a78 #2a55a3 #3d74c6 #62a0e4 #9dcdf7'),
           quan=hexa('#3f5a94 #5f83bd #8bb0dd #b6d5f1 #e0f1ff'), giay=hexa('#101b3d #1a2c5c #28458a #3e65b4 #6b93d8'), do=hexa('#5a0f1c #8e1a26 #c42f35 #e85a4c #ff9a7d'), vang=hexa('#6b4413 #a06f1f #d3a033 #f3cf5e #fff0a8'), thep=hexa('#4a5877 #7c8fb0 #b3c4dc #dfeaf6 #ffffff'))
TEN = list(MAU); BANG = np.array([MAU[k] for k in TEN]); VIEN = np.array([18, 18, 38.])
V = lambda *a: np.array(a, float)


def con(p, a, b, r0, r1, dep=None):      # con nhộng đầu to đầu nhỏ; dep: bẹt theo trục (3 hệ số)
    if dep is not None: k = 1 / np.array(dep); p, a, b = p * k, a * k, b * k
    d = b - a; t = np.clip(((p - a) @ d) / max(d @ d, 1e-6), 0, 1); q = np.linalg.norm(p - a - t[:, None] * d, axis=1) - (r0 + (r1 - r0) * t); return q if dep is None else q * min(dep)
def bau(p, c, r): k = np.linalg.norm((p - c) / r, axis=1); return (k - 1) * min(r)
def hop(p, a, b, w, h, ngang):           # lưỡi dẹt từ a tới b, rộng w theo hướng ngang
    d = b - a; L = np.linalg.norm(d); d = d / L; n = ngang - d * (ngang @ d); n /= np.linalg.norm(n); m = np.cross(d, n); q = p - a; t = q @ d; bw = w * np.clip((L - t) / 9, .1, 1); return np.maximum(np.maximum(np.abs(q @ n) - bw, np.abs(q @ m) - h), np.maximum(-t, t - L))
def mem(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
NGUA = .20
def ngua(p, da): q = (p - da) / .90; c, s = math.cos(NGUA), math.sin(NGUA); return da + np.stack([q[:, 0], q[:, 1] * c + q[:, 2] * s, -q[:, 1] * s + q[:, 2] * c], 1)
def quay(v, x=0, y=0, z=0):
    v = np.array(v, float)
    if x: c, s = math.cos(x), math.sin(x); v = V(v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c)
    if y: c, s = math.cos(y), math.sin(y); v = V(v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c)
    if z: c, s = math.cos(z), math.sin(z); v = V(v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2])
    return v


def dang(f, chay):
    """Xương ở pha f (0..1). Trả về các mốc trong hệ người."""
    a = f * math.tau; J = {}; tho = math.sin(a)
    if chay: nay, nga, xoay = 3.2 * abs(math.sin(a + .5)) - 1, .26, .34 * math.sin(a)
    else: nay, nga, xoay = .5 * tho, .02, 0
    ho = V(0, 0, 34 + nay); J['ho'] = ho; nguc = ho + quay((0, 0, 21), x=-nga); J['nguc'] = nguc; J['dau'] = nguc + quay((0, 1.5, 24 + (0 if chay else .5 * tho)), x=-nga * .35); J['nga'], J['xoay'], J['nhip'] = nga, xoay, a
    for s, k in ((-1, 'T'), (1, 'P')):   # T: trái, P: phải. Chân trái và tay phải cùng pha
        b = a + (math.pi if s > 0 else 0); g = ho + quay((s * 6.2, 0, -2), z=-xoay * .6)
        if chay: dui, goi = .20 + .88 * math.sin(b), .28 + 1.25 * max(0, math.cos(b - .15)) ** 1.2
        else: dui, goi = .03, .05
        kn = g + quay((s * .5, 0, -15), x=dui); co = kn + quay((s * (.2 if chay else .8), 0, -14.5), x=dui - goi); mui = co + quay((s * .8, 7.5, -1.6), x=dui - goi * .75 if chay else 0); J['hong' + k], J['goi' + k], J['co' + k], J['mui' + k] = g, kn, co, mui
        v = nguc + quay((s * 11.5, 0, -2.5), z=xoay * .9, x=-nga)
        if chay: vung, khuyu = -.95 * math.sin(b), 1.35
        else: vung, khuyu = .06, .35 + .02 * tho
        kh = v + quay((s * (3.2 if chay else 4.2), 0, -12.5), x=vung - .1); tay = kh + quay((-s * 1.5 if chay else s * 1.2, 0, -12.5), x=vung - .1 + khuyu); J['vai' + k], J['khuyu' + k], J['tay' + k] = v, kh, tay
    # tóc đuôi ngựa và dây lụa: chuỗi đốt trễ dần theo nhịp chạy
    q = J['dau'] + V(0, -10, 13.5); J['duoi'] = [q]; J['lua'] = [[q + V(s * 2, -1, 1)] for s in (-1, 1)]
    for i in range(6):
        tre = a * 2 - i * .75; gx = (.95 if chay else .22) - i * (.03 if chay else .05) + (.16 if chay else .05) * math.sin(tre) * (i + 1) / 3; q = q + quay((math.sin(a - i * .6) * (.9 if chay else .3), 0, -8.2 if i else -5), x=-gx - (.5 if i == 0 else 0)); J['duoi'].append(q)
    for j, s in enumerate((-1, 1)):
        q = J['lua'][j][0]
        for i in range(4): q = q + quay((s * (1.3 + .5 * math.sin(a + i)), 0, -5.5), x=-(1.25 if chay else .35) - .22 * math.sin(a * 2 - i * .9 + s)); J['lua'][j].append(q)
    return J


def canh(p, J, chay, chi_d=False):
    """Khoảng cách tới từng nhóm vật liệu. Trả về (d nhỏ nhất, mã nhóm)."""
    D, M = [], []; ra = lambda d, m: (D.append(d), M.append(TEN.index(m)))
    ho, ng, da = J['ho'], J['nguc'], J['dau']; nga = J['nga']
    # áo: thân, vạt phủ hai đùi, tay áo loe
    t = con(p, ho + V(0, 0, 1), ng + V(0, 0, -3), 7, 8.8, (1.12, .78, 1)); t = mem(t, con(p, J['vaiT'] + V(1.5, 0, -.5), J['vaiP'] + V(-1.5, 0, -.5), 4.8, 4.8), 4)
    for k in 'TP': g, n = J['hong' + k], J['goi' + k]; t = mem(t, con(p, g + V(0, 0, 3), g + (n - g) * .72, 7, 7.4), 4.5)
    giua = (J['goiT'] + J['goiP']) / 2; t = mem(t, con(p, ho, V(0, min(giua[1], 2) - (3 if chay else 0), giua[2] + 6), 7.4, 7.8), 5); ra(t, 'ao')
    for k in 'TP': v, u, w = J['vai' + k], J['khuyu' + k], J['tay' + k]; e = w - u; e /= np.linalg.norm(e); ra(mem(con(p, v, u, 4.5, 4.4), con(p, u, w - e * 2.5, 4.3, 5.6), 3), 'ao'); ra(con(p, w - e * 3.2, w - e * 2.2, 5.9, 5.9), 'vien'); ra(bau(p, w + e * 3, V(3.3, 3.3, 3.5)), 'da')
    # đai lưng, dây đỏ
    tr = quay((0, 0, 1), x=-nga); ra(np.maximum(con(p, ho + tr * 4, ho + tr * 9, 9.3, 9.3, (1.10, .84, 1)), np.abs((p - ho) @ tr - 6.6) - 2.9), 'giay')
    for s in (-1, 1): c = ho + quay((4.5 + s * 1.2, 8.6, 5.5), x=-nga); ra(con(p, c, c + quay((s * 1.6 + .6, 0, -15), x=.10 if not chay else .55 + .2 * math.sin(J['nhip'] * 2 + s)), 1.2, 1.9), 'do')
    # quần, giày
    for k in 'TP': n, c, m = J['goi' + k], J['co' + k], J['mui' + k]; ra(con(p, n, n + (c - n) * .5, 4.9, 4.5), 'quan'); ra(con(p, J['hong' + k], n, 6, 4.9), 'quan'); ra(mem(con(p, n + (c - n) * .42, c, 5, 4.4), con(p, c + V(0, 0, -.2), m, 4.4, 3.7), 2.5), 'giay')
    # đầu, tai, cổ
    pg = p; p = ngua(p, da); q = p - da; ra(mem(bau(p, da, V(16.4, 15.4, 16.2)), bau(p, da + V(0, 3.5, -8), V(10.5, 10.5, 8.6)), 5), 'da'); ra(con(pg, ng + V(0, 0, 3), da + V(0, -2, -10), 4.4, 4.4), 'da')
    for s in (-1, 1): ra(bau(p, da + V(s * 16, -1, -3), V(2.4, 3, 4.2)), 'da')
    # tóc: mũ tóc khoét mặt, mái rẽ, lọn hai bên, chùm sau
    mu = np.maximum(bau(p, da + V(0, -1.6, 1.8), V(18.6, 17.4, 18.2)), -bau(p, da + V(0, 17, -4.5), V(15.6, 17.5, 16))); mu = np.maximum(mu, -(q[:, 2] + 10 + q[:, 1] * .25)); t = mu
    for x0, x1, z1, r in ((-2, -8, 6.6, 3.6), (-7, -14, 2.5, 3.6), (4, 9.5, 7, 3.4), (8, 14, 3, 3.6), (1, -2.5, 7.6, 2.6)): t = mem(t, con(p, da + V(x0, 11, 14.5), da + V(x1, 15 - abs(x1) * .42, z1), r, .8), 1.6)
    for s in (-1, 1): t = mem(t, con(p, da + V(s * 15.8, 3.5, 3), da + V(s * 15.4, 5 - (3 if chay else 0), -17), 2.9, .8), 1.5)
    ra(t, 'toc'); p = pg; d = J['duoi']; R = (4.2, 6.6, 7.6, 7, 5.6, 3.6, 1); t = con(p, d[0], d[1], 4.2, 6.2)
    for i in range(1, 6): t = mem(t, con(p, d[i], d[i + 1], R[i], R[i + 1]), 2)
    ra(t, 'toc'); ra(bau(p, d[0] + V(0, .4, .2), V(5.4, 4.6, 3.6)), 'do')
    for L in J['lua']:
        for a, b in zip(L, L[1:]): ra(con(p, a, b, 1.5, 1.5), 'do')
    # kiếm ở tay phải, mũi chúc ra sau
    w, u = J['tayP'], J['khuyuP']; e = (w - u) / np.linalg.norm(w - u); c = w + e * 3; h = quay((.62, -.72, -.34), x=0) if chay else quay((.42, .34, -.84)); h /= np.linalg.norm(h); ng_ = V(0, .6, -.8) if chay else V(1, 0, .3); ra(con(p, c - h * 6, c + h * 4, 1.5, 1.5), 'vien'); ra(hop(p, c + h * 4, c + h * 6.4, 4.6, 1.5, ng_), 'vang'); ra(hop(p, c + h * 6.4, c + h * 43, 2.2, .8, ng_), 'thep')
    D = np.array(D); i = D.argmin(0); return (D[i, np.arange(len(p))], None if chi_d else np.array(M)[i], i)


def anh(f, huong, chay, chuc=35):
    """huong: góc quay mặt, 0 nhìn xuống màn (về phía người xem), tăng thì quay sang phải màn."""
    J = dang(f, chay); g = math.radians(huong); c, s = math.cos(g), math.sin(g); P = math.radians(chuc); sp, cp = math.sin(P), math.cos(P)
    # hệ màn: X phải, Q về phía người xem (trên sàn), Z lên. Người nhìn theo +y = Q khi huong = 0; tay phải người ở bên trái màn
    vao = lambda A: np.stack([-(A[:, 0] * c) + A[:, 1] * s, A[:, 0] * s + A[:, 1] * c, A[:, 2]], 1)
    y, x = np.mgrid[:H, :W]; sx = (x - CX + .5).ravel().astype(float); sy = (y - CY + .5).ravel().astype(float); sx, sy = sx / TO, sy / TO; nhin = V(0, cp, sp); goc = np.stack([sx, sy * sp, -sy * cp], 1) + nhin * 150
    m = (np.abs(sx) < 74) & (sy > -132) & (sy < 26); id_ = np.flatnonzero(m); t = np.zeros(len(id_)); con_ = np.arange(len(id_)); trung = np.zeros(len(id_), bool)
    for _ in range(46):
        if not len(con_): break
        d = canh(vao(goc[id_[con_]] - nhin * t[con_][:, None]), J, chay, True)[0]; t[con_] += d * .86; h = d < .12; trung[con_[h]] = True; con_ = con_[~h & (t[con_] < 300)]
    id_, t = id_[trung], t[trung]; A = goc[id_] - nhin * t[:, None]; q = vao(A); _, mat, nhom = canh(q, J, chay)
    E = .35; n = np.stack([canh(vao(A + E * e), J, chay, True)[0] - canh(vao(A - E * e), J, chay, True)[0] for e in np.eye(3)], 1); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
    L = V(.50, .42, .76); L /= np.linalg.norm(L); a = n @ L; che = np.clip(canh(vao(A + n * 5), J, chay, True)[0] / 5, 0, 1); bong = np.ones(len(A))
    for k in (3, 6, 10, 16, 24, 34): bong = np.minimum(bong, np.clip(canh(vao(A + n * 1.2 + L * k), J, chay, True)[0] / k * 7 + .1, 0, 1))
    v = .24 + .44 * np.clip(a, 0, 1) * (.35 + .65 * bong) + .16 * che + .09 * n[:, 2]; T = {k: mat == TEN.index(k) for k in TEN}
    mau_ = mat.copy(); da = J['dau']; r = ngua(q, da) - da; ao = T['ao']; b = q - J['ho']; than = ao & (nhom == 0)
    # nét trên vải: cổ áo chéo, nẹp vạt, viền gấu; sợi tóc
    truoc = than & (b[:, 1] > 0) & (b[:, 2] > 8.5); z = b[:, 2] - 8; co = np.abs(b[:, 0] + z * .62 - 5.5) < 1.5; co2 = (np.abs(b[:, 0] - z * .62 + 5.5) < 1.5) & (b[:, 0] + z * .62 - 5.5 > 0); mau_[truoc & (co | co2)] = TEN.index('vien'); v[truoc & (b[:, 2] > 18.5) & (np.abs(b[:, 0]) < z * .62 - 7)] -= .05
    vat = than & (b[:, 2] < 2); mau_[vat & (b[:, 1] > 0) & (np.abs(b[:, 0] - 1) < 1.1)] = TEN.index('vien')
    for k in 'TP': g_, n_ = J['hong' + k], J['goi' + k]; e = n_ - g_; l = np.linalg.norm(e); mau_[than & (((q - g_) @ e) / l > l * .72 + 4.4)] = TEN.index('vien')
    v += np.where(vat, .07 * np.sin(np.arctan2(b[:, 0], b[:, 1]) * 9), 0); v += np.where(T['toc'], .10 * np.sin(np.arctan2(r[:, 0], r[:, 1]) * 11 + r[:, 2] * .12) + .20 * np.exp(-((n @ V(.2, .5, .84) - .94) / .035) ** 2) - .20, 0); v += np.where(T['da'], .16, 0) + np.where(T['quan'] | T['giay'], .04, 0); v += np.where(T['thep'], .15, 0)
    bac = np.clip((v * 5).astype(int), 0, 4); px = BANG[mau_, bac].copy(); mat_ = T['da'] & (np.abs(r[:, 0]) < 15) & (r[:, 1] > 6)
    for s_ in (-1, 1):                   # mắt, mày, má theo mặt thật nên quay đầu thì đi theo
        ex, ez = np.abs(r[:, 0] * s_ - 6.6), r[:, 2] + 4.0; o = mat_ & (ex < 3.4) & (np.abs(ez) < 4.5) & (ex + np.abs(ez) < 6.6); px[o] = (250, 252, 255); o2 = o & (np.abs(r[:, 0] * s_ - 6.2) < 2.2) & (ez < 3.4); px[o2] = (38, 48, 104); px[o2 & (ez < -1)] = (92, 130, 214); px[o2 & (ez > .8) & (r[:, 0] * s_ < 6.6)] = (235, 246, 255); px[mat_ & (ex < 3.9) & (ez >= 3.0) & (ez < 4.5)] = (28, 26, 54); px[mat_ & (ex < 3.2) & (np.abs(ez - 8 + (r[:, 0] * s_ - 6.6) * .12) < .7)] = (52, 50, 88); px[mat_ & (np.abs(r[:, 0] * s_ - 9.4) < 2.4) & (np.abs(ez + 6.2) < 1.1)] = (247, 170, 146)
    px[mat_ & (np.abs(r[:, 0]) < 1.9) & (np.abs(r[:, 2] + 11.4) < .65)] = (168, 82, 76)
    im = np.zeros((H, W, 4), np.uint8); S = np.full(H * W, 1e4); G = np.full(H * W, -1); im.reshape(-1, 4)[id_] = np.c_[px, np.full(len(px), 255)].astype(np.uint8); S[id_] = t; G[id_] = mat * 100 + nhom; S, G = S.reshape(H, W), G.reshape(H, W); co = G >= 0
    net = np.zeros((H, W), bool)
    for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): s2, g2 = np.roll(S, d, (0, 1)), np.roll(G, d, (0, 1)); net |= co & (g2 >= 0) & (g2 != G) & (s2 < S - 1.6); net |= co & (g2 == G) & (s2 < S - 7)
    im[net, :3] = (im[net, :3] * .42 + VIEN * .45).astype(np.uint8); v2 = np.zeros_like(co)
    for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): v2 |= np.roll(co, d, (0, 1))
    im[v2 & ~co] = (*VIEN, 255); return im


def viec(a): return anh(*a)
if __name__ == '__main__':
    ra = sys.argv[1]; os.makedirs(ra, exist_ok=True); N = 16; os.environ['OMP_NUM_THREADS'] = '1'
    if 'nhanh' in sys.argv: ds = [(0, 0, False), (0, 45, False), (0, 90, False), (0, 180, False), (.12, 0, True), (.3, 45, True), (.12, 90, True), (.3, 180, True)]; ten = ['nhanh'] * 8
    else: ds = [(i / N, h * 45, True) for h in range(8) for i in range(N)] + [(i / N, 0, False) for i in range(N)] + [(0, i * 360 / 32, False) for i in range(32)]; ten = [f'chay-{h}' for h in range(8) for _ in range(N)] + ['dung'] * N + ['xoay'] * 32
    with Pool(4) as p: kq = p.map(viec, ds, 1)
    for t in dict.fromkeys(ten): Image.fromarray(np.concatenate([k for k, n in zip(kq, ten) if n == t], 1)).save(f'{ra}/{t}.png')
