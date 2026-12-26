"""Xuất nhân vật góc nhìn từ trên xuống: mỗi động tác ba hướng (xuong: mặt trước, len: sau lưng, ngang: quay phải).
Chạy: python3 xuat_huong.py <thư mục đích> [tên nhân vật ...]   (nhân vật đã có trong nhan-vat.json được giữ nguyên)"""
import json
import sys
from multiprocessing import Pool
from pathlib import Path
import nhanvat as nv
import nhanvat2 as n2
import nhanvat3
import hieuung as hu
import dongtac_huong as dh
import nhanvat_huong as nh
from pix import sheet

FPS = dict(dung=6, chay=12, ne=16, do=12, trung=12, nga=12, danh1=16, danh2=16, danh3=14, dam=14, phep=12, tuyet=12)
FPS_RIENG = {('cu-nhan', k): v for k, v in dict(chay=10, danh1=12, danh2=12, danh3=11, tuyet=11, phep=11).items()}  # chậm mà nặng
DAN = {'thieu-nien': 'ngoc', 'lao-gia': 'lua', 'kiem-khach': 'kiem', 'ho-ly': 'hoa', 'cu-nhan': 'da', 'long-toc': 'loi', 'nam-ma-tu': 'ma', 'nu-ma-tu': 'ma'}
DAT = {('cu-nhan', 'tuyet'): ('chan-dat', 6), ('cu-nhan', 'danh3'): ('chan-dat', 5), ('long-toc', 'tuyet'): ('loi-giang', 6), ('nam-ma-tu', 'tuyet'): ('ma-tran', 6), ('nu-ma-tu', 'tuyet'): ('ma-tran', 6)}  # hiệu ứng mặt đất, khung nổi lên
HIEU_UNG = {'dan-ma': (lambda i: hu.dan_lua(i, mau=hu.LUA_MA), 6, (60, 16), 14), 'no-ma': (lambda i: hu.no('ma', i), 8, (48, 48), 18), 'ma-tran': (hu.ma_tran, 8, (88, 64), 16)}  # hiệu ứng của ma đạo
HUONG = ('xuong', 'len', 'ngang')
CHAN = (104, 144)
# tay tung chiêu cách chân bao nhiêu khi nhìn từng hướng (khung 104, 144)
PHONG = {'thieu-nien': dict(xuong=(99, 101), len=(122, 62), ngang=(133, 85)), 'kiem-khach': dict(xuong=(97, 134), len=(118, 38), ngang=(167, 88)), 'nam-ma-tu': dict(xuong=(97, 134), len=(118, 38), ngang=(167, 88)), 'nu-ma-tu': dict(xuong=(110, 90), len=(84, 52), ngang=(141, 78))}  # người khác lấy đầu đuốc, đầu vũ khí
PHONG_NGANG = {'ho-ly': (151, 90), 'cu-nhan': (161, 84), 'long-toc': (175, 90)}
VU_KHI = {'lao-gia': (28, 21), 'ho-ly': (22, 21), 'cu-nhan': (38, 27), 'long-toc': (46, 21)}  # chiều dài, tay dang


def ngang(ten):
    """Hướng quay phải lấy từ bộ nhìn ngang, thay cú né lùi bằng cú lướt tới."""
    A = n2.tat_ca(ten)
    n0, f0 = nv.TAY[ten]['near'], nv.TAY[ten]['far']
    k, g = ten not in ('thieu-nien', 'lao-gia'), ten == 'lao-gia'
    GOC = {'ho-ly': {28: -40, 150: 160, 156: 166, 90: 60}, 'cu-nhan': {28: 40, 150: 146, 156: 152, 90: 84}, 'long-toc': {28: -80, 150: 8, 156: 4, 90: -40}}.get(ten, {})
    P = (49, 118)

    def fr(deg, dx, dy, near, far, goc=0, **o):
        o.update(near=near, far=far, xf=(deg, dx, dy, *P))
        if k:
            o['ang'] = GOC.get(goc, goc)
        elif g:
            o['tang'] = {28: 0, 150: 26, 156: 30, 90: 10}[goc]
        return o
    sau = (n0[0] - 13, n0[1] - 9)
    xa = (f0[0] + 3, f0[1] - 4) if g else (f0[0] - 6, f0[1] - 6)
    A['ne'] = [fr(5, 0, 0, n0, f0, 28, bob=5, hem=1, sway=1), fr(20, -3, 0, sau, xa, 150, bob=3, sway=7, hem=4, lean=1.5, feet=(-9, -2, 8, -1)),
               fr(23, -4, 0, (sau[0] - 1, sau[1] - 2), xa, 156, bob=4, sway=9, hem=5, lean=1.5, feet=(-12, -4, 10, -1)), fr(9, -1, 0, ((n0[0] + sau[0]) / 2, n0[1] - 4), f0, 90, bob=4, sway=4, hem=3, feet=(-6, 0, 6, 0))]
    A['do'] = A['do'][:4]
    for (n, dt), ks in dh.CHAU_TAT.items():  # ma châu đã ném đi thì tay trống, giống hai hướng kia
        for i in ks if n == ten else ():
            A[dt][i]['chau'] = False
    return A


