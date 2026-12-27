"""Gộp hình đứng, đi, chạy của từng bộ áo (nhan-vat/di-map) thành một tấm webp cho trang đi thử, và đổi hình NPC.
Chạy: python3 xuat_nguoi.py <thư mục di-map> <thư mục npc>"""
import json, os, sys
from PIL import Image
D, N = sys.argv[1:3]
os.makedirs('../choi/nguoi/ao', exist_ok=True); os.makedirs('../choi/nguoi/npc', exist_ok=True)
for ten, v in json.load(open(f'{D}/di-map.json'))['nhan_vat'].items():
    im = Image.new('RGBA', (208 * 8, 176 * 9))
    for i, dang in enumerate(('dung', 'di', 'chay')):
        for j, h in enumerate(('xuong', 'ngang', 'len')): im.paste(Image.open(f"{D}/{v[dang]['huong'][h]}").convert('RGBA'), (0, (i * 3 + j) * 176))
    im.save(f'../choi/nguoi/ao/{ten}.webp', lossless=True, method=4)
for ten in ('ban-rong', 'chu-tuu-quan', 'tan-tu', 'tho-ren', 'dau-gia', 'ngoai-mon', 'truong-lao', 'chan-truyen', 'tap-dich', 'to-van-nuong', 'khuong-bach-nien', 'chu-thu-dien', 'luc-tieu-man', 'ong-giu-ruong', 'canh-kho', 'vo-gac-cong', 'quan-kho'): Image.open(f'{N}/{ten}.png').convert('RGBA').save(f'../choi/nguoi/npc/{ten}.webp', lossless=True)
Image.open(f'{N}/../duong-khang/to-dung-xuong.png').convert('RGBA').save('../choi/nguoi/npc/duong-khang.webp', lossless=True)
# Quái: nhan-vat/quai sang webp, giữ nguyên tên và bảng quai.json
Q = f'{N}/../quai'; bang = json.load(open(f'{Q}/quai.json'))
for ma, q in bang['quai'].items():
    os.makedirs(f'../choi/nguoi/quai/{ma}', exist_ok=True); q.pop('tranh', None)
    for d in q['dong_tac'].values():
        for h, f in d['huong'].items(): d['huong'][h] = f.replace('.png', '.webp'); Image.open(f'{Q}/{f}').convert('RGBA').save(f"../choi/nguoi/quai/{d['huong'][h]}", lossless=True, method=5)
json.dump(bang, open('../choi/nguoi/quai/quai.json', 'w'), ensure_ascii=False, indent=1)
