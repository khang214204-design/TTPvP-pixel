"""Video xem trước ba nhân vật góc nhìn từ trên xuống. python3 xem_huong.py <thư mục đã xuất> <tệp mp4> [nhóm 1 hoặc 2] [ảnh bảng soi]"""
import json, math, subprocess, sys, tempfile
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pix import noise

R = Path(sys.argv[1])
J = json.loads((R / 'nhan-vat.json').read_text())
F, W, H, S = 30, 480, 270, 4
NHOM = {'1': ('lao-gia', 'thieu-nien', 'kiem-khach'), '2': ('ho-ly', 'cu-nhan', 'long-toc')}
CHO = dict(zip(NHOM.get(sys.argv[3] if len(sys.argv) > 3 else '1', NHOM['1']), (90, 240, 390)))
Y0, V = 182, 90
A = {}
for n, o in J['nhan_vat'].items():
    for k, e in o['dong_tac'].items():
        for h, q in e['huong'].items():
            im = Image.open(R / q['file']).convert('RGBA')
            fr = [im.crop((i * 208, 0, i * 208 + 208, 176)) for i in range(e['so_khung'])]
            A[n, k, h] = fr
            if h == 'ngang':
                A[n, k, 'trai'] = [f.transpose(0) for f in fr]
HU = {}
for k, e in J['hieu_ung'].items():
    im = Image.open(R / e['file']).convert('RGBA')
    w, h = e['khung']
    HU[k] = [im.crop((i * w, 0, i * w + w, h)) for i in range(e['so_khung'])], e['tam'], e['fps']
VEC = dict(xuong=(0, .8), len=(0, -.8), ngang=(1, 0), trai=(-1, 0))
TEN = dict(dung='Đứng', chay='Chạy', ne='Lướt', do='Đỡ', danh1='Đòn 1', danh2='Đòn 2', danh3='Đòn 3', phep='Tung chiêu xa', tuyet='Tuyệt kỹ', trung='Trúng đòn', nga='Ngã')
# (động tác, hướng, giây)
KICH = [('dung', 'xuong', .7), ('chay', 'xuong', .55), ('chay', 'ngang', .6), ('chay', 'len', 1.1), ('chay', 'trai', 1.2), ('chay', 'xuong', .55), ('chay', 'ngang', .6), ('dung', 'xuong', .25),
        ('danh1', 'xuong', .42), ('danh2', 'xuong', .5), ('danh3', 'xuong', .75), ('danh1', 'ngang', .42), ('danh2', 'ngang', .5), ('danh3', 'ngang', .75), ('danh1', 'len', .42), ('danh2', 'len', .5), ('danh3', 'len', .75),
        ('dung', 'xuong', .2), ('phep', 'xuong', .85), ('phep', 'len', .85), ('phep', 'ngang', .85), ('ne', 'trai', .3), ('dung', 'trai', .15), ('ne', 'ngang', .3), ('dung', 'xuong', .2), ('do', 'xuong', .8), ('do', 'len', .8),
        ('tuyet', 'xuong', 1.), ('tuyet', 'len', 1.), ('trung', 'xuong', .4), ('dung', 'xuong', .2), ('nga', 'xuong', 1.5)]
DAI = sum(q[2] for q in KICH)


def nen():
    """Sân lát đá vuông, chỉ để xem nhân vật."""
    n = noise(W, H, 9, 7, 4, 3) - .5
    y, x = np.mgrid[:H, :W]
    c, h = x // 60, y // 42
    v = .62 + n * .16 + (np.abs(np.sin(h * 12.9 + c * 78.2) * 43758.5) % 1 - .5) * .12
    mx, my = x % 60, y % 42
    v = np.where((mx == 0) | (my == 0), v - .26, np.where((mx == 1) | (my == 1), v + .09, np.where((mx == 59) | (my == 41), v - .08, v)))
    v = np.floor(np.clip(v, 0, 1) * 18) / 18
    d = np.clip(1.15 - np.hypot((x - W / 2) / W, (y - H / 2) / H) * .7, .5, 1)
    return (v[..., None] * np.array([172, 160, 150]) * d[..., None]).astype(np.uint8)


def dat(cv, im, x, y, tam):
    cv.paste(im, (round(x - tam[0]), round(y - tam[1])), im)


def sang(cv, cx, cy, r, amt):
    x0, y0, x1, y1 = (int(v) for v in (max(0, cx - r), max(0, cy - r), min(W, cx + r), min(H, cy + r)))
    y, x = np.mgrid[y0:y1, x0:x1]
    d = np.clip(1 - np.hypot(x - cx, (y - cy) * 1.2) / r, 0, 1)[..., None] ** 2
    a = np.asarray(cv.crop((x0, y0, x1, y1))).astype(np.float32) + d * np.array([255, 150, 60]) * amt
    cv.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), (x0, y0))


