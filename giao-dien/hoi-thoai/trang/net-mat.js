// Nét mặt là hình đứng yên: đổi nét thì thay hình ngay, không chớp mắt, không mấp máy (Khang chốt 27/12). Có hai cách vẽ:
//   tranh có sẵn (NPC): lông mày, mí mắt, miệng vẽ đè lên tranh;  chân dung ghép (người chơi): ghép từ các nét đã vẽ sẵn trong cd-*-net.webp. Chỗ đặt của cả hai ghi ở cd-*.json.
//   const M = await netMat(canvas, 'chu-thu-dien')
//   M.net('buon')      đổi nét mặt, tên lạ hoặc bỏ trống thì về nét đầu tiên
{
// Mỗi nét: may [dời, xoay] cho mày gần và mày xa (điểm ảnh, độ), mi: mí trên khép 0..1, duoi: mí dưới nhướn, cuoi: khoé miệng, ho: miệng hé
const NET = {
  lo:     { a: [0, 0], b: [0, 0], mi: 0, duoi: 0, cuoi: 0, ho: 0 },
  nghiem: { a: [5.5, 27], b: [5, -27], mi: .2, duoi: .2, cuoi: -.6, ho: 0 },
  buon:   { a: [-1, -9], b: [-1, 9], mi: .6, duoi: 0, cuoi: -.9, ho: 0 },
  hien:   { a: [-4, 10], b: [-3, -9], mi: .3, duoi: .85, cuoi: 1.3, ho: 0 },
  ngac:   { a: [-11, 4], b: [-9, -4], mi: -.2, duoi: 0, cuoi: 0, ho: .8 },
};
const tron = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// Chân dung ghép: m là mắt và mày (tên nét trong tấm nét mặt), g là miệng, ho: miệng hé
const NET_GHEP = {
  thuong: { m: 'thuong', g: 'mim', ho: 0 },
  lo:     { m: 'lo', g: 'xe', ho: 0 },
  buon:   { m: 'lo', g: 'xe', ho: 0 },
  gian:   { m: 'gian', g: 'xe', ho: 0 },
  quyet:  { m: 'quyet', g: 'mim', ho: 0 },
  hien:   { m: 'thuong', g: 'cuoi', ho: 0 },
  ngac:   { m: 'ngac', g: 'xe', ho: .5 },
};
const anh = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };

async function veGhep(cv, ten, goc, D) {
  const [nen, tam] = await Promise.all([anh(`${goc}cd-${ten}.webp`), anh(`${goc}cd-${ten}-net.webp`)]), g = cv.getContext('2d'), [mx, my, mw, mh] = D.mat, [gx, gy, gw, gh] = D.cho_mieng;
  cv.width = nen.width; cv.height = nen.height;
  return ({ m, g: mom, ho }) => {
    const cao = ho ? .35 + ho * .65 : 1; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(nen, 0, 0);
    g.drawImage(tam, D.net.indexOf(m) * mw, 0, mw, mh, mx, my, mw, mh); g.drawImage(nen, gx, gy, gw, gh, gx, gy, gw, gh);
    g.drawImage(tam, D.mieng.indexOf(ho ? 'ha' : mom) * gw, 2 * mh, gw, gh, gx, gy + (1 - cao) * gh * .3, gw, gh * cao);
  };
}

