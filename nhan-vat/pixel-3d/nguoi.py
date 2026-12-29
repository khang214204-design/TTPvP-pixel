"""Nhân vật pixel 3D (Khang duyệt 29/12/2026): dựng người bằng khối ba chiều có xương, tóc và vạt áo bay theo vật lý, rồi vẽ sẵn ra ảnh pixel. Trong game vẫn là ảnh phẳng.
Hệ trục người: x sang tay phải của người, y ra trước mặt, z lên; gốc ở giữa hai chân. Tư thế ở dong_tac.py, vẽ cả bộ bằng ve_bo.py.
Lõi vẽ là ve3d.c, tự dịch bằng gcc lần đầu chạy."""
import ctypes, math, os, subprocess, tempfile, numpy as np
from PIL import Image
W, H, CX, CY, TO, CHUC, SS = 256, 216, 128, 176, 1.24, 26, 3
DAY = os.path.dirname(os.path.abspath(__file__)); hexa = lambda s: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in s.split()], float)
# mỗi chất năm bậc: nét viền trong, tối, vừa, sáng, chói
MAU = dict(da=hexa('#7a3b3a #d08c72 #f0b893 #ffd9b8 #ffeeda'), toc=hexa('#0b0d20 #171c3a #272f5c #3d4c8c #7f9be0'), ao=hexa('#3c4a78 #9db0d6 #d3dff2 #f8fbff #ffffff'), vien=hexa('#10265c #1f4590 #2f6cc4 #56a0ee #a4dcff'),
           lot=hexa('#0b1230 #16204a #22306a #35488e #5a74c0'), quan=hexa('#0c1433 #1a2450 #2a3872 #415699 #6680c4'), giay=hexa('#2b3a62 #6c83b0 #a3b8dc #dbe7f8 #ffffff'), do=hexa('#4c0d1c #8c1a2a #c8303a #ee6250 #ffb098'),
           vang=hexa('#5a3812 #9a6a1e #d6a238 #f7d766 #fff6c0'), kiem=hexa('#1b4796 #8fd4fb #c4ecff #f2fcff #ffffff'), luoi=hexa('#163c88 #2f78d2 #4fa2ee #7cc6fb #c4ecff'), chuoi=hexa('#0a0f26 #17224c #263a78 #3f5fae #7fa8ee'))
TEN = list(MAU); BANG = np.array([MAU[k] for k in TEN]); NET = np.array([15, 14, 34.]); V = lambda *a: np.array(a, float); don = lambda a: a / (np.linalg.norm(a) + 1e-9)

_loi = None
def loi():
    global _loi
    if _loi is None:
        s = os.path.join(tempfile.gettempdir(), f've3d-{int(os.path.getmtime(DAY + "/ve3d.c"))}.so')
        if not os.path.exists(s): t = f'{s}.{os.getpid()}'; subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', DAY + '/ve3d.c', '-o', t, '-lm'], check=True); os.replace(t, s)
        _loi = ctypes.CDLL(s); p, i, f = ctypes.POINTER(ctypes.c_float), ctypes.c_int, ctypes.c_float; _loi.ve.argtypes = [p, i, i, i, i, f, f, f, f, f, p, p]
    return _loi


def quay(x=0, y=0, z=0):
    cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
def khop(a, b, l1, l2, cuc):              # khuỷu, gối: từ gốc a tới đích b, gập về phía cuc
    d = b - a; L = np.linalg.norm(d); m = l1 + l2 - .15; b = b if L <= m else a + d / L * m; L = min(max(L, abs(l1 - l2) + .5), m); u = don(b - a); c = cuc - u * (cuc @ u); x = (l1 * l1 - l2 * l2 + L * L) / 2 / L; return a + u * x + don(c) * math.sqrt(max(0, l1 * l1 - x * x)), b
DUI, ONG, TREN, DUOI, HONG = 18.5, 18, 12.2, 12.2, 39.5


