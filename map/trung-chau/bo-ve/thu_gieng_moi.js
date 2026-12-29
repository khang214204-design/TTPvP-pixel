// Cụm giếng Làng, hình cũ và hình góc nhìn thử (Cài đặt, Góc nhìn): đổi qua lại lúc đang chơi, chỗ chặn giữ y, bóng đèn đúng chỗ, qua khu khác rồi về, đang vỡ thì đổi. node thu_gieng_moi.js [địa chỉ] [thư mục ảnh]
const { chromium } = require('playwright'), [DC = 'http://localhost:8123/', ANH = ''] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), sai = [], loi = [], dung = (d, s) => { console.log(d ? 'đạt' : 'SAI', s); if (!d) sai.push(s); };
  const mo = async (w, h, goc) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: ANH ? 2 : 1 }), p = await c.newPage(); p.on('pageerror', e => loi.push(e.message)); p.on('console', m => m.type() === 'warning' && /góc nhìn/.test(m.text()) && loi.push(m.text())); await p.addInitScript(goc => { if (!localStorage['cai-dat']) localStorage.setItem('cai-dat', JSON.stringify({ goc, co: 'to' })); }, goc); await p.goto(DC + '#lang'); await p.waitForFunction(() => window.Di?.canh?.()?.L && document.getElementById('tai').hidden); await p.waitForTimeout(400); return p; };
  const DEM = () => { const S = Di.canh(), L = S.L, T = L.goc.filter(q => q.t === 'gieng'); return { moi: T[0].h >= 200 ? 1 : 0, cao: Math.max(...T.map(q => q.y + q.cao)) - Math.min(...T.map(q => q.y)), den: L.den.length, dg: L.den.filter(d => Math.abs(d[0] - 1720) < 90 && Math.abs(d[1] - 960) < 80).map(d => [d[0], d[1]]).join(' ') }; };
  // chỗ chặn quanh giếng: quét từng 6 điểm; vân tay bóng và thứ tự
  const CHAN = () => { const S = Di.canh(); let s = ''; for (let y = 880; y < 1260; y += 6) for (let x = 1380; x < 2140; x += 6) s += S.chan(x, y) ? 1 : 0; return s + JSON.stringify(S.L.goc.map(q => [q.dong ? 0 : q.c, q.n, q.oc, q.va])); };
  const dat = (p, g) => p.evaluate(async g => { CaiDat.dat('goc', g); await new Promise(r => setTimeout(r, 700)); }, g), chup = (p, t) => ANH && p.screenshot({ path: `${ANH}/gm-${t}.png` });
  await Promise.all([
    (async () => {
      const p = await mo(800, 360, 'cu'), a = await p.evaluate(DEM), ka = await p.evaluate(CHAN); await dat(p, 'moi'); const c = await p.evaluate(DEM), kc = await p.evaluate(CHAN);
      dung(c.cao < a.cao - 30 && a.dg !== c.dg && c.den === a.den, `bật là đổi hình ngay: giếng cao ${a.cao} còn ${c.cao}, đèn dời theo ${a.dg} -> ${c.dg}`); dung(ka === kc, 'chỗ chặn chân và thứ tự trước sau y hệt');
      await dat(p, 'cu'); dung(JSON.stringify(await p.evaluate(DEM)) === JSON.stringify(a), 'tắt là về đúng bản cũ');
      await p.evaluate(async () => { for (let i = 0; i < 9; i++) { CaiDat.dat('goc', i % 2 ? 'cu' : 'moi'); await new Promise(r => setTimeout(r, i * 7)); } await new Promise(r => setTimeout(r, 900)); }); dung((await p.evaluate(DEM)).cao === c.cao, 'bấm qua lại thật nhanh vẫn đúng lựa chọn cuối');
      await p.evaluate(async () => { await Di.sangCanh('ruong'); await Di.sangCanh('hang'); await Di.sangCanh('lang'); await new Promise(r => setTimeout(r, 900)); }); dung(JSON.stringify(await p.evaluate(DEM)) === JSON.stringify(c), 'qua Ruộng, Hang rồi về vẫn là hình thử'); 
      await p.evaluate(async () => { const S = Di.canh(); S.tha(); await S.nap(); }); dung(JSON.stringify(await p.evaluate(DEM)) === JSON.stringify(c), 'trả bộ nhớ khu rồi nạp lại vẫn là hình thử'); dung(await p.evaluate(CHAN) === kc, 'chỗ chặn sau khi nạp lại vẫn y hệt');
      const v = await p.evaluate(async () => { const m = VatLy.mon.find(m => m.loai === 'ghe-da' && Math.hypot(m.x - 1785, m.y - 1207) < 30); Di.ng.x = 1600; Di.ng.y = 1200; const da = m.w; VatLy.va({ h: 'tron', x: m.x, z: m.y * 2, r: 40, dai: 0, rong: 0, a: 0 }, 5, 'tho'); const tt = m.tt, qua = !Di.canh().chan(m.x, m.y); await new Promise(r => setTimeout(r, 300)); CaiDat.dat('goc', 'cu'); await new Promise(r => setTimeout(r, 700)); return { tt, qua, sau: m.tt, chan: Di.canh().chan(m.x, m.y), da, w: m.w }; });
      dung(v.tt === 'vo' && v.qua && v.sau === '' && v.chan && v.da > v.w, 'ghế mới đánh vỡ được; đang vỡ mà đổi góc nhìn thì liền lại, chặn như cũ ' + JSON.stringify(v));
      const m = await mo(800, 360, 'moi'); dung((await m.evaluate(DEM)).cao === c.cao, 'mở game khi đã bật sẵn thì ra hình thử');
    })(),
    ...[[667, 320], [800, 360]].flatMap(([w, h]) => ['cu', 'moi'].map(async g => { const p = await mo(w, h, g); for (const [t, x, y, gio] of [['truoc', 1740, 1130, 12], ['sau', 1740, 985, 12], ['ghe', 1790, 1170, 12], ['toi', 1660, 1120, 20.5]]) { await p.evaluate(async ([x, y, gio]) => { if (window.Buoi) Buoi.h = gio; CaiDat.dat('nhe', false); Di.ng.x = x; Di.ng.y = y; Di.ng.h = 'xuong'; await new Promise(r => setTimeout(r, 1500)); }, [x, y, gio]); await chup(p, `${w}-${t}-${g}`); } })),
  ]);
  console.log(sai.length ? 'SAI ' + sai.length : 'ĐẠT HẾT', [...new Set(loi)]); await b.close(); process.exit(sai.length || loi.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
