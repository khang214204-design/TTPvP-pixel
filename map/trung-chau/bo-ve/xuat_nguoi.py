"""Đổi hình người tạm và ngọn lửa sang webp cho trang đi thử. Chạy: python3 xuat_nguoi.py <thư mục có dung-xuong.png ...>"""
from dodac import *
from loidai import lua_lon
from pix import sheet
f = [lua_lon(i, 8, 26, 40) for i in range(8)]; f = [a.image() if hasattr(a, 'image') else a for a in f]; print(f[0].size); sheet(f).save('../choi/ve/lua.webp', lossless=True)
for k in ('dung', 'chay'):
    for h in ('xuong', 'ngang', 'len'):
        a = Image.open(f'{sys.argv[2]}/{k}-{h}.png').convert('RGBA'); print(k, h, a.size); a.save(f'../choi/nguoi/{k}-{h}.webp', lossless=True)
