// Chụp chân dung người chơi mặc vải thô từ bộ nhân vật, kèm các nét mặt. node chan_dung_nguoi_choi.js
//   -> ../trang/cd-nguoi-choi.webp (chưa có miệng), cd-nguoi-choi-net.webp (hàng 1: mày và mắt từng nét, hàng 2: nhắm mắt, hàng 3: miệng), cd-nguoi-choi.json (chỗ đặt)
// Trong game thật thì vẽ các lớp này bằng C.svg(n) theo lựa chọn của người chơi lúc mở hội thoại, không cần file này.
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process');
const NET = { thuong: { may: 'ngang' }, lo: { may: 'xuoi' }, gian: { may: 'cau' }, quyet: { may: 'kiem' }, ngac: { may: 'cong', mat_kieu: 'tron' } }, MIENG = ['mim', 'xe', 'cuoi', 'ha'];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 1247 } }), R = fs.mkdtempSync('/tmp/cd-');
  await p.setContent('<body style="margin:0;background:transparent"></body>');
  await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../../../nhan-vat/du-lieu/chan-dung-day-du.js', 'utf8') }); await p.evaluate(async () => { window.C = await taoChanDung(KHO_CD); });
  const chup = async (ten, o, nham) => { await p.evaluate(([o, nham]) => { document.body.innerHTML = C.svg({ toc_nguoi: 'nhan', gioi: 'nam', tuoi: 'thanh', da: 'trang', toc: 'duoi-ngua', mai: 'chu-m', toc_mau: 'den', mat: 'nhon', may: 'ngang', mat_kieu: 'thuong', trong: '#6b4128', mieng: 'khong', trang_diem: '', dau: [], rau: '', dac_diem: '', sau_nguoi: '', ao: 'tho-ngan', ...o }, { nham }); document.querySelector('svg').style.cssText = 'width:900px;height:1247px;display:block'; }, [o, nham]); await p.screenshot({ path: `${R}/${ten}.png`, omitBackground: true }); };
  await chup('nen', {}); for (const [k, o] of Object.entries(NET)) { await chup('m-' + k, o); await chup('n-' + k, o, true); } for (const m of MIENG) await chup('g-' + m, { mieng: m }); await b.close();
  fs.writeFileSync(R + '/ds.json', JSON.stringify([Object.keys(NET), MIENG])); execFileSync('python3', [__dirname + '/gop_net_mat.py', R], { stdio: 'inherit' }); fs.rmSync(R, { recursive: true });
})();
