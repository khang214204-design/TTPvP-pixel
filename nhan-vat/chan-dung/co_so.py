"""Chân dung hoạt hình cho người chơi: bút vẽ dùng chung. Khung 1080x1436, mặt quay trái.
Màu ghi bằng tên trong dấu @ (ví dụ @toc@); trang web thay bằng màu thật theo lựa chọn."""
import numpy as np

o = []
_so = [0]


def m(ten):
    return ten if ten.startswith(('#', 'url', 'none')) else f'@{ten}@'


def cong(P, n=9):
    """Đường cong mềm đi qua các điểm."""
    P = np.array([P[0], *P, P[-1]], float)
    r = [((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) / 2 for a, b, c, d in zip(P, P[1:], P[2:], P[3:]) for t in np.linspace(0, 1, n, endpoint=False)]
    return np.array([*r, P[-2]])


def gon(Q, sai):
    """Bỏ các điểm nằm lệch đường không quá sai (Douglas Peucker), hình không đổi mà dữ liệu nhẹ hơn."""
    giu, cho = {0, len(Q) - 1}, [(0, len(Q) - 1)]
    while cho:
        a, b = cho.pop()
        if b - a < 2:
            continue
        d, P = Q[b] - Q[a], Q[a + 1:b] - Q[a]
        l = d @ d
        t = np.clip(P @ d / l, 0, 1)[:, None] if l else 0
        x = np.hypot(*(P - t * d).T)
        i = int(x.argmax())
        if x[i] > sai:
            i += a + 1
            giu.add(i)
            cho += [(a, i), (i, b)]
    return Q[sorted(giu)]


def _ghi(Q, sai=.3):
    Q = np.round(gon(np.asarray(Q, float), sai)).astype(int)
    r, cu = [f'M{Q[0][0]} {Q[0][1]}l'], Q[0]
    for p in Q[1:]:
        a, b = p - cu
        if a or b:
            r.append(f'{a}{b}' if b < 0 else f'{a} {b}')
            r.append(' ')
            cu = p
    return ''.join(r).strip() + 'z'


def net(P, day=5, mau='net_toc', dau=.1, cuoi=.1):
    """Nét bút thuôn hai đầu. Toạ độ nét ghi gấp 4 lần để không bị răng cưa."""
    C = cong(P)
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]
    t = L / L[-1]
    w = day * .42 * np.minimum(1, np.minimum(dau + (1 - dau) * t / .3, cuoi + (1 - cuoi) * (1 - t) / .3))
    T = np.gradient(C, axis=0)
    N = np.stack([-T[:, 1], T[:, 0]], 1) / (np.hypot(*T.T)[:, None] + 1e-6)
    Q = np.concatenate([C + N * w[:, None], (C - N * w[:, None])[::-1]]) * 4
    o.append(f'<path transform="scale(.25)" d="{_ghi(Q, 1)}" fill="{m(mau)}"/>')


def duong(*doan):
    """Đường kín qua nhiều đoạn cong, chỗ nối hai đoạn là góc nhọn."""
    return _ghi([p for d in doan for p in (cong(d) if len(d) > 2 else np.array(d, float))])


def mang(mau, *doan, them=''):
    o.append(f'<path d="{duong(*doan)}" fill="{m(mau)}"{" " + them if them else ""}/>')


def cat(*doan, d=None):
    """Mở một nhóm chỉ hiện trong đường kín này; đóng bằng het()."""
    _so[0] += 1
    k = f'~{_so[0]}'  # dấu ~ để trang web thêm tiền tố riêng cho từng hình
    o.append(f'<clipPath id="{k}"><path clip-rule="evenodd" d="{d or duong(*doan)}"/></clipPath><g clip-path="url(#{k})">')


def nhom(bien):
    o.append(f'<g transform="{bien}">')


def het():
    o.append('</g>')


def vung(mau, *doan, vien='net_toc', day=6, bong=(), ho=(), lo=None):
    """Mảng màu có viền thuôn. bong: các mảng tô bên trong (màu, *đoạn). ho: thứ tự đoạn không kẻ viền. lo: lỗ thủng ở giữa."""
    d = duong(*doan) + (duong(lo) if lo else '')
    o.append(f'<path d="{d}" fill="{m(mau)}"' + (' fill-rule="evenodd"' if lo else '') + '/>')
    if lo:
        net(lo, day, vien, 1, 1)
    if bong:
        cat(d=d)
        for c, *s in bong:
            mang(c, *s)
        het()
    for i, s in enumerate(doan):
        if i not in ho and vien:
            net(s, day, vien, .45, .45)


