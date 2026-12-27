// Luật bay ba mức cao trên trang map (Khang duyệt 27/12): càng cao càng tốn linh lực, hết thì tự đáp xuống chỗ trống gần nhất. Phần hình ở phi-hanh/ (chép từ nhan-vat/), file này nối vào map.
//   thấp: qua ruộng, suối    vừa: qua thêm cây, mái nhà, bờ đá    cao: nhìn xa hơn, mở từ Kim Đan (bảng Thử có nút mở để thử)
// di.js gọi: BayCao.chan(x, y) thay cho S.chan khi người đi; BayCao.keo(dt) -> true khi đang tự lướt tới chỗ đáp; BayCao.buoc(dt); BayCao.vaoCanh(S). canh.js đọc BayCao.tren: người đang ở trên cây, mái nhà
window.BayCao = (() => {
  const { ng } = Chung, O8 = 8, $ = id => document.getElementById(id), HAO = [1, 2, 4]; // HAO: linh lực mất mỗi giây ở từng mức, đầy là 100
  let S, luoi, linhCu = 100, can = false, moCao = false, dich = null, dangDap = false, nhac = false; // can: đã cạn, chờ hồi; dich: { x, y, xong } chỗ đang lướt tới
  const bao = (s, lau) => window.NutMap?.bao(s, lau), dangBay = () => window.Bay?.pha === 'bay', vua = () => Bay.muc >= 1 && Bay.leo > .6;

  // ---- lưới ô 8 điểm của khu: 1 chặn, 2 suối (bay thấp qua được), 4 đi bộ tới được
  function dung() {
    const L = S.L, w = L.o[0].length, h = L.o.length, o = new Uint8Array(w * h), [x0, y0, x1, y1] = S.gioiHan, X = i => i * O8 + 4;
    for (let j = 0; j < h; j++) for (let i = 0, r = L.o[j]; i < w; i++) if (r[i] === '#' || r[i - 1] === '#' || r[i + 1] === '#' || X(i) < x0 || X(i) > x1 || X(j) < y0 || X(j) > y1) o[j * w + i] = 1;
    for (const [a, b, c, d, tron] of L.va) { const rx = c + 13, ry = d + 6; for (let j = Math.max(0, Math.floor((b - ry) / O8)); j <= Math.min(h - 1, (b + ry) / O8); j++) for (let i = Math.max(0, Math.floor((a - rx) / O8)); i <= Math.min(w - 1, (a + rx) / O8); i++) if (!tron || ((X(i) - a) / rx) ** 2 + ((X(j) - b) / ry) ** 2 < 1) o[j * w + i] = 1; }
    if (L.song) { // lòng suối và hai bờ sát nước; chỗ thác cao thì vẫn chặn, phải lên mức vừa
      const r = L.rong + 50, cao = (L.thac || []).filter(t => t[4] > 60);
      for (const [a, b] of L.song) for (let j = Math.max(0, Math.floor((b - r * .52) / O8)); j <= Math.min(h - 1, (b + r * .52) / O8); j++) for (let i = Math.max(0, Math.floor((a - r) / O8)); i <= Math.min(w - 1, (a + r) / O8); i++) if (((X(i) - a) / r) ** 2 + ((X(j) - b) / (r * .52)) ** 2 < 1) o[j * w + i] |= 2;
      for (const [a, b, c, d, e] of cao) for (let j = Math.floor((Math.min(b, d) - 20) / O8); j <= Math.min(h - 1, (Math.max(b, d) + e + 20) / O8); j++) for (let i = Math.floor((a - 40) / O8); i <= Math.min(w - 1, (c + 40) / O8); i++) o[j * w + i] &= ~2;
    }
    const cho = [Math.floor(S.batDau[1] / O8) * w + Math.floor(S.batDau[0] / O8)]; o[cho[0]] |= 4; for (const c of cho) for (const m of [c - 1, c + 1, c - w, c + w]) if (m >= 0 && m < o.length && !(o[m] & 5)) { o[m] |= 4; cho.push(m); }
    for (const { o: [a, b, c, d] } of S.cua || []) for (let j = Math.max(0, Math.floor(b / O8) - 2); j <= Math.min(h - 1, d / O8 + 2); j++) for (let i = Math.max(0, Math.floor(a / O8) - 2); i <= Math.min(w - 1, c / O8 + 2); i++) o[j * w + i] &= ~4; // không đáp vào lối ra
    luoi = { w, h, o };
  }
  const o = (x, y) => luoi.o[Math.floor(y / O8) * luoi.w + Math.floor(x / O8)] ?? 1, ngoai = (x, y) => { const [a, b, c, d] = S.gioiHan; return x < a || y < b || x > c || y > d; };
  const chanThap = (x, y) => ngoai(x, y) || (S.chan(x, y) && !(o(x, y) & 2));
  function ganNhat(duoc) { // ô gần nhất đứng được, cả bốn ô quanh nó cũng phải đứng được
    const { w, h } = luoi, a = ng.x, b = ng.y; let tot = null, gn = 1e9;
    for (let j = 1; j < h - 1; j++) { const y = j * O8 + 4, dy = (y - b) / .82; if (Math.abs(dy) >= gn) continue; for (let i = 1; i < w - 1; i++) { const x = i * O8 + 4, d = Math.hypot(x - a, dy); if (d < gn && duoc(j * w + i, x, y) && duoc(j * w + i - 1, x - O8, y) && duoc(j * w + i + 1, x + O8, y) && duoc((j - 1) * w + i, x, y - O8) && duoc((j + 1) * w + i, x, y + O8)) { gn = d; tot = { x, y }; } } }
    return tot;
  }
  const dapDuoc = (i, x, y) => (luoi.o[i] & 4) && !S.chan(x, y), thapDuoc = (i, x, y) => !chanThap(x, y);

  function dap() { // đáp xuống: đang ở trên nhà, cây, suối thì lướt tới chỗ trống rồi mới hạ
    if (!dangBay() || dangDap) return; dangDap = true; window.NutMap?.dung();
    const tai = o(ng.x, ng.y) & 4 && !S.chan(ng.x, ng.y), q = tai ? null : ganNhat(dapDuoc); if (q) dich = { ...q, xong: thu }; else thu();
  }
  let thu = () => {}, goi = async () => {};
  addEventListener('DOMContentLoaded', () => { // bay.js đã gắn nút xong, ở đây bọc thêm luật
    const cu = Bay.batTat, xuong = $('bayxuong').onclick; thu = cu;
    goi = async () => {
      if (dangBay()) return dap(); if (Bay.pha !== 'dat') return;
      if (S.camBay) return bao(`${S.ten}: phải đi bộ`); if (can) return bao(`Linh lực còn ít, hồi tới một phần năm mới bay lại được`, 2600);
      luoi || dung(); nhac = false; await cu(); Bay.mucMax(moCao ? 2 : 1);
    };
    Bay.batTat = $('bay').onclick = $('dapxuong').onclick = goi;
    $('bayxuong').onclick = () => { if (dich || dangDap) return; if (Bay.muc === 1 && chanThap(ng.x, ng.y)) { const q = ganNhat(thapDuoc); if (q) { dich = { ...q, xong: xuong }; return; } } xuong(); };
    $('mocao').onclick = () => { moCao = !moCao; $('mocao').setAttribute('aria-pressed', moCao); Bay.mucMax(moCao ? 2 : 1); };
  });
  return {
    get tren() { return !!window.Bay && Bay.pha !== 'dat' && Bay.leo > .5; }, get can() { return can; }, get dangDap() { return dangDap; },
    chan: (x, y) => !dangBay() || !luoi ? S.chan(x, y) : vua() ? ngoai(x, y) : chanThap(x, y),
    vaoCanh(m) { S = m; luoi = null; dich = null; dangDap = false; if (window.Bay && Bay.pha !== 'dat') { if (m.camBay) bao(`${m.ten}: phải đi bộ`); else dung(); } },
    keo(dt) { // true: đang tự lướt hoặc đang hạ, chưa nhận cần đi
      if (!dich) return dangDap; const dx = dich.x - ng.x, dy = (dich.y - ng.y) / .82, d = Math.hypot(dx, dy), b = 365 * dt;
      if (d <= b || !dangBay()) { if (dangBay()) { ng.x = dich.x; ng.y = dich.y; } const f = dich.xong; dich = null; ng.chay = false; f(); return true; }
      ng.x += dx / d * b; ng.y += dy / d * b * .82; ng.chay = true; if (Math.abs(dx) > Math.abs(dy)) { ng.h = 'ngang'; ng.lat = dx < 0; } else { ng.h = dy > 0 ? 'xuong' : 'len'; ng.lat = false; } return true;
    },
    buoc(dt) {
      const n = window.Chieu?.n, bay = dangBay(); $('nut-bay').hidden = !bay; if (Bay.pha === 'dat') dangDap = false; if (!n) return;
      if (Bay.pha !== 'dat') { // Chieu.buoc vừa hồi cho người; đang bay thì không hồi mà trừ theo độ cao
        const l = Math.min(1.999, Bay.leo), i = Math.floor(l); n.linh = Math.max(0, linhCu - (bay ? HAO[i] + (HAO[i + 1] - HAO[i]) * (l - i) : 0) * dt);
        if (bay && n.linh < 20 && !nhac) { nhac = true; bao('Linh lực sắp hết'); } if (bay && n.linh <= 0 && !dangDap) { can = true; bao('Hết linh lực, đang đáp xuống', 2600); dich = null; dap(); }
      } else if (can && n.linh >= 20) { can = false; bao('Linh lực đã đủ, bay lại được'); }
      linhCu = n.linh;
    },
  };
})();
