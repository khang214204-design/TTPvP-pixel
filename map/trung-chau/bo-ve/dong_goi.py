"""Gộp 947 hình của người tự tạo (choi/tao/di) thành 33 file để đưa trang đi thử lên một lượt (mỗi lượt tối đa 256 file).
Mỗi dáng người hai gói: chinh là đầu, đuôi, đòn đánh và áo hay dùng; phu là áo còn lại, chỉ nạp khi mặc tới.
Chạy: python3 dong_goi.py <thư mục ra>; ra nguon.js và goi/, đưa lên trang ở tao/."""
import json, os, re, sys
D, RA = '../choi/tao/di', sys.argv[1]; os.makedirs(f'{RA}/goi', exist_ok=True)
HAY = ['kiem-tong', 'dan-tong', 'nho-mon', 'tho-ngan', 'tho-dai', 'dao-mon', 'phat-mon', 'khi-tong']; goi, o = {}, {}
for f in sorted(os.listdir(D)):
    t = f[:-5]; m = re.match(r'(?:ao|duoi|bay|danh|muot|dau)-(nam|nu)-(thieu|thanh|trung|lao)(-cu(?=-|$))?(?:-(.+))?$', t)
    g = 'chung' if not m else f"{m[1]}-{m[2]}{m[3] or ''}-" + ('phu' if re.match('ao|bay', t) and m[4] not in HAY else 'chinh')
    goi.setdefault(g, {})[t] = json.load(open(f'{D}/{f}')); o[t] = g
for g, v in goi.items(): json.dump(v, open(f'{RA}/goi/{g}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
s = open('../choi/tao/nguon.js').read(); assert 'GOI = null' in s
open(f'{RA}/nguon.js', 'w').write(s.replace('GOI = null', 'GOI = ' + json.dumps(o, separators=(',', ':'))))
print(len(goi), 'gói, lớn nhất', max(os.path.getsize(f'{RA}/goi/{g}.json') for g in goi) // 1024, 'KB')