def khung(a):
    ten, h = a
    A = ngang(ten) if h == 'ngang' else dh.tat_ca(ten, h == 'len')
    o = {}
    for k in FPS:
        if k not in A:
            continue
        o[k] = []
        for p in A[k]:
            if h == 'ngang':
                im, lua = nv.NHANVAT[ten](**p).image(), (nv.torch_tip(p), False) if ten == 'lao-gia' else None
            else:
                im = nh.ve(ten, h == 'len', **p).image()
                lua = nh.dau_duoc(h == 'len', **p, dai=VU_KHI[ten][0], rong=VU_KHI[ten][1]) if ten in VU_KHI else None
            o[k].append((im, lua))
    return o


def xuat(dich, D, ds):
    f = dich / 'nhan-vat.json'
    J = json.loads(f.read_text()) if f.exists() else {'nhan_vat': {}}
    J['ghi_chu'] = ('Khung đếm từ 0. Tệp là dải ngang so_khung khung cỡ khung; chan là điểm chân trong khung. Hướng ngang quay phải, quay trái thì lật quanh x của chan. '
                    'tam_voi: tầm với nhìn ngang, px từ chân. diem_phong: chỗ đạn bay ra. dau_duoc: gốc ngọn lửa (hieu-ung/lua-duoc của bo-dau, điểm neo 12,32) theo từng khung, null là đuốc tắt; lua_khuat: true thì vẽ lửa sau người. hieu_ung_dat: đặt trên mặt đất chỗ trúng, bắt đầu ở khung_dat.')
    J['khung'], J['chan'] = [nv.W, nv.H], list(CHAN)
    for n in ds:
        (dich / n).mkdir(parents=True, exist_ok=True)
        E = J['nhan_vat'][n] = dict(dan=f'dan-{DAN[n]}', no=f'no-{DAN[n]}', dong_tac={})
        for k in FPS:
            if k not in D[n, 'xuong']:
                continue
            e = E['dong_tac'][k] = dict(fps=FPS_RIENG.get((n, k), FPS[k]), so_khung=len(D[n, 'xuong'][k]), lap=k in ('dung', 'chay'))
            if (n, k) in nv.CHAM:
                e['khung_trung'], e['tam_voi'] = nv.CHAM[n, k]
            if (n, k) in DAT:
                e['hieu_ung_dat'], e['khung_dat'] = DAT[n, k]
            if k == 'phep':
                e['khung_phong'] = nv.PHONG[n][0]
            if k == 'do':
                e['khung_giu'], e['khung_bi_danh'] = [1, 2], 3
            e['huong'] = {}
            for h in HUONG:
                fr = D[n, h][k]
                assert len(fr) == e['so_khung'], (n, k, h)
                sheet([q[0] for q in fr]).save(dich / n / f'{k}-{h}.png')
                q = e['huong'][h] = dict(file=f'{n}/{k}-{h}.png')
                if k == 'phep':
                    q['diem_phong'] = list(PHONG[n][h]) if n in PHONG else list(PHONG_NGANG[n]) if h == 'ngang' and n in PHONG_NGANG else [round(v) for v in fr[e['khung_phong']][1][0]]
                if n == 'lao-gia':
                    tat = lambda i: k == 'nga' and i >= 4
                    q['dau_duoc'] = [None if tat(i) else [round(v, 1) for v in x[1][0]] for i, x in enumerate(fr)]
                    q['lua_khuat'] = [x[1][1] for x in fr]
    for k, (ve, n, tam, fps) in HIEU_UNG.items():
        fr = [ve(i).image() for i in range(n)]
        (dich / 'hieu-ung').mkdir(exist_ok=True)
        sheet(fr).save(dich / 'hieu-ung' / f'{k}.png')
        J.setdefault('hieu_ung', {})[k] = dict(file=f'hieu-ung/{k}.png', khung=list(fr[0].size), tam=list(tam), so_khung=n, fps=fps, lap=k.startswith('dan'))
    f.write_text(json.dumps(J, ensure_ascii=False, indent=1))


def dung(ds):
    viec = [(n, h) for n in ds for h in HUONG]
    with Pool(4) as p:
        return dict(zip(viec, p.map(khung, viec, chunksize=1)))


if __name__ == '__main__':
    ds = sys.argv[2:] or list(nv.NHANVAT)
    xuat(Path(sys.argv[1]), dung(ds), ds)
