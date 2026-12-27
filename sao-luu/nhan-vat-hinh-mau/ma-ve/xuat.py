"""Xuất toàn bộ: dải khung hình PNG nền trong, JSON, video.
Chạy: python3 xuat.py <thư mục đích> [nhóm video: 1, 2 hoặc 12]
Thêm đường dẫn ảnh thứ ba thì chỉ xuất bảng khung nhỏ của nhóm đó để soi, không dựng gì khác."""
import json, math, subprocess, sys, tempfile
from functools import lru_cache
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pix import Sprite, sheet, noise
from nhanvat import NHANVAT, VETS, CHAM, PHONG, vet_don, torch_tip
from nhanvat2 import tat_ca
from hieuung import LUA_HO, lua, dan_ngoc, dan_lua, dan_loi, dan_da, kiem_quang, loi_giang, chan_dat, no, toe

OUT = Path(sys.argv[1])
FPS = dict(dung=6, di=10, chay=14, nhay=8, ne=16, do=12, trung=12, nga=12, danh1=16, danh2=16, danh3=14, dam=14, phep=12, tuyet=12)
FPS_RIENG = {('cu-nhan', k): v for k, v in dict(di=8, chay=11, danh1=12, danh2=12, danh3=11, tuyet=11, phep=11).items()}  # chậm mà nặng
LAP = ('dung', 'di', 'chay')
CHAN = (89, 120)


def fps(n, k):
    return FPS_RIENG.get((n, k), FPS[k])


LUA = [lua(i).image() for i in range(8)]
HU = {'dan-ngoc': ([dan_ngoc(i) for i in range(6)], (60, 16), 14), 'dan-lua': ([dan_lua(i) for i in range(6)], (60, 16), 14),
      'dan-kiem': ([kiem_quang(i) for i in range(6)], (60, 10), 14), 'no-ngoc': ([no('ngoc', i) for i in range(8)], (48, 48), 18),
      'no-lua': ([no('lua', i) for i in range(8)], (48, 48), 18), 'no-kiem': ([no('kiem', i) for i in range(8)], (48, 48), 18),
      'toe-trung': ([toe('trung', i) for i in range(6)], (32, 32), 20), 'toe-do': ([toe('do', i) for i in range(6)], (32, 32), 20),
      'dan-hoa': ([dan_lua(i, mau=LUA_HO) for i in range(6)], (60, 16), 14), 'dan-da': ([dan_da(i) for i in range(6)], (56, 20), 12),
      'dan-loi': ([dan_loi(i) for i in range(6)], (60, 16), 16), 'no-hoa': ([no('hoa', i) for i in range(8)], (48, 48), 18),
      'no-da': ([no('da', i) for i in range(8)], (48, 48), 18), 'no-loi': ([no('loi', i) for i in range(8)], (48, 48), 18),
      'loi-giang': ([loi_giang(i) for i in range(6)], (32, 224), 16), 'chan-dat': ([chan_dat(i) for i in range(6)], (72, 44), 14),
      'lua-duoc': (LUA, (12, 32), 12)}
HU = {k: ([f if isinstance(f, Image.Image) else f.image() for f in a], b, c) for k, (a, b, c) in HU.items()}
DAN = {'thieu-nien': 'ngoc', 'lao-gia': 'lua', 'kiem-khach': 'kiem', 'ho-ly': 'hoa', 'cu-nhan': 'da', 'long-toc': 'loi'}
CAP = {('cu-nhan', 'tuyet'): ('chan-dat', 6), ('cu-nhan', 'danh3'): ('chan-dat', 5), ('long-toc', 'tuyet'): ('loi-giang', 6)}  # hiệu ứng mặt đất và khung nổi lên


def ve_nhan_vat(n):
    return {k: [(NHANVAT[n](**p).image(), p) for p in v] for k, v in tat_ca(n).items()}


def build():
    with Pool(4) as pool:
        return dict(zip(NHANVAT, pool.map(ve_nhan_vat, NHANVAT)))


@lru_cache(None)
def vet(n, k, i):
    return vet_don(n, k, i).image()


