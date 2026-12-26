// Chân dung hoạt hình của người chơi, ghép theo đúng bảng chọn của ghep.js. File chan-dung-day-du.js là file này kèm dữ liệu (KHO_CD).
//   const C = await taoChanDung(KHO_CD)
//   C.svg(n, {nham, nen})   chuỗi SVG 1080 x 1496, nền trong suốt. n: bảng chọn như G.ghep(n). nham: đang nhắm mắt. nen: màu nền '#rrggbb' nếu cần
//   C.o(khoa, v, n)         chuỗi SVG cắt gần đúng chỗ của món đó, dùng làm ô bấm lớn nếu muốn
//   C.mau(n)                bảng màu đã tính, để giao diện dùng chung màu
// Đưa vào trang: el.innerHTML = C.svg(n), rồi đặt width và height cho svg bằng CSS.
async function taoChanDung(KHO) {
  const nhi = Uint8Array.from(atob(KHO.lop), c => c.charCodeAt(0));
  const LOP = JSON.parse(await new Response(new Blob([nhi]).stream().pipeThrough(new DecompressionStream('deflate'))).text());
  let so = 0;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = v => '#' + v.map(c => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('');
  const tron = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((c, i) => c * (1 - k) + y[i] * k)); };
  const sangToi = (h, k) => k < 0 ? tron(h, '#140c18', -k) : tron(h, '#ffffff', k);
  const TB = ['bang-tran', 'khan-che'];

  function mau(n) {
    const t = KHO.toc[n.toc_mau] || [-.55, -.34, 0, .22, .45].map(k => sangToi(n.toc_mau, k));
    const d = KHO.da[n.da] || [-.34, -.2, -.08, .1].map(k => sangToi(n.da, k));
    const g = n.trong, sang = rgb(t[2]).reduce((a, b) => a + b) / 3 > 120, am = rgb(g)[0] > rgb(g)[2];
    const day = KHO.day[n.ao] || KHO.day['kiem-tong'];
    return {
      toc: t[2], toc_toi: tron(t[0], t[1], .55), toc_loe: tron(t[3], t[4], .6), net_toc: tron(t[0], '#1c1014', sang ? .35 : .55), may: tron(t[1], t[0], .3), mi: sang ? '#3a2c36' : tron(t[0], '#1c1014', .7), toc_cao: tron(d[2], t[1], .55),
      da: d[3], da_bong: tron(d[1], d[2], .5), da_dam: tron(d[0], d[1], .75), da_loe: tron(d[3], '#ffffff', .4), net_da: tron(d[0], '#3a1a18', .75), ma: tron(d[1], '#ef6a5a', .6), ma_mo: tron(d[3], '#ef6a5a', .24),
      mat: g, mat_toi: tron(g, '#1c1218', .62), mat_vien: tron(g, '#1c1218', .84), mat_sang: tron(g, am ? '#ffe0a8' : '#d8f0ff', .45),
      net_ao: day[2], day: day[0], day_bong: day[1], day_do: '#b8323a', day_do_bong: '#7e1f2b', vang: '#e3c063', net_vang: '#5b4420',
    };
  }

  function than(n, { nham = false } = {}) {
    const L = k => LOP[k] || '', r = [], rieng = KHO.khong_mai.includes(n.toc), dau = n.dau || [];
    const mai = rieng ? 'rieng-' + n.toc : 'mai-' + n.mai, nam = n.gioi === 'nam';
    r.push(L('sn-' + n.sau_nguoi), L('sau-' + n.toc), L('khoi-' + n.toc), L('xa-' + n.toc));
    const [kx, ky] = n.toc_nguoi === 'cu' ? [1.14, 1.03] : n.tuoi === 'thieu' ? [.93, 1] : [1, 1];
    r.push(`<g transform="translate(486 860) scale(${kx} ${ky}) translate(-486 -860)">${L(`ao-${n.ao}-${n.gioi}`)}</g>`);
    r.push(L('dt-' + n.dac_diem) || L('tai'), L('mat-' + n.mat));
    r.push(`<clipPath id="~f"><path d="${L('cl-' + n.mat)}"/></clipPath><g clip-path="url(#~f)"><g transform="translate(8 14)">${L('bong-' + mai)}</g></g>`);
    r.push(L('tuoi-' + n.tuoi));
    if (n.tuoi === 'thieu' || n.tuoi === 'thanh' || !nam) r.push(L('ma'));
    r.push(L('ve-' + n.trang_diem));
    const s = { thieu: 1.05, thanh: 1, trung: .9, lao: .82 }[n.tuoi];
    r.push(`<g transform="translate(0 ${(576 * (1 - s)).toFixed(1)}) scale(1 ${s})">${L(`mk-${nham ? 'nhay' : n.mat_kieu}-${n.gioi}`)}</g>`);
    r.push(L('may-' + n.may), L('mui'), L('mieng-' + n.mieng));
    dau.filter(k => !TB.includes(k)).forEach(k => r.push(L('ve-' + k)));
    if (nam && n.tuoi !== 'thieu' && !dau.includes('khan-che')) r.push(L('rau-' + n.rau));
    if (dau.includes('khan-che')) r.push(L('ng-khan-che'));
    const taiSau = rieng || n.toc === 'hai-bui', ds = L('ds-' + n.dac_diem); // tóc bồng, tóc búi hai bên thì tai thú nằm trước tóc
    const buoc = L('truoc-' + n.toc), daySau = n.toc === 'duoi-ngua' && ds; // dây buộc đuôi ngựa nằm sau tai thú
    r.push(daySau ? buoc : '', taiSau ? '' : ds, L('gan-' + n.toc), L(mai), daySau ? '' : buoc, taiSau ? ds : '');
    if (dau.includes('bang-tran')) r.push(L('ng-bang-tran'));
    r.push(L('dd-' + n.dac_diem));
    return r.join('');
  }

  // khói quanh vạt áo Quỷ tộc
  const KHOI = [[180, 1400, 300, 70], [560, 1430, 360, 80], [930, 1390, 280, 76], [60, 1290, 130, 40], [1040, 1270, 120, 40], [420, 1360, 200, 40], [760, 1330, 170, 36]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#~m)"/>`).join('');

  function dong(trong, n, khung, nen) {
    const m = mau(n), id = `cd${++so}_`;
    const quy = n.toc_nguoi === 'quy';
    let s = `<radialGradient id="~ma"><stop offset="0" stop-color="${m.ma}" stop-opacity=".34"/><stop offset="1" stop-color="${m.ma}" stop-opacity="0"/></radialGradient>`;
    if (quy) s += '<linearGradient id="~q" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#fff" stop-opacity=".96"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient><mask id="~k"><rect x="-200" y="-200" width="1500" height="1700" fill="url(#~q)"/></mask>'
      + '<filter id="~s" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="22"/><feColorMatrix values="0 0 0 0 .7 0 0 0 0 .93 0 0 0 0 1 0 0 0 1.5 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="~m"><stop offset="0" stop-color="#d6f4ff" stop-opacity=".75"/><stop offset="1" stop-color="#d6f4ff" stop-opacity="0"/></radialGradient>';
    s += (nen ? `<rect x="-200" y="-200" width="1500" height="1900" fill="${nen}"/>` : '') + (quy ? `<g filter="url(#~s)"><g mask="url(#~k)">${trong}</g></g>${KHOI}` : trong);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${khung}">` + s.replace(/@(\w+)@/g, (_, k) => m[k]).replace(/~/g, id) + '</svg>';
  }
  const svg = (n, tuy = {}) => dong(than(n, tuy), n, `0 ${KHO.tren} 1080 ${1436 - KHO.tren}`, tuy.nen);
  const CAT = { toc: '40 -40 1000 1000', mai: '120 140 700 700', mat: '200 380 520 520', may: '230 420 420 170', mat_kieu: '250 500 400 160', mieng: '340 690 200 110', trang_diem: '220 340 460 520', dau: '180 330 560 560', rau: '240 560 440 440', dac_diem: '60 -50 960 960', sau_nguoi: '0 300 1080 1136', ao: '0 780 1080 656' };
  const o = (khoa, v, n, tuy = {}) => { const k = { ...n, [khoa]: khoa === 'dau' ? [v] : v }; return dong(than(k, tuy), k, CAT[khoa] || `0 ${KHO.tren} 1080 1080`, tuy.nen); };
  return { svg, o, mau };
}
