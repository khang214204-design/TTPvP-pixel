"""Bộ công cụ vẽ pixel: hình trơn -> mặt nạ sắc cạnh -> tô theo dải màu."""
import math

import numpy as np
from PIL import Image, ImageDraw

SS = 8  # vẽ mặt nạ lớn gấp 8 rồi thu nhỏ, cạnh pixel sẽ đều


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def ramp(*hs):
    return np.array([rgb(h) for h in hs], np.uint8)


def curve(pts, closed=True, n=8):
    """Đường cong Catmull-Rom đi qua các điểm. Điểm có phần tử thứ 3 là góc nhọn."""
    m = len(pts)
    P = [np.array(p[:2], float) for p in pts]
    sharp = [len(p) > 2 for p in pts]
    out = []
    for i in range(m if closed else m - 1):
        p1, p2 = P[i], P[(i + 1) % m]
        p0 = P[i - 1] if (closed or i > 0) else p1
        p3 = P[(i + 2) % m] if (closed or i + 2 < m) else p2
        t1 = np.zeros(2) if sharp[i] else (p2 - p0) / 2
        t2 = np.zeros(2) if sharp[(i + 1) % m] else (p3 - p1) / 2
        for k in range(n):
            t = k / n
            out.append((2*t**3-3*t*t+1)*p1 + (t**3-2*t*t+t)*t1 + (-2*t**3+3*t*t)*p2 + (t**3-t*t)*t2)
    if not closed:
        out.append(P[-1])
    return out


def blur(a, s):
    r = max(1, int(s * 2.5))
    k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s))
    k /= k.sum()
    p = np.pad(a.astype(np.float64), r, mode='edge')
    h, w = a.shape
    p = sum(k[i] * p[i:i + h] for i in range(2 * r + 1))
    return sum(k[i] * p[:, i:i + w] for i in range(2 * r + 1))


def shift(m, dx, dy):
    o = np.zeros_like(m)
    h, w = m.shape
    o[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = \
        m[max(0, -dy):h - max(0, dy), max(0, -dx):w - max(0, dx)]
    return o


def erode(m):
    return m & shift(m, 1, 0) & shift(m, -1, 0) & shift(m, 0, 1) & shift(m, 0, -1)


def dilate(m):
    return m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)


def noise(w, h, sx, sy, seed, oct=3):
    """Nhiễu mượt 0..1 dùng cho vân đá, đất, gỗ."""
    r = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    tot = 0
    for o in range(oct):
        cx, cy = max(1., sx / 2**o), max(1., sy / 2**o)
        g = r.random((int(h / cy) + 3, int(w / cx) + 3)).astype(np.float32)
        y, x = np.arange(h) / cy, np.arange(w) / cx
        yi, xi = y.astype(int), x.astype(int)
        fy, fx = (y - yi)[:, None], (x - xi)[None]
        fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
        a = g[yi][:, xi] * (1 - fx) + g[yi][:, xi + 1] * fx
        b = g[yi + 1][:, xi] * (1 - fx) + g[yi + 1][:, xi + 1] * fx
        out += (a * (1 - fy) + b * fy) * .55**o
        tot += .55**o
    return out / tot