def xuong(p):
    """p: tư thế đã nội suy. Trả về các khớp trong hệ người (đã tính xoay cả thân)."""
    J = {}; A = quay(z=p['xoay']); goc = V(*p['hong']); Ho = A @ quay(z=p['hongz']); N = A @ quay(x=-p['nga'], y=p['nghieng'], z=p['ngucz']); ho = A @ goc + V(0, 0, HONG); ng = ho + A @ quay(x=-p['nga'] * .8, y=p['nghieng'] * .8) @ V(0, 0, 17.5); D = A @ quay(x=-p['dau'][0], y=p['dau'][2], z=p['dau'][1])
    co = ng + N @ V(0, .3, 5.5); J.update(ho=ho, ng=ng, co=co, dau=co + (D @ V(0, 1.2, 14.2)), Ho=Ho, N=N, D=D, A=A)
    for s, k in ((1, 'P'), (-1, 'T')):
        v = ng + N @ V(s * 8.6, -.3, 1.6); t = ng + A @ V(*p['tay' + k]); kh, t = khop(v, t, TREN, DUOI, A @ don(V(s * .75, -.55, -.75))); J['vai' + k], J['khuyu' + k], J['tay' + k] = v, kh, t
        g = ho + Ho @ V(s * 4.6, 0, -1.5); f = p['chan' + k]; c = A @ V(*f[:3]) + V(0, 0, 4.2); goi, c = khop(g, c, DUI, ONG, A @ don(V(s * .22, 1, .15))); J['hong' + k], J['goi' + k], J['co' + k] = g, goi, c
        J['mui' + k] = c + A @ quay(z=-s * .22) @ quay(x=f[3]) @ V(0, 7.2, -2.0); J['got' + k] = c + A @ quay(z=-s * .22) @ quay(x=f[3]) @ V(0, -1.6, -1.6)
    az, el = p['kiem']; J['kiem'] = A @ V(math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)); return J


# ---- tóc, dây lụa, vạt áo: chuỗi đốt có khối lượng, kéo theo người, va vào chân và thân
VAT = [(38, 5.2, 1), (-38, 5.2, -1), (92, 5.0, 1), (-92, 5.0, -1), (146, 5.4, 1), (-146, 5.4, -1)]    # góc quanh hông (0 là trước), nửa bề rộng gấu, bên
def neo(J):                                 # đốt đầu và hướng buông của từng chuỗi
    D, d, Ho, ho, N, ng = J['D'], J['dau'], J['Ho'], J['ho'], J['N'], J['ng']; ra = [(d + D @ V(0, -11.5, 10.5), D @ don(V(0, -.75, -.65)), 7, 5.4, .02)]
    for s in (-1, 1): ra.append((d + D @ V(s * 2.2, -12, 11.5), D @ don(V(s * .5, -.8, -.6)), 5, 5.2, .02))
    for g, w, s in VAT: a = math.radians(g); u = V(math.sin(a), math.cos(a), 0); ra.append((ho + Ho @ (u * V(8.2, 6.2, 0) + V(0, 0, 3.2)), Ho @ don(u * .34 + V(0, 0, -1)), 5, 6.5, .42))
    for s in (-1, 1): ra.append((ho + Ho @ V(5.6 + s * .8, 6.6, 3.6), Ho @ don(V(.12 * s + .1, .34, -1)), 4, 4.6, .08))
    return ra
