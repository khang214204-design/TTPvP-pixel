"""Gộp 947 hình của người tự tạo (choi/tao/di) thành khoảng 180 file để cập nhật trang đi thử một lượt.
Áo và tư thế bay (bay-) chia ba gói cho mỗi dáng người: gói 0 là áo hay dùng nhất. Đuôi, cánh một gói mỗi dáng; đòn đánh và đầu để riêng.
Chạy: python3 dong_goi.py <thư mục ra>; ra nguon.js và goi/, đưa lên trang ở tao/."""
import json, os, re, sys
D, RA = '../choi/tao/di', sys.argv[1]; os.makedirs(f'{RA}/goi', exist_ok=True)
HAY = ['kiem-tong', 'dan-tong', 'nho-mon', 'tho-ngan', 'tho-dai', 'dao-mon', 'phat-mon', 'khi-tong']; goi, o = {}, {}
AO = [f[len('ao-nam-lao-'):-5] for f in sorted(os.listdir(D)) if re.match('ao-nam-lao-(?!cu-)', f)]; THU = HAY + [a for a in AO if a not in HAY]
for f in sorted(os.listdir(D)):
    t = f[:-5]; m = re.match(r'(ao|duoi|bay)-(nam|nu)-(thieu|thanh|trung|lao)(-cu(?=-))?-(.+)', t)
    g = t if not m else f"{m[1]}-{m[2]}-{m[3]}{m[4] or ''}" + (f'-{THU.index(m[5]) // 9}' if m[1] != 'duoi' else '')
    goi.setdefault(g, {})[t] = json.load(open(f'{D}/{f}')); o[t] = g
for g, v in goi.items(): json.dump(v, open(f'{RA}/goi/{g}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
s = open('../choi/tao/nguon.js').read(); assert 'GOI = null' in s
open(f'{RA}/nguon.js', 'w').write(s.replace('GOI = null', 'GOI = ' + json.dumps(o, separators=(',', ':'))))
print(len(goi), 'gói, lớn nhất', max(os.path.getsize(f'{RA}/goi/{g}.json') for g in goi) // 1024, 'KB')
