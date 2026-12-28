"""Xuất dải khung và video xem thử cho ba phái đầu. python3 xuat_tuy_bien.py <thư mục>  (tạo dong-tac/, xem-thu-ba-phai.mp4 và các bảng soi soi-*.png)"""
import json, shutil, subprocess, sys
from multiprocessing import Pool
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import dongtac_huong as dh
import hieuung as hu
import tuy_bien as tb
import xuat_huong as xh
from pix import sheet

# tên -> (số thứ tự mẫu, bảng động tác mượn, nhãn)
NGUOI = {'dan-tong': (4, 'long-toc', 'Đan tông'), 'kiem-tong': (0, 'kiem-khach', 'Kiếm tông'), 'nho-mon': (3, 'kiem-khach', 'Nho môn')}
THEM = {'dao-mon': (1, 'thieu-nien', 'Đạo môn'), 'tho-ngan': (0, 'kiem-khach', 'Phàm nhân')}  # phái ghép sau ba phái đầu: tay không, kết ấn; hình ra thẳng chieu/nguoi bằng xuat_phai_moi.py
DT = ('dung', 'chay', 'ne', 'do', 'trung', 'danh1', 'danh2', 'danh3', 'phep', 'nga', 'dam', 'tuyet')
HUONG = ('xuong', 'len', 'ngang')
MUC = ['#15151c', '#26262f', '#3d3d49', '#74747c', '#dcd7ce']


def khung(a):
    n, h = a
    i, bang, _ = NGUOI[n]
    A = xh.ngang(bang) if h == 'ngang' else dh.tat_ca(bang, h == 'len')
    d = tb.MAU[i][3]
    o = {}
    for k in DT:
        hs = [tb.ve_ngang(d, q) if h == 'ngang' else tb.ve(d, h == 'len', q) for q in A[k]]
        o[k] = [(s.image(), s.mui) for s in hs]
    return o


CHAM = dict(danh1=3, danh2=3, danh3=4, dam=3, tuyet=6)  # khung chạm đòn
MAT = {'kiem-tong': 77, 'dan-tong': 78, 'nho-mon': 75}
PHONG = 4  # khung đạn rời vũ khí
DAN = {'kiem-tong': 'kiem', 'dan-tong': 'lua', 'nho-mon': 'muc'}
CU = Path(__file__).resolve().parent.parent / 'dong-tac'  # hiệu ứng chung, số đo lấy lại từ bộ đã xuất


def ghi_json(R, D):
    """Cùng dạng với nhan-vat.json của bộ trước, để game đọc được ngay."""
    cu = json.loads((CU / 'nhan-vat.json').read_text())
    J = dict(ghi_chu=cu['ghi_chu'], khung=[208, 176], chan=[104, 144], nhan_vat={}, hieu_ung={k: cu['hieu_ung'][k] for k in ('dan-ngoc', 'dan-lua', 'dan-kiem', 'no-lua', 'no-kiem', 'toe-trung', 'toe-do', 'lua-duoc')})
    (R / 'hieu-ung').mkdir(exist_ok=True)
    for v in J['hieu_ung'].values():
        if CU != R.resolve():
            shutil.copyfile(CU / v['file'], R / v['file'])
    muc = [hu.dan_lua(i, mau=MUC).image() for i in range(6)]
    sheet(muc).save(R / 'hieu-ung/dan-muc.png')
    J['hieu_ung']['dan-muc'] = cu['hieu_ung']['dan-lua'] | dict(file='hieu-ung/dan-muc.png')
    for n in NGUOI:
        E = J['nhan_vat'][n] = dict(dan='dan-' + DAN[n], mat=[104, MAT[n]], dong_tac={})  # mat: giữa khuôn mặt, để cắt chân dung
        if DAN[n] != 'muc':
            E['no'] = 'no-' + DAN[n]
        for k in DT:
            e = E['dong_tac'][k] = dict(fps=xh.FPS[k], so_khung=len(D[n, 'xuong'][k]), lap=k in ('dung', 'chay'))
            if k in CHAM:
                im, _ = D[n, 'ngang'][k][CHAM[k]]
                e.update(khung_trung=CHAM[k], tam_voi=im.getbbox()[2] - 104)
            if k == 'phep':
                e['khung_phong'] = PHONG
            if k == 'do':
                e.update(khung_giu=[1, 2], khung_bi_danh=3)
            e['huong'] = {}
            for h in HUONG:
                assert len(D[n, h][k]) == e['so_khung'], (n, k, h)
                q = e['huong'][h] = dict(file=f'{n}/{k}-{h}.png')
                if k == 'phep':
                    q['diem_phong'] = [round(v) for v in D[n, h][k][PHONG][1]]
    (R / 'nhan-vat.json').write_text(json.dumps(J, ensure_ascii=False, indent=1))
    return J


