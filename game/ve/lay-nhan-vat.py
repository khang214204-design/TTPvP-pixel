"""Chép bộ hình nhân vật nhiều hướng vào game và sinh js/nhan-vat.js.
Chạy: python3 lay-nhan-vat.py <thư mục nhan-vat-tren-xuong>"""
import json, shutil, sys
from pathlib import Path

NGUON, GOC = Path(sys.argv[1]), Path(__file__).resolve().parent.parent
CAN = ['dan-ngoc', 'dan-lua', 'toe-trung', 'toe-do', 'lua-duoc']      # hiệu ứng game đang dùng
d = json.loads((NGUON / 'nhan-vat.json').read_text())
d = {'khung': d['khung'], 'tam': d['chan'], 'nhan_vat': d['nhan_vat'], 'hieu_ung': {k: d['hieu_ung'][k] for k in CAN}}
dich = GOC / 'hinh/nhan-vat'
shutil.rmtree(dich, ignore_errors=True)
tep = [h['file'] for n in d['nhan_vat'].values() for v in n['dong_tac'].values() for h in v['huong'].values()] + [v['file'] for v in d['hieu_ung'].values()]
for f in tep:
    (dich / f).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(NGUON / f, dich / f)
(GOC / 'js/nhan-vat.js').write_text('// Sinh bởi ve/lay-nhan-vat.py từ bộ hình nhân vật nhiều hướng.\nconst BO_HINH = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(tep), 'hình')
