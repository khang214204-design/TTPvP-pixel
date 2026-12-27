"""Gói bản web gọn để đăng: gom hình vào một file js/goi-hinh.js, giảm số lượt tải.
Chạy: python3 dong-goi.py <thư mục đích>"""
import base64, json, shutil, sys
from pathlib import Path

GOC, DICH = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
RIENG = ['tua', 'bieu-tuong', 'chu-thang', 'chu-bai']      # HTML và CSS dùng thẳng những file này
shutil.rmtree(DICH, ignore_errors=True)
for d in ('js', 'phong', 'hinh/chieu'):
    (DICH / d).mkdir(parents=True)
for f in [*GOC.glob('js/*.js'), GOC / 'kieu.css', GOC / 'phong/VT323.woff2', *(GOC / f'hinh/chieu/{n}.png' for n in RIENG)]:
    shutil.copy(f, DICH / f.relative_to(GOC))
goi = {str(f.relative_to(GOC)): base64.b64encode(f.read_bytes()).decode() for f in sorted(GOC.glob('hinh/**/*.png'))}
(DICH / 'js/goi-hinh.js').write_text('const GOI_HINH = ' + json.dumps(goi, indent=0) + ';\n')
html = (GOC / 'index.html').read_text()
(DICH / 'index.html').write_text(html.replace('<script src="js/nhan-vat.js">', '<script src="js/goi-hinh.js"></script>\n<script src="js/nhan-vat.js">'))
print(sum(f.stat().st_size for f in DICH.rglob('*') if f.is_file()) // 1024, 'KB,', sum(1 for f in DICH.rglob('*') if f.is_file()), 'file')