VEC = dict(xuong=(0, .8), len=(0, -.8), ngang=(1, 0), trai=(-1, 0))
TEN = dict(dung='Đứng', chay='Chạy', ne='Lướt', do='Đỡ', danh1='Đòn 1', danh2='Đòn 2', danh3='Đòn 3', phep='Tung chiêu', trung='Trúng đòn')
KICH = [('dung', 'xuong', .9), ('dung', 'ngang', .7), ('dung', 'len', .7), ('chay', 'xuong', .5), ('chay', 'ngang', .6), ('chay', 'len', 1.), ('chay', 'trai', 1.2), ('chay', 'xuong', .5), ('chay', 'ngang', .6),
        ('danh1', 'xuong', .45), ('danh2', 'xuong', .5), ('danh3', 'xuong', .75), ('danh1', 'ngang', .45), ('danh2', 'ngang', .5), ('danh3', 'ngang', .75), ('danh1', 'len', .45), ('danh2', 'len', .5), ('danh3', 'len', .75),
        ('phep', 'xuong', .85), ('phep', 'ngang', .85), ('phep', 'len', .85), ('ne', 'trai', .3), ('dung', 'trai', .2), ('ne', 'ngang', .3), ('do', 'xuong', .7), ('trung', 'xuong', .4), ('dung', 'xuong', .9)]