def khung(bg, f):
    t = f / F
    dx = dy = 0
    for k, h, d in KICH:
        vx, vy = VEC[h]
        u = min(t, d)
        v = V if k == 'chay' else 0
        dx, dy = dx + vx * v * u, dy + vy * v * u
        if k == 'ne':
            dx, dy = dx + vx * 46 * u / d, dy + vy * 46 * u / d
        if t < d:
            break
        t -= d
    u = min(t, d)
    cv = Image.fromarray(bg)
    bong = Image.new('L', (W, H))
    ve = []
    for n, x0 in CHO.items():
        e = J['nhan_vat'][n]['dong_tac'][k]
        i = int(u * e['fps'])
        if e['lap']:
            i = int(f / F * e['fps']) % e['so_khung']
        elif k == 'do':
            i = 0 if u < .08 else 1 if u < .4 else 3 if u < .6 else 1
        i = min(i, e['so_khung'] - 1)
        x, y = x0 + dx, Y0 + dy
        ve.append((n, e, i, x, y))
        dai, le = (44, 2) if k == 'nga' and i > 3 else (19, 0)
        ImageDraw.Draw(bong).ellipse((x - dai + le, y - 8, x + dai + le, y + 6), fill=110)
    cv.paste((18, 14, 22), (0, 0), bong)
    for n, e, i, x, y in ve:
        q = e['huong']['ngang' if h == 'trai' else h]
        lua = q.get('dau_duoc', [None] * 99)[i]
        P = lambda p: (x + (p[0] - 104) * (-1 if h == 'trai' else 1), y + p[1] - 144)
        if lua:
            lx, ly = P(lua)
            fl, tam, v0 = HU['lua-duoc']
            sang(cv, lx, ly, 105 * (1 + .05 * math.sin(f * .6)), .3)
            if q['lua_khuat'][i]:
                dat(cv, fl[int(f / F * v0) % len(fl)], lx, ly + 1, tam)
        dat(cv, A[n, k, h][i], x, y, (104, 144) if h != 'trai' else (103, 144))
        if lua and not q['lua_khuat'][i]:
            dat(cv, fl[int(f / F * v0) % len(fl)], lx, ly + 1, tam)
        if k == 'phep':
            a = u - e['khung_phong'] / e['fps']
            if a >= 0:
                fl, tam, v0 = HU[J['nhan_vat'][n]['dan']]
                im = fl[int(a * v0) % len(fl)]
                px, py = P(q['diem_phong'])
                vx, vy = VEC[h]
                r = {'xuong': -90, 'len': 90}.get(h, 0)
                w0, h0 = im.size
                g = Image.new('RGBA', (2 * max(w0, h0),) * 2)
                g.paste(im, (max(w0, h0) - int(tam[0]), max(w0, h0) - int(tam[1])))
                g = g.rotate(r, 0)
                dat(cv, g, px + vx * 230 * a, py + vy * 230 * a, (max(w0, h0),) * 2)
        if 'khung_dat' in e:
            a = (u - e['khung_dat'] / e['fps']) * 15
            if 0 <= a < 6:
                fl, tam, v0 = HU[e['hieu_ung_dat']]
                dat(cv, fl[int(a)], x + VEC[h][0] * 62, y + VEC[h][1] * 48 + 6, tam)
        if k == 'do' and .4 <= u < .7:
            fl, tam, v0 = HU['toe-do']
            dat(cv, fl[min(5, int((u - .4) * 20))], x, y - (50 if h == 'xuong' else 70), tam)
        if k == 'trung' and u * 20 < 6:
            fl, tam, v0 = HU['toe-trung']
            dat(cv, fl[int(u * 20)], x, y - 58, tam)
    return cv, TEN[k]


def doan(a):
    f0, f1, p = a
    bg = nen()
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 54)
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W*S}x{H*S}', '-r', str(F), '-i', '-', '-threads', '1', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', p], stdin=subprocess.PIPE)
    for f in range(f0, f1):
        im, ten = khung(bg, f)
        im = im.resize((W * S, H * S), 0)
        ImageDraw.Draw(im).text((W * S // 2, 60), ten, font=font, fill='#ffe9bf', anchor='mm', stroke_width=5, stroke_fill='#2b2320')
        ff.stdin.write(im.tobytes())
    ff.stdin.close()
    assert ff.wait() == 0


if __name__ == '__main__':
    n = int(DAI * F)
    if len(sys.argv) > 4:
        bg, t, ts = nen(), 0, []
        for k, h, d in KICH:
            if k != 'dung' or t == 0:
                ts.append(t + d * (.5 if k != 'nga' else .9))
            t += d
        c = Image.new('RGB', (W * 5, H * -(-len(ts) // 5)))
        for i, q in enumerate(ts):
            im, ten = khung(bg, int(q * F))
            c.paste(im, (i % 5 * W, i // 5 * H))
        c.resize((c.width // 2, c.height // 2), Image.LANCZOS).save(sys.argv[4])
        sys.exit()
    cut = [n * i // 4 for i in range(5)]
    with tempfile.TemporaryDirectory() as tmp:
        ps = [f'{tmp}/{i}.mp4' for i in range(4)]
        with Pool(4) as p:
            p.map(doan, [(cut[i], cut[i + 1], ps[i]) for i in range(4)])
        Path(tmp, 'ds.txt').write_text(''.join(f"file '{q}'\n" for q in ps))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/ds.txt', '-c', 'copy', '-movflags', '+faststart', sys.argv[2]], check=True)
