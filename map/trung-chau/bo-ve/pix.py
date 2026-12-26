"""Bộ công cụ vẽ pixel: hình trơn -> mặt nạ sắc cạnh -> tô theo dải màu."""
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
    p = np.pad(a.astype(np.float32), r, mode='edge')
    p = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, p)
    return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 1, p)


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
    def __init__(self, w, h, ox=0):
        self.w, self.h, self.ox = w, h, ox  # ox: dời cả hình sang phải
        self.px = np.zeros((h, w, 4), np.uint8)

    def poly(self, pts, smooth=True):
        im = Image.new('L', (self.w * SS, self.h * SS))
        q = curve(pts) if smooth else pts
        ImageDraw.Draw(im).polygon([((float(p[0]) + self.ox) * SS, float(p[1]) * SS) for p in q], fill=255)
        return np.asarray(im.resize((self.w, self.h), Image.BOX)) >= 128

    def ell(self, cx, cy, rx, ry):
        y, x = np.mgrid[:self.h, :self.w] + .5
        return ((x - cx - self.ox) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1

    def stroke(self, pts, w=1.2, w2=None, closed=False):
        """Nét cong, độ dày đi từ w tới w2."""
        w2 = w if w2 is None else w2
        q = curve(pts, closed)
        im = Image.new('L', (self.w * SS, self.h * SS))
        d = ImageDraw.Draw(im)
        for i, (a, b) in enumerate(zip(q, q[1:] + ([q[0]] if closed else []))):
            r = (w + (w2 - w) * i / max(1, len(q) - 1)) * SS / 2
            for t in np.linspace(0, 1, 6):
                x, y = (a * (1 - t) + b * t + (self.ox, 0)) * SS
                d.ellipse([x - r, y - r, x + r, y + r], fill=255)
        return np.asarray(im.resize((self.w, self.h), Image.BOX)) >= 110

    def fill(self, mask, color):
        self.px[mask, :3] = rgb(color) if isinstance(color, str) else color
        self.px[mask, 3] = 255

    def part(self, mask, rp, line=None, base=.62, vol=1.6, round_=3., light=(.55, -.8), folds=(), tex=None):
        """Tô một mảng: khối tròn theo hướng sáng + nếp gấp, rồi chia về dải màu rp."""
        hgt = blur(mask, round_)
        gy, gx = np.gradient(hgt)
        v = base - (gx * light[0] + gy * light[1]) * vol
        for fm, amt, soft in folds:
            v += amt * (blur(fm, soft) if soft else fm)
        if tex is not None:
            v = v + tex
        i = np.clip((v * len(rp)).astype(int), 0, len(rp) - 1)
        self.px[mask, :3] = rp[i][mask]
        self.px[mask, 3] = 255
        if line:
            self.fill(mask & ~erode(mask), line)

    def outline(self, color):
        m = self.px[..., 3] > 0
        self.fill(dilate(m) & ~m, color)

    def dots(self, pts, color):
        for x, y in pts:
            x, y = int(x + self.ox), int(y)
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