def va(q, J, vat, toc=False):                          # đẩy điểm ra khỏi chân, thân, đầu
    for k in 'TP':
        for a, b, r in ((J['hong' + k], J['goi' + k], 5.2 if vat else 5.8), (J['goi' + k], J['co' + k], 4.6)):
            d = b - a; t = np.clip(((q - a) @ d) / (d @ d), 0, 1)[:, None]; e = q - a - d * t; L = np.linalg.norm(e, axis=1)[:, None]; q = np.where(L < r, q + e / (L + 1e-6) * (r - L), q)
    if not vat:
        for a, b, r in ((J['ho'], J['ng'], 8.4), (J['ng'], J['co'], 8.2), (J['dau'], J['dau'], 14.6)): d = b - a; t = np.clip(((q - a) @ d) / (d @ d + 1e-6), 0, 1)[:, None]; e = q - a - d * t; L = np.linalg.norm(e, axis=1)[:, None]; q = np.where(L < r, q + e / (L + 1e-6) * (r - L), q)
    if vat: q[:, 2] = np.minimum(q[:, 2], J['ho'][2] + 3.4 - 1.6 * np.arange(len(q)))                # vạt áo xoè ngang là cùng, không lật lên lưng
    elif toc: r = (q - J['dau']) @ J['D']; tr = r[:, 2] > -9; r[:, 1] = np.where(tr, np.minimum(r[:, 1], -10.5), r[:, 1]); r[:, 2] = np.minimum(r[:, 2], 15 + np.maximum(0, -10.5 - r[:, 1]) * .5); q = J['dau'] + r @ J['D'].T   # tóc không trùm qua đỉnh đầu ra trước mặt
    q[:, 2] = np.maximum(q[:, 2], 1.5); return q
class Day:
    def __init__(s, J): s.q = [np.array([a + u * l * i for i in range(n + 1)]) for a, u, n, l, _ in neo(J)]; s.c = [q.copy() for q in s.q]
    def buoc(s, J, dt, gio):
        for i, (a, u, n, l, cung) in enumerate(neo(J)):
            q, c = s.q[i], s.c[i]; vat = 3 <= i < 9; v = (q - c) / dt; nghi = a + u * l * np.arange(n + 1)[:, None]; gt = V(0, 0, -1050 if vat else -1000) + (gio - v) * (5.2 if vat else 6.4) + (nghi - q) * cung * 420 * np.linspace(1, .25, n + 1)[:, None]; m = q + (q - c) * .985 + gt * dt * dt; s.c[i] = q.copy()
            for _ in range(5):
                m[0] = a
                for k in range(n): d = m[k + 1] - m[k]; L = np.linalg.norm(d) + 1e-6; e = d * (1 - l / L); m[k + 1] -= e if k == 0 else e * .5; m[k] += 0 if k == 0 else e * .5
                for k in range(n - 1):      # không gập đôi lại, vải khỏi nhàu
                    d = m[k + 2] - m[k]; L = np.linalg.norm(d) + 1e-6
                    if L < 1.72 * l: e = d * (1 - 1.72 * l / L) * .5; m[k + 2] -= e; m[k] += e
                m = va(m, J, vat, i < 3)
            m[0] = a; s.q[i] = m


