"""Chép bộ giao diện ChatGPT vẽ (asset-giao-dien-v1/, PR #42) vào choi/giao-dien/ dạng webp, và xếp bảy dải hiệu ứng thành một tấm he.webp (mỗi hàng một dải, ô 64). Chạy ở bo-ve: python3 gop_giao_dien.py"""
import os
from PIL import Image
G, R = '../../../asset-giao-dien-v1/', '../choi/giao-dien/'; os.makedirs(R, exist_ok=True)
for t in ('khung/giam-thuc-nho', 'khung/o-thuong', 'khung/o-chon', 'khung/o-khoa', 'khung/hoi-thoai', 'khung/tiem', 'nut/giam-thuc', 'nut/noi-chuyen', 'dau/khong-ro'): Image.open(G + t + '.png').convert('RGBA').save(R + t.split('/')[1] + '.webp', lossless=True)
HANG = ['lua-bat', 'lua-chay', 'than-khoi', 'nuoc-te', 'hoi-nuoc', 'uot-nhe', 'ngung-thuy']; T = Image.new('RGBA', (512, 64 * 7))   # thứ tự này khớp HANG trong choi/hinh-he.js
for i, t in enumerate(HANG): T.paste(Image.open(f'{G}hieu-ung/{t}.png').convert('RGBA'), (0, i * 64))
T.save(R + 'he.webp', lossless=True)
