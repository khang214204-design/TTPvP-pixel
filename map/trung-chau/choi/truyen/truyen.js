// Máy chạy truyện trên map: giữ người chơi đang ở bước nào, xếp người theo bước, mở cảnh nói, đếm quái, ghi manh mối, nhớ lại khi mở lần sau.
// Nội dung nằm ở kich-ban-*.js (KICH_BAN): sửa lời, thêm bước ở đó, file này chỉ là cách chạy. Một bước gồm:
//   khu, gio: [từ, tới]     bước này diễn ra ở khu nào, đồng hồ được phép chạy trong khoảng nào (bỏ trống thì chạy tự do)
//   viec: T => ({ ten, buoc, nguoi | x, y })   ô nhiệm vụ góc trái và đích tự đi: tên người, hoặc một chỗ
//   vao: T => ...           chạy một lần lúc người chơi đang ở đúng khu
//   cham: { mã: T => ... }  bấm nói chuyện với người đó; điểm chạm (diem) có hàm riêng
//   toi: { x, y, r, lam }   bước tới gần thì tự chạy
//   ha: { mã quái: số con }, xong: T => ...    đánh đủ thì chạy xong
// T là đồ nghề đưa cho kịch bản, xem ngay dưới.
window.Truyen = (() => {
  const KHO = 'truyen-chuong-1', { ng } = Chung, K = .5, O = 52, MA = Object.keys(KICH_BAN.buoc), khung = document.getElementById('khung'), sau = s => new Promise(r => setTimeout(r, s * 1000)), xa = (x, y) => Math.hypot(x - ng.x, (y - ng.y) / K);
  let st = null, dang = false, S = null, khu = '', diem = [], daTha = new Set(), dangChay = false, toiMan = false, san = false, luc = 0, nhin = 0, dau = null, ban = null, nhacCua = 0, tNay = 0;
  const buocNay = () => KICH_BAN.buoc[st.buoc], thu = f => { try { return f(); } catch { return null; } };
  const daLuu = () => thu(() => { const s = JSON.parse(localStorage.getItem(KHO)); return s?.v === 1 && KICH_BAN.buoc[s.buoc] && s.nv ? s : null; });
  // mở truyện ở thẻ khác thì thẻ này thôi lưu, để không ghi đè đoạn đang chơi bên kia
  const CHU = 'truyen-chu'; let maThe = '', nhuong = false; const nhanChu = () => { maThe = `${Date.now()}-${Math.random()}`; thu(() => localStorage.setItem(CHU, maThe)); if (thu(() => localStorage.getItem(CHU)) !== maThe) maThe = ''; }; // máy không cho lưu thì khỏi giữ quyền
  // giu(): thẻ này còn giữ quyền lưu không. Đọc thẳng bộ nhớ nên không phải chờ trình duyệt báo; gọi trước mọi việc đổi ví, túi, bản lưu. Mất quyền thì khoá màn (kiem-thu/dot-2.md, lỗi 01 và 02)
  function giu() { if (!dang || nhuong) return !dang; const c = maThe && thu(() => localStorage.getItem(CHU)); if (!c || c === maThe) return true; nhuong = true; NutMap.dung(); window.Di?.thaCan(); const h = document.createElement('div'), t = document.createElement('div'), p = document.createElement('p'), b = document.createElement('button'); h.id = 'the-khac'; h.setAttribute('role', 'alertdialog'); h.setAttribute('aria-label', 'Truyện đang mở ở thẻ khác'); t.innerHTML = '<h2>Truyện đang mở ở thẻ khác</h2>'; p.textContent = 'Thẻ này đã dừng để không ghi đè lên đoạn bạn đang chơi bên kia.'; b.textContent = 'Chơi tiếp ở đây'; b.onclick = () => { thu(() => sessionStorage.setItem('ttpvp-mo-lai', JSON.stringify({ che: 'truyen', luc: Date.now() }))); location.reload(); }; /* di.js đọc khoá này để vào thẳng truyện, khỏi qua sảnh */ t.append(p, b); h.append(t); h.addEventListener('pointerdown', e => e.stopPropagation()); khung.append(h); b.focus({ preventScroll: true }); return false; }
  addEventListener('storage', e => { if (e.key === CHU && dang) giu(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && dang) giu(); });
  const luu = () => { if (!st || !giu()) return false; if (S && san && !toiMan) { st.vt = { ma: khu, x: Math.round(ng.x), y: Math.round(ng.y) }; st.h = Buoi.h; st.thuoc = NutMap.thuoc; if (window.Chieu?.n.tui) { st.tui = Chieu.n.tui; st.mac = Chieu.n.mac; } } return !!thu(() => { localStorage.setItem(KHO, JSON.stringify(st)); return true; }); };

  // ---- đồ nghề cho kịch bản
  const T = {
    get st() { return st; }, get dau() { return !!dau; }, noi: ds => HoiThoai.noi(ds.flat().filter(Boolean)), sau, chon: g => st.chon[g], co: m => st.mm.includes(m), truoc: b => MA.indexOf(st.buoc) < MA.indexOf(b), qua: b => MA.indexOf(st.buoc) > MA.indexOf(b),
    mm(id) { if (st.mm.includes(id)) return; st.mm.push(id); HoiThoai.the('Sổ manh mối', KICH_BAN.manhMoi[id].ten); luu(); },
    do(id) { st.do[id] = 1; HoiThoai.the('Nhận vật phẩm', KICH_BAN.vatPham[id]); luu(); },
    async toi(f, lau = .25) { toiMan = true; const m = document.getElementById('toi'); m.classList.add('hien'); await sau(.3); try { await f?.(); await sau(lau); } finally { m.classList.remove('hien'); toiMan = false; } }, // tối màn, làm f, sáng lại
    dat(x, y, huong = 'xuong') { [ng.x, ng.y] = [x, y]; for (let r = 8; r < 160 && S.chanGoc(ng.x, ng.y); r += 8) for (let i = 0; i < 8 && S.chanGoc(ng.x, ng.y); i++) { ng.x = x + Math.cos(i * .785) * r; ng.y = y + Math.sin(i * .785) * r * K; } ng.h = huong; ng.lat = false; NutMap.dung(); },
    nhin(cao) { nhin = cao; }, // đưa máy lên cao hơn người chừng ấy điểm, 0 là về chỗ cũ
    gio(h) { Buoi.dich = null; Buoi.h = h; },
    async sang(ma) { // sang bước khác
      const cu = buocNay(), m = KICH_BAN.buoc[ma]; st.buoc = ma; st.dem = {}; NutMap.dung(); if (m.gio && (Buoi.h < m.gio[0] - .05 || Buoi.h > m.gio[1])) { const d = ((m.gio[0] - Buoi.h) % 24 + 24) % 24; Buoi.dich = Buoi.h + d; Buoi.buocDich = d / 3; if (toiMan) T.gio(m.gio[0]); }
      const v = m.viec(T); if (v.moi || cu.viec(T).ten !== v.ten) HoiThoai.the('Nhiệm vụ', v.ten, v.buoc); luu(); await xep(); await m.mo?.(T, S); thaQuai();
    },
    async vaoPhai(p) { st.phai = p; luu(); await Di.macAo(p); datCanh(); }, linhCan(h) { st.can = h; Chieu.n.hanh = h; luu(); },
    xep, luu, thaQuai, them: q => Chieu.them(q), thuoc(n) { NutMap.thuoc += n; }, bao: (s, l) => NutMap.bao(s, l),
    dauTap(x, y) { // đấu một trận với Lục Tiểu Mãn, trả về true nếu thắng
      return new Promise(r => { Chieu.n.mau = 100; Chieu.n.vuaHa = null; dau = { d: Chieu.them(['tieu-man', x, y, 0]), t: 0, nhac: 0, xong(v) { const { x, y } = dau.d; document.getElementById('bao').classList.remove('hien'); Chieu.bot(dau.d); Chieu.n.mau = 100; dau = null; st.cho = [Math.round(x), Math.round(y)]; xep().then(() => r(v)); } }; xep(); });
    },
  };
  const NHAC = [[.6, 'Bấm nút Đánh để ra đòn'], [5, 'Vòng xanh: chịu được. Vòng đỏ: bấm Né hoặc chạy ra khỏi vòng'], [14, 'Đánh xong một nhịp thì lùi ra, chờ cậu ấy hụt rồi vào tiếp']];

  const DAU = { 'kiem-tong': 'Xuyên Vân Kiếm', 'dan-tong': 'Đan Hỏa', 'nho-mon': 'Chữ Trảm', 'dao-mon': 'Ngũ Hành Bạo Phá' }; // chiêu đầu tiên của từng phái, học ở đài thu đồ
  function datCanh() { // cảnh giới, ô chiêu, linh căn đúng với đoạn truyện
    const cu = thu(() => localStorage.getItem('canh-gioi')); Chieu.doiCanh(st.phai ? 'khoi' : 'pham'); thu(() => cu === null ? localStorage.removeItem('canh-gioi') : localStorage.setItem('canh-gioi', cu)); if (st.phai) Chieu.datChieuDau(st.phai, DAU[st.phai]); Chieu.moKhoa(st.phai ? [1, 0, 0, 0] : null); Chieu.n.hanh = st.can || null;
  }
  function thaQuai() { // quái, người đánh riêng của bước đang đứng (quai: T => [[loại, x, y, r, hình], ...]); mỗi con thả một lần, vào lại khu thì thả lại
    const b = buocNay(); if (!san || b.khu !== khu) return; (b.quai?.(T) || []).forEach((q, i) => { const k = `${st.buoc}-${q[0]}-${i}`; if (!daTha.has(k)) { daTha.add(k); T.them(q); } });
  }
  async function xep() { if (!S) return; const ds = KICH_BAN.nguoi[khu]?.(T); if (ds) await S.xepNguoi(ds); const chan = (KICH_BAN.vat[khu]?.(T) || []).filter(v => v.va).map(v => Object.assign([v.x, v.y - 4, ...v.va], { npc: true })); if (chan.length) S.L.va = S.L.va.concat(chan); diem = (KICH_BAN.diem[khu]?.(T) || []).map(d => Object.assign([d.ma, d.ten, d.x, d.y], { vat: true, lam: d.lam })); NutMap.xoaLuoi(); if (S.chanGoc(ng.x, ng.y) && !dau) T.dat(ng.x, ng.y, ng.h); }
  async function chay(f) { if (dangChay) return; dangChay = true; NutMap.dung(); try { await f(T); } catch (e) { console.error(e); } dangChay = false; nhin = 0; luu(); await xep(); }

  // ---- trang gọi
  function mo(moi) { // moi: { nv, ten } là bắt đầu từ đầu; không có thì chơi tiếp
    st = moi ? { v: 1, ...moi, buoc: MA[0], da: {}, chon: {}, mm: [], do: {}, dem: {}, hoi: [], ngay: 3, thuoc: 0, tui: {}, vt: { ma: 'lang', x: 1910, y: 1770 }, h: 16.4 } : daLuu(); dang = true; nhuong = false; nhanChu(); khung.classList.add('truyen'); luu();
    return { nv: { ...st.nv, ao: st.phai || 'tho-ngan' }, ao: st.phai || 'tho-ngan', ...st.vt, h: st.h };
  }
  function sanSang() { if (!dang) return; datCanh(); NutMap.thuoc = st.thuoc; Chieu.n.tui = { ...st.tui }; Chieu.n.mac = structuredClone(st.mac || {}); Do.tinh(); HoiThoai.napSan('nguoi-choi'); san = true; xep(); thaQuai(); }
  async function vaoCanh(m, ma) { S = m; khu = ma; diem = []; daTha.clear(); ban = null; if (!dang) return; await m.xepNguoi(KICH_BAN.nguoi[ma]?.(T) || m.nguoiGoc); }
  const quai = m => (m.quai || []).filter(q => q[0] !== 'duong-khang' || st.buoc === 'duong-khang');
  function vaoXong() { if (dang && san) { xep(); thaQuai(); luu(); } }
  function chanCua(c) { if (!dang || dangChay) return dang; const s = KICH_BAN.chanCua(T, khu, c.canh); if (s && performance.now() - nhacCua > 3500) { nhacCua = performance.now(); NutMap.dung(); NutMap.bao(s, 3000); } return !!s; }
  function cham(q) { // bấm nút nói chuyện
    if (!dang || q.dan) return false; const x = q[2] - ng.x, y = q[3] - ng.y; if (Math.abs(x) > Math.abs(y) * .9) { ng.h = 'ngang'; ng.lat = x < 0; } else { ng.h = y > 0 ? 'xuong' : 'len'; ng.lat = false; }
    let c = buocNay().cham; if (typeof c === 'function') c = c(T); const f = q.lam || c?.[q[0]]; if (f) { chay(f); return true; } const r = KICH_BAN.ranh(T, q[0]); if (!r && window.Do?.TIEM[q[0]]) return false; if (r) chay(() => T.noi(r)); else NutMap.bao(`${q[1]} đang bận, chưa muốn nói chuyện`); return true;
  }
  function buoc(dt) {
    if (!dang || !san || !S || !dt) return; tNay += dt; const b = buocNay(), n = Chieu.n;
    if (b.gio && Buoi.dich === null && !toiMan) { const [a, c] = b.gio; if (Buoi.h > c || Buoi.h < a) Buoi.h = Math.abs(Buoi.h - a) < Math.abs(Buoi.h - c) ? a : c; } // giữ đúng buổi của truyện
    if (dau) { dau.t += dt; const m = NHAC[dau.nhac]; if (m && dau.t > m[0]) { dau.nhac++; NutMap.bao(m[1], 4200); } if (n.vuaHa === dau.d) return dau.xong(true); if (n.mau <= 30) return dau.xong(false); return; }
    if (ban || (st.chon['duong-khang'] === 0 && T.qua('duong-khang'))) buocBan(dt);
    if ((luc += dt) > 6) { luc = 0; if (!dangChay && !HoiThoai.dang) luu(); }
    if (dangChay || HoiThoai.dang || toiMan || b.khu !== khu) return;
    if (b.vao && !st.da[st.buoc]) { const m = st.buoc; return void chay(async () => { await b.vao(T); st.da[m] = 1; }); }
    if (b.toi && xa(b.toi.x, b.toi.y) < b.toi.r) return void chay(b.toi.lam);
  }
  addEventListener('quaiha', e => { if (!dang || dau) return; const h = buocNay().ha, { ma, x, y } = e.detail; if (!h?.[ma]) return; st.dem[ma] = Math.min(h[ma], (st.dem[ma] || 0) + 1); st.xac = [Math.round(x), Math.round(y)]; luu(); if (Object.entries(h).every(([k, v]) => st.dem[k] >= v)) sau(.9).then(function xong() { return dangChay ? sau(.3).then(xong) : chay(buocNay().xong); }); });
  addEventListener('trum', e => { if (dang && e.detail.luc === 'ha' && buocNay().haTrum) { for (const d of Chieu.nom) if (d.trum) d.giu = true; sau(1.7).then(() => chay(buocNay().haTrum)); } });
  addEventListener('nhatdo', () => { if (dang) luu(); }); addEventListener('pagehide', luu); document.addEventListener('visibilitychange', () => { if (document.hidden && dang) luu(); });

  // ---- Đương Khang nhỏ đi theo, nhặt đồ rơi giúp
  const HB = {}; let napBan = null; const vet = [];
  function buocBan(dt) {
    napBan ||= Promise.all(['dung', 'di'].flatMap(k => ['xuong', 'ngang', 'len'].map(async h => { HB[`${k}-${h}`] = await Chung.anh(`nguoi/ban/duong-khang-${k}-${h}.webp`); }))).catch(e => { console.error(e); napBan = null; });
    ban ||= { x: ng.x - 40, y: ng.y + 10, h: 'xuong', lat: false, di: false, t: 0 }; Chieu.n.ban = ban; const c = vet.at(-1); if (!c || xa(...c) > 24) vet.push([ng.x, ng.y]); while (vet.length > 60) vet.shift(); if (Math.hypot(ban.x - ng.x, ban.y - ng.y) > 700) { [ban.x, ban.y] = [ng.x - 30, ng.y + 6]; vet.length = 0; }
    const do_ = Chieu.nom.flatMap(d => d.roi || []).filter(v => !v.nhat && v.t > .6).map(v => [Math.hypot(v.x - ban.x, (v.y - ban.y) / K), v]).sort((a, b) => a[0] - b[0])[0], q = do_ && do_[0] < 7 * O && xa(do_[1].x, do_[1].y) < 9 * O ? [do_[1].x, do_[1].y] : null;
    while (!q && vet.length > 4 && Math.hypot(vet[0][0] - ban.x, (vet[0][1] - ban.y) / K) < 14) vet.shift(); const p = q || (vet.length > 4 ? vet[0] : null); ban.t += dt; ban.di = !!p; if (!p) return;
    const x = p[0] - ban.x, y = (p[1] - ban.y) / K, m = Math.hypot(x, y); if (m < 3) return; const v = Math.min(m, (q ? 260 : 120 + Math.max(0, xa(ban.x, ban.y) - 80) * 1.6) * dt), X = ban.x + x / m * v, Y = ban.y + y / m * v * K; if (S.chanGoc(X, Y) && q) { ban.x += (ng.x - ban.x) * dt * 3; ban.y += (ng.y - ban.y) * dt * 3; } else { ban.x = X; ban.y = Y; }
    if (Math.abs(x) > Math.abs(y * K) * .9) { ban.h = 'ngang'; ban.lat = x < 0; } else { ban.h = y > 0 ? 'xuong' : 'len'; ban.lat = false; }
  }
  const veBan = (q) => { const im = HB[`${ban.di ? 'di' : 'dung'}-${ban.h}`]; if (!im) return; const i = Math.floor(ban.t * (ban.di ? 9 : 5)) % (im.width / 160), x = Math.round(ban.x), y = Math.round(ban.y); q.save(); q.fillStyle = 'rgba(36,28,52,.34)'; q.beginPath(); q.ellipse(x - 2, y - 2, 26, 9, 0, 0, 7); q.fill(); q.translate(x, y); if (ban.lat) q.scale(-1, 1); q.drawImage(im, i * 160, 0, 160, 144, -80, -120, 160, 144); q.restore(); };
  const vat = () => { if (!dang) return []; const ds = (KICH_BAN.vat[khu]?.(T) || []).map(v => ({ c: v.y, x: v.x - 110, y: v.y - (v.tren || 150), rong: 220, cao: (v.tren || 150) + 30, mo: 1, tuVe: (q, tg) => v.ve(q, v.x, v.y, tg) })); if (ban) ds.push({ c: ban.y, x: ban.x - 80, y: ban.y - 120, rong: 160, cao: 144, mo: 1, tuVe: veBan }); return ds; };

  // ---- dấu vàng trên đầu người cần gặp, đốm sáng ở chỗ chạm được
  function veTren(g, tg) {
    if (!dang || HoiThoai.dang || dau) return; const v = buocNay().viec(T), nay = Chung.it ? 0 : Math.round(Math.sin(tg * 3.4) * 4), q = v.khu === khu || buocNay().khu === khu ? (S.nguoiDung || []).filter(q => q[1] === v.nguoi || KICH_BAN.canGap?.(T).includes(q[0])) : [];
    for (const [, , x, y] of q) { const X = Math.round(x), Y = Math.round(y - 136 + nay); g.fillStyle = '#1a0c12'; g.fillRect(X - 6, Y - 20, 12, 32); g.fillStyle = '#ffd45a'; g.fillRect(X - 3, Y - 17, 6, 16); g.fillRect(X - 3, Y + 3, 6, 6); }
    for (const [, , x, y] of diem) for (let i = 0; i < 4; i++) { const a = tg * 1.5 + i * 1.57, X = Math.round(x + Math.cos(a) * 24), Y = Math.round(y - 14 + Math.sin(a) * 11), r = 2 + Math.round(1.5 + 1.5 * Math.sin(tg * 5 + i * 2)); g.fillStyle = '#1a0c12a0'; g.fillRect(X - r - 1, Y - 2, r * 2 + 2, 4); g.fillRect(X - 2, Y - r - 1, 4, r * 2 + 2); g.fillStyle = '#ffe9a0'; g.fillRect(X - r, Y - 1, r * 2, 2); g.fillRect(X - 1, Y - r, 2, r * 2); }
  }
  // ---- nút trong bảng Thử: về màn chính, qua bước này
  { const h = document.createElement('div'); h.className = 'hang chi-truyen'; const nut = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; h.append(b); }; nut('Về màn chính', () => { luu(); try { sessionStorage.removeItem('ttpvp-mo-lai'); } catch { /* không có thì thôi */ } if (location.hash) location.hash = ''; location.reload(); }); nut('Qua bước này', () => quaBuoc()); document.querySelector('#nut .hang').before(h); }
  async function quaBuoc() { // bản thử: coi như làm xong bước đang đứng
    if (dangChay || HoiThoai.dang) return; const b = buocNay(), ke = MA[MA.indexOf(st.buoc) + 1]; if (!ke) return NutMap.bao('Đã ở bước cuối'); await chay(async () => { if (b.boQua) await b.boQua(T); st.da[st.buoc] = 1; await T.sang(ke); const m = buocNay(), c = m.cho; if (c) { if (m.khu !== khu) await Di.qua({ canh: m.khu, den: c }); else await T.toi(() => T.dat(...c)); } });
  }
  return {
    mo, luu, daLuu, doiNguoi: ({ nv, ten }) => { const s = daLuu(); if (s) thu(() => localStorage.setItem(KHO, JSON.stringify({ ...s, nv, ten }))); }, giu, xoa: () => { if (!giu()) return false; if (!dang) nhanChu(); window.DanhTieng?.xoa(); nhuong = true; thu(() => localStorage.removeItem(KHO)); return true; }, // xoá rồi thì lượt này thôi lưu, không thì lúc rời trang lại ghi về; xoá ở sảnh thì giành quyền trước, thẻ đang chơi không ghi lại được
    sanSang, vaoCanh, vaoXong, quai, chanCua, cham, buoc, vat, veTren, xep, quaBuoc, T,
    get dang() { return dang; }, can: q => dang && (buocNay().viec(T).nguoi === q[1] || KICH_BAN.canGap(T).includes(q[0])), get st() { return st; }, get nhin() { return nhin; }, get ten() { return st?.ten; }, get dung() { return !!(window.BanDo?.dangMo || window.CaiDat?.dangMo) || dang && (nhuong || HoiThoai.dang || toiMan || NhiemVu.dangMo); }, get dangDau() { return !!dau || !!(dang && san && buocNay().danh?.(T)); }, get dangChay() { return dangChay; }, diem: () => dang && !dau ? diem : [],
    nhoChon(g, i) { st.chon[g] = i; luu(); }, tomTat: s => { // cho sảnh: đang ở việc nào, chỗ nào, có manh mối gì
      const cu = st; st = s; const v = thu(() => KICH_BAN.buoc[s.buoc].viec(T)), GIOI = { nam: 'Nam', nu: 'Nữ' }, TUOI = { thieu: 'Thiếu niên', thanh: 'Thanh niên', trung: 'Trung niên', lao: 'Lão niên' }; st = cu;
      return { ten: v?.ten || 'Chương 1', buoc: v?.buoc || '', noi: CANH[s.vt?.ma]?.ten || '', mm: s.mm.map(m => KICH_BAN.manhMoi[m]).filter(Boolean).map(({ ten, loi, ai }) => ({ ten, loi, ai: ai && `(${ai})` })), nguoi: [['Giới tính', GIOI[s.nv.gioi]], ['Tuổi', TUOI[s.nv.tuoi]]].filter(d => d[1]) };
    }, tenViec: s => { const cu = st; st = s; const v = thu(() => KICH_BAN.buoc[s.buoc].viec(T)); st = cu; return v ? `${v.ten}: ${v.buoc}` : ''; },
    viec() { const b = buocNay(); return { khu: b.khu, ...b.viec(T) }; }, 
  };
})();
