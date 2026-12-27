// Vẽ phác bố cục màn Nhiệm vụ: node phac.js -> ../mau/mau-2-bo-cuc.png (gửi Gemini, không chữ), ../mau/bo-cuc-co-chu.png (cho người xem)
const { chromium } = require('playwright'), fs = require('fs'), H = __dirname + '/../../hoi-thoai/trang/', u = f => 'data:image/webp;base64,' + fs.readFileSync(H + f).toString('base64');
const o = (x, y, w, h, t = '', c = '') => `<div class="o ${c}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${t}</div>`, v = (x, y, w, t = '', c = '') => `<div class="v ${c}" style="left:${x}px;top:${y}px;width:${w}px"><b>${t}</b></div>`;
const IC = { ve: '<path d="M15 5l-7 7 7 7"/>', kiem: '<path d="M5 19L19 5M8 13l3 3M5 16l3 3"/>', nha: '<path d="M4 11l8-6 8 6M6 10v9h12v-9M10 19v-5h4v5"/>', cuon: '<path d="M7 4h11v14a2 2 0 0 1-2 2H6V6a2 2 0 0 1 1-2M9 9h6M9 13h6"/>', binh: '<path d="M10 3h4v4c3 2 4 4 4 7a6 6 0 0 1-12 0c0-3 1-5 4-7zM7 13h10"/>', chan: '<circle cx="7" cy="9" r="2"/><circle cx="12" cy="6.500" r="2"/><circle cx="17" cy="9" r="2"/><path d="M8 16c0-3 2-5 4-5s4 2 4 5-8 3-8 0z"/>', hoi: '<path d="M9 9a3 3 0 1 1 4 3c-1 .6-1 1-1 2M12 18v.1"/>', da: '<path d="M12 3l6 7-6 11-6-11z"/>', bua: '<path d="M8 3h8v18H8zM10 7h4M10 11h4M12 14v4"/>' }, ic = (n, x, y, s, c = '') => `<svg class="${c}" viewBox="0 0 24 24" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px">${IC[n]}</svg>`;
const hang = (y, i, t, p, c = '') => o(64, y, 532, 104, '', 'hang ' + c) + o(82, y + 18, 68, 68, '', 'tron') + ic(i, 96, y + 32, 40) + v(176, y + 24, 330, t) + v(176, y + 62, 200, p, 'nho');
const muc = (y, t, d, c = '') => `<div class="dau ${c}" style="left:704px;top:${y}px"></div>` + v(752, y + 2, 480, t) + v(1290, y + 2, 90, d, 'vang');
const the = (x, i, t, c = '') => o(x, 660, 236, 190, '', 'the ' + c) + ic(i, x + 68, 676, 100) + v(x + 28, 806, 180, t, 'giua');
const than = `
${o(40, 28, 84, 84, '', 'tron')}${ic('ve', 58, 46, 48)}${o(148, 34, 380, 72, '', 'bang')}${v(238, 58, 200, 'Nhiệm vụ', 'giua vang')}
${o(1420, 34, 460, 72, '', 'bang')}${v(1450, 58, 190, 'Còn hai ngày', 'vang')}<i class="den" style="left:1690px"></i><i class="den" style="left:1748px"></i><i class="den tat" style="left:1806px"></i>
${o(40, 134, 580, 906, '', 'khung')}
${o(64, 160, 168, 64, '', 'the-tab dang')}${v(88, 180, 120, 'Chính', 'giua')}${o(246, 160, 168, 64, '', 'the-tab')}${v(270, 180, 120, 'Phụ', 'giua')}${o(428, 160, 168, 64, '', 'the-tab')}${v(452, 180, 120, 'Tông môn', 'giua')}
${hang(250, 'cuon', 'Ba ngày', 'Vãn Hòa thôn', 'dang')}${hang(368, 'nha', 'Xem nhà nạn nhân', 'Vãn Hòa thôn')}${hang(486, 'kiem', 'Tái đấu Tiểu Mãn', 'Sân tập')}
${v(84, 626, 170, 'Chưa nhận', 'nho')}<div class="ke" style="left:270px;top:637px;width:326px"></div>
${hang(668, 'chan', 'Yêu thú phá ruộng', 'Ruộng bậc thang', 'mo')}${hang(786, 'bua', 'Hái linh thảo', 'Ruộng bậc thang', 'mo')}
${o(650, 134, 1230, 906, '', 'khung')}
${v(700, 176, 360, 'Ba ngày', 'to vang')}${v(700, 250, 660, 'Ba người trong thôn già đi sau một đêm, nương bị bắt.')}${v(700, 290, 520, 'Tìm chứng cứ trước khi tiên sư tới.')}
${muc(364, 'Hỏi chuyện ba nhà gặp nạn', '2/3')}${muc(424, 'Xem bình thuốc trong nhà', 'Xong', 'xong')}${muc(484, 'Gặp Khương đại phu ở cổng bắc', '0/1')}
<div class="ke" style="left:700px;top:578px;width:1130px"></div>${v(700, 604, 260, 'Manh mối đã có', 'vang')}
${the(700, 'binh', 'Bình thuốc')}${the(962, 'chan', 'Tiếng thú')}${the(1224, 'hoi', 'Chưa rõ', 'tat')}${the(1486, 'hoi', 'Chưa rõ', 'tat')}
${v(700, 890, 200, 'Phần thưởng', 'nho')}${[0, 1, 2, 3].map(i => o(700 + i * 104, 926, 88, 88, '', 'mon')).join('')}${ic('da', 716, 942, 56)}${ic('cuon', 820, 942, 56)}${ic('binh', 924, 942, 56)}${ic('bua', 1028, 942, 56)}
${o(1450, 908, 390, 106, '', 'nut')}${v(1530, 948, 230, 'Đi tới', 'giua den-chu')}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), nen = 'data:image/png;base64,' + fs.readFileSync(__dirname + '/../../hoi-thoai/mau/mau-3-lang.png').toString('base64');
  for (const chu of [false, true]) {
    await p.setContent(`<style>*{box-sizing:border-box}body{margin:0;width:1920px;height:1080px;overflow:hidden;position:relative;background:#0c1024;font:600 27px/1 'Be Vietnam Pro','Noto Sans','DejaVu Sans',sans-serif;color:#f4eddd}#nen{position:absolute;inset:0;background:url(${nen}) center/cover;filter:brightness(.42)}
    .o,.v,svg,.dau,.ke,.den{position:absolute}.o{background:#111730;border:3px solid #d6aa5c}.khung{background:#111730f2}.hang{border-color:#d6aa5c66;background:#18204a}.hang.dang,.the-tab.dang{background:#6e5320;border-color:#f0cd8c}.mo{opacity:.5}.tron{border-radius:50%;background:#1d2752}.bang{clip-path:polygon(26px 0,calc(100% - 26px) 0,100% 50%,calc(100% - 26px) 100%,26px 100%,0 50%);background:#1d2752}.the{background:#e4d6b4;border-color:#8a6a34}.the.tat{background:#0c1024;border-color:#d6aa5c55}.mon{background:#1d2752}.nut{background:linear-gradient(#f2d493,#cf9f4e);border-color:#fff0c8}
    svg{fill:none;stroke:#f0cd8c;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.the+svg{stroke:#5a3f1c}.the.tat+svg{stroke:#d6aa5c66}
    .v{height:24px;white-space:nowrap}.v b{display:block;font-weight:600;${chu ? '' : 'height:20px;border-radius:10px;background:currentColor;opacity:.55;font-size:0'}}.v.nho{color:#c9c2b4;font-size:22px}.v.to{font-size:${chu ? 46 : 0}px}.v.vang{color:#f0cd8c}.v.giua{text-align:center}.the~.v{}.the-tab+.v{font-size:24px}.den-chu{color:#33260f!important;font-size:34px}
    .dau{width:30px;height:30px;border:3px solid #f0cd8c;transform:rotate(45deg)}.dau.xong{background:#f0cd8c}.ke{height:2px;background:#d6aa5c66}.den{top:50px;width:40px;height:40px;border-radius:50%;background:radial-gradient(#ffe9ac,#e0902c)}.den.tat{background:#2a3158}
    #nguoi{position:absolute;left:1400px;top:122px;width:450px;height:454px;object-fit:cover;object-position:top;transform:scaleX(-1);-webkit-mask:linear-gradient(#000 88%,transparent)}</style><div id="nen"></div>${than.replace('<div class="ke" style="left:700px', `<img id="nguoi" src="${u('../mau/npc/chu-thu-dien.webp')}"><div class="ke" style="left:700px`)}`);
    await p.evaluate(() => { document.querySelectorAll('.the').forEach(t => { const x = parseFloat(t.style.left); document.querySelectorAll('.v.giua').forEach(v => { if (Math.abs(parseFloat(v.style.left) - x - 28) < 1 && v.style.top === '806px') v.style.color = t.classList.contains('tat') ? '#c9c2b4' : '#33260f'; }); }); }); await p.waitForTimeout(200);
    await p.screenshot({ path: __dirname + '/../mau/' + (chu ? 'bo-cuc-co-chu.png' : 'mau-2-bo-cuc.png') });
  }
  await b.close();
})();
