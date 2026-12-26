"""Video xem trước: nam và nữ ma tu đấu trùm Hắc Ngao. python3 xem_gau.py <thư mục đã xuất> <tệp mp4> [ảnh bảng soi]"""
import json, math, subprocess, sys, tempfile
from multiprocessing import Pool
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import xem_huong as xh
from xem_huong import dat, nen, HU, F, R, J

W, H, S = xh.W, xh.H, xh.S = 640, 360, 3  # trùm to nên lùi máy quay ra
LX, LY = 80, 78  # dời cả cảnh vào giữa khung

A = dict(xh.A)
for n, o in J['trum'].items():
    w, h = o['khung']
    for k, e in o['dong_tac'].items():
        for g, q in e['huong'].items():
            im = Image.open(R / q['file']).convert('RGBA')
            fr = [im.crop((i * w, 0, i * w + w, h)) for i in range(e['so_khung'])]
            A[n, k, g] = fr
            if g == 'ngang':
                A[n, k, 'trai'] = [f.transpose(0) for f in fr]
G, NA, NU = 'trum-hac-ngao', 'nam-ma-tu', 'nu-ma-tu'
# (giây bắt đầu, động tác, hướng, điểm đến hoặc None, giây đi tới)
VAI = {
    G: ((352, 176), [(0, 'dung', 'trai'), (1.4, 'gam', 'trai'), (2.4, 'dung', 'trai'), (3.55, 'trung', 'trai'), (3.9, 'dung', 'trai'), (4.5, 'vo', 'trai'), (5.2, 'dung', 'trai'),
                     (6.2, 'dap', 'trai'), (7.15, 'dung', 'trai'), (7.95, 'trung', 'trai'), (8.3, 'dung', 'trai'),
                     (8.7, 'di', 'xuong', (352, 212), .9), (9.6, 'di', 'trai', (290, 212), .9), (10.5, 'di', 'len', (290, 176), .8), (11.3, 'dung', 'xuong'),
                     (11.9, 'lao', 'trai', (120, 176), .8), (12.7, 'dung', 'ngang'), (13.1, 'lao', 'ngang', (250, 176), .6), (13.7, 'dung', 'xuong'), (14.1, 'gam', 'xuong'), (15., 'vo', 'xuong'), (15.7, 'dung', 'xuong'),
                     (16.6, 'trung', 'xuong'), (17.0, 'dung', 'xuong'), (17.6, 'dap', 'xuong'), (18.5, 'dung', 'xuong'), (19.5, 'trung', 'xuong'), (19.85, 'nga', 'xuong')]),
    NA: ((70, 170), [(0, 'dung', 'ngang'), (2.3, 'chay', 'ngang', (226, 178), .9), (3.2, 'danh1', 'ngang'), (3.58, 'danh2', 'ngang'), (4.02, 'danh3', 'ngang'), (4.6, 'do', 'ngang'), (5.1, 'dung', 'ngang'),
                      (5.9, 'ne', 'trai', (120, 178), .35), (6.25, 'dung', 'ngang'), (8.5, 'chay', 'len', (120, 118), .7), (9.2, 'chay', 'ngang', (180, 118), .6), (9.8, 'dung', 'ngang'),
                      (11.8, 'ne', 'ngang', (270, 118), .4), (12.2, 'dung', 'trai'), (13.7, 'chay', 'ngang', (370, 130), .9), (14.6, 'chay', 'xuong', (370, 178), .5), (15.1, 'dung', 'trai'),
                      (15.9, 'danh1', 'trai'), (16.3, 'danh2', 'trai'), (16.75, 'danh3', 'trai'), (17.35, 'dung', 'trai'), (17.7, 'ne', 'ngang', (430, 178), .35), (18.05, 'dung', 'trai'), (18.8, 'tuyet', 'trai'), (19.7, 'dung', 'trai')]),
    NU: ((40, 226), [(0, 'dung', 'ngang'), (2.3, 'chay', 'ngang', (120, 236), .9), (3.2, 'dung', 'ngang'), (7.2, 'phep', 'ngang'), (7.9, 'dung', 'ngang'), (9.6, 'chay', 'xuong', (120, 250), .3), (9.9, 'dung', 'ngang'),
                      (11.6, 'chay', 'ngang', (250, 256), 1.2), (12.8, 'dung', 'len'), (13.7, 'dung', 'len'), (14.5, 'dung', 'len'), (15.0, 'ne', 'trai', (170, 256), .35), (15.35, 'dung', 'len'), (15.8, 'chay', 'len', (140, 178), .8), (16.6, 'dung', 'ngang'),
                      (17.5, 'ne', 'trai', (90, 178), .35), (17.85, 'dung', 'ngang'), (18.8, 'tuyet', 'ngang'), (19.7, 'dung', 'ngang')]),
}
# (giây bắt đầu, hiệu ứng, x, y, nằm dưới chân người, giây kéo dài hoặc None)
TRO = [(3.45, 'toe-trung', 276, 128, 0, None), (3.9, 'toe-trung', 280, 136, 0, None), (4.4, 'toe-trung', 274, 130, 0, None), (4.85, 'toe-do', 252, 122, 0, None),
       (5.25, 'bao-tron', 294, 176, 1, 1.5), (6.75, 'dap-dat', 294, 176, 1, None), (7.95, 'no-ma', 292, 142, 0, None),
       (16.15, 'toe-trung', 312, 122, 0, None), (16.6, 'toe-trung', 310, 130, 0, None), (17.05, 'toe-trung', 312, 126, 0, None),
       (16.65, 'bao-tron', 250, 190, 1, 1.5), (18.15, 'dap-dat', 250, 190, 1, None), (19.3, 'ma-tran', 250, 186, 1, None), (19.45, 'ma-tran', 250, 200, 0, None)]
