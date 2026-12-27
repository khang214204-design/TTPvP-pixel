// Lúc đi trên map: cảnh, người chơi, cần, đủ nút, mini map, tự đi tới chỗ của nhiệm vụ. Phần nút và mini map để ghép vào trang đi thử; cảnh ở đây là một tấm phẳng của Thanh Hà thành.
window.DiMap = ({ khung, khu, coDich, moNhiemVu, moBanDo }) => { // coDich(): { ten, buoc, dich: [tên, x, y], gan: true nếu đích là người } của việc đang theo dõi
  const tao = (t, cha, them = {}) => { const e = document.createElement(t); Object.assign(e, them); cha.append(e); return e; }, it = matchMedia('(prefers-reduced-motion:reduce)').matches, C = khu.canh;
  const goc = document.getElementById('di-map'), man = goc.querySelector('.canh'), g = man.getContext('2d', { alpha: false }), $ = s => goc.querySelector(s), HINH = {};
  const ng = { x: khu.batDau[0], y: khu.batDau[1], h: 'xuong', lat: false, t: 0, chay: false, goc: Math.PI / 2, mau: 78, linh: 90, suc: 3, lot: 0, do: false, thuoc: 3 }, can = { id: null, x: 0, y: 0 }, phim = new Set(), BONG = []; // BONG: bóng mờ lúc né
  let VW = 1, VH = 1, k = 1, cx = 0, cy = 0, cu = 0, tg = 0, bat = false, duong = [], gan = null, hen = 0, mini;
  const chan = (x, y) => (khu.luoi[Math.floor((y - C.y) / khu.o)]?.[Math.floor((x - C.x) / khu.o)] ?? '#') === '#';

  // ---- nút: [mã, cách mép phải, cách đáy, cỡ, màu viền, hình, tên, phím]
  const NUT = [['danh', 80, 72, 88, '#f0c060', 'danh', 'Đánh', 'J'], ['ne', 172, 78, 60, '#7cc4f4', 'ne', 'Né', 'Cách'], ['do', 129, 150, 60, '#8ee0c0', 'do', 'Đỡ', 'K'], ['c1', 238, 72, 52, '#8fa2d8', 'nguyet', 'Chiêu một', 'Q'], ['c2', 225, 134, 52, '#8fa2d8', 'quang', 'Chiêu hai', 'E'], ['c3', 190, 186, 52, '#8fa2d8', 'phong', 'Chiêu ba', 'R'], ['tuyet', 126, 223, 56, '#ff9a5c', 'tuyet', 'Tuyệt chiêu', 'F'], ['thuoc', 304, 68, 53, '#e88a7a', 'dan', 'Uống thuốc trị thương', '1']], nut = {};
  for (const [ma, x, y, d, m, h, ten, p] of NUT) { const b = tao('button', goc, { className: 'nn', title: ten }); b.style.cssText = `--x:${x};--y:${y};--d:${d};--m:${m}`; b.setAttribute('aria-label', ten); tao('img', b, { src: `icon/${h}.webp`, alt: '', draggable: false }); b.cho = tao('i', b, { className: 'cho' }); tao('kbd', b, { textContent: p }); b.id = 'n-' + ma; nut[ma] = b; b.ten = ten; }
  const suc = tao('span', nut.ne, { className: 'suc' }); for (let i = 0; i < 3; i++) tao('i', suc); const soThuoc = tao('em', nut.thuoc);
  const HOI = { c1: 4, c2: 7, c3: 9, tuyet: 20, thuoc: 6 }, con = {};
  function bao(s, lau = 1500) { const b = $('#bao'); b.textContent = s; b.classList.add('hien'); clearTimeout(hen); hen = setTimeout(() => b.classList.remove('hien'), lau); }
  function bam(ma) {
    if (!bat) return; if (HOI[ma] && con[ma] > 0) return; if (ma !== 'thuoc') dungTuDi();
    if (ma === 'ne') { if (ng.suc < 1 || ng.lot > 0) return; ng.suc--; ng.lot = .2; } else if (ma === 'do') { ng.do = true; nut.do.classList.add('giu'); }
    else if (ma === 'thuoc') { if (!ng.thuoc) return; if (ng.mau >= 100) return bao('Máu đang đầy'); ng.thuoc--; ng.mau = Math.min(100, ng.mau + 22); con.thuoc = HOI.thuoc; bao('Uống thuốc trị thương, hồi máu'); }
    else { if (HOI[ma]) { con[ma] = HOI[ma]; ng.linh = Math.max(10, ng.linh - 12); } bao(nut[ma].ten); }
    ghi();
  }
  const thaDo = () => { ng.do = false; nut.do.classList.remove('giu'); };
  for (const ma in nut) { const b = nut[ma]; b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); b.classList.add('giu'); try { b.setPointerCapture(e.pointerId); } catch { /* con trỏ giả lập */ } bam(ma); }; b.onpointerup = b.onpointercancel = () => { b.classList.remove('giu'); if (ma === 'do') thaDo(); }; b.onclick = e => { if (e.detail === 0) { bam(ma); if (ma === 'do') thaDo(); } }; b.oncontextmenu = e => e.preventDefault(); }
  function ghi() { $('.thanh.mau i').style.setProperty('--p', ng.mau + '%'); $('.thanh.linh i').style.setProperty('--p', ng.linh + '%'); soThuoc.textContent = ng.thuoc; [...suc.children].forEach((e, i) => e.classList.toggle('day', i < Math.floor(ng.suc))); }

  // ---- đường tự đi: tìm trên lưới, rồi bỏ các điểm thừa
  // Loang một lần từ chỗ đứng, rồi hỏi được đường tới nhiều chỗ: toi(x, y) trả về các điểm rẽ và chỗ gần nhất đi tới được.
  function loang() {
    const S = khu.o, n = khu.luoi[0].length, m = khu.luoi.length, truoc = new Int32Array(n * m).fill(-2), w = i => [C.x + (i % n) * S + S / 2, C.y + Math.floor(i / n) * S + S / 2], trong = i => khu.luoi[Math.floor(i / n)][i % n] !== '#', dau = Math.floor((ng.y - C.y) / S) * n + Math.floor((ng.x - C.x) / S), hang = [dau]; truoc[dau] = -1;
    for (const i of hang) { const x = i % n; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const k = i + a + b * n; if (x + a < 0 || x + a >= n || k < 0 || k >= n * m || truoc[k] !== -2 || !trong(k) || (a && b && !(trong(i + a) && trong(i + b * n)))) continue; truoc[k] = i; hang.push(k); } }
    const thong = (a, b) => { const l = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let i = 1; i <= l; i++) { const x = a[0] + (b[0] - a[0]) * i / l, y = a[1] + (b[1] - a[1]) * i / l; if (chan(x, y) || chan(x + 8, y) || chan(x - 8, y)) return false; } return true; };
    return (dx, dy) => { let tot = dau, g = 1e9; for (const i of hang) { const [x, y] = w(i), d = Math.hypot(x - dx, (y - dy) * 1.3); if (d < g) { g = d; tot = i; } } const d = []; for (let i = tot; i >= 0; i = truoc[i]) d.unshift(w(i)); d[0] = [ng.x, ng.y]; const r = []; for (let i = 0; i < d.length - 1;) { let k = d.length - 1; while (k > i + 1 && !thong(d[i], d[k])) k--; r.push(d[k]); i = k; } return r; };
  }
  const dungTuDi = () => { if (duong.length) { duong = []; theoDoi(); } };
  function tuDi() { // với người thì dừng ở bên cạnh hoặc phía trước, không đứng khuất sau lưng họ
    const { dich: [, x, y], gan } = coDich(), dai = d => d.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - d[i - 1][0], p[1] - d[i - 1][1]) : Math.hypot(p[0] - ng.x, p[1] - ng.y)), 0), toi = loang(), cho = gan ? [[-66, -20], [66, -20], [-46, 34], [46, 34], [0, 44]].map(([a, b]) => toi(x + a, y + b)).filter(d => d.length && Math.hypot(d.at(-1)[0] - x, d.at(-1)[1] - y) < 90).sort((a, b) => dai(a) - dai(b))[0] : null;
    duong = cho || toi(x, y); theoDoi();
  }
  function theoDoi() { const d = coDich(), t = $('#theo'), toi = Math.hypot(ng.x - d.dich[1], (ng.y - d.dich[2]) * 1.4) < (d.tam || 120); [d.ten, d.buoc, duong.length ? 'Đang tự đi, đẩy cần để dừng' : toi ? 'Đã tới nơi' : 'Chạm để tự đi tới'].forEach((c, i) => { if (t.children[i].textContent !== c) t.children[i].textContent = c; }); }

  // ---- mỗi khung hình
  function doCo() {
    const d = Math.min(devicePixelRatio || 1, 3), s = Math.max(.85, Math.min(1.45, ngang.h / 400, ngang.w / 700)); goc.style.setProperty('--s', s.toFixed(3)); k = Math.max(1, Math.round(ngang.h * d / 700 * 2) / 2); VW = Math.ceil(ngang.w * d / k); VH = Math.ceil(ngang.h * d / k); if (VW > C.w) { k = ngang.w * d / C.w; VW = C.w; VH = Math.ceil(ngang.h * d / k); } man.width = VW; man.height = VH; man.style.imageRendering = k % 1 ? 'auto' : 'pixelated'; theoMay(1);
  }
  function theoMay(m) { const x = Math.max(C.x, Math.min(C.x + C.w - VW, ng.x - VW / 2)), y = Math.max(C.y, Math.min(C.y + C.h - VH, ng.y - 40 - VH / 2)); cx += (x - cx) * m; cy += (y - cy) * m; }
  function buoc(dt) {
    tg += dt; let x = can.x + phim.has('p') - phim.has('t'), y = can.y + phim.has('x') - phim.has('l'); if (Math.hypot(x, y) > .15) dungTuDi();
    else if (duong.length) { const [a, b] = duong[0]; x = a - ng.x; y = (b - ng.y) / .82; if (Math.hypot(x, y) < 6) { duong.shift(); if (!duong.length) { x = y = 0; const d = coDich().dich; quay(d[1] - ng.x, d[2] - ng.y); theoDoi(); } } }
    const d = Math.hypot(x, y); ng.chay = d > .15 && !ng.do; let v = 215 * (duong.length ? 1 : Math.min(1, d)) * dt; ng.lot = Math.max(0, ng.lot - dt);
    if (ng.lot > 0) { if (d < .15) { x = Math.cos(ng.goc); y = Math.sin(ng.goc); } v = 780 * dt; if (!it) BONG.push({ x: ng.x, y: ng.y, t: 0 }); ng.chay = true; }
    if (ng.chay) { const e = Math.hypot(x, y); x /= e; y /= e; quay(x, y); const a = ng.x + x * v, b = ng.y + y * v * .82, on = (p, q) => !chan(p, q); if (on(a, b)) { ng.x = a; ng.y = b; } else if (on(a, ng.y) && Math.abs(x) > .2) ng.x = a; else if (on(ng.x, b) && Math.abs(y) > .2) ng.y = b; else for (const s of [1, -1]) if (on(ng.x + y * s * v + x, ng.y - x * s * v * .82)) { ng.x += y * s * v * .7; ng.y -= x * s * v * .57; break; } /* vướng thì trượt sang bên */ ng.t += dt * 12; } else ng.t += dt * 6;
    ng.suc = Math.min(3, ng.suc + dt * .45); ng.linh = Math.min(100, ng.linh + dt * 3); for (const m in con) if (con[m] > 0) { con[m] = Math.max(0, con[m] - dt); nut[m].cho.style.setProperty('--p', con[m] / HOI[m] * 360 + 'deg'); } for (const b of BONG) b.t += dt; while (BONG[0]?.t > .28) BONG.shift();
    theoMay(Math.min(1, dt * 7)); const ten = coDich().dich[0], m = khu.nguoi.map(q => [Math.hypot(q[1] - ng.x, (q[2] - ng.y) * 1.4) - (q[0] === ten ? 50 : 0), q]).sort((a, b) => a[0] - b[0])[0], q = m[0] < 120 && !duong.length ? m[1] : null, n = $('#noi-chuyen'); if (q !== gan) { gan = q; n.hidden = !q; if (q) n.lastElementChild.textContent = q[0]; }
    if (gan) { // trên đầu người đó; người đó sát mép trên thì nằm dưới chân cả hai để không che mặt
      const px = (gan[1] - cx) / VW * ngang.w, Y = y => (y - cy) / VH * ngang.h, r = n.offsetWidth / 2, dau = Y(gan[2] - 116), duoi = dau < 100; n.style.left = (duoi ? Math.min(px, nut.c1.offsetLeft - r - 8) : Math.max($('#goc-trai').offsetWidth + 22 + r, px)) + 'px'; n.style.top = (duoi ? Y(Math.max(gan[2], ng.y) + 16) + n.offsetHeight : dau) + 'px';
    }
  }
  function quay(x, y) { ng.goc = Math.atan2(y, x); if (Math.abs(x) > Math.abs(y) * .9) { ng.h = 'ngang'; ng.lat = x < 0; } else { ng.h = y > 0 ? 'xuong' : 'len'; ng.lat = false; } }
  // Người vẽ vào tấm nhỏ, xoá những điểm bị vật đứng trước che. Bị che gần hết thì để lại bóng mờ cho người chơi còn thấy mình.
  const tam = Object.assign(document.createElement('canvas'), { width: 208, height: 176 }), tn = tam.getContext('2d', { willReadFrequently: true }); let ma = 0; // ma: độ rõ của bóng mờ
  function veNguoi(x, y, chinh) {
    const [h, n] = ng.chay ? [6, 8] : [0, 6]; x = Math.round(x); y = Math.round(y); tn.setTransform(1, 0, 0, 1, 0, 0); tn.clearRect(0, 0, 208, 176);
    if (chinh) { tn.fillStyle = '#2a244066'; tn.beginPath(); tn.ellipse(101, 144, 24, 8, 0, 0, 7); tn.fill(); tn.strokeStyle = '#8ee0c0'; tn.lineWidth = 2; tn.beginPath(); tn.ellipse(104, 144, 27, 11, 0, 0, 7); tn.stroke(); }
    tn.translate(104, 0); if (ng.lat) tn.scale(-1, 1); tn.drawImage(HINH.nguoi, (it ? 0 : Math.floor(ng.t) % n) * 208, (h + { xuong: 0, ngang: 1, len: 2 }[ng.h]) * 176, 208, 176, -104, 0, 208, 176);
    const im = tn.getImageData(40, 24, 128, 136), p = im.data, chan = y - C.y; let che = 0, ca = 0; // hàng chân của người so với hàng chân của vật
    for (let b = 0; b < 136; b++) { const Y = y - 120 + b - C.y; if (Y < 0 || Y >= C.h) continue; for (let a = 0; a < 128; a++) { const k = (b * 128 + a) * 4 + 3; if (!p[k]) continue; ca++; const X = x - 64 + a - C.x; if (X >= 0 && X < C.w && HINH.sau[Y * C.w + X] > chan) { che++; p[k] = p[k] * ma; } } }
    if (chinh) ma += ((che > ca * .55 ? .42 : 0) - ma) * .12; tn.putImageData(im, 40, 24); g.drawImage(tam, x - 104, y - 144);
  }
  function ve() {
    const ox = Math.round(cx), oy = Math.round(cy); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(HINH.canh, ox - C.x, oy - C.y, VW, VH, 0, 0, VW, VH); g.translate(-ox, -oy); const d = coDich().dich, p = it ? 0 : Math.sin(tg * 3.4) * 4;
    if (duong.length) { g.fillStyle = '#ffe28a'; let a = [ng.x, ng.y], le = 26 - (it ? 0 : tg * 60 % 26); for (const b of duong) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; le < l; le += 26) { const x = a[0] + (b[0] - a[0]) * le / l, y = a[1] + (b[1] - a[1]) * le / l; g.globalAlpha = .85; g.beginPath(); g.ellipse(x, y, 5, 3, 0, 0, 7); g.fill(); } le -= l; a = b; } g.globalAlpha = 1; }
    for (const b of BONG) { g.globalAlpha = .3 * (1 - b.t / .28); veNguoi(b.x, b.y); } g.globalAlpha = 1; veNguoi(ng.x, ng.y, true);
    if (ng.do) { g.strokeStyle = '#8ee0c0'; g.lineWidth = 5; g.globalAlpha = .9; g.beginPath(); g.ellipse(ng.x, ng.y - 46, 46, 54, 0, ng.goc - 1, ng.goc + 1); g.stroke(); g.globalAlpha = 1; }
    if (!gan || gan[1] !== d[1]) { const x = d[1], y = d[2] - 136 + p; g.fillStyle = '#ff6a48'; g.strokeStyle = '#fff0cc'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 17); g.lineTo(x - 12, y); g.lineTo(x, y - 17); g.lineTo(x + 12, y); g.closePath(); g.fill(); g.stroke(); }
    mini.ve({ x: ng.x, y: ng.y, goc: ng.goc, nguoi: khu.nguoi, cong: khu.cong, dich: d.slice(1), duong, t: tg });
  }
  function vong(t) { if (!bat) return; requestAnimationFrame(vong); const dt = Math.min(.05, (t - cu) / 1000 || 0); cu = t; if (document.hidden) return; const s = Math.floor(ng.suc); buoc(dt); if (s !== Math.floor(ng.suc)) ghi(); if (Math.floor(tg * 4) !== Math.floor((tg - dt) * 4)) { $('.thanh.linh i').style.setProperty('--p', ng.linh + '%'); theoDoi(); } ve(); }

  // ---- cần và phím
  const nam = $('#can i'), cam = e => { const [x, y] = ngang.diem(e), r = $('#can').offsetWidth / 2, ox = can.goc[0], oy = can.goc[1]; let a = (x - ox) / (r * .8), b = (y - oy) / (r * .8); const d = Math.max(1, Math.hypot(a, b)); can.x = a / d; can.y = b / d; nam.style.transform = `translate(${can.x * r * .7}px,${can.y * r * .7}px)`; };
  const thaCan = e => { if (e && e.pointerId !== can.id) return; can.id = null; can.x = can.y = 0; nam.style.transform = ''; const c = $('#can'); c.style.left = c.style.bottom = c.style.top = ''; };
  man.onpointerdown = e => { if (can.id !== null) return; const [x, y] = ngang.diem(e), c = $('#can'), r = c.offsetWidth / 2; if (x > ngang.w * .55) return; can.id = e.pointerId; can.goc = [x, y]; c.style.left = x - r + 'px'; c.style.top = y - r + 'px'; c.style.bottom = 'auto'; try { man.setPointerCapture(e.pointerId); } catch { /* con trỏ giả lập */ } };
  man.onpointermove = e => { if (e.pointerId === can.id) cam(e); }; man.onpointerup = man.onpointercancel = thaCan;
  const DI = { ArrowUp: 'l', KeyW: 'l', ArrowDown: 'x', KeyS: 'x', ArrowLeft: 't', KeyA: 't', ArrowRight: 'p', KeyD: 'p' }, BAM = { KeyJ: 'danh', Space: 'ne', KeyK: 'do', KeyQ: 'c1', KeyE: 'c2', KeyR: 'c3', KeyF: 'tuyet', Digit1: 'thuoc' };
  addEventListener('keydown', e => { if (!bat) return; if (DI[e.code]) { phim.add(DI[e.code]); e.preventDefault(); } else if (BAM[e.code] && !e.repeat) { e.preventDefault(); bam(BAM[e.code]); } else if (e.code === 'KeyT' && gan) noi(); else if (e.code === 'KeyL') moNhiemVu(); else if (e.code === 'KeyM') { e.stopImmediatePropagation(); moBanDo(); } });
  addEventListener('keyup', e => { phim.delete(DI[e.code]); if (e.code === 'KeyK') thaDo(); }); addEventListener('blur', () => { phim.clear(); thaCan(); thaDo(); });
  const noi = () => bao(`Mở màn Hội thoại với ${gan[0]}`); $('#noi-chuyen').onclick = noi; $('#theo').onclick = () => { if (duong.length) dungTuDi(); else tuDi(); }; $('#mini').onclick = moBanDo; $('#m-viec').onclick = moNhiemVu; $('#m-tui').onclick = () => bao('Mở Túi đồ (màn này làm sau)'); $('#m-nguoi').onclick = () => bao('Mở bảng nhân vật (màn này làm sau)');

  let nap; const anh = s => new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = loi; i.src = `hinh/${s}.webp`; });
  function docSau(i) { const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0); const p = q.getImageData(0, 0, i.width, i.height).data, o = new Uint16Array(i.width * i.height); for (let k = 0; k < o.length; k++) o[k] = p[k * 4] << 4 | p[k * 4 + 1] >> 4; return o; } // chỉ tải cảnh khi cần
  const tai = () => nap ||= Promise.all(['canh-thanh', 'mini-thanh', 'nguoi-di', 'sau-thanh'].map(anh)).then(([a, b, c, d]) => { HINH.canh = a; HINH.sau = docSau(d); HINH.nguoi = c; mini = miniMap($('#mini canvas'), { hinh: b, w: khu.w, h: khu.h }); });
  return { tai, bao, doCo: () => bat && doCo(), ng, get duong() { return duong; }, async mo(di) { await tai(); bat = true; doCo(); ghi(); if (di) tuDi(); else theoDoi(); cu = performance.now(); requestAnimationFrame(vong); }, dong() { bat = false; phim.clear(); thaCan(); thaDo(); } };
};