def khoi(J, day, goc, kiem=True):
    """Danh sách khối cho ve3d.c. goc: hướng quay mặt, để lưỡi kiếm luôn quay bản rộng về phía người xem."""
    F = []; nh = [0]; X = V(1, 0, 0)
    def moi(): nh[0] += 1
    def dai(a, b, r0, r1, m, w0=0, w1=0, n=X, k=0, m2=None, doc=0, mep=0, khoet=0): n = don(n - don(b - a) * (n @ don(b - a))) if w0 or w1 else n; F.append([*a, *b, r0, r1, w0, w1, *n, 0, 0, 1, 0, nh[0], k, TEN.index(m), TEN.index(m2 or m), doc, mep, khoet, 0, 0])
    def bau(c, r, m, R, k=0, khoet=0): F.append([*c, *r, 0, 0, 0, 0, *(R @ X), *(R @ V(0, 0, 1)), 1, nh[0], k, TEN.index(m), TEN.index(m), 0, 0, khoet, 0, 0])
    ho, ng, co, dau, Ho, N, D = (J[k] for k in ('ho', 'ng', 'co', 'dau', 'Ho', 'N', 'D')); hx, nx = Ho @ X, N @ X
    # thân: áo ôm, cổ chéo, đai lưng khoá vàng
    dai(ho + V(0, 0, 1), ng + N @ V(0, 0, 0), 5.6, 6.0, 'ao', 2.2, 3.6, nx, 0); dai(ng + N @ V(-6.6, -.2, 1.8), ng + N @ V(6.6, -.2, 1.8), 4.3, 4.3, 'ao', k=3)
    moi(); dai(ng + N @ V(5.6, 4.4, 5.2), ng + N @ V(-1.4, 6.6, -6.5), .8, .8, 'vien', 1.2, 1.2, nx); dai(ng + N @ V(-5.6, 4.0, 5.2), ng + N @ V(.6, 6.2, -2.2), .7, .7, 'vien', 1.2, 1.2, nx); moi(); dai(ng + N @ V(0, 4.6, 5), ng + N @ V(0, 5.6, 1), .8, .4, 'lot', 2.2, .1, nx)
    moi(); q = lambda z: ho + (ng - ho) * z; dai(q(.10), q(.42), 6.5, 6.4, 'lot', 2.1, 2.1, hx); moi(); c = q(.27) + Ho @ V(0, 6.6, 0); dai(c - hx * 1.6, c + hx * 1.6, 1.5, 1.5, 'vang')
    # chân: quần sẫm, ủng sáng cổ viền
    for k in 'TP':
        g, n, c = J['hong' + k], J['goi' + k], J['co' + k]; moi(); dai(g, n, 5.0, 4.0, 'quan'); dai(n, n + (c - n) * .4, 4.0, 3.7, 'quan', k=1.5); moi(); dai(n + (c - n) * .30, c, 4.5, 3.4, 'giay', k=0, m2='vien', doc=-.16); dai(J['got' + k], J['mui' + k], 3.0, 2.7, 'giay', k=1.6)
    # tay: áo trong ôm, ống tay loe viền xanh, bàn tay
    for k in 'TP':
        v, u, w = J['vai' + k], J['khuyu' + k], J['tay' + k]; e = don(w - u); moi(); dai(v, u, 4.1, 3.7, 'ao'); dai(u, w - e * 2.4, 3.7, 5.3, 'ao', k=2, m2='vien', doc=.80); moi(); bau(w + e * 1.2, V(2.7, 2.7, 3.0), 'da', np.eye(3))
    # vạt áo sáu mảnh, tóc đuôi ngựa, dây lụa, tua đai
    for i, (g, w, s) in enumerate(VAT):
        d = day[3 + i]; a = math.radians(g); n = Ho @ V(math.cos(a), -math.sin(a), 0); moi()
        for j in range(5): f = lambda t: 3.4 + (w - 3.4) * t; dai(d[j], d[j + 1], .85, .85, 'ao', f(j / 5), f((j + 1) / 5), n, m2='vien', doc=.62 if j == 4 else 0, mep=1.5 if abs(g) < 60 else 0)
    moi(); R = (3.0, 4.6, 5.4, 5.2, 4.4, 3.4, 2.0, .5)
    for j in range(7): dai(day[0][j], day[0][j + 1], R[j], R[j + 1], 'toc', k=1.2)
    for c in day[1:3]:
        moi()
        for j in range(5): dai(c[j], c[j + 1], .7, .7, 'do', .9, .9, D @ X)
    for c in day[9:11]:
        moi()
        for j in range(4): dai(c[j], c[j + 1], .75, .75, 'do', .5, 1.0, hx)
    # đầu: cổ, mặt, tai; mũ tóc khoét mặt; mái và hai lọn; quan bạc
    moi(); P = lambda x, y, z: dau + D @ V(x, y, z); dai(co - V(0, 0, 3), P(0, -1.5, -8), 2.9, 2.9, 'da'); moi(); bau(P(0, 0, .5), V(12.4, 12, 12.2), 'da', D); bau(P(0, 2.6, -5.6), V(8.4, 8.4, 7.2), 'da', D, 4)
    for s in (-1, 1): moi(); bau(P(s * 12.2, -1, -2), V(1.9, 2.5, 3.6), 'da', D)
    moi(); bau(P(0, -1.4, 2.4), V(14.2, 13.6, 13.6), 'toc', D); bau(P(0, 13.5, -5), V(12.0, 13.5, 13.2), 'toc', D, khoet=1); bau(P(0, 2, -19), V(16, 16, 11.4), 'toc', D, khoet=1)
    for x0, y0, z0, x1, y1, z1, w in ((2.5, 7.6, 12.6, -5.8, 11.8, 3.6, 2.7), (0, 7.4, 12.8, -11.2, 7.4, -.5, 2.8), (3.5, 7.6, 12.4, 7.4, 10.8, 4.0, 2.7), (5.5, 6.8, 12, 12.0, 6.4, .5, 2.7), (2.2, 7.8, 12.6, .9, 12.4, 5.6, 1.9)): moi(); m = P((x0 + x1) / 2 * 1.12, y1 * .5 + y0 * .5 + 1.5, (z0 + z1) / 2 + 1.6); dai(P(x0, y0, z0), m, 1.6, 1.5, 'toc', w * .7, w * .6, D @ X); dai(m, P(x1, y1, z1), 1.5, .45, 'toc', w * .6, .05, D @ X, .8)
    for s in (-1, 1): moi(); dai(P(s * 12.2, 3.4, 5), P(s * 13.0, 4.2, -6), 1.9, 1.7, 'toc', .9, .8, D @ V(0, 1, 0)); dai(P(s * 13.0, 4.2, -6), P(s * 11.4, 5.4, -16), 1.7, .4, 'toc', .8, .05, D @ V(0, 1, 0), .8)
    moi(); a = P(0, -11.4, 10.4); dai(a - D @ V(2.6, 0, 0), a + D @ V(2.6, 0, 0), 2.7, 2.7, 'vang')
    if kiem:                                # kiếm ở tay phải
        w, u, h = J['tayP'], J['khuyuP'], J['kiem']; c = w + don(w - u) * 1.2; g = math.radians(goc); P_ = math.radians(CHUC); nhin = V(math.sin(g) * math.cos(P_), math.cos(g) * math.cos(P_), math.sin(P_)); n = np.cross(h, nhin); n = don(n) if np.linalg.norm(n) > .15 else X; moi(); dai(c - h * 6.5, c + h * 3, 1.25, 1.25, 'chuoi', m2='vang', doc=-.14); moi(); dai(c + h * 3.6 - n * 4.2, c + h * 3.6 + n * 4.2, 1.25, 1.25, 'vang'); moi(); dai(c + h * 5, c + h * 38, .7, .7, 'kiem', 2.0, 1.8, n, m2='luoi', mep=1.25); dai(c + h * 38, c + h * 46, .7, .3, 'kiem', 1.8, 0, n, m2='luoi', mep=1.1)
    return np.array(F, np.float32)


