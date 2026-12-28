// Nút lúc đi trên map, theo mẫu đã duyệt ở giao-dien/nhiem-vu: máu, việc đang theo dõi, mini map, ba nút bảng, thuốc, nói chuyện, tự đi tới đích qua nhiều khu.
// di.js gọi: NutMap.vaoCanh(S), NutMap.co(), NutMap.huong() mỗi bước (hướng tự đi, null nếu không), NutMap.ve(may, VW, VH, tg, toan) mỗi khung hình.
window.NutMap = (() => {
  { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600&family=Noto+Serif:wght@700&display=swap'; document.head.append(l); }
  const goc = document.createElement('div'), $ = s => goc.querySelector(s), { ng } = Chung, S16 = 16; goc.id = 'di-map';
  goc.innerHTML = `<div id="goc-trai"><img src="icon/anh-dai-dien.webp" alt="Người chơi"><div class="than"><b>Phàm nhân</b><div class="thanh mau" role="img" aria-label="Máu"><i></i></div><div class="thanh linh" role="img" aria-label="Linh lực"><i></i></div></div><p id="vi" hidden></p><button id="mo-thu" aria-expanded="false" aria-controls="nut">Thử</button></div>
    <div id="goc-phai"><div id="cot-viec"><div id="bang-nut"><button id="m-viec" title="Nhiệm vụ (L)"><i><img src="icon/cuon.webp" alt=""></i><span>Nhiệm vụ</span></button><button id="m-tui" title="Túi đồ (B)"><i><img src="icon/tui.webp" alt=""></i><span>Túi đồ</span></button><button id="m-nguoi" title="Nhân vật (N)"><i><img src="icon/nguoi.webp" alt=""></i><span>Nhân vật</span></button><button id="m-phap" title="Công pháp (G)"><i><img src="icon/sach.webp" alt=""></i><span>Công pháp</span></button></div><button id="theo"><b></b><span></span><small></small></button></div><div id="cot-map"><button id="mini" aria-label="Mini map, chạm để xem cả khu" title="Xem cả khu"><canvas></canvas></button><p><b></b><span></span></p></div></div>
    <button class="nn" id="n-thuoc" aria-label="Uống thuốc trị thương" style="--x:40;--y:232;--d:40;--m:#e88a7a"><img src="icon/dan.webp" alt="" draggable="false"><i class="cho"></i><kbd>1</kbd><em></em></button>
    <button id="noi-chuyen" hidden><svg viewBox="0 0 24 24"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg><span></span></button><p id="bao" role="status"></p>`;
  document.getElementById('noi').before(goc);
  // việc đang theo dõi (truyện đã duyệt, docs/cot-truyen); KE: muốn tới khu kia thì qua khu nào trước
  const VIEC_THU = { ten: 'Người mua không lộ mặt', buoc: 'Đem gói bã thuốc đi hỏi trong thành (2/3)', khu: 'thanh', nguoi: 'Chủ tửu quán' }, KE = { lang: { ruong: 'ruong', thanh: 'ruong', hang: 'hang', kiem: 'ruong' }, ruong: { lang: 'lang', thanh: 'thanh', hang: 'lang', kiem: 'thanh' }, thanh: { lang: 'ruong', ruong: 'ruong', hang: 'hang', kiem: 'kiem' }, hang: { lang: 'lang', ruong: 'lang', thanh: 'lang', kiem: 'lang' }, kiem: { lang: 'thanh', ruong: 'thanh', thanh: 'thanh', hang: 'thanh' } };
  const VIEC = () => window.Truyen?.dang ? Truyen.viec() : VIEC_THU; // việc đang theo dõi: { ten, buoc, khu, nguoi: tên người } hoặc { ..., x, y }
  let S, mini, bang = {}, duong = [], tuDi = false, gan = null, hen = 0, henXo = 0, mauRieng = 100, thuoc = 3, hoi = 0, tgCu = 0, cuGhi = '', luoi;
  const mau = { get v() { return window.Chieu?.n?.mau ?? mauRieng; }, set v(x) { if (window.Chieu?.n && 'mau' in Chieu.n) Chieu.n.mau = x; else mauRieng = x; } };
  function bao(s, lau = 1700) { const b = $('#bao'); b.textContent = s; b.classList.add('hien'); clearTimeout(hen); hen = setTimeout(() => b.classList.remove('hien'), lau); }
  function dich() { // đích trong khu đang đứng: người cần gặp, hoặc lối ra dẫn về phía đó
    const V = VIEC(); if (!V.khu) return null; if (S.ma === V.khu) { if (V.x) return { x: V.x, y: V.y, nguoi: false, diem: true }; const q = S.nguoiDung?.find(q => q[1] === V.nguoi) || null; if (q) return { x: q[2], y: q[3], nguoi: true }; }
    const ke = KE[S.ma]?.[V.khu], c = S.cua?.find(c => c.canh === ke); if (!c) return null; const [a, b, x, y] = c.o; return { x: (Math.max(a, S.gioiHan[0]) + Math.min(x, S.gioiHan[2])) / 2, y: (Math.max(b, S.gioiHan[1]) + Math.min(y, S.gioiHan[3])) / 2 };
  }

  // ---- đường tự đi: loang trên lưới 16 điểm, rồi bỏ các điểm thừa
  const chan = (x, y) => { const a = Math.floor(x / S16), b = Math.floor(y / S16), i = b * luoi.w + a; if (a < 0 || b < 0 || a >= luoi.w || b >= luoi.h) return true; return (luoi.o[i] ||= S.chanGoc(a * S16 + 8, b * S16 + 8) ? 2 : 1) === 2; };
  function timDuong([dx, dy], cach) {
    const n = luoi.w, w = i => [i % n * S16 + 8, Math.floor(i / n) * S16 + 8], dau = Math.floor(ng.y / S16) * n + Math.floor(ng.x / S16), truoc = new Int32Array(n * luoi.h).fill(-2), hang = [dau]; truoc[dau] = -1; let tot = dau, gn = 1e9;
    for (const c of hang) { const [x, y] = w(c), d = Math.hypot(x - dx, (y - dy) * 1.5); if (d < gn) { gn = d; tot = c; } if (d < cach) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const p = x + a * S16, q = y + b * S16; if (chan(p, q) || (a && b && (chan(p, y) || chan(x, q)))) continue; const m = c + a + b * n; if (truoc[m] !== -2) continue; truoc[m] = c; hang.push(m); } }
    const d = []; for (let c = tot; c >= 0; c = truoc[c]) d.unshift(w(c)); d[0] = [ng.x, ng.y];
    const thong = (a, b) => { const m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6); for (let i = 1; i <= m; i++) { const x = a[0] + (b[0] - a[0]) * i / m, y = a[1] + (b[1] - a[1]) * i / m; if (S.chanGoc(x, y) || chan(x + 7, y) || chan(x - 7, y)) return false; } return true; }, r = [];
    for (let i = 0; i < d.length - 1;) { let j = Math.min(d.length - 1, i + 60); while (j > i + 1 && !thong(d[i], d[j])) j--; r.push(d[j]); i = j; } return r;
  }
  const dai = d => d.reduce((s, p, i) => s + Math.hypot(p[0] - (i ? d[i - 1][0] : ng.x), p[1] - (i ? d[i - 1][1] : ng.y)), 0);
  function tim() { // với người thì dừng ở bên cạnh hoặc phía trước, không đứng khuất sau lưng họ
    const d = dich(); if (!d) return []; const cho = d.nguoi ? [[-60, 16], [60, 16], [-44, 36], [44, 36], [0, 46]].map(([a, b]) => timDuong([d.x + a, d.y + b], 14)).filter(q => q.length && Math.hypot(q.at(-1)[0] - d.x, q.at(-1)[1] - d.y) < 110).sort((a, b) => dai(a) - dai(b))[0] : null; return cho || timDuong([d.x, d.y], 12);
  }
  const dung = () => { if (tuDi) { tuDi = false; duong = []; theoDoi(); } };
  function theoDoi() { const d = dich(), t = $('#theo').children, toi = d?.nguoi && Math.hypot(ng.x - d.x, (ng.y - d.y) * 1.4) < 120, V = VIEC(), s = tuDi ? 'Đang tự đi, đẩy cần để dừng' : !d ? '' : toi || !d.nguoi && Math.hypot(ng.x - d.x, (ng.y - d.y) * 1.4) < (V.tam || 60) ? 'Đã tới nơi' : 'Chạm để tự đi tới', k = V.ten + V.buoc + s; if (k === cuGhi) return; cuGhi = k; const o = $('#theo'); o.classList.add('xo'); clearTimeout(henXo); if (!tuDi) henXo = setTimeout(() => o.classList.remove('xo'), 5000); t[0].textContent = V.ten; t[1].textContent = V.buoc; t[2].textContent = s; }

  $('#theo').onclick = () => { if (tuDi) return dung(); tuDi = true; duong = tim(); if (!duong.length || dai(duong) < 12) { tuDi = false; duong = []; } theoDoi(); };
  $('#mini').onclick = () => document.getElementById('toan').click();
  $('#m-viec').onclick = () => window.Truyen?.dang ? NhiemVu.mo() : bao('Vào Lịch Luyện ở Màn chính để làm nhiệm vụ'); $('#m-tui').onclick = () => window.NhanVat?.mo('tui'); $('#m-nguoi').onclick = () => window.NhanVat?.mo('trang-bi'); $('#m-phap').onclick = () => window.NhanVat?.mo('cong-phap');
  $('#noi-chuyen').onclick = () => !gan || window.Truyen?.cham(gan) ? 0 : gan.lam && !window.Truyen?.dang ? gan.lam() : gan.dan ? DanCu.noi(gan) : Do.TIEM[gan[0]] ? NhanVat.tiem(gan[0]) : bao(`Lời thoại với ${gan[1]} sẽ ghép vào sau`);
  const uong = () => { if (hoi > 0 || !thuoc) return thuoc ? 'Vừa uống xong, chờ vài giây' : 'Hết thuốc rồi'; const day = window.Chieu?.n?.mauMax || 100; if (mau.v >= day) { bao('Khí huyết đang đầy'); return 'Khí huyết đang đầy'; } thuoc--; mau.v = Math.min(day, mau.v + 22); hoi = 6; bao('Uống thuốc trị thương, hồi khí huyết'); return 'Đã uống, hồi 22 khí huyết'; }; $('#n-thuoc').onclick = uong;
  const thu = document.getElementById('nut'), moThu = v => { thu.hidden = !v; $('#mo-thu').setAttribute('aria-expanded', v); }; $('#mo-thu').onclick = () => moThu(thu.hidden); moThu(false);
  addEventListener('keydown', e => { if (e.repeat || window.Truyen?.dung) return; if (e.code === 'Digit1') uong(); else if (e.code === 'KeyT' && gan) $('#noi-chuyen').click(); else if (e.code === 'KeyL') $('#m-viec').click(); });

  document.getElementById('goiquai').onclick = () => { Chieu.goiQuai(); bao('Quái đã hạ sẽ trở lại khi bạn đi xa chỗ của nó'); };
  // trang thử: đổi cảnh giới để xem thân pháp và khiên mở dần
  const CANH = { pham: 'Phàm nhân', luyen: 'Luyện Khí', truc: 'Trúc Cơ' }, hc = document.createElement('div'); hc.id = 'canh-gioi'; hc.className = 'hang'; hc.setAttribute('role', 'group'); hc.setAttribute('aria-label', 'Cảnh giới');
  for (const [k, t] of Object.entries(CANH)) { const b = document.createElement('button'); b.textContent = t; b.dataset.canh = k; b.onclick = () => { Chieu.doiCanh(k); bao({ pham: 'Phàm nhân: chỉ bước tránh ngắn, chưa có khiên', luyen: 'Luyện Khí tầng 4: thân pháp của phái, Linh Khí Tráo giảm 30%', truc: 'Trúc Cơ: độn thuật xa hơn, Hộ Thể Linh Quang phản đòn' }[k], 3200); }; hc.append(b); }
  thu.querySelector('.hang').after(hc); addEventListener('doicanh', e => { $('.than b').textContent = CANH[e.detail] || 'Luyện Khí'; for (const b of hc.children) b.setAttribute('aria-pressed', b.dataset.canh === e.detail); });

  function ve(may, VW, VH, tg, toan) {
    const dt = Math.min(.1, Math.max(0, tg - tgCu)); tgCu = tg; if (!S) return; if (hoi > 0) { hoi = Math.max(0, hoi - dt); $('#n-thuoc .cho').style.setProperty('--p', hoi / 6 * 360 + 'deg'); }
    $('#n-thuoc em').textContent !== '' + thuoc && ($('#n-thuoc em').textContent = thuoc); $('.thanh.mau i').style.setProperty('--p', Math.round(mau.v / (window.Chieu?.n?.mauMax || 100) * 100) + '%'); $('.thanh.linh i').style.setProperty('--p', Math.round((window.Chieu?.n?.linh ?? 100) / (window.Chieu?.n?.linhMax || 100) * 100) + '%'); const b = Buoi.buoi().ten + ', ' + Buoi.canh(), p = $('#cot-map span'); if (p.textContent !== b) p.textContent = b; if (window.DAN?.[S.ma]) { const t = DanhTieng.xem(S.ma), e = $('#vi'), s = DAN[S.ma].congHien ? `${DanhTieng.cong(S.ma)} cống hiến · ${t.linhThach} linh thạch` : `${t.ten} ${t.ke ? `${t.diem}/${t.ke}` : t.diem} · ${t.linhThach} linh thạch`; if (e.textContent !== s) e.textContent = s; e.hidden = false; } else $('#vi').hidden = true; theoDoi();
    if (tuDi && window.Chieu?.n?.yen < .2) { dung(); bao('Có quái đánh, dừng tự đi'); } // yen: số giây từ lần trúng đòn gần nhất
    const uuTien = q => q[0] < 100 && !!window.Truyen?.can?.(q[1]); // người của việc đang làm được nhường nút
    const q = toan || tuDi ? null : (S.nguoiDung || []).filter(q => !q[4]).concat(window.Truyen?.diem() || [], S.diem || []).map(q => [Math.hypot(q[2] - ng.x, (q[3] - ng.y) * 1.4), q]).sort((a, b) => uuTien(b) - uuTien(a) || a[0] - b[0])[0], r_ = !toan && !tuDi && !(q && uuTien(q)) && !(q?.[0] < 90 && Do.TIEM[q[1][0]]) && window.DanCu?.gan(q?.[0] ?? 1e9), g = window.DanCu?.dangNoi() || window.Truyen?.dung || window.Truyen?.dangChay || window.Truyen?.dangDau ? null : r_ || (q?.[0] < 120 ? q[1] : null), n = $('#noi-chuyen'); if (g !== gan) { gan = g; n.hidden = !g; if (g) n.lastElementChild.textContent = g[1]; n.classList.toggle('vat', !!g?.vat); } else if (g?.vat && n.lastElementChild.textContent !== g[1]) n.lastElementChild.textContent = g[1];
    if (gan) { const px = (gan[2] - may.x) * may.z / VW * ngang.w, Y = y => (y - may.y) * may.z / VH * ngang.h, r = n.offsetWidth / 2, dau = Y(gan[3] - 116), duoi = dau < 100; n.style.left = (duoi ? px : Math.max($('#goc-trai').offsetWidth + 22 + r, px)) + 'px'; n.style.top = (duoi ? Y(Math.max(gan[3], ng.y) + 16) + n.offsetHeight : dau) + 'px'; }
    const d = dich(); mini?.ve({ x: ng.x, y: ng.y, goc: { ngang: ng.lat ? Math.PI : 0, len: -Math.PI / 2, xuong: Math.PI / 2 }[ng.h], nguoi: (S.nguoiDung || []).map(q => [q[1], q[2], q[3]]), cong: S.loiRa.map(q => [q[3], q[0], q[1]]), dich: d && [d.x, d.y], duong, viec: window.DanCu?.dau(), t: tg });
  }
  return {
    ve, bao, dung, mau, uong, tuDiToi() { if (!tuDi) $('#theo').click(); }, get thuoc() { return thuoc; }, set thuoc(v) { thuoc = v; }, xoaLuoi() { luoi?.o.fill(0); if (tuDi) duong = tim(); cuGhi = ''; }, get tuDi() { return tuDi; }, get duong() { return duong; },
    co() { document.getElementById('khung').style.setProperty('--s', Math.max(.85, Math.min(1.45, ngang.h / 400, ngang.w / 700)).toFixed(3)); },
    async vaoCanh(s) {
      thu.querySelector('.hang').append(...document.querySelectorAll('#chieu .phai')); // nút đổi phái chỉ để thử
      S = s; luoi = { w: Math.ceil(s.L.w / S16), h: Math.ceil(s.L.h / S16) }; luoi.o = new Uint8Array(luoi.w * luoi.h); gan = null; $('#noi-chuyen').hidden = true; cuGhi = ''; $('#cot-map b').textContent = s.ten; duong = tuDi ? tim() : []; mini = null; const ma = s.ma, hinh = bang[ma] ||= await Chung.anh(`${s.duong}mini.webp`); if (S.ma === ma) mini = miniMap($('#mini canvas'), { hinh, w: s.L.w, h: s.L.h });
    },
    huong() { // hướng đi tới điểm kế tiếp trên đường
      while (duong.length) { const [a, b] = duong[0], x = a - ng.x, y = (b - ng.y) / .82, d = Math.hypot(x, y); if (d >= 7) return [x / d, y / d]; duong.shift(); }
      if (tuDi && dich() && !dich().nguoi && !dich().diem) { const d = dich(), x = d.x - ng.x, y = d.y - ng.y, k = Math.hypot(x, y); if (k > 6) return [x / k, y / k]; } // sát lối ra thì bước thêm cho qua cửa
      if (tuDi) { const d = dich(); dung(); if (d) { const x = d.x - ng.x, y = d.y - ng.y; if (Math.abs(x) > Math.abs(y) * .9) { ng.h = 'ngang'; ng.lat = x < 0; } else { ng.h = y > 0 ? 'xuong' : 'len'; ng.lat = false; } } } return null;
    },
  };
})();
