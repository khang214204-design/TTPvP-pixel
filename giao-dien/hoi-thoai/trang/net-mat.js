// Nét mặt cử động: chuyển dần từ nét này sang nét kia, tự chớp mắt, miệng mở theo chữ đang hiện. Có hai cách vẽ:
//   tranh có sẵn (NPC): lông mày, mí mắt, miệng vẽ đè lên tranh, chỗ đặt ghi ở BO;  chân dung ghép (người chơi): đổi giữa các nét đã vẽ sẵn trong cd-*-net.webp, chỗ đặt ghi ở cd-*.json.
//   const M = await netMat(canvas, 'truong-lang')
//   M.net('buon')      đổi nét mặt    M.noi(true|false)  đang nói hay thôi    M.buoc(dt)  gọi mỗi khung hình, tự bỏ qua khi không có gì đổi
{
// Mỗi nét: may [dời, xoay] cho mày gần và mày xa (điểm ảnh, độ), mi: mí trên khép 0..1, duoi: mí dưới nhướn, cuoi: khoé miệng, ho: miệng hé sẵn, dau: [gục, nghiêng]
const NET = {
  lo:     { a: [0, 0], b: [0, 0], mi: 0, duoi: 0, cuoi: 0, ho: 0, dau: [0, 0] },
  nghiem: { a: [5.5, 27], b: [5, -27], mi: .2, duoi: .2, cuoi: -.6, ho: 0, dau: [5, 1.4] },
  buon:   { a: [-1, -9], b: [-1, 9], mi: .6, duoi: 0, cuoi: -.9, ho: 0, dau: [13, 2.4] },
  hien:   { a: [-4, 10], b: [-3, -9], mi: .3, duoi: .85, cuoi: 1.3, ho: 0, dau: [0, -1.4] },
  ngac:   { a: [-11, 4], b: [-9, -4], mi: -.2, duoi: 0, cuoi: 0, ho: .8, dau: [0, -1.8] },
};
const tron = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
const T = (x, y) => [340 + x / 5, 150 + y / 5];
const BO = { // toạ độ trên chân dung 735 x 860, xem ma-ve/tach_mat.py
  'truong-lang': {
    mat: [376, 176, 190, 210], may: [[376, 186, 98, 46, ...T(450, 290)], [474, 186, 88, 46, ...T(1062, 372)]],
    // mí trên, mí dưới: điểm đầu, hai điểm uốn, điểm cuối
    mi: [[T(296, 460), T(395, 385), T(505, 385), T(566, 468)], [T(826, 490), T(868, 408), T(975, 405), T(1030, 490)]],
    day: [[T(296, 460), T(370, 512), T(500, 505), T(566, 468)], [T(826, 490), T(870, 528), T(985, 540), T(1030, 490)]],
    da: '#e9c39b', bong: '#cf9f7c', net: '#24140f', mieng: [T(598, 990), T(808, 998)], moi: [T(690, 1083), 17], cam: '#eec49b',
  },
};
// Chân dung ghép: m là mắt và mày (tên nét trong tấm nét mặt), g là miệng lúc ngậm
const NET_GHEP = {
  thuong: { m: 'thuong', g: 'mim', ho: 0, dau: [0, 0] },
  lo:     { m: 'lo', g: 'xe', ho: 0, dau: [3, -.6] },
  buon:   { m: 'lo', g: 'xe', ho: 0, dau: [8, -1.1] },
  gian:   { m: 'gian', g: 'xe', ho: 0, dau: [2, -1] },
  quyet:  { m: 'quyet', g: 'mim', ho: 0, dau: [0, -.8] },
  hien:   { m: 'thuong', g: 'cuoi', ho: 0, dau: [0, .7] },
  ngac:   { m: 'ngac', g: 'xe', ho: .5, dau: [-3, .5] },
};
const anh = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };

