"""Đổi mọi hình PNG của trang sang WebP không mất nét cho nhẹ. python3 gon.py <thư mục trang>"""
import glob, os, sys
from PIL import Image
for f in glob.glob(sys.argv[1] + '/*.png'):
    im = Image.open(f); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA') or 'transparency' in im.info else 'RGB'); im.save(f[:-3] + 'webp', lossless=True, quality=100, method=6); os.remove(f)
