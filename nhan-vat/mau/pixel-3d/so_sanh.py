"""Ghép clip so nhân vật đang dùng (trái) với mẫu 3D (phải). python3 so_sanh.py <thư mục nguoi_3d.py đã vẽ> <ra.mp4>"""
import sys, os, subprocess
from PIL import Image, ImageDraw, ImageFont
D, RA = sys.argv[1:]; CU = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../dong-tac/kiem-tong/'); o = lambda p: Image.open(p).convert('RGBA'); moi = [o(f'{D}/chay-{h}.png') for h in range(8)]; cu = {k: o(f'{CU}chay-{k}.png') for k in ('xuong', 'len', 'ngang', 'trai')}; dung, xoay, dungcu = o(D + '/dung.png'), o(D + '/xoay.png'), o(CU + 'dung-xuong.png')
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26); K = 3; W, H = 2 * 176 * K, 170 * K + 54; k = lambda im, i: im.crop((i * 208 + 16, 4, i * 208 + 192, 174))
def khung(a, b, t):
    T = Image.new('RGB', (W, H), '#131c33'); d = ImageDraw.Draw(T); d.text((14, 11), t[0], fill='#ffe9b0', font=f); d.text((W // 2 + 14, 11), t[1], fill='#ffe9b0', font=f)
    for i, im in enumerate((a, b)): q = Image.new('RGBA', (176, 170), '#77694f' if i else '#6d6049'); s = Image.new('RGBA', q.size); ImageDraw.Draw(s).ellipse((64, 132, 112, 148), fill=(20, 16, 24, 90)); q.alpha_composite(s); q.alpha_composite(im); T.paste(q.resize((176 * K, 170 * K), 0).convert('RGB'), (i * 176 * K, 54))
    return T
P = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', RA], stdin=subprocess.PIPE)
ten = ('Đang dùng: 8 khung', 'Mẫu 3D: 16 khung'); nc = dungcu.width // 208
for i in range(36): P.stdin.write(khung(k(dungcu, i // 4 % nc), k(dung, i // 3 % 16), ('Đang dùng', 'Mẫu 3D')).tobytes())
for h, c in enumerate(('xuong', 'ngang', 'ngang', 'ngang', 'len', 'trai', 'trai', 'trai')):
    for i in range(32): P.stdin.write(khung(k(cu[c], i // 2 % 8), k(moi[h], i % 16), ten).tobytes())
for i in range(64): P.stdin.write(khung(k(dungcu, i // 4 % nc), k(xoay, i // 2 % 32), ('Đang dùng: 4 hướng', 'Mẫu 3D: xoay tròn')).tobytes())
P.stdin.close(); P.wait()
