// Chụp chân dung người chơi mặc vải thô từ bộ nhân vật. node chan_dung_nguoi_choi.js  ->  /tmp/cd-nguoi-choi.png, rồi đổi sang ../trang/cd-nguoi-choi.webp
// Trong game thật thì vẽ thẳng bằng C.svg(n) theo lựa chọn của người chơi, không cần file này.
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 1247 } });
  await p.setContent('<body style="margin:0;background:transparent"></body>');
  await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../../../nhan-vat/du-lieu/chan-dung-day-du.js', 'utf8') });
  await p.evaluate(async () => {
    const C = await taoChanDung(KHO_CD), n = { toc_nguoi: 'nhan', gioi: 'nam', tuoi: 'thanh', da: 'trang', toc: 'duoi-ngua', mai: 'chu-m', toc_mau: 'den', mat: 'nhon', may: 'ngang', mat_kieu: 'thuong', trong: '#6b4128', mieng: 'mim', trang_diem: '', dau: [], rau: '', dac_diem: '', sau_nguoi: '', ao: 'tho-ngan' };
    document.body.innerHTML = C.svg(n); const s = document.querySelector('svg'); s.style.cssText = 'width:900px;height:1247px;display:block';
  });
  await p.screenshot({ path: '/tmp/cd-nguoi-choi.png', omitBackground: true }); await b.close();
  execFileSync('python3', ['-c', `from PIL import Image
o=Image.open('/tmp/cd-nguoi-choi.png'); o=o.crop(o.getbbox()); print(o.size); o=o.crop((0,0,o.width,round(o.width*1.17))); o=o.resize((round(o.width*860/o.height),860),Image.LANCZOS); o.save('${__dirname}/../trang/cd-nguoi-choi.webp',quality=90,method=6); print(o.size)`], { stdio: 'inherit' });
})();