def export(D):
    nv = {}
    for n, A in D.items():
        (OUT / n).mkdir(parents=True, exist_ok=True)
        nv[n] = dict(khung=[176, 128], chan=list(CHAN), quay='phai', dan=f'dan-{DAN[n]}', no=f'no-{DAN[n]}', dong_tac={})
        for k in FPS:
            if k not in A:
                continue
            fr = A[k]
            sheet([f for f, _ in fr]).save(OUT / n / f'{k}.png')
            e = dict(file=f'{n}/{k}.png', so_khung=len(fr), fps=fps(n, k), lap=k in LAP)
            if k == 'do':
                e['khung_giu'], e['khung_bi_danh'] = [1, 2], 3
            if (n, k) in VETS:
                e['vet'] = f'{n}/{k}-vet.png'
                sheet([vet(n, k, i) for i in range(len(fr))]).save(OUT / e['vet'])
                e['khung_trung'], e['tam_voi'] = CHAM[n, k]
            if (n, k) in CAP:
                e['hieu_ung_dat'], e['khung_dat'] = CAP[n, k]
            if k == 'phep':
                e['khung_phong'], e['diem_phong'] = PHONG[n]
            if n == 'lao-gia':
                e['dau_duoc'] = [None if k == 'nga' and i >= 4 else [round(v, 1) for v in torch_tip(p)] for i, (_, p) in enumerate(fr)]
            nv[n]['dong_tac'][k] = e
    (OUT / 'hieu-ung').mkdir(exist_ok=True)
    hu = {}
    for k, (fr, tam, toc) in HU.items():
        sheet(fr).save(OUT / 'hieu-ung' / f'{k}.png')
        hu[k] = dict(file=f'hieu-ung/{k}.png', khung=list(fr[0].size), tam=list(tam), so_khung=len(fr), fps=toc, lap=k.startswith(('dan', 'lua')))
    ghi = 'Khung đếm từ 0. tam_voi: px từ chân tới đầu đòn. dau_duoc: gốc ngọn lửa (hieu-ung/lua-duoc) theo từng khung, null là đuốc đã tắt. hieu_ung_dat: đặt trên mặt đất tại chỗ trúng, bắt đầu ở khung_dat. Quay trái thì lật ngang quanh x của chan.'
    (OUT / 'nhan-vat.json').write_text(json.dumps(dict(ghi_chu=ghi, nhan_vat=nv, hieu_ung=hu), ensure_ascii=False, indent=1))


# ---------- dựng cảnh xem thử: nền trơn, chỉ để soi nhân vật ----------
def backdrop(w, h, gy):
    y, x = np.mgrid[:h, :w]
    n = noise(w, h, 60, 12, 4, 4) - .5
    v = np.where(y < gy - 34, .30 + y / gy * .16, .62 - (y - gy) / h * .3) + n * np.where(y < gy - 34, .10, .22)
    v = np.floor(v * 16) / 16
    return (v[..., None] * np.array([196, 134, 88])).astype(np.float32)


def glow(w, h, cx, cy, r, col, amt):
    y, x = np.mgrid[:h, :w]
    d = np.clip(1 - np.hypot(x - cx, (y - cy) * 1.15) / r, 0, 1)[..., None] ** 2
    return d * np.array(col) * amt


def put(cv, im, x, y, flip=False, foot=CHAN, tint=(1, 1, 1), rim=0., alpha=1.):
    """Dán sprite, chân ở (x, y); rim: viền sáng ấm bên phía có đèn."""
    a = np.asarray(im.transpose(0) if flip else im).astype(np.float32)
    fx = im.width - 1 - foot[0] if flip else foot[0]
    x0, y0 = int(round(x - fx)), int(round(y - foot[1]))
    H, W = cv.shape[:2]
    sx, sy = max(0, -x0), max(0, -y0)
    ex, ey = min(a.shape[1], W - x0), min(a.shape[0], H - y0)
    if ex <= sx or ey <= sy:
        return
    m = a[..., 3] > 0
    c = a[..., :3] * np.array(tint)
    if rim:
        off = np.roll(m, -2, 1)
        off[:, -2:] = False
        c[m & ~off] += np.array([120, 66, 20]) * rim
    m, c = m[sy:ey, sx:ex, None] * alpha, c[sy:ey, sx:ex]
    r = cv[y0 + sy:y0 + ey, x0 + sx:x0 + ex]
    r[:] = r * (1 - m) + c * m


