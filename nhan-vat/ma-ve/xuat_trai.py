"""Hướng quay trái cho ba phái đầu, vũ khí vẫn ở tay phải. python3 xuat_trai.py <thư mục dong-tac>  (ghi thêm <phái>/<động tác>-trai.png, hình đã quay trái sẵn)"""
import sys
from multiprocessing import Pool
from pathlib import Path
import tuy_bien as tb
import xuat_huong as xh
from pix import sheet
from xuat_tuy_bien import DT, NGUOI


def khung(n):
    i, bang, _ = NGUOI[n]
    A = xh.ngang(bang)
    return {k: [tb.ve_ngang(tb.MAU[i][3], q, True).image().transpose(0) for q in A[k]] for k in DT}


if __name__ == '__main__':
    R = Path(sys.argv[1])
    with Pool(3) as p:
        for n, D in zip(NGUOI, p.map(khung, NGUOI)):
            for k, fr in D.items():
                sheet(fr).save(R / n / f'{k}-trai.png')
