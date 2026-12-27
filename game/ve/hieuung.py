"""Hiệu ứng: lửa, vòng phép, kiếm quang, đốm sáng. Cạnh pixel cứng, vẽ chồng kiểu cộng sáng."""
import math
import numpy as np
from pix import Sprite, noise, rgb, dilate

LUA = ['#a8321a', '#e2601f', '#f99a2c', '#ffd257', '#fff6c2']


def lua(i, n=8, w=24, h=36):
    """Ngọn lửa đuốc, gốc ở (12, 32)."""
    s = Sprite(w, h)
    t = i / n * math.tau
    y, x = np.mgrid[:h, :w] + .5
    u = (32 - y) / 27                       # 0 ở gốc, 1 ở ngọn
    sway = np.sin(t - u * 4) * 2.6 * np.clip(u, 0, 1) + np.sin(2 * t - u * 7) * 1.1 * np.clip(u, 0, 1)
    wd = 7.4 * np.sqrt(np.clip(1 - u, 0, 1)) * np.clip((u + .16) * 3.4, 0, 1)
    d = 1 - np.abs(x - 12 - sway) / np.maximum(wd, .01)
    side = np.abs(x - (12 + 5.4 * math.cos(t + 1)))  # lưỡi lửa phụ
    d2 = (1 - side / 2.6) * (u > 0) * (u < .5 + .16 * math.sin(2 * t)) * .5
    v = np.maximum(d * (1.15 - u * .75), d2) + .12 * np.sin(x * 1.7 + y * .9 - 2 * t)
    for k, c in zip((.02, .22, .42, .62, .82), LUA):
        s.fill((v > k) & (u > -.1) & (np.maximum(d, d2) > 0), c)
    for j in range(3):  # tàn lửa bay lên
        p = (i / n + j / 3) % 1
        s.dots([(12 + math.sin(j * 2.4 + p * 5) * 6, 14 - p * 13)], LUA[3 if p < .5 else 1])
    return s


def vong_phep(i, n=12, w=88, h=72):
    """Vòng trận ánh vàng xoay phía sau rương."""
    s = Sprite(w, h)
    t = i / n
    cx, cy = w / 2, h / 2
    def ring(r, th, c):
        s.fill(s.ell(cx, cy, r * 1.18, r) & ~s.ell(cx, cy, (r - th) * 1.18, r - th), c)
    ring(33, 1.2, '#b98a45')
    ring(30.6, 1.8, '#f2d08a')
    ring(21, 1, '#c79a55')
    for k in range(8):
        a = math.tau * (k + t) / 8
        c, d = math.cos(a), math.sin(a)
        x, y = cx + c * 25.6 * 1.18, cy + d * 25.6
        for j in range(3):  # ba vạch của quẻ, xếp theo tia
            q = (j - 1) * 2.6
            px, py = x + c * q * 1.1, y + d * q
            m = s.stroke([(px + d * 3.4, py - c * 3.4), (px - d * 3.4, py + c * 3.4)], 1.1)
            if (k >> j) & 1:
                m &= ~s.ell(px, py, 1.3, 1.3)
            s.fill(m, '#ffe7ae')
    for k in range(4):
        a, b = (math.tau * ((k + o) / 4 - t / 4) for o in (0, 1))
        s.fill(s.stroke([(cx + math.cos(a) * 24, cy + math.sin(a) * 20.4), (cx + math.cos(b) * 24, cy + math.sin(b) * 20.4)], 1), '#d9ac62')
    return s


def kiem_quang(i, n=6, w=80, h=20):
    """Kiếm khí bay ngang sang phải; xoay theo hướng bay trong game."""
    s = Sprite(w, h)
    t = i / n * math.tau
    cy = h / 2
    s.fill(s.poly([(4, cy), (50, cy - 5.4), (70, cy - 3.6), (78, cy), (70, cy + 3.6), (50, cy + 5.4)], False), '#5b6fb0')
    s.fill(s.poly([(12, cy), (52, cy - 3.8), (69, cy - 2.6), (76, cy), (69, cy + 2.6), (52, cy + 3.8)], False), '#a9c8ee')
    s.fill(s.poly([(26, cy), (54, cy - 2.2), (68, cy - 1.7), (74, cy), (68, cy + 1.7), (54, cy + 2.2)], False), '#ffffff')
    for j in range(5):
        p = (i / n + j * .37) % 1
        x, y = 56 - p * 50, cy + math.sin(j * 2.1 + t) * (3 + 4 * p)
        s.fill(s.stroke([(x, y), (x + 8 * (1 - p) + 2, y)], 1), '#d9e6ff' if p < .5 else '#8a86d6')
    return s


def dom_sang(i, n=6, w=15):
    s = Sprite(w, w)
    c = w // 2
    r = [1, 3, 5, 7, 4, 2][i % 6]
    s.dots([(c + a * d, c + b * d) for d in range(r) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))], '#ffd98a')
    s.dots([(c + a * d, c + b * d) for d in range(max(1, r // 2 + 1)) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1), (.5, .5), (-.5, .5), (.5, -.5), (-.5, -.5))], '#ffffff')
    return s


def no_phep(i, n=8, w=72):
    """Nổ sáng khi kiếm khí chạm đích."""
    s = Sprite(w, w)
    c, p = w / 2, (i + 1) / n
    r = 32 * (1 - (1 - p) ** 2.4)
    th = 7 * (1 - p) + .6
    s.fill(s.ell(c, c, r, r) & ~s.ell(c, c, r - th - 2, r - th - 2), '#7a6fd0')
    s.fill(s.ell(c, c, r - 1, r - 1) & ~s.ell(c, c, r - th, r - th), '#cfe0ff')
    for k in range(12):
        a = k / 12 * math.tau + (k % 2) * .2
        r0, r1 = r * .45, min(35, r * (1.05 if k % 2 else .8) + 3)
        if p < .85:
            s.fill(s.stroke([(c + math.cos(a) * r0, c + math.sin(a) * r0), (c + math.cos(a) * r1, c + math.sin(a) * r1)], 2.4 * (1 - p) + .7, .8), '#ffeab0' if k % 3 else '#ffffff')
    if p < .55:
        s.fill(s.ell(c, c, 15 * (1 - p * 1.7), 15 * (1 - p * 1.7)), '#ffffff')
    return s