CHU = [(0, 'Nam ma tu, nữ ma tu và trùm Hắc Ngao'), (1.4, 'Gầm'), (2.4, 'Nam ma tu: ba đòn kiếm'), (4.5, 'Hắc Ngao vồ, nam ma tu đỡ'), (5.25, 'Vòng đỏ báo trước, lướt ra khỏi vòng'), (6.7, 'Giáng đất'), (7.2, 'Nữ ma tu: phóng ma khí'),
       (8.7, 'Hắc Ngao đi các hướng'), (11.7, 'Lao húc'), (14.1, 'Hắc Ngao nhìn từ mặt trước'), (15.9, 'Nam ma tu: ba đòn kiếm'), (17.35, 'Giáng đất'), (18.7, 'Tuyệt kỹ ma trận'), (19.85, 'Gục ngã')]
DAI = 22.


def vai(n, t):
    (x, y), L = VAI[n]
    for j, q in enumerate(L):
        if j + 1 < len(L) and t >= L[j + 1][0]:
            if len(q) > 3:
                x, y = q[3]
            continue
        u = t - q[0]
        if len(q) > 3:
            r = min(1, u / q[4])
            if q[1] == 'ne':
                r = 1 - (1 - r) ** 2
            x, y = x + (q[3][0] - x) * r, y + (q[3][1] - y) * r
        return q[1], q[2], u, x + LX, y + LY


