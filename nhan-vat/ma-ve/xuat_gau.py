"""Xuất trùm Hắc Ngao: mỗi động tác ba hướng, kèm hiệu ứng giáng đất và vòng báo đòn.
Chạy: python3 xuat_gau.py <thư mục đích>   (ghi thêm mục "trum" vào nhan-vat.json, không đụng nhân vật khác)"""
import json
import sys
from multiprocessing import Pool
from pathlib import Path
import gau
from pix import sheet

TEN = 'trum-hac-ngao'
HUONG = ('xuong', 'len', 'ngang')
FPS = dict(dung=6, di=9, lao=14, vo=12, dap=11, gam=9, trung=12, nga=9)
TRUNG = dict(vo=dict(khung_trung=[4, 5]), dap=dict(khung_trung=[6], hieu_ung_dat='dap-dat', khung_dat=6))
# chỗ hai chân trước nện xuống, tính từ chân (gốc) của gấu
DIEM_DAT = dict(xuong=(0, 14), len=(0, -40), ngang=(58, 0))
HIEU_UNG = {'dap-dat': (gau.dap_dat, 8, (128, 88), 16), 'bao-tron': (gau.bao_tron, 8, (104, 72), 8)}


def ve(a):
    h, p = a
    return gau.ve(h, **p).image()


if __name__ == '__main__':
    dich = Path(sys.argv[1])
    f = dich / 'nhan-vat.json'
    J = json.loads(f.read_text()) if f.exists() else {}
    (dich / TEN).mkdir(parents=True, exist_ok=True)
    (dich / 'hieu-ung').mkdir(exist_ok=True)
    A = {h: gau.dong_tac(h) for h in HUONG}
    viec = [(h, k, p) for h in HUONG for k in FPS for p in A[h][k]]
    with Pool(4) as p:
        anh = p.map(ve, [(h, q) for h, _, q in viec])
    E = J.setdefault('trum', {})[TEN] = dict(khung=[gau.W, gau.H], chan=[gau.CX, gau.CY], dong_tac={})
    for k in FPS:
        e = E['dong_tac'][k] = dict(fps=FPS[k], so_khung=len(A['ngang'][k]), lap=k in ('dung', 'di', 'lao'), **TRUNG.get(k, {}), huong={})
        for h in HUONG:
            fr = [im for (h1, k1, _), im in zip(viec, anh) if (h1, k1) == (h, k)]
            assert len(fr) == e['so_khung'], (k, h)
            for i, im in enumerate(fr):
                x0, y0, x1, y1 = im.getbbox()
                if x0 == 0 or y0 == 0 or x1 == gau.W or y1 == gau.H:
                    print('chạm mép', k, h, i, (x0, y0, x1, y1))
            sheet(fr).save(dich / TEN / f'{k}-{h}.png')
            q = e['huong'][h] = dict(file=f'{TEN}/{k}-{h}.png')
            if k == 'dap':
                q['diem_dat'] = [gau.CX + DIEM_DAT[h][0], gau.CY + DIEM_DAT[h][1]]
    for k, (g, n, tam, fps) in HIEU_UNG.items():
        fr = [g(i).image() for i in range(n)]
        sheet(fr).save(dich / 'hieu-ung' / f'{k}.png')
        J.setdefault('hieu_ung', {})[k] = dict(file=f'hieu-ung/{k}.png', khung=list(fr[0].size), tam=list(tam), so_khung=n, fps=fps, lap=False)
    f.write_text(json.dumps(J, ensure_ascii=False, indent=1))