def video(R, tep):
    sys.argv = ['x', str(R), '', '1']
    import xem_huong as x
    W, H, S, F = x.W, x.H, x.S, x.F
    A = {}
    for n in NGUOI:
        for k in DT:
            for h in HUONG:
                im = Image.open(R / n / f'{k}-{h}.png')
                A[n, k, h] = [im.crop((i * 208, 0, i * 208 + 208, 176)) for i in range(im.width // 208)]
                if h == 'ngang':
                    A[n, k, 'trai'] = [f.transpose(0) for f in A[n, k, h]]
    DAN = {'kiem-tong': [f for f in x.HU['dan-kiem'][0]], 'dan-tong': [f for f in x.HU['dan-lua'][0]], 'nho-mon': [hu.dan_lua(i, mau=MUC).image() for i in range(6)]}
    TAM = {'kiem-tong': x.HU['dan-kiem'][1], 'dan-tong': x.HU['dan-lua'][1], 'nho-mon': (60, 16)}
    XA = {'kiem-tong': 60, 'nho-mon': 56, 'dan-tong': 66}
    bg = x.nen()
    font = lambda c: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', c)
    f1, f2 = font(54), font(30)
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W*S}x{H*S}', '-r', str(F), '-i', '-', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tep], stdin=subprocess.PIPE)
    dx = dy = 0
    fr = 0
    soi = []
    for k, h, d in KICH:
        vx, vy = VEC[h]
        for j in range(round(d * F)):
            u = j / F
            r = 90 * u if k == 'chay' else 46 * u / d if k == 'ne' else 0
            cv = Image.fromarray(bg)
            for m, (n, (_, _, nhan)) in enumerate(NGUOI.items()):
                X, Y = 90 + m * 150 + dx + vx * r, 186 + dy + vy * r
                fs, fps = A[n, k, h], xh.FPS[k]
                i = int(fr / F * fps) % len(fs) if k in ('dung', 'chay') else (0 if u < .08 else 1) if k == 'do' else min(int(u * fps), len(fs) - 1)
                bong = Image.new('L', (W, H))
                ImageDraw.Draw(bong).ellipse((X - 18, Y - 8, X + 18, Y + 6), fill=110)
                cv.paste((18, 14, 22), (0, 0), bong)
                x.dat(cv, fs[i], X, Y, (104 if h != 'trai' else 103, 144))
                a = u - 4 / fps
                if k == 'phep' and a >= 0:
                    q = DAN[n][int(a * 14) % 6]
                    e = max(q.size)
                    g = Image.new('RGBA', (2 * e, 2 * e))
                    g.paste(q, (e - int(TAM[n][0]), e - int(TAM[n][1])))
                    g = g.rotate({'xuong': -90, 'len': 90}.get(h, 0), 0)
                    x.dat(cv, g, X + vx * (XA[n] + 230 * a) + (-7 if h == 'xuong' else 12 if h == 'len' else 0), Y - (56 if h == 'ngang' else 10 if h == 'xuong' else 100) + vy * 230 * a, (e, e))
            if j == round(d * F) // 2:
                soi.append(cv.copy())
            im = cv.resize((W * S, H * S), 0)
            dr = ImageDraw.Draw(im)
            dr.text((W * S // 2, 60), TEN[k], font=f1, fill='#ffe9bf', anchor='mm', stroke_width=5, stroke_fill='#2b2320')
            for m, (_, _, nhan) in enumerate(NGUOI.values()):
                dr.text(((90 + m * 150) * S, H * S - 36), nhan, font=f2, fill='#f3ece2', anchor='mm', stroke_width=4, stroke_fill='#2b2320')
            ff.stdin.write(im.tobytes())
            fr += 1
        if k in ('chay', 'ne'):
            q = 90 * d if k == 'chay' else 46
            dx, dy = dx + vx * q, dy + vy * q
    ff.stdin.close()
    assert ff.wait() == 0
    c = Image.new('RGB', (W * 4, H * -(-len(soi) // 4)))
    for i, q in enumerate(soi):
        c.paste(q, (i % 4 * W, i // 4 * H))
    c.save(Path(tep).with_name('soi-video.png'))


if __name__ == '__main__':
    R = Path(sys.argv[1]) / 'dong-tac'
    viec = [(n, h) for n in NGUOI for h in HUONG]
    with Pool(4) as p:
        D = dict(zip(viec, p.map(khung, viec, chunksize=1)))
    for n in NGUOI:
        (R / n).mkdir(parents=True, exist_ok=True)
        for k in DT:
            for h in HUONG:
                fr = [q[0] for q in D[n, h][k]]
                for i, im in enumerate(fr):
                    b = im.getbbox()
                    if b[0] == 0 or b[1] == 0 or b[2] == 208 or b[3] == 176:
                        print('chạm mép', n, k, h, i, b)
                sheet(fr).save(R / n / f'{k}-{h}.png')
        for a, ks in enumerate((DT[:4], DT[4:9], DT[9:])):
            c = Image.new('RGBA', (10 * 150, len(ks) * 3 * 150), '#8a7a6c')
            for y, (k, h) in enumerate((k, h) for k in ks for h in HUONG):
                for i, im in enumerate(q[0] for q in D[n, h][k]):
                    q = im.crop((29, 18, 179, 168))
                    c.paste(q, (i * 150, y * 150), q)
            c.save(R.parent / f'soi-{n}-{a}.png')
    ghi_json(R, D)
    if '--khong-video' not in sys.argv:
        video(R, str(Path(sys.argv[1]) / 'xem-thu-ba-phai.mp4'))