def khung(bg, f):
    t = f / F
    cv = Image.fromarray(bg)
    for t0, k, x, y, duoi, d in TRO:
        fl, tam, v = HU[k]
        i = int((t - t0) * (len(fl) / d if d else v))
        if duoi and 0 <= i < len(fl) and t >= t0:
            dat(cv, fl[i], x + LX, y + LY, tam)
    bong, ve = Image.new('L', (W, H)), []
    for n in VAI:
        k, h, u, x, y = vai(n, t)
        o = J['trum'][n] if n == G else J['nhan_vat'][n]
        e = o['dong_tac'][k]
        i = int((t if k == 'dung' else u) * e['fps'])
        i = i % e['so_khung'] if e['lap'] else min(i, e['so_khung'] - 1)
        if k == 'do':
            i = 1 if u < .3 else 3
        ngang = h in ('ngang', 'trai')
        a, b = ((78, 15) if ngang else (54, 20)) if n == G else (19, 7)
        ImageDraw.Draw(bong).ellipse((x - a, y - b - (0 if n != G or ngang else 8), x + a, y + b - 2), fill=120)
        ve.append((y, n, k, h, u, i, x, o))
    cv.paste((18, 14, 22), (0, 0), bong)
    for y, n, k, h, u, i, x, o in sorted(ve, key=lambda q: q[0]):
        im = A[n, k, h][i]
        cx, cy = o.get('chan', (104, 144))
        dat(cv, im, x, y, (im.width - 1 - cx if h == 'trai' else cx, cy))
        if k == 'phep':
            e = o['dong_tac'][k]
            a = u - e['khung_phong'] / e['fps']
            fl, tam, v = HU[o['dan']]
            p = e['huong']['ngang']['diem_phong']
            if a >= 0:
                a0, a1 = (x + p[0] - 104, y + p[1] - 144), (292 + LX, 142 + LY)
                r = a / .42
                if r < 1:
                    dat(cv, fl[int(a * v) % len(fl)], a0[0] + (a1[0] - a0[0]) * r, a0[1] + (a1[1] - a0[1]) * r, tam)
    for t0, k, x, y, duoi, d in TRO:
        fl, tam, v = HU[k]
        i = int((t - t0) * v)
        if not duoi and t >= t0 and i < len(fl):
            dat(cv, fl[i], x + LX, y + LY, tam)
    if 6.75 <= t < 7.05 or 18.15 <= t < 18.45:
        q = 1 + int((1 - (t - (6.75 if t < 10 else 18.15)) / .3) * 4)
        d = (-1) ** f * q
        cv = cv.transform(cv.size, Image.AFFINE, (1, 0, d // 2, 0, 1, d), 0, fillcolor=(60, 54, 52))
    return cv, [c for t0, c in CHU if t >= t0][-1]


def doan(a):
    f0, f1, p = a
    bg = nen()
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 50)
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W*S}x{H*S}', '-r', str(F), '-i', '-', '-threads', '1', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', p], stdin=subprocess.PIPE)
    for f in range(f0, f1):
        im, ten = khung(bg, f)
        im = im.resize((W * S, H * S), 0)
        ImageDraw.Draw(im).text((W * S // 2, 52), ten, font=font, fill='#ffe9bf', anchor='mm', stroke_width=5, stroke_fill='#2b2320')
        ff.stdin.write(im.tobytes())
    ff.stdin.close()
    assert ff.wait() == 0


if __name__ == '__main__':
    n = int(DAI * F)
    if len(sys.argv) > 3:
        bg = nen()
        ts = [1, 1.9, 2.8, 3.5, 3.95, 4.45, 4.85, 5.7, 6.1, 6.65, 6.95, 7.75, 8., 9.2, 10, 10.9, 12.1, 12.4, 13.4, 14.6, 15.4, 16.2, 16.7, 17.1, 17.7, 18.0, 18.3, 19.4, 19.7, 21.5]
        c = Image.new('RGB', (W * 4, H * -(-len(ts) // 4)))
        for i, q in enumerate(ts):
            c.paste(khung(bg, int(q * F))[0], (i % 4 * W, i // 4 * H))
        c.save(sys.argv[3])
        sys.exit()
    cut = [n * i // 4 for i in range(5)]
    with tempfile.TemporaryDirectory() as tmp:
        ps = [f'{tmp}/{i}.mp4' for i in range(4)]
        with Pool(4) as p:
            p.map(doan, [(cut[i], cut[i + 1], ps[i]) for i in range(4)])
        Path(tmp, 'ds.txt').write_text(''.join(f"file '{q}'\n" for q in ps))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/ds.txt', '-c', 'copy', '-movflags', '+faststart', sys.argv[2]], check=True)
