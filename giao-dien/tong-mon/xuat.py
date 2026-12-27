"""Làm hình 16 đệ tử và trang/goi-chieu.js cho màn Tông môn. Tên, công dụng chiêu của phái có trong gói lấy từ chieu/ky-nang/goi.json. Chạy: python3 xuat.py"""
import json
from PIL import Image
K = '../../'; g = json.load(open(K + 'chieu/ky-nang/goi.json')); ra = {}
for p in g['tang']:
    ds = {k['o']: k for k in g['kyNang'] if k.get('phai') == p}; bo = g['bo'].get(p) or []
    ra[p] = [[ds[o]['ten'].split(' · ')[0], ds[o]['ta'], (g['chieu'].get(ds[o]['id']) or {}).get('nhan', '')] for o in ('rmb', 'artifact', 'secret', 'ultimate')]
    if p == 'kiem-tong': ra[p].pop(2) # ô thứ nhất là Xuyên Vân Kiếm, ghi ở tong-mon.js
open('trang/goi-chieu.js', 'w').write('// Do xuat.py làm ra từ gói kỹ năng, đừng sửa tay.\nwindow.GOI_CHIEU = ' + json.dumps(ra, ensure_ascii=False, indent=1) + ';\n')
for p in 'kiem-tong dao-mon phat-mon nho-mon dan-tong khi-tong tran-tong ngu-thu am-luat huyet-sat quy-tong hop-hoan ngu-doc khoi-loi sat-thu thuong-hoi'.split():
    i = Image.open(f'{K}map/trung-chau/choi/nguoi/ao/{p}.webp').convert('RGBA').crop((0, 0, 208, 176)); b = i.getbbox(); m = (b[0] + b[2]) // 2; i.crop((m - 44, 146 - 108, m + 44, 146)).save(f'trang/hinh/p-{p}.webp', lossless=True)
