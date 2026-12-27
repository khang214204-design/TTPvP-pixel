"""Gộp hình trùm từ nhan-vat/<tên>/ (luồng nhân vật vẽ) thành ba tấm theo hướng cho trang.

Cách chạy, ở gốc repo:  python3 chieu/ma-ve/ghep_trum.py <thư mục nhan-vat/duong-khang>
Mỗi hàng là một động tác, cắt sát phần có hình cho nhẹ máy. trum.json ghi từng hàng: [y, rộng, cao, lệch x, lệch y] so với điểm chân, kèm số khung và tốc độ.
"""
import json, sys
from pathlib import Path
from PIL import Image

goc = Path(sys.argv[1]); ma = goc.name; ra = Path(__file__).parent.parent / 'trum' / ma; ra.mkdir(parents=True, exist_ok=True)
sl = json.loads((goc / f'{ma}.json').read_text()); to = sl['ban']['to']; (W, H), (cx, cy) = to['khung'], to['chan']
out = {'ten': sl['ten'], 'dong_tac': {k: {a: v[a] for a in ('so_khung', 'fps', 'lap', 'khung_trung') if a in v} for k, v in to['dong_tac'].items()}, 'huong': {}}
for h in ('xuong', 'ngang', 'len'):
    hang, y = [], 0
    for k, v in to['dong_tac'].items():
        im = Image.open(goc / v['huong'][h]).convert('RGBA'); n = v['so_khung']; ks = [im.crop((i * W, 0, (i + 1) * W, H)) for i in range(n)]
        bb = [q.getchannel('A').getbbox() for q in ks]; x0, y0, x1, y1 = min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb)
        hang.append((k, y, x1 - x0, y1 - y0, x0 - cx, y0 - cy, [q.crop((x0, y0, x1, y1)) for q in ks])); y += y1 - y0
    tam = Image.new('RGBA', (max(q[2] * len(q[6]) for q in hang), y))
    for k, y, w, c, dx, dy, ks in hang:
        for i, q in enumerate(ks): tam.paste(q, (i * w, y))
    tam.save(ra / f'{h}.webp', lossless=True, quality=100, method=6)
    out['huong'][h] = {k: [y, w, c, dx, dy] for k, y, w, c, dx, dy, _ in hang}; print(h, tam.size)
if 'khoi_den' in sl:
    k = sl['khoi_den']; Image.open(goc / k['file']).convert('RGBA').save(ra / 'khoi-den.webp', lossless=True, quality=100, method=6); out['khoi_den'] = {a: k[a] for a in ('khung', 'tam', 'so_khung', 'fps')}
(ra / 'trum.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