def shadow(cv, im, x, y, flip=False, foot=CHAN, k=.36):
    """Bóng đổ dài theo dáng, ngả sang trái như ánh nắng xiên trong tài liệu mẫu."""
    H, W = cv.shape[:2]
    a = im.getchannel('A')
    if flip:
        a = a.transpose(0)
    fx = im.width - 1 - foot[0] if flip else foot[0]
    q, sh = .27, .8
    m = a.transform((W, H), Image.AFFINE, (1, sh / q, -x + fx - (y - 1) * sh / q, 0, -1 / q, foot[1] + (y - 1) / q))
    m = np.asarray(m).astype(np.float32) / 255
    m[:int(y) - 1] = 0
    yy, xx = np.mgrid[:H, :W]
    m = np.maximum(m, ((xx - x) / 19) ** 2 + ((yy - y) / 4.2) ** 2 <= 1)
    cv *= 1 - m[..., None] * np.array([k, k * 1.05, k * .95])


# ---------- video: cả ba lần lượt diễn mọi động tác ----------
F, W, HH, GY, S = 30, 480, 270, 214, 4
NHOM = {'1': {'lao-gia': 70, 'thieu-nien': 210, 'kiem-khach': 345}, '2': {'ho-ly': 80, 'cu-nhan': 205, 'long-toc': 345}}
TEN = dict(dung='', di='Đi', chay='Chạy', nhay='Nhảy', ne='Né', do='Đỡ', danh1='Đòn 1', danh2='Đòn 2', danh3='Đòn 3', dam='Đâm lướt', phep='Tung chiêu xa',
           tuyet='Tuyệt kỹ', trung='Trúng đòn', nga='Ngã')
KICH = [('dung', .8), ('di', 1.6), ('chay', 1.2), ('dung', .3), ('nhay', .9), ('dung', .25), ('ne', .5), ('dung', .25), ('do', 1.), ('dung', .25), ('danh1', .5),
        ('danh2', .6), ('danh3', .75), ('dung', .4), ('phep', 1.2), ('dung', .25), ('tuyet', 1.1), ('dung', .3), ('trung', .45), ('dung', .25), ('nga', 1.7)]
DAI = sum(d for _, d in KICH)


def canh_tai(t):
    for k, d in KICH:
        if t < d:
            return k, t
        t -= d
    return KICH[-1]


def frame(D, bg, f, cho):
    t = f / F
    cv = bg.copy()
    k, u = canh_tai(t)
    act = []
    for n, x in cho.items():
        fr = D[n][k]
        v0 = fps(n, k)
        i, nhun, dx = int(u * v0), 0, 0
        if k in LAP:
            i = int(t * v0) % len(fr)
        elif k == 'nhay':
            v = u / .9
            i = 0 if v < .14 or v > .9 else 1 if v < .4 else 2 if v < .6 else 3
            nhun = max(0, 1 - ((v - .52) / .38) ** 2) * 44
        elif k == 'do':  # giữ thế, bị đánh một nhát, thu về
            i = 0 if u < .1 else 1 if u < .5 else 3 if u < .72 else 1 if u < .9 else 4
        elif k == 'ne':
            dx = -14 * math.sin(math.pi * u / .5)
        act.append((n, k, min(i, len(fr) - 1), x + dx, nhun))
    fk = 1 + .06 * math.sin(t * 17) + .04 * math.sin(t * 29)
    for n, k, i, x, nh in act:
        shadow(cv, D[n][k][i][0], x, GY, k=.36 - nh * .004)
    for n, k, i, x, nh in act:
        im, p = D[n][k][i]
        chay_lua = n == 'lao-gia' and not (k == 'nga' and i >= 4)
        if chay_lua:
            q = torch_tip(p)
            tx, ty = x + q[0] - 89, GY - nh + q[1] - 120
            cv += glow(W, HH, tx, ty, 130 * fk, (255, 150, 60), .3)
        put(cv, im, x, GY - nh, tint=(1, .97, .93), rim=.45)
        if chay_lua:
            put(cv, LUA[int(t * 12) % 8], tx, ty + 1, foot=(12, 32))
            cv += glow(W, HH, tx, ty - 8, 26, (255, 170, 70), .45)
        if (n, k) in VETS:
            put(cv, vet(n, k, i), x, GY, alpha=.94)
        c = DAN[n]
        if (n, k) in CAP:
            a = math.floor((u - CAP[n, k][1] / fps(n, k)) * 15)
            if 0 <= a < 6:
                fl, tam, _ = HU[CAP[n, k][0]]
                put(cv, fl[a], x + CHAM[n, k][1] - (12 if n == 'cu-nhan' else 0), GY + 1, foot=tam)
        if k == 'phep' and u * fps(n, k) >= PHONG[n][0]:
            a = u - PHONG[n][0] / fps(n, k)
            px, py = PHONG[n][1]
            fl, tam, _ = HU[f'dan-{c}']
            if a < .3:
                put(cv, fl[int(a * 14) % 6], x + px - 89 + a * 110, GY - 120 + py, foot=tam)
            elif (a - .3) * 18 < 8:
                put(cv, HU[f'no-{c}'][0][int((a - .3) * 18)], x + px - 56, GY - 120 + py, foot=(48, 48))
        if k == 'do' and .5 <= u < .78:
            put(cv, HU['toe-do'][0][int((u - .5) * 20)], x + 26, GY - 56, foot=(32, 32))
        if k == 'trung' and u * 20 < 6:
            put(cv, HU['toe-trung'][0][int(u * 20)], x + 8, GY - 60, foot=(32, 32))
    im = Image.fromarray(np.clip(cv, 0, 255).astype(np.uint8))
    return im, TEN[k]


