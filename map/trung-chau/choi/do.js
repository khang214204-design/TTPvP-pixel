// Đồ đạc: bảng món, tiệm, đồ đang mặc, ba ô đan, ô phù, pháp bảo (Khang duyệt 28/12/2026, docs/he-thong-ngoai-tran.md).
// Túi nằm ở Chieu.n.tui (tên: số), đồ đang mang ở Chieu.n.mac: { 'vu-khi': tên, ..., phu: tên, dan: [tên, tên, tên] }. Đồ mặc thì rời túi, đan và phù vẫn đếm trong túi.
// Giá lấy từ bảng Khang duyệt. Mức tăng (them), tên phù, phần bớt giá theo danh tiếng (danh-tieng.js) là SỐ THỬ, sửa ở đây. PvP không đọc file này nên chỉ số đồ không tính.
window.Do = (() => {
  const { ng } = Chung, O = 52, K = .5, PI = Math.PI, thu = f => { try { return f(); } catch { return null; } };
  const O_DO = { 'vu-khi': 'Vũ khí', mu: 'Mũ', ao: 'Áo', quan: 'Quần', giay: 'Giày', nhan: 'Nhẫn', 'phap-bao': 'Pháp bảo', phu: 'Phù' };
  // them: cong (sát thương), linh, mau (tối đa), thu (đỡ giảm thêm), toc, hoi (hồi linh lực)
  const CHU = { cong: v => `Sát thương tăng ${v}%`, linh: v => `Linh lực tối đa tăng ${v}`, mau: v => `Khí huyết tối đa tăng ${v}`, thu: v => `Thế thủ tăng ${v}% khi đỡ đòn`, toc: v => `Chạy nhanh hơn ${v}%`, hoi: v => `Linh lực hồi nhanh hơn ${v}%` }, MON = {};
  const bo = (o, hinh, k, ds) => ds.forEach(([ten, gia, v], i) => { MON[ten] = { loai: 'do', o, hinh: `${hinh}-${i + 1}`, gia, them: { [k]: v }, ta: CHU[k](v) + '.' }; });
  bo('vu-khi', 'kiem', 'cong', [['Thiết Kiếm', 100, 5], ['Thanh Cương Kiếm', 200, 8], ['Lưu Vân Kiếm', 300, 12]]);
  bo('mu', 'mu', 'linh', [['Mũ Vải Thô', 100, 10], ['Thanh Vân Quan', 200, 20], ['Kim Ngọc Quan', 300, 30]]);
  bo('ao', 'ao', 'mau', [['Áo Vải Thô', 100, 10], ['Thanh Vân Bào', 200, 20], ['Kim Tuyến Bào', 300, 30]]);
  bo('quan', 'quan', 'thu', [['Quần Vải Thô', 100, 3], ['Quần Thanh Vân', 200, 5], ['Quần Kim Tuyến', 300, 8]]);
  bo('giay', 'giay', 'toc', [['Giày Cỏ', 100, 4], ['Giày Thanh Vân', 200, 6], ['Giày Đạp Vân', 300, 9]]);
  bo('nhan', 'nhan', 'hoi', [['Nhẫn Gỗ', 100, 15], ['Nhẫn Bích Ngọc', 200, 25], ['Nhẫn Hồng Ngọc', 300, 40]]);
  MON['Càn Khôn Quyển'] = { loai: 'do', o: 'phap-bao', hinh: 'can-khon-quyen', gia: 300, them: {}, hoi: 14, ta: 'Thêm một nút chiêu. Ném vòng vàng bay xa 5 ô rồi quay về, trúng cả lượt đi lẫn lượt về. Tốn 15 linh lực, hồi 14 giây.' };
  const DAN = { 'Hồi Tuyền Đan': ['dan-khi-huyet', 6, 'Hồi 40 khí huyết.'], 'Ngưng Sương Tán': ['dan-linh-luc', 6, 'Hồi 50 linh lực.'], 'Thanh Lộ Tán': ['dan-giai-doc', 6, 'Giải độc trong người ngay. Không tính vào số đan đã uống.'], 'Liệt Dương Hoàn': ['dan-tang-cong', 12, 'Sát thương tăng 15% trong 60 giây.', { cong: 15 }], 'Thạch Tâm Hoàn': ['dan-tang-thu', 12, 'Bớt 15% sát thương phải chịu trong 60 giây.', { bot: 15 }], 'Khinh Phong Hoàn': ['dan-tang-toc', 12, 'Chạy nhanh hơn 15% trong 60 giây.', { toc: 15 }] };
  for (const [ten, [hinh, gia, ta, them]] of Object.entries(DAN)) MON[ten] = { loai: 'dan', hinh, gia, ta: ta + (them ? ' Mỗi lúc chỉ giữ được một loại.' : ''), them };
  const PHU = { 'Liệt Hỏa Phù': ['phu-tan-cong', 'Lửa nổ quanh kẻ gần nhất, rộng 1,5 ô.'], 'Kim Quang Phù': ['phu-ho-than', 'Kim quang bọc người 10 giây, chịu thay 45 sát thương.'], 'Thần Hành Phù': ['phu-di-chuyen', 'Lướt ngay 4 ô, rồi chạy nhanh hơn 30% trong 4 giây.'], 'Phi Kiếm Phù Bảo': ['phu-bao', 'Phi kiếm trong phù lao thẳng 6 ô, xuyên qua mọi kẻ trên đường.'] };
  for (const [ten, [hinh, ta]] of Object.entries(PHU)) MON[ten] = { loai: 'phu', hinh, gia: 15, ta: ta + ' Mỗi trận dùng tối đa 3 lá.' };
  for (const [ten, hinh, ban, ta] of [['Nanh heo', 'nanh-heo', 2, 'Nanh của heo rừng, cứng và nhọn.'], ['Da heo', 'da-heo', 1, 'Da heo rừng dày.'], ['Da quái đào đá', 'da-dao-da', 1, 'Lớp da lẫn vụn đá của quái đào đá trong hang.'], ['Nanh nhện', 'nanh-nhen', 2, 'Nanh của nhện hang.'], ['Da nhện', 'da-nhen', 1, 'Da nhện hang, nhẹ mà dai.']]) MON[ten] = { loai: 'nguyen', hinh, ban, ta };
  const TIEM = { 'tho-ren': ['Tiệm rèn', ['m-khi', 'ban']], 'ban-rong': ['Hàng rong', ['m-dan', 'm-phu', 'm-mac', 'ban']] }, BAN = { 'm-khi': m => ['vu-khi', 'nhan', 'phap-bao'].includes(m.o), 'm-mac': m => ['mu', 'ao', 'quan', 'giay'].includes(m.o), 'm-dan': m => m.loai === 'dan', 'm-phu': m => m.loai === 'phu' };

  // ---- túi, đồ mang
  const n = () => Chieu.n, tui = () => n().tui ||= {}, mac = () => { const m = n().mac ||= {}; m.dan ||= [null, null, null]; return m; }, trongTruyen = () => !!window.Truyen?.dang;
  const nap = () => { if (trongTruyen()) return Truyen.giu(); for (const k of ['tui', 'mac']) { const v = thu(() => JSON.parse(localStorage.getItem(k + '-thu'))); if (v) n()[k] = v; } return true; }; // false: truyện đã mở ở thẻ khác, không được đổi gì nữa. Đi thử tự do nhớ ở đây; chơi truyện thì truyen.js nhớ. Mở hai thẻ thì đọc lại trước mỗi lần đổi đồ, không thẻ cũ ghi đè thẻ mới
  n().tui ||= {}; n().mac ||= {}; nap(); addEventListener('storage', e => { if (/^(tui|mac)-thu$/.test(e.key) && !trongTruyen()) { nap(); tinh(); } });
  function luu() { tinh(); return trongTruyen() ? Truyen.luu() : !!thu(() => { localStorage.setItem('tui-thu', JSON.stringify(tui())); localStorage.setItem('mac-thu', JSON.stringify(mac())); return true; }); }
  addEventListener('nhatdo', () => { if (!trongTruyen()) luu(); });
  const them = (ten, so) => { const t = { ...tui() }; t[ten] = (t[ten] || 0) + so; if (t[ten] <= 0) delete t[ten]; n().tui = t; };
  let buff = null, doc = 0, tenDoc = '', soDan = 0, soPhu = 0, yen = 0, gioThan = 0; const hoi = { dan: 0, phu: 0, bao: 0 };
  function tinh() { // cộng đồ đang mặc và đan đang giữ vào người
    const t = { cong: 0, linh: 0, mau: 0, thu: 0, toc: 0, hoi: 0, bot: 0 }, v = n(), m = mac(); for (const o of Object.keys(O_DO)) for (const [k, x] of Object.entries(MON[m[o]]?.them || {})) t[k] += x; for (const [k, x] of Object.entries(buff ? MON[buff.ten].them : {})) t[k] += x; if (gioThan > 0) t.toc += 30;
    Object.assign(v, { mauMax: 100 + t.mau, linhMax: 100 + t.linh, heCong: 1 + t.cong / 100, themThu: t.thu / 100, botDon: t.bot / 100, hoiLinh: doc > 0 && tenDoc === 'Đan độc' ? 0 : 1 + t.hoi / 100, doc: doc > 0 }); v.mau = Math.min(v.mau, v.mauMax); v.linh = Math.min(v.linh, v.linhMax); api.toc = 1 + t.toc / 100; return t;
  }
  function macDo(ten) { if (!nap()) return; const m = MON[ten]; if (!tui()[ten]) return; const cu = mac()[m.o]; if (m.loai === 'phu') { mac().phu = ten; return luu(); } them(ten, -1); if (cu) them(cu, 1); mac()[m.o] = ten; luu(); }
  function coi(o) { if (!nap()) return; const cu = mac()[o]; if (!cu) return; if (o !== 'phu') them(cu, 1); delete mac()[o]; luu(); }
  function ganDan(ten, i) { if (!nap()) return; const d = mac().dan, cu = d.indexOf(ten); if (cu === i) d[i] = null; else { if (cu >= 0) d[cu] = d[i]; d[i] = ten; } luu(); }
  const gia = ten => Math.ceil(MON[ten].gia * (100 - DanhTieng.xem('thanh').giam) / 100);
  const THE_KHAC = 'Truyện đang mở ở thẻ khác', HUY = 'Máy chưa lưu được, đã huỷ giao dịch';
  function xong(tien, t, m) { if (luu() || !DanhTieng.ben) return true; n().tui = t; n().mac = m; DanhTieng.them('thanh', -tien, 0); luu(); return false; } // ví ghi được mà túi không ghi được thì trả lại cả hai, để tiền và đồ không lệch nhau
  function mua(ten) { if (!nap()) return THE_KHAC; const m = MON[ten], g = gia(ten), cuT = { ...tui() }, cuM = structuredClone(mac()); if (!DanhTieng.tieu(g)) return 'Không đủ linh thạch'; them(ten, 1); if (m.loai === 'dan' && !mac().dan.includes(ten)) { const i = mac().dan.indexOf(null); if (i >= 0) mac().dan[i] = ten; } if (m.loai === 'phu') mac().phu ||= ten; return xong(-g, cuT, cuM) ? 'Đã mua' : HUY; } // mua lần đầu thì tự gắn vào ô bấm còn trống
  function ban(ten, so) { if (!nap()) return THE_KHAC; const cuT = { ...tui() }; so = Math.min(so, tui()[ten] || 0); if (!so || !MON[ten].ban) return ''; them(ten, -so); DanhTieng.them('thanh', so * MON[ten].ban, 0); if (!xong(so * MON[ten].ban, cuT, mac())) return HUY; return `Đã bán, được ${so * MON[ten].ban} linh thạch`; }

  // ---- dùng đan
  const bao = (s, l) => { NutMap.bao(s, l); return s; };
  function trungDoc(giay, ten) { if (doc > 0 && tenDoc === 'Đan độc') return; if (!(doc > 0)) bao(`Trúng ${ten.toLowerCase()}, uống Thanh Lộ Tán để giải`, 2600); doc = Math.max(doc, giay); tenDoc = ten; tinh(); } // độc của quái: mất dần khí huyết, không tự hồi khí huyết; đan độc thì ngưng cả hồi linh lực
  function dungDan(ten) { if (!nap()) return;
    const m = MON[ten], v = n(); if (!tui()[ten]) return bao(`Hết ${ten}`); if (hoi.dan > 0) return bao('Vừa uống xong, chờ một chút'); if (ten === 'Hồi Tuyền Đan' && v.mau >= v.mauMax) return bao('Khí huyết đang đầy'); if (ten === 'Ngưng Sương Tán' && v.linh >= v.linhMax) return bao('Linh lực đang đầy'); if (ten === 'Thanh Lộ Tán' && !(doc > 0)) return bao('Trong người không có độc');
    them(ten, -1); hoi.dan = 2; let s = 'Đã uống ' + ten; if (ten === 'Thanh Lộ Tán') doc = 0; else if (++soDan > 5) { doc = 15; tenDoc = 'Đan độc'; s = 'Uống quá năm viên một trận, trúng đan độc'; } if (ten === 'Hồi Tuyền Đan') v.mau = Math.min(v.mauMax, v.mau + 40); if (ten === 'Ngưng Sương Tán') v.linh = Math.min(v.linhMax, v.linh + 50); if (m.them) buff = { ten, con: 60 }; luu(); return bao(s, 2400);
  }

  // ---- phù và pháp bảo: ra tức thì, không khoá tay (BC.tha)
  const C = () => Chieu.BC.cong, gan = xa => Chieu.nom.filter(d => d.hien > .5 && Math.hypot(d.x - ng.x, (d.y - ng.y) / K) < xa * O).sort((a, b) => Math.hypot(a.x - ng.x, (a.y - ng.y) / K) - Math.hypot(b.x - ng.x, (b.y - ng.y) / K))[0], than = { h: 'than' }, zz = d => d.y / K;
  const LUA = ['#fff6cc', '#ffd45a', '#ff7a22'], VANG = ['#c98a1c', '#ffe9a0', '#ffffff'];
  const CHIEU = {
    'Liệt Hỏa Phù': { ten: 'Liệt Hỏa Phù', suc: 3, he: 'hoa', het: 1, ngam: than,
      vao(s) { s.X = s.dich ? s.dich.x : s.x + s.c * 2.5 * O; s.Z = s.dich ? zz(s.dich) : s.z + s.s * 2.5 * O; s.moc(.16, () => { const c = C(), R = 1.5 * O; c.lac(5); c.nut(s.X, s.Z, 40, '#ff9a40'); c.buiVong(s.X, s.Z, 20, 14, 120, 240, 8, 14, .5); for (const d of c.LOC.tron(s.X, s.Z, R)) { const a = Math.atan2(zz(d) - s.Z, d.x - s.X); c.danh(s, d, 70, { day: O * .8, khung: 0, rung: 4, r: 60, goc: a, mau: '#ffb060' }); d.trung?.({ chay: 2 }); c.toe(d.x, zz(d), 44, 10, LUA, a, 1, 420); } }); },
      sang(s) { const c = C(), v = s.t - .16; if (v < 0) { const p = s.t / .16, x = s.x + (s.X - s.x) * p, y = (s.z + (s.Z - s.z) * p) * K - 50 * (1 - p); c.g.globalAlpha = 1; c.g.fillStyle = '#e2c27a'; c.g.fillRect(Math.round(x) - 5, Math.round(y) - 8, 10, 16); c.g.fillStyle = '#b8281c'; c.g.fillRect(Math.round(x) - 1, Math.round(y) - 5, 3, 10); return; } const u = Math.min(1, v / .6); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = 1.5 * O * Math.min(1, v / .2) * (.6 + .4 * (i % 2)); c.lua(s.X + Math.cos(a) * r, s.Z * K + Math.sin(a) * r * K, 1.1 * (1 - u), i); } if (v < .25) c.quang(s.X, s.Z * K - 20, 130, '#ff9a40', 1 - v / .25); c.g.globalAlpha = 1; },
      den: s => s.t > .16 ? [[s.X, s.Z * K - 10, 280, '#ffb060', Math.max(0, 1 - (s.t - .16) * 1.5)]] : [] },
    'Kim Quang Phù': { ten: 'Kim Quang Phù', suc: 0, het: 10, ngam: than, vao(s) { s.kh = s.n.khien = { con: 45, het: C().gio + 10 }; C().toe(s.x, s.z, 40, 16, VANG, 0, PI, 300); },
      buoc(s) { if (s.n.khien !== s.kh) s.het = 0; }, sang(s) { const c = C(), { x, y } = s.n, a = .35 + .12 * Math.sin(s.t * 5); c.quang(x, y - 48, 62, '#ffd45a', a * .7); c.elip(x, y, 34, 3, '#ffe9a0', .8); }, den: s => [[s.n.x, s.n.y - 40, 130, '#ffe9a0', .4]] },
    'Thần Hành Phù': { ten: 'Thần Hành Phù', suc: 0, het: .5, ngam: than,
      vao(s) { const c = C(), b = 4 * O / 6; c.toe(s.x, s.z, 40, 14, ['#ffffff', '#bff4ec', '#7adccf'], s.a + PI, 1, 420); for (let i = 0; i < b; i++) { const X = s.n.x + s.c * 6, Y = s.n.y + s.s * 6 * K; if (c.chan(X, Y)) break; s.n.x = X; s.n.y = Y; } s.n.bat = .25; gioThan = 4; tinh(); c.toe(s.n.x, s.n.y / K, 40, 14, ['#ffffff', '#bff4ec', '#7adccf'], 0, PI, 380); },
      sang(s) { const a = Math.max(0, 1 - s.t * 2.4); if (a) C().tuyen(s.x, s.y - 46, s.n.x, s.n.y - 46, 12 * a, '#bff4ec', .7 * a, 3); } },
    'Phi Kiếm Phù Bảo': { ten: 'Phi Kiếm Phù Bảo', suc: 5, he: 'kim', het: .6, ngam: than, vao(s) { s.u = 0; s.da = new Set(); C().lac(4); },
      buoc(s) { const c = C(), cu = s.u; s.u = Math.min(1, s.t / .4) * 6 * O; for (const d of c.dich()) { if (s.da.has(d)) continue; const [u, v] = c.doc(s, d); if (u > cu - 20 && u < s.u + 30 && Math.abs(v) < 34) { s.da.add(d); c.danh(s, d, 100, { day: 30, khung: 0, rung: 5, r: 70 }); c.toe(d.x, zz(d), 48, 12, ['#ffffff', '#bfe2ff', '#ffd45a'], s.a, .8, 460); } } },
      sang(s) { const c = C(), a = Math.min(1, (s.het - s.t) * 6), P = u => [s.x + s.c * u, (s.z + s.s * u) * K - 46], [x, y] = P(s.u + 34), [x0, y0] = P(Math.max(0, s.u - 110)), [x1, y1] = P(s.u - 30); c.tuyen(x0, y0, x1, y1, 14, '#8fc4fa', .5 * a, 3); const g = c.g; g.save(); g.globalAlpha = a; g.translate(Math.round((x + x1) / 2), Math.round((y + y1) / 2)); g.rotate(Math.atan2(s.s * K, s.c)); g.scale(1.7, 1.7); g.drawImage(c.anhKiem, -35, -7); g.restore(); c.g.globalAlpha = 1; },
      den: s => [[s.x + s.c * s.u, (s.z + s.s * s.u) * K - 30, 180, '#bfe2ff', .8]] },
    'Càn Khôn Quyển': { ten: 'Càn Khôn Quyển', suc: 3, he: 'kim', het: 1.1, ngam: than, vao(s) { s.da = [new Set(), new Set()]; },
      buoc(s) { const c = C(), ve = s.t > .5, p = ve ? (s.t - .5) / .6 : s.t / .5, xa = 5 * O, dx = s.x + s.c * xa, dz = s.z + s.s * xa, e = ve ? p * p : 1 - (1 - p) ** 2; s.X = ve ? dx + (s.n.x - dx) * e : s.x + s.c * xa * e; s.Z = ve ? dz + (s.n.y / K - dz) * e : s.z + s.s * xa * e; for (const d of c.LOC.tron(s.X, s.Z, 34)) { const da = s.da[+ve]; if (da.has(d)) continue; da.add(d); c.danh(s, d, 55, { day: 16, khung: 0, rung: 3, r: 50, cs: VANG, goc: ve ? s.a + PI : s.a }); c.toe(d.x, zz(d), 48, 8, VANG, s.a, 1.4, 380); } },
      sang(s) { if (s.X === undefined) return; const c = C(), g = c.g, x = s.X, y = s.Z * K - 40, ru = Math.abs(Math.cos(s.t * 14)) * .5 + .5; c.quang(x, y, 60, '#ffd45a', .5); g.globalAlpha = 1; for (const [m, w] of [['#5a3a10', 11], ['#e0a83a', 7], ['#fff0b8', 3]]) { g.strokeStyle = m; g.lineWidth = w; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), 24, 24 * ru, s.t * 6, 0, 7); g.stroke(); } },
      den: s => s.X === undefined ? [] : [[s.X, s.Z * K - 30, 170, '#ffe9a0', .7]] },
  };
  const khongDuoc = () => n().tat || ng.bay || n().kiet > 0 || window.Truyen?.dung ? 'Lúc này chưa dùng được' : '';
  function tha(ten) { const d = ten === 'Kim Quang Phù' ? null : gan(6), [x, y] = ng.can || [0, 0], di = Math.hypot(x, y) > .15, a = ten === 'Thần Hành Phù' ? di ? Math.atan2(y / .82, x) : n().goc : d ? Math.atan2((d.y - ng.y) / K, d.x - ng.x) : n().goc; Chieu.BC.tha(CHIEU[ten], Chieu.phai, n(), a, { dich: d }); window.Am?.phat('trung-nhe', { cao: 1.3, to: .7 }); }
  function dungPhu() { if (!nap()) return; const ten = mac().phu, k = khongDuoc(); if (!ten) return; if (k) return bao(k); if (!tui()[ten]) return bao(`Hết ${ten}, mua thêm ở hàng rong trong Thanh Hà thành`, 2600); if (soPhu >= 3) return bao('Trận này đã dùng đủ 3 lá phù'); if (hoi.phu > 0) return; if (ten === 'Thần Hành Phù' && Chieu.BC.dangTung()) return bao('Ra chiêu xong mới lướt được'); them(ten, -1); soPhu++; hoi.phu = 1.5; tha(ten); luu(); }
  function dungBao() { const ten = mac()['phap-bao'], k = khongDuoc(), v = n(); if (!ten || hoi.bao > 0) return; if (k) return bao(k); if (v.linh < 15) return bao('Linh lực không đủ'); v.linh -= 15; hoi.bao = MON[ten].hoi; tha(ten); }

  // ---- nút ngoài map: chỉ hiện ô nào đang mang đồ
  // tâm hai nút kề nhau cách ít nhất 52 để ở màn nhỏ nhất (--s .85) vẫn còn 44 px, chạm lệch không trúng nút bên
  const cha = document.getElementById('di-map'), nut = [['2', 92, 236, '#7fbf8a', () => dungDan(mac().dan[0])], ['3', 144, 236, '#7fbf8a', () => dungDan(mac().dan[1])], ['4', 196, 236, '#7fbf8a', () => dungDan(mac().dan[2])], ['5', 140, 184, '#e0b45a', dungPhu], ['6', 187, 157, '#e0b45a', dungBao]].map(([phim, x, y, mau, f], i) => { const b = document.createElement('button'); b.className = 'nn o-do'; b.hidden = true; b.style.cssText = `--x:${x};--y:${y};--d:40;--m:${mau}`; b.innerHTML = `<i class="cho"></i><kbd>${phim}</kbd><em></em>`; b.onclick = f; cha.append(b); return { b, f, phim, ten: null, cu: '' }; });
  const tt = document.createElement('small'); tt.id = 'dang-giu'; document.getElementById('goc-trai').insertBefore(tt, document.getElementById('mo-thu'));
  addEventListener('keydown', e => { if (e.repeat || window.Truyen?.dung || document.getElementById('nhan-vat')?.hidden === false) return; const v = nut.find(v => e.code === 'Digit' + v.phim); if (v && !v.b.hidden) v.f(); });
  function veNut() {
    const m = mac(); nut.forEach((v, i) => { const ten = i < 3 ? m.dan[i] : i === 3 ? m.phu : m['phap-bao']; if (ten !== v.ten) { v.ten = ten; v.b.hidden = !ten; v.b.querySelector('.do')?.remove(); if (ten) { v.b.prepend(NhanVat.icon(MON[ten].hinh)); v.b.setAttribute('aria-label', ten); } } if (!ten) return;
      const h = i < 3 ? hoi.dan / 2 : i === 3 ? hoi.phu / 1.5 : hoi.bao / MON[ten].hoi, so = i < 4 ? tui()[ten] || 0 : '', k = `${Math.ceil(h * 60)}|${so}|${i === 3 && soPhu >= 3}`; if (k === v.cu) return; v.cu = k; v.b.querySelector('.cho').style.setProperty('--p', Math.max(0, h) * 360 + 'deg'); const e = v.b.querySelector('em'); e.textContent = so; e.hidden = so === ''; v.b.classList.toggle('het', so === 0 || i === 3 && soPhu >= 3); });
    const s = doc > 0 ? `${tenDoc} ${Math.ceil(doc)} giây` : buff ? `${buff.ten} ${Math.ceil(buff.con)} giây` : ''; if (tt.textContent !== s) { tt.textContent = s; tt.classList.toggle('doc', doc > 0); }
  }
  function buoc(dt) { if (!Chieu.BC || !dt) return; for (const k in hoi) hoi[k] = Math.max(0, hoi[k] - dt); let doi = !n().mauMax; if (buff && (buff.con -= dt) <= 0) { buff = null; doi = true; } if (gioThan > 0 && (gioThan -= dt) <= 0) doi = true; if (doc > 0) { n().mau = Math.max(Math.min(5, n().mau), n().mau - dt * 2); if ((doc -= dt) <= 0) doi = true; } if (doi) tinh();
    yen = n().yen < 8 || Chieu.nom.some(d => d.rieng && d.hien > .5 && !['loang', 'vang', 'nga', 've', 'ngu'].includes(d.tt) && Math.hypot(d.x - ng.x, (d.y - ng.y) / K) < 10 * O) ? 0 : yen + dt; if (yen > 8) soDan = soPhu = 0; veNut(); } // yên 8 giây là hết một trận, đếm lại đan và phù
  { const x = document.createElement('button'); x.id = 'xin-lt'; x.textContent = '+500 linh thạch'; x.onclick = () => { DanhTieng.them('thanh', 500, 0); bao('Thêm 500 linh thạch để thử tiệm'); }; document.querySelector('#nut .hang').append(x); } // chỉ để thử, ẩn khi chơi truyện
  const api = { MON, O_DO, TIEM, BAN, CHU, toc: 1, tui, mac, macDo, coi, ganDan, gia, mua, ban, dungDan, dungPhu, dungBao, trungDoc, them(ten, so) { if (!nap()) return; them(ten, so); luu(); }, tinh, buoc, get buff() { return buff; }, get doc() { return doc; }, get soDan() { return soDan; }, get soPhu() { return soPhu; } };
  return api;
})();
