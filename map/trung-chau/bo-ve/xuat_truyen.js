// Vẽ sẵn người dùng riêng cho truyện từ bộ Tạo nhân vật: dân làng đứng (nguoi/npc) và Lục Tiểu Mãn lúc đấu tập, hai gã say (nguoi/tap). Hộ vệ áo đen gộp từ nhan-vat/npc-danh, người và tranh ở Thanh Hà thành chép từ nhan-vat/npc. Trang đi thử đang chạy ở cổng 8123: node xuat_truyen.js
// Người khai báo ở choi/truyen/nguoi.js (NGUOI_TRUYEN, mục ve). Đổi mặt, áo ở đó thì chạy lại file này.
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process'), RA = __dirname + '/../choi/nguoi/';
const GOP = `
import json, os, shutil, sys
from PIL import Image
RA, NV = sys.argv[1:3]; HUONG = ('xuong', 'ngang', 'len'); Q = {}
def gop(ma, ds, lay):
    im = Image.new('RGBA', (1664, 176 * 3 * len(ds))); dt = {}
    for i, (k, fps, lap, them) in enumerate(ds):
        for j, h in enumerate(HUONG):
            a = lay(them.get('tu', k), h); im.paste(a, (0, (i * 3 + j) * 176))
        dt[k] = {'fps': fps, 'so_khung': a.width // 208, 'lap': lap, 'hang': {h: i * 3 + j for j, h in enumerate(HUONG)}, **{x: y for x, y in them.items() if x != 'tu'}}
    im.save(f'{RA}tap/{ma}.webp', lossless=True, method=6); Q[ma] = {'tam': ma + '.webp', 'dong_tac': dt}
for ma in sorted(d for d in os.listdir(RA + 'tap') if os.path.isdir(RA + 'tap/' + d)):
    gop(ma, [('dung', 6, True, {}), ('di', 12, True, {}), ('danh', 14, False, {'khung_trung': 3}), ('trung', 10, False, {}), ('nga', 6, False, {'tu': 'trung'})], lambda k, h, ma=ma: Image.open(f'{RA}tap/{ma}/{k}-{h}.webp').convert('RGBA')); shutil.rmtree(f'{RA}tap/{ma}')
hv = lambda t: lambda k, h: Image.open(f'{NV}/npc-danh/{t}/{k}-{h}.png').convert('RGBA')
gop('ho-ve-dao', [('dung', 6, True, {}), ('di', 12, True, {'tu': 'chay'}), ('danh', 16, False, {'tu': 'danh1', 'khung_trung': 3}), ('trung', 12, False, {})], hv('ho-ve-dao'))
gop('ho-ve-phi-toa', [('dung', 6, True, {}), ('di', 12, True, {'tu': 'chay'}), ('danh', 13, False, {'tu': 'nem', 'khung_trung': 3}), ('trung', 12, False, {}), ('nga', 9, False, {'tu': 'quy'})], hv('ho-ve-phi-tieu'))
json.dump({'quai': Q}, open(RA + 'tap/quai.json', 'w'), indent=1)
for t in ('khuong-bach-nien-3',): Image.open(f'{NV}/npc/{t}.png').convert('RGBA').save(f'{RA}npc/{t}.webp', lossless=True)
for t in ('khuong-bach-nien-3', 'truong-lao', 'ban-rong', 'chu-tuu-quan', 'dau-gia', 'tho-ren', 'quan-kho', 'ngoai-mon', 'ho-ve-phi-tieu'): shutil.copy(f'{NV}/npc/tranh/{t}.webp', f'{RA}../truyen/tranh/{t}.webp')
`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di, null, { timeout: 60000 });
  const r = await p.evaluate(async () => {
    const G = await taoGhep(KHO), D = await taoDi(window.nguonDi), ra = {}, cat = (c, x, y, w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h); return t.toDataURL().split(',')[1]; };
    for (const [ma, n] of Object.entries(NGUOI_TRUYEN)) if (n.ve && !n.tap) ra['npc/' + ma] = cat(await D.tam(HoiThoai.veNguoi(G, n.ve)), 0, 0, 1248, 176);
    for (const n of Object.values(NGUOI_TRUYEN)) if (n.tap) { if (n.tayKhong) { const T = await D.tam(HoiThoai.veNguoi(G, n.ve)); ['xuong', 'ngang', 'len'].forEach((h, j) => { for (const [k, dang, so] of [['dung', 0, 6], ['di', 1, 8], ['danh', 2, 6], ['trung', 0, 4]]) ra[`tap/${n.tap}/${k}-${h}`] = cat(T, 0, (dang * 3 + j) * 176, so * 208, 176); }); continue; } /* chưa có bộ hình đấm: xô người bằng dáng chạy */ const H = await D.tamDanh(HoiThoai.veNguoi(G, n.ve)); // hàng của tấm đánh: đứng 0, chạy 1, danh1 2, trúng 10
      for (const h of ['xuong', 'ngang', 'len']) for (const [k, hang, so] of [['dung', 0, 6], ['di', 1, 8], ['danh', 2, 6], ['trung', 10, 4]]) ra[`tap/${n.tap}/${k}-${h}`] = cat(H[h], 0, hang * 176, so * 208, 176); }
    return ra;
  });
  await b.close();
  for (const [f, d] of Object.entries(r)) { fs.mkdirSync(require('path').dirname(RA + f), { recursive: true }); fs.writeFileSync(RA + f + '.png', Buffer.from(d, 'base64')); execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]+".png").save(sys.argv[1]+".webp",lossless=True,method=5)', RA + f]); fs.unlinkSync(RA + f + '.png'); }
  // mỗi người một tấm: hàng là động tác x hướng (xuống, ngang, lên)
  fs.writeFileSync(RA + 'tap/gop.py', GOP); execFileSync('python3', [RA + 'tap/gop.py', RA, __dirname + '/../../../nhan-vat'], { stdio: 'inherit' }); fs.unlinkSync(RA + 'tap/gop.py'); console.log(Object.keys(r).length, 'hình');
})();