class Sprite:
    def __init__(self, w, h, ox=0, oy=0):
        self.w, self.h, self.ox, self.oy = w, h, ox, oy  # ox, oy: dời cả hình sang phải, xuống dưới
        self.xf = (0, 0, 0, 0, 0)  # nghiêng cả người: (độ, dx, dy, tâm x, tâm y)
        self.guong = False  # soi gương quanh x=49, dùng cho tay bên kia
        self.px = np.zeros((h, w, 4), np.uint8)

    def tp(self, x, y):
        if self.guong:
            x = 98 - x
        deg, dx, dy, px, py = self.xf
        if deg:
            c, d = math.cos(math.radians(deg)), math.sin(math.radians(deg))
            x, y = px + (x - px) * c - (y - py) * d, py + (x - px) * d + (y - py) * c
        return x + dx + self.ox, y + dy + self.oy

    def _raster(self, pts, pad, level, draw):
        """Chỉ dựng mặt nạ trong khung bao của pts (điểm ảnh khung hình) rồi đặt vào khung đủ cỡ."""
        out = np.zeros((self.h, self.w), bool)
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        x0, y0 = max(0, int(min(xs) - pad)), max(0, int(min(ys) - pad))
        x1, y1 = min(self.w, int(max(xs) + pad) + 1), min(self.h, int(max(ys) + pad) + 1)
        if x1 <= x0 or y1 <= y0:
            return out
        im = Image.new('L', ((x1 - x0) * SS, (y1 - y0) * SS))
        draw(ImageDraw.Draw(im), x0, y0)
        out[y0:y1, x0:x1] = np.asarray(im.resize((x1 - x0, y1 - y0), Image.BOX)) >= level
        return out

    def poly(self, pts, smooth=True):
        q = [self.tp(p[0], p[1]) for p in (curve(pts) if smooth else pts)]
        return self._raster(q, 2, 128, lambda d, x0, y0: d.polygon([(float(x - x0) * SS, float(y - y0) * SS) for x, y in q], fill=255))

    def ell(self, cx, cy, rx, ry):
        y, x = np.mgrid[:self.h, :self.w] + .5
        cx, cy = self.tp(cx, cy)
        a = math.radians(self.xf[0])
        x, y = x - cx, y - cy
        u, v = x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a)
        return (u / rx) ** 2 + (v / ry) ** 2 <= 1

    def stroke(self, pts, w=1.2, w2=None, closed=False):
        """Nét cong, độ dày đi từ w tới w2."""
        w2 = w if w2 is None else w2
        q = [self.tp(*p) for p in curve(pts, closed)]
        seg = list(zip(q, q[1:] + ([q[0]] if closed else [])))

        def draw(d, x0, y0):
            for i, (a, b) in enumerate(seg):
                r = (w + (w2 - w) * i / max(1, len(q) - 1)) * SS / 2
                for t in (0, .2, .4, .6, .8, 1):
                    x, y = (a[0] * (1 - t) + b[0] * t - x0) * SS, (a[1] * (1 - t) + b[1] * t - y0) * SS
                    d.ellipse([x - r, y - r, x + r, y + r], fill=255)
        return self._raster(q, max(w, w2) / 2 + 2, 110, draw)

    def fill(self, mask, color):
        self.px[mask, :3] = rgb(color) if isinstance(color, str) else color
        self.px[mask, 3] = 255

    def part(self, mask, rp, line=None, base=.62, vol=1.6, round_=3., light=(.55, -.8), folds=(), tex=None):
        """Tô một mảng: khối tròn theo hướng sáng + nếp gấp, rồi chia về dải màu rp."""
        if not mask.any():
            return
        ys, xs = np.nonzero(mask)
        pad = 14  # rộng hơn bán kính làm mờ nên cắt bớt không đổi kết quả
        cut = np.s_[max(0, ys.min() - pad):ys.max() + pad + 1, max(0, xs.min() - pad):xs.max() + pad + 1]
        m = mask[cut]
        gy, gx = np.gradient(blur(m, round_))
        v = base - (gx * light[0] + gy * light[1]) * vol
        for fm, amt, soft in folds:
            v += amt * (blur(fm[cut], soft) if soft else fm[cut])
        if tex is not None:
            v = v + (tex[cut] if np.shape(tex) == mask.shape else np.broadcast_to(tex, mask.shape)[cut])
        i = np.clip((v * len(rp)).astype(int), 0, len(rp) - 1)
        self.px[cut][m, :3] = rp[i][m]
        self.px[mask, 3] = 255
        if line:
            self.fill(mask & ~erode(mask), line)

    def outline(self, color):
        m = self.px[..., 3] > 0
        self.fill(dilate(m) & ~m, color)

    def dots(self, pts, color):
        for x, y in pts:
            x, y = (int(v) for v in self.tp(x, y))
            if 0 <= x < self.w and 0 <= y < self.h:
                self.px[y, x] = (*rgb(color), 255)

    def image(self):
        return Image.fromarray(self.px, 'RGBA')


def sheet(frames):
    w, h = frames[0].size
    o = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames):
        o.paste(f, (i * w, 0))
    return o