async function veDe(cv, ten, goc, B) {
  const [nen, may] = await Promise.all([anh(`${goc}cd-${ten}.webp`), anh(`${goc}cd-${ten}-may.webp`)]); cv.width = nen.width; cv.height = nen.height; const g = cv.getContext('2d'), NAU = '#24140f';
  const cong = ([a, b, c, d], tiep) => { if (!tiep) g.moveTo(...a); g.bezierCurveTo(...b, ...c, ...d); }, nguoc = ([a, b, c, d]) => [d, c, b, a];
  function mat(i, k, d) { // khép mí trên tới k, nhướn mí dưới d
    const tren = B.mi[i], day = B.day[i], da = B.da[i];
    if (d > .02) { const m = day.map((p, j) => tron(p, tren[j], j % 3 ? d * .3 : 0)); g.fillStyle = da; g.beginPath(); cong(day.map(([x, y], j) => [x, y + (j % 3 ? 2.4 : 0)])); cong(nguoc(m), true); g.lineTo(...day[0]); g.fill(); g.strokeStyle = '#7a4a34'; g.lineWidth = 1; g.beginPath(); cong(m); g.stroke(); }
    if (k <= .02) return; const m = tren.map((p, j) => tron(p, day[j], j % 3 ? k * .97 : k * .15)); g.fillStyle = da; g.beginPath(); cong(tren.map(([x, y], j) => [x, y - (j % 3 ? 3 : .6)])); g.lineTo(...m[3]); cong(nguoc(m), true); g.closePath(); g.fill();
    g.strokeStyle = NAU; g.lineCap = 'round'; g.lineWidth = 2.5; g.beginPath(); cong(m); g.stroke(); g.lineWidth = .9; g.globalAlpha = .5; g.beginPath(); cong(tren.map(([x, y], j) => [x + (j ? 0 : 4), y - (j % 3 ? 1 : -1)])); g.stroke(); g.globalAlpha = 1;
  }
  // Tranh nền đã xoá miệng nên lúc nào cũng vẽ: h là độ há, c là khoé miệng (âm thì trễ xuống, dương thì nhếch lên)
  function mieng(h, c) {
    const [a, b, d, e] = B.mieng, [mx, my, r] = B.moi, W = e[0] - a[0], X = (a[0] + e[0]) / 2, dy = -c * W * .055, giua = c * W * .07; g.lineCap = 'round'; g.strokeStyle = NAU;
    const tren = [[a[0], a[1] + dy], [b[0], b[1] + giua], [d[0], d[1] + giua], [e[0], e[1] + dy]];
    if (h >= .03) {
      const u = W * .33, y = (b[1] + d[1]) / 2 + 1 + giua, sau = 2 + h * W * .3, mom = () => { g.beginPath(); g.moveTo(X - u, y); g.bezierCurveTo(X - u * .7, y + sau * 1.25, X + u * .7, y + sau * 1.25, X + u, y); g.quadraticCurveTo(X, y - 2, X - u, y); g.closePath(); };
      mom(); g.fillStyle = '#4a1c1c'; g.fill(); g.save(); g.clip(); g.fillStyle = '#f0e6d8'; g.fillRect(X - u, y - 3, u * 2, 5); g.fillStyle = '#b8605a'; g.beginPath(); g.ellipse(X, y + sau, u * .6, sau * .35, 0, 0, 7); g.fill(); g.restore(); mom(); g.lineWidth = 1.5; g.stroke();
    }
    g.lineWidth = 1.9; g.beginPath(); if (h < .25) cong(tren); else { g.moveTo(...tren[0]); g.lineTo(X - W * .33, b[1] + 1 + giua); g.moveTo(X + W * .33, d[1] + 1 + giua); g.lineTo(...tren[3]); } g.stroke();
    if (h < .55) { g.globalAlpha = 1 - h * 1.8; g.strokeStyle = '#8a5a44'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(mx - r, my + h * 6); g.quadraticCurveTo(mx, my + 1.5 + h * 7, mx + r, my + h * 6); g.stroke(); g.globalAlpha = 1; }
  }
  return q => {
    const k = Math.max(0, q.mi) * B.he_mi; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(nen, 0, 0); g.save(); g.beginPath(); g.rect(...B.mat); g.clip();
    for (const i of [0, 1]) mat(i, k, q.duoi); mieng(q.ho, q.cuoi);
    const cau = Math.min(1, Math.max(0, (q.a[1] - 6) / 18)), [sx, nx, ny, nw, nh] = B.nep; if (cau) { g.globalAlpha = cau; g.drawImage(may, sx, 0, nw, nh, nx, ny, nw, nh); g.globalAlpha = 1; } // nếp giữa trán chỉ hiện khi cau mày
    B.may.forEach(([sx, X, Y, W, H, px, py], i) => { const n = i ? 'b' : 'a', d = q[n][0] + B.lech[n][0], r = q[n][1] + B.lech[n][1]; g.save(); g.translate(px, py + d); g.rotate(r * Math.PI / 180); g.drawImage(may, sx, 0, W, H, X - px, Y - py, W, H); g.restore(); }); g.restore();
  };
}

window.netMat = async (cv, ten, goc = '') => {
  const D = await fetch(`${goc}cd-${ten}.json`).then(r => r.json()), NT = D.may ? NET : NET_GHEP, dau = Object.values(NT)[0], ve = await (D.may ? veDe : veGhep)(cv, ten, goc, D);
  let nay = dau; ve(nay);
  return { cac: Object.keys(NT), net(n) { const m = NT[n] || dau; if (m !== nay) ve(nay = m); } };
};
}
