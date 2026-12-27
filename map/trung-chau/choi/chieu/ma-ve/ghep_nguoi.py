"""Ghép động tác của ba phái thành một tấm cho mỗi hướng. python3 ghep_nguoi.py <thư mục nhan-vat/dong-tac> <thư mục chieu/nguoi>"""
import sys
from pathlib import Path
from PIL import Image

HANG = ['dung', 'chay', 'danh1', 'danh2', 'danh3', 'dam', 'phep', 'tuyet', 'ne', 'do', 'trung']  # thứ tự hàng, khớp HANG trong choi-chieu.js

if __name__ == '__main__':
    vao, ra = map(Path, sys.argv[1:])
    for phai in ('kiem-tong', 'dan-tong', 'nho-mon'):
        for huong in ('xuong', 'ngang', 'len', 'trai'):
            tam = Image.new('RGBA', (2080, 176 * len(HANG)))
            for i, dt in enumerate(HANG):
                tam.paste(Image.open(vao / phai / f'{dt}-{huong}.png').convert('RGBA'), (0, i * 176))
            tam.save(ra / f'{phai}-{huong}.webp', lossless=True, quality=100, method=6)