def loe(*vet, mau='toc_loe'):
    """Vệt bóng trên tóc: (x, y, dài, nghiêng, rộng)."""
    r = []
    for x, y, l, g, w in vet:
        a = np.radians(g)
        ux, uy = np.sin(a), np.cos(a)
        r.append('M' + 'L'.join(f'{px:.0f} {py:.0f}' for px, py in ((x - ux * l / 2, y - uy * l / 2), (x + uy * w / 2, y - ux * w / 2), (x + ux * l / 2, y + uy * l / 2), (x - uy * w / 2, y + ux * w / 2))) + 'z')
    o.append(f'<path d="{"".join(r)}" fill="{m(mau)}"/>')


def tron(x, y, r, mau, ry=None, vien=None, day=4):
    o.append(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{ry or r}" fill="{m(mau)}"' + (f' stroke="{m(vien)}" stroke-width="{day}"' if vien else '') + '/>')


def bien(P, x, y, k=1., g=0., lat=False):
    """Đưa hình vẽ quanh gốc 0,0 tới x,y: phóng k, xoay g độ, lật ngang."""
    a = np.radians(g)
    c, s = np.cos(a) * k, np.sin(a) * k
    return [(x + (-px if lat else px) * c - py * s, y + (-px if lat else px) * s + py * c) for px, py in P]


def dat(D, *a, **k):
    return [bien(s, *a, **k) for s in D]


def bim(P, w0, w1, mau='toc', chop='day_do', day=5):
    """Bím tóc dọc theo P, bề ngang w0 tới w1, đuôi buộc dây rồi xoè ngọn."""
    C = cong(P, 24)
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]
    buoc = (w0 + w1) * .36
    n = max(3, int(L[-1] / buoc))
    S = np.linspace(0, L[-1], n + 1)
    Q = np.stack([np.interp(S, L, C[:, i]) for i in (0, 1)], 1)
    T = np.gradient(Q, axis=0)
    T /= np.hypot(*T.T)[:, None]
    N = np.stack([-T[:, 1], T[:, 0]], 1)
    for i in range(n):  # mỗi múi bím là một hạt lệch trái, phải
        w = (w0 + (w1 - w0) * i / n) / 2
        s = 1 if i % 2 else -1
        a, t, e = Q[i], T[i], N[i] * s
        h = buoc
        vung(mau, [a + e * w - t * h * .55, a + e * w * 1.12 + t * h * .3, a + e * w * .5 + t * h * 1.15, a - e * w * .55 + t * h * 1.35], [a - e * w * .55 + t * h * 1.35, a - e * w * .5 + t * h * .4, a + e * w * .1 - t * h * .45, a + e * w - t * h * .55], day=day,
             bong=[('toc_toi', [a - e * w * .7 + t * h * 1.5, a - e * w * .1 + t * h * .5, a + e * w * .7 + t * h * .9], [a + e * w * .7 + t * h * .9, a + t * h * 2, a - e * w * .7 + t * h * 1.5])])
    e, t, nn = Q[-1], T[-1], N[-1]
    k = w1 * .62
    vung(mau, [e + nn * k * .7, e + nn * k * 1.1 + t * k * 1.4, e + nn * k * .3 + t * k * 3.4], [e + nn * k * .3 + t * k * 3.4, e - nn * k * .1 + t * k * 2.6], [e - nn * k * .1 + t * k * 2.6, e - nn * k * .5 + t * k * 3], [e - nn * k * .5 + t * k * 3, e - nn * k * 1. + t * k * 1.3, e - nn * k * .7], day=day)
    vung(chop, [e + nn * k * .9 - t * 7, e - nn * k * .9 - t * 7], [e - nn * k * .9 - t * 7, e - nn * k * .9 + t * 11], [e - nn * k * .9 + t * 11, e + nn * k * .9 + t * 11], [e + nn * k * .9 + t * 11, e + nn * k * .9 - t * 7], day=4)
