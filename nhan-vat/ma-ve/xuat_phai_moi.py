"""Bốn tấm hình đánh của phái ghép sau (xuat_tuy_bien.THEM), hàng theo thứ tự của bộ chiêu. python3 xuat_phai_moi.py <thư mục chieu/nguoi> [phái,...]"""
import sys
from multiprocessing import Pool
from pathlib import Path
from PIL import Image
import tuy_bien as tb
from xuat_di import DT_DANH, VU_KHI, bang_danh
from xuat_tuy_bien import THEM


def tam(a):
    p, h = a
    d = {k: v for k, v in tb.MAU[THEM[p][0]][3].items() if k != 'vk'} | dict(vu_khi=VU_KHI[p])
    im = Image.new('RGBA', (2080, 176 * len(DT_DANH)))
    for j, qs in enumerate(bang_danh(p, h).values()):
        for i, q in enumerate(qs):
            f = (tb.ve_ngang(d, q, h == 'trai') if h in ('ngang', 'trai') else tb.ve(d, h == 'len', q)).image()
            im.paste(f.transpose(0) if h == 'trai' else f, (i * 208, j * 176))
    im.save(Path(sys.argv[1]) / f'{p}-{h}.webp', lossless=True, quality=100, method=6)
    return p, h


if __name__ == '__main__':
    ds = sys.argv[2].split(',') if len(sys.argv) > 2 else list(THEM)
    with Pool(4) as pool:
        for r in pool.imap_unordered(tam, [(p, h) for p in ds for h in ('xuong', 'ngang', 'len', 'trai')]):
            print(*r)