NHAN, VI = np.array([(-1, 0), (1, 0), (0, -1), (0, 1)]), None
def lech(A, dy, dx, bu):                    # dời ảnh, chỗ trống điền bu
    B = np.full_like(A, bu); h, w = A.shape[:2]; B[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = A[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]; return B
MAT = {5: ('.XXXX', 'XXXXX', 'WbWBX', 'WbBBW', 'WcCCW', '.cCC.'), 4: ('XXXX', 'XbBX', 'bWBX', 'bBBW', 'cCCW', 'cCC.'), 3: ('XXX', 'bBX', 'WBX', 'bBW', 'cCW', 'cC.'), 2: ('XX', 'BX', 'WX', 'BW', 'CW', 'C.')}; MAUM = dict(X=(24, 20, 48), b=(38, 66, 150), B=(28, 44, 112), W=(255, 255, 255), w=(226, 232, 246), c=(88, 150, 236), C=(60, 110, 206))


def anh(J, day, goc, nham=False, kiem=True):
    """Vẽ một khung hướng goc (độ, 0 nhìn xuống màn, tăng thì quay sang phải màn). Trả về ảnh RGBA W x H, chân ở (CX, CY)."""
    F = khoi(J, day, goc, kiem); ra = np.zeros((H * SS, W * SS, 5), np.float32); p = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); hop = np.array([-102, 102, -141, 32], np.float32)
    loi().ve(p(F), len(F), W, H, SS, CX, CY, TO, goc, CHUC, p(hop), p(ra)); R = ra.reshape(H, SS, W, SS, 5).transpose(0, 2, 1, 3, 4).reshape(H, W, SS * SS, 5); co = R[..., 0] >= 0; so = co.sum(2); la = so * 2 > SS * SS - 1
    khoa = np.where(co, R[..., 0] * 64 + R[..., 1], -1).astype(int); dem = (khoa[..., None] == khoa[..., None, :]).sum(3) * co; j = dem.argmax(2)[..., None]; k = np.take_along_axis(khoa, j, 2)[..., 0]; k[~la] = -1; dung = (khoa == k[..., None]) & co; n = np.maximum(dung.sum(2), 1); v = R[..., 2]; sg = dung & (v >= 0); m = sg.sum(2); bg = np.floor(np.maximum(v, 0) / 10) / 10; v = np.maximum(v, 0) % 10; tb = lambda A: (A * dung).sum(2) / n; td = lambda A: (A * sg).sum(2) / np.maximum(m, 1); v, bg, sau = np.where(m > 0, td(v), .6), td(bg), np.where(la, tb(R[..., 3]), 1e4); nhom, chat = k // 64, k % 64; nhom[~la] = -1; chat[~la] = 0
    # bốn bậc sáng, tách mảng gọn; tóc, kiếm, giày, vàng có chỗ chói
    is_ = lambda *t: np.isin(chat, [TEN.index(x) for x in t]) & la; v = v + np.where(is_('ao'), .05, 0) + np.where(is_('da'), .14, 0) + np.where(is_('kiem'), .10, 0); bac = np.where(v < .43, 1, np.where(v < .66, 2, 3)); bac = np.where(is_('ao', 'da') & (v > .97), 4, bac); bac = np.where(is_('vang', 'giay', 'kiem') & (bg > .5), 4, bac); bac = np.where(is_('toc') & (bac == 3) & (v < .80), 2, bac)
    yy, xx = np.mgrid[:H, :W]; g = math.radians(goc); c, s = math.cos(g), math.sin(g); P = math.radians(CHUC); sp, cp = math.sin(P), math.cos(P); D, dau = J['D'], J['dau']; A_, B_ = (xx + .5 - CX) / TO, (yy + .5 - CY) / TO; t = sau; Q = B_ * sp + cp * 120 - cp * t; Z = -B_ * cp + sp * 120 - sp * t; q = np.stack([-A_ * c + Q * s, A_ * s + Q * c, Z], -1) - dau; r = q @ D
    goct = np.arctan2(r[..., 0], r[..., 1] + 2); mu = is_('toc') & (np.linalg.norm(r, axis=-1) < 17.5) & (r[..., 2] > -4); soi = np.sin(goct * 13); vong = 7.6 + 1.7 * np.sign(np.sin(goct * 8)) * (np.abs(np.sin(goct * 8)) > .3)   # tóc: sợi tối và vệt óng quanh đầu
    bac = np.where(mu & (soi < -.80) & (bac > 1) & (r[..., 2] < 12), bac - 1, bac); bac = np.where(mu & (v > .60) & (np.abs(r[..., 2] - vong) < 1.0) & (soi > -.6), 4, bac)
    for _ in range(2):                      # dọn điểm lẻ: điểm khác cả bốn bên cùng nhóm thì theo số đông
        B = [np.where(lech(nhom, dy, dx, -9) == nhom, lech(bac, dy, dx, 0), 0) for dy, dx in NHAN]; S = np.stack(B); giong = (S == bac).sum(0); dong = np.array([(S == b).sum(0) for b in range(5)]); dong[0] = 0; m = dong.argmax(0); bac = np.where(la & (giong == 0) & (dong.max(0) >= 2), m, bac)
    px = BANG[np.maximum(chat, 0), bac]; net = np.zeros((H, W), bool)
    for dy, dx in NHAN:                     # nét trong: chỗ khối này khuất sau khối kia
        g2, s2 = lech(nhom, dy, dx, -1), lech(sau, dy, dx, 1e4); net |= la & (g2 >= 0) & (g2 != nhom) & (s2 < sau - np.where(is_('ao'), 1.6, 2.4)); net |= la & (g2 == nhom) & (s2 < sau - 6)
    toc = is_('toc'); px = np.where(net[..., None], BANG[np.maximum(chat, 0), 0], px); im = np.zeros((H, W, 4), np.uint8); im[..., :3] = px; im[..., 3] = la * 255
    # mắt, mày, miệng: vẽ theo mẫu điểm, đặt đúng chỗ trên mặt
    def man(q): x, y, z = q; X_, Q = -x * c + y * s, x * s + y * c; return CX + X_ * TO, CY + (Q * sp - z * cp) * TO, 120 - (Q * cp + z * sp)
    da = is_('da'); mat_n = D @ V(0, 1, 0); phia = -mat_n[0] * c + mat_n[1] * s
    def cham(x, y, m, sd, chi_da=True):
        x, y = int(x), int(y)
        if 0 <= x < W and 0 <= y < H and la[y, x] and sau[y, x] > sd - 5 and (da[y, x] or not chi_da) and abs(sau[y, x] - sd) < 7: im[y, x, :3] = m
    for e in (-1, 1):
        nh = D @ don(V(e * .42, 1, 0)); lo = nh[0] * s * cp + nh[1] * c * cp + nh[2] * sp; r = -nh[0] * c + nh[1] * s
        if lo < .22: continue
        x, y, sd = man(dau + D @ V(e * 5.2, 11.0, -2.9)); rong = 5 if lo > .78 and abs(phia) < .4 else 4 if lo > .74 else 3 if lo > .48 else 2; ben = -e if abs(phia) < .92 else 0; mau = MAT[rong]; lat = e < 0 if abs(phia) < .3 else phia < 0; x0 = round(x - rong / 2); y0 = round(y - 3)
        if nham:
            for i in range(rong): cham(x0 + i, y0 + 4, MAUM['X'], sd)
        else:
            for i, h_ in enumerate(mau):
                for j_, q in enumerate(h_[::-1] if lat else h_):
                    if q != '.': cham(x0 + j_, y0 + i, MAUM[q], sd)
        for i in range(rong - 1): cham(x0 + i + (e < 0), y0 - 2, (74, 62, 104), sd)
        cham(x + (r > 0) * 1 - .5 + (-1 if e > 0 else 1) * 1.6, y0 + 7, (246, 164, 142), sd)
    x, y, sd = man(dau + D @ V(0, 11.0, -8.0)); lo = mat_n[0] * s + mat_n[1] * c
    if lo > .1:
        for i in range(2 if lo > .5 else 1): cham(round(x - 1 + i), round(y), (176, 84, 84), sd)
    ngoai = np.zeros((H, W), bool)
    for dy, dx in NHAN: ngoai |= lech(la, dy, dx, False)
    ngoai &= ~la; im[ngoai] = (*NET, 255); return im
def luoi(J, goc):                           # chỗ nắm và hướng kiếm trên màn, để vệt chém bám theo
    g = math.radians(goc); c, s, sp, cp = math.cos(g), math.sin(g), math.sin(math.radians(CHUC)), math.cos(math.radians(CHUC)); m = lambda q: np.array([(-q[0] * c + q[1] * s) * TO, ((q[0] * s + q[1] * c) * sp - q[2] * cp) * TO]); return (*m(J['tayP']), *m(J['kiem']))
