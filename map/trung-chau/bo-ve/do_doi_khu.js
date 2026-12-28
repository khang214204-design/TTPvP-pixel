// Đo lúc đổi khu: chờ bao lâu, màn đứng lâu nhất bao nhiêu. CPU chậm 4 lần cho giống điện thoại. node do_doi_khu.js [địa chỉ] [giây đứng chờ trước khi qua cửa]
const { chromium } = require('playwright'), DC = process.argv[2] || 'http://localhost:8123/', NGHI = +(process.argv[3] ?? 8);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }), loi = []; p.on('pageerror', e => loi.push(e.message)); const c = await p.context().newCDPSession(p);
  await p.goto(DC + '#lang'); await p.waitForFunction(() => window.Di?.canh()?.L && window.KyNang?.du, null, { timeout: 60000 }); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  for (const k of ['ruong', 'thanh', 'kiem', 'thanh', 'ruong', 'lang', 'hang']) {
    await p.waitForTimeout(NGHI * 1000);
    const r = await p.evaluate(async k => {
      const dai = [], o = new PerformanceObserver(l => dai.push(...l.getEntries().map(e => Math.round(e.duration)))); o.observe({ entryTypes: ['longtask'] }); const t0 = performance.now(), tai = document.querySelector('#tai');
      let cu = t0, dung = 0, chay = true; (function v() { const n = performance.now(); dung = Math.max(dung, n - cu); cu = n; if (chay) requestAnimationFrame(v); })();
      await Di.qua({ canh: k }); const cho = Math.round(performance.now() - t0); await new Promise(r => setTimeout(r, 2500)); chay = false; o.disconnect(); return { cho, dungLauNhat: Math.round(dung), viecDai: dai.sort((a, b) => b - a).slice(0, 5) };
    }, k); console.log('sang', k, JSON.stringify(r));
  } console.log(loi); await b.close();
})();
