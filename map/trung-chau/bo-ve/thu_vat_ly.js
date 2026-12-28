// Thử phần vật lý: đồ vỡ, cây gãy, vết đất, rồi tự liền. Trang chạy ở cổng 8123, rồi node thu_vat_ly.js [địa chỉ] [khu | chieu]; bỏ trống phần sau thì thử cả hai. Ảnh ra ../ma-ve/anh/vat-ly-*.png.
const { chromium } = require('playwright'), ANH = __dirname + '/../ma-ve/anh/'; require('fs').mkdirSync(ANH, { recursive: true });
(async () => {
  const b = await chromium.launch(), loi = [], sai = [], phan = process.argv[3], p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(); p.on('pageerror', e => loi.push(String(e)));
  const kiem = (ten, dung, them = '') => { console.log(dung ? 'đạt' : 'SAI', ten, them); if (!dung) sai.push(ten); };
  await p.goto(process.argv[2] || 'http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di?.canh() && window.Chieu?.BC && KyNang.du); await p.evaluate(() => { window.buocN = s => { for (let i = 0; i < s * 60; i++) Di.buoc(1 / 60); }; });
  for (const khu of phan === 'chieu' ? [] : ['lang', 'ruong', 'thanh', 'hang', 'kiem']) { // từng khu: đánh vỡ hết mọi thứ, lối đi mở ra, liền lại thì y như cũ
    const r = await p.evaluate(async khu => {
      await Di.sangCanh(khu); await Chieu.doi('kiem-tong'); Buoi.h = 11; const S = Di.canh(), L = S.L, V = VatLy, [x0, y0, x1, y1] = S.gioiHan, luoi = () => { let k = ''; for (let y = y0; y < y1; y += 24) for (let x = x0; x < x1; x += 24) k += S.chan(x, y) ? 1 : 0; return k; };
      const truoc = luoi(), mon = V.mon.filter(m => m.vo), loai = [...new Set(mon.map(m => m.loai))]; const t0 = performance.now(); for (const m of mon) for (let i = 0; i < 9 && !m.tt; i++) V.va({ h: 'tron', x: m.o?.[0][0] ?? m.x, z: (m.o?.[0][1] ?? m.y) * 2, r: 10 }, 5, 'tho'); const ms = performance.now() - t0;
      const vo = mon.filter(m => m.tt).length, giua = luoi(), goc = (() => { let k = ''; for (let y = y0; y < y1; y += 24) for (let x = x0; x < x1; x += 24) k += S.chanGoc(x, y) ? 1 : 0; return k; })(); for (const d of Chieu.nom) { d.hien = 0; d.buoc = () => {}; } /* quái đứng trên đồ vỡ thì đồ chờ, không liền */ [Di.ng.x, Di.ng.y] = S.batDau; buocN(5); Di.ve(1 / 60); buocN(65); let them = 0; while (V.dong.size && them < 60) { buocN(1); them++; } Di.ve(1 / 60);
      const thongMoi = [...truoc].filter((c, i) => c === '1' && giua[i] === '0').length, hong = [...truoc].filter((c, i) => c === '0' && giua[i] === '1').length; return { mon: mon.length, vo, loai: loai.join(' '), thongMoi, hong, goc: goc === truoc, sau: luoi() === truoc, con: V.dong.size, ms: Math.round(ms) };
    }, khu); kiem(khu, r.vo === r.mon && r.thongMoi > 0 && !r.hong && r.goc && r.sau && !r.con, JSON.stringify(r));
  }
  if (phan === 'khu') { console.log(sai.length ? ['SAI', sai] : 'Đạt hết', 'lỗi', loi); return b.close(); }
  // sức: đánh thường, chiêu, tuyệt kỹ khác nhau tới đâu
  const suc = await p.evaluate(async () => { await Di.sangCanh('lang'); const V = VatLy, ra = {}, ds = V.mon.filter(m => m.loai === 'cay' && !m.kin); for (const [k, s] of [1, 2, 3, 5].entries()) { V.vaoCanh(Di.canh()); let n = 0; const m = ds[0]; while (!m.tt && n < 30) { V.va({ h: 'tron', x: m.x, z: m.y * 2, r: 10 }, s, 'tho'); n++; } ra[s] = n; } V.vaoCanh(Di.canh()); return ra; });
  kiem('chiêu càng mạnh cây càng mau gãy', suc[1] > suc[2] && suc[2] > suc[3] && suc[3] >= suc[5], JSON.stringify(suc));
  // đứng giữa chỗ đồ vỡ thì đồ chờ, đi ra mới liền, không bao giờ bị nhốt
  const nhot = await p.evaluate(async () => { const V = VatLy, m = V.mon.find(m => m.loai === 'chum'); while (!m.tt) V.va({ h: 'tron', x: m.o?.[0][0] ?? m.x, z: (m.o?.[0][1] ?? m.y) * 2, r: 10 }, 5, 'tho'); Di.ng.x = m.x; Di.ng.y = m.y; buocN(40); const cho = m.tt === 'vo' && !Di.canh().chan(m.x, m.y); [Di.ng.x, Di.ng.y] = Di.canh().batDau; buocN(4); return { cho, lien: !m.tt, chan: Di.canh().chan(m.x, m.y) }; });
  kiem('đứng lên chỗ vỡ', nhot.cho && nhot.lien && nhot.chan, JSON.stringify(nhot));
  // đổi khu giữa chừng thì trả lại hết
  const doi = await p.evaluate(async () => { const V = VatLy, m = V.mon.find(m => m.loai === 'chum'), x = m.x, y = m.y; V.va({ h: 'tron', x, z: y * 2, r: 10 }, 5, 'tho'); const vo = !Di.canh().chan(x, y); await Di.sangCanh('ruong'); await Di.sangCanh('lang'); return { vo, lai: Di.canh().chan(x, y), dong: V.dong.size, ho: V.ho.length }; });
  kiem('đổi khu', doi.vo && doi.lai && !doi.dong && !doi.ho, JSON.stringify(doi));
  // chiêu thật ở cạnh cây, đủ ba phái, xem có gãy và có vết đất không; đo máy chậm 4 lần
  const cdp = await p.context().newCDPSession(p), ra = {};
  for (const phai of ['kiem-tong', 'dan-tong', 'nho-mon']) for (const o of [4, 0, 1, 2, 3]) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const r = await p.evaluate(async ([phai, o]) => { await Chieu.doi(phai); const B = Chieu.BC, V = VatLy; B.xoa(); V.vaoCanh(Di.canh()); Object.assign(Chieu.n, { khoa: false, dt: null, tang: 9, linh: 100, mau: 100 }); const m = V.mon.filter(m => m.loai === 'cay' && !m.kin && m.x > 1200 && m.x < 2800 && m.y > 600 && m.y < 1900)[0]; Di.ng.x = m.x - 120; Di.ng.y = m.y + 4; Chieu.tung(o, 0, { x: m.x, y: m.y }); const k = []; let hu = 0, ho = 0, gay = 0; for (let i = 0; i < 150; i++) { const t = performance.now(); Di.buoc(1 / 60); Di.ve(1 / 60); k.push(performance.now() - t); hu = Math.max(hu, m.hu); gay ||= +!!m.tt; ho = Math.max(ho, V.ho.length); } k.sort((a, b) => a - b); return { hu, gay, ho, lon: Math.max(0, ...V.ho.map(h => h.r)) | 0, ms: `${k[75].toFixed(0)}/${k[147].toFixed(0)}` }; }, [phai, o]); ra[phai + o] = r; await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  }
  console.log(JSON.stringify(ra)); for (const f of ['kiem-tong', 'dan-tong', 'nho-mon']) kiem('tuyệt kỹ ' + f, ra[f + 3].hu >= 5 && ra[f + 3].ho > 0, ''); for (const k in ra) if (!ra[k].hu) kiem('không đụng cảnh: ' + k, false); kiem('đánh thường không đào đất', !ra['kiem-tong4'].ho && ra['kiem-tong4'].hu === 1);
  console.log(sai.length ? ['SAI', sai] : 'Đạt hết', 'lỗi', loi); await b.close();
})();