async function veGhep(cv, ten, goc) { // chuyển nét bằng cách mờ dần nét mới đè lên nét cũ
  const [nen, tam, D] = await Promise.all([anh(`${goc}cd-${ten}.webp`), anh(`${goc}cd-${ten}-net.webp`), fetch(`${goc}cd-${ten}.json`).then(r => r.json())]), g = cv.getContext('2d'), [mx, my, mw, mh] = D.mat, [gx, gy, gw, gh] = D.cho_mieng;
  cv.width = nen.width; cv.height = nen.height; g.drawImage(nen, 0, 0); let cu = '';
  return ({ nay, truoc, pha, nham, ho }) => {
    const kh = [nay.m, nay.g, truoc.m, truoc.g, pha.toFixed(2), nham.toFixed(1), ho.toFixed(2)].join(); if (kh === cu) return; cu = kh;
    const mat = (n, hang, mo) => { if (mo <= 0) return; g.globalAlpha = mo; g.drawImage(tam, D.net.indexOf(n) * mw, hang * mh, mw, mh, mx, my, mw, mh); }, mom = (n, mo, cao = 1) => { g.globalAlpha = mo; g.drawImage(tam, D.mieng.indexOf(n) * gw, 2 * mh, gw, gh, gx, gy + (1 - cao) * gh * .3, gw, gh * cao); };
    mat(truoc.m, 0, 1); mat(nay.m, 0, pha); mat(nay.m, 1, nham); g.globalAlpha = 1; g.drawImage(nen, gx, gy, gw, gh, gx, gy, gw, gh);
    if (ho > .12) mom('ha', 1, .35 + ho * .65); else { mom(truoc.g, 1); if (pha > 0) { g.globalAlpha = pha; g.drawImage(nen, gx, gy, gw, gh, gx, gy, gw, gh); mom(nay.g, pha); } } g.globalAlpha = 1;
  };
}

async function veDe(cv, ten, goc) {
  const B = BO[ten], [nen, may] = await Promise.all([anh(`${goc}cd-${ten}.webp`), anh(`${goc}cd-${ten}-may.webp`)]); cv.width = nen.width; cv.height = nen.height; const g = cv.getContext('2d'); let cu = '';
  const cong = ([a, b, c, d], tiep) => { if (!tiep) g.moveTo(...a); g.bezierCurveTo(...b, ...c, ...d); }, nguoc = ([a, b, c, d]) => [d, c, b, a];
  function mat(i, k, d) { // khép mí trên tới k, nhướn mí dưới d
    const tren = B.mi[i], day = B.day[i];
    if (d > .02) { const m = day.map((p, j) => tron(p, tren[j], j % 3 ? d * .3 : 0)); g.fillStyle = B.da; g.beginPath(); cong(day.map(([x, y], j) => [x, y + (j % 3 ? 2.4 : 0)])); cong(nguoc(m), true); g.lineTo(...day[0]); g.fill(); g.strokeStyle = '#7a4a34'; g.lineWidth = 1; g.beginPath(); cong(m); g.stroke(); }
    if (k <= .02) return; const m = tren.map((p, j) => tron(p, day[j], j % 3 ? k * .97 : k * .15)); g.fillStyle = i ? B.bong : B.da; g.beginPath(); cong(tren.map(([x, y], j) => [x, y - (j % 3 ? 2.6 : .6)])); g.lineTo(...m[3]); cong(nguoc(m), true); g.closePath(); g.fill();
    g.strokeStyle = B.net; g.lineCap = 'round'; g.lineWidth = 2.5; g.beginPath(); cong(m); g.stroke(); g.lineWidth = .9; g.globalAlpha = .5; g.beginPath(); cong(tren.map(([x, y], j) => [x + (j ? 0 : 4), y - (j % 3 ? 1 : -1)])); g.stroke(); g.globalAlpha = 1;
  }
  function mieng(h, c) {
    if (h < .03 && Math.abs(c) < .03) return; const [a, b] = B.mieng, [mx, my] = B.moi[0], r = B.moi[1], X = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, sau = h * 15;
    g.fillStyle = B.cam; g.fillRect(a[0] + 3, y + 1.4, b[0] - a[0] - 6, 4.5); g.beginPath(); g.ellipse(mx, my + .5, r + 2, 4.6, 0, 0, 7); g.fill(); // che nét miệng và bóng môi cũ
    const ha = Math.max(1, 1 + c * 3.2 + sau * 1.32), u = 24;
    const mom = () => { g.beginPath(); g.moveTo(a[0] + 5, y - 1); g.bezierCurveTo(a[0] + 9, y + ha, b[0] - 9, y + ha, b[0] - 5, y - 1); g.closePath(); };
    if (h >= .03) { mom(); g.fillStyle = '#4a1c1c'; g.fill(); g.save(); g.clip(); g.fillStyle = '#f0e6d8'; g.fillRect(a[0], y - 2, 50, 3.4); g.fillStyle = '#b8605a'; g.beginPath(); g.ellipse(X, y + ha * .95, 12, ha * .32, 0, 0, 7); g.fill(); g.restore(); mom(); g.strokeStyle = B.net; g.lineWidth = 1.3; g.stroke(); }
    else { g.strokeStyle = B.net; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - u + 4, y + 1 - c * 2.6); g.quadraticCurveTo(X, y + 1.6 + c * 7, X + u - 4, y + 1.6 - c * 2.6); g.stroke(); }
    g.strokeStyle = '#8a4f3c'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(mx - r + 5, my + h * 4.5); g.quadraticCurveTo(mx, my + 1.5 + h * 6, mx + r - 5, my + h * 4.5); g.stroke();
  }
  return ({ q, nham, ho }) => {
    const k = Math.max(nham, Math.max(0, q.mi)), kh = [q.a, q.b, k, q.duoi, q.cuoi, ho].flat().map(v => v.toFixed(2)).join(); if (kh === cu) return; const dau = !cu; cu = kh;
    const [x, y, w, h] = dau ? [0, 0, cv.width, cv.height] : B.mat; g.clearRect(x, y, w, h); g.drawImage(nen, x, y, w, h, x, y, w, h); g.save(); g.beginPath(); g.rect(...B.mat); g.clip();
    for (const i of [0, 1]) mat(i, k, q.duoi); mieng(ho, q.cuoi);
    B.may.forEach(([X, Y, W, H, px, py], i) => { const [d, r] = i ? q.b : q.a; g.save(); g.translate(px, py + (i ? d * .6 : d)); g.rotate(r * Math.PI / 180); g.drawImage(may, X - 376, 0, W, H, X - px, Y - py, W, H); g.restore(); }); g.restore();
  };
}