def doan(a):
    """Dựng một đoạn video (chạy song song nhiều đoạn rồi nối)."""
    D, cho, f0, f1, path = a
    bg = backdrop(W, HH, GY)
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 60)
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W*S}x{HH*S}', '-r', str(F), '-i', '-', '-threads', '1',
                           '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', str(path)], stdin=subprocess.PIPE)
    for f in range(f0, f1):
        im, ten = frame(D, bg, f, cho)
        im = im.resize((W * S, HH * S), 0)
        if ten:
            ImageDraw.Draw(im).text((W * S // 2, 90), ten, font=font, fill='#ffe9bf', anchor='mm', stroke_width=5, stroke_fill='#2b2320')
        ff.stdin.write(im.tobytes())
    ff.stdin.close()
    assert ff.wait() == 0


def video(D, cho, path):
    D = {n: D[n] for n in cho}
    n = int(DAI * F)
    cut = [n * i // 4 for i in range(5)]
    with tempfile.TemporaryDirectory() as tmp:
        parts = [f'{tmp}/{i}.mp4' for i in range(4)]
        with Pool(4) as pool:
            pool.map(doan, [(D, cho, cut[i], cut[i + 1], parts[i]) for i in range(4)])
        Path(tmp, 'ds.txt').write_text(''.join(f"file '{p}'\n" for p in parts))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/ds.txt', '-c', 'copy', '-movflags', '+faststart', str(path)], check=True)


def bang_soi(D, cho, path):
    """Bảng khung nhỏ phủ đủ mọi động tác để kiểm trước khi dựng video."""
    bg = backdrop(W, HH, GY)
    ts, t = [], 0
    for k, d in KICH:
        if k != 'dung':
            ts += [t + d * q for q in ((.35, .6) if d > .8 else (.55,))]
        t += d
    ts = ts[:20]
    c = Image.new('RGB', (W * 4, HH * -(-len(ts) // 4)))
    for i, q in enumerate(ts):
        im, ten = frame(D, bg, int(q * F), cho)
        ImageDraw.Draw(im).text((4, 4), f'{ten} {q:.1f}', fill='white')
        c.paste(im, (i % 4 * W, i // 4 * HH))
    c.save(path)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    D = build()
    nhom = sys.argv[2] if len(sys.argv) > 2 else '12'
    if len(sys.argv) > 3:
        bang_soi(D, NHOM[nhom], sys.argv[3])
    else:
        export(D)
        for g in nhom:
            video(D, NHOM[g], OUT / f'chuyen-dong-{g}.mp4')