window.netMat = async (cv, ten, goc = '') => {
  const de = !!BO[ten], NT = de ? NET : NET_GHEP, ve = await (de ? veDe : veGhep)(cv, ten, goc), goi = o => { const { m, g, ...so } = o; return structuredClone(so); };
  let nay = Object.values(NT)[0], truoc = nay, pha = 1, q = goi(nay), noi = false, ho = 0, hoDich = 0, doi = 0, chop = 2.2, nham = 0; const day = () => ve({ q, nay, truoc, pha, nham, ho }); day();
  return {
    cac: Object.keys(NT), dau: () => q.dau, noi(v) { if (v !== noi) { noi = v; doi = 0; } },
    net(n, ngay) { const m = NT[n] || Object.values(NT)[0]; if (m !== nay) { truoc = nay; nay = m; pha = 0; } if (ngay) { q = goi(nay); pha = 1; ho = 0; day(); } },
    buoc(dt) {
      pha = Math.min(1, pha + dt * 6); const k = 1 - Math.exp(-dt * 9), d = goi(nay); for (const n in q) q[n] = tron(q[n], d[n], k);
      chop -= dt; if (chop < 0) chop = 2.2 + Math.random() * 3; nham = chop < .16 ? 1 - Math.abs(chop - .08) / .08 * .9 : 0; if (nham < .1) nham = 0; // chớp mắt
      if (noi) { doi -= dt; if (doi < 0) { hoDich = hoDich > .3 ? .08 + Math.random() * .15 : .45 + Math.random() * .5; doi = .08 + Math.random() * .07; } } else hoDich = q.ho;
      ho += (hoDich - ho) * (1 - Math.exp(-dt * 24)); if (ho < .02) ho = 0; day();
    },
    thu(o) { nay = truoc = NT[o.net] || nay; pha = 1; q = goi(nay); ho = o.ho ?? q.ho; nham = o.nham || 0; day(); }, // chỉ dùng khi kiểm tra
  };
};
}
