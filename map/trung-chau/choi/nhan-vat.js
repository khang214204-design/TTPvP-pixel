// Menu nhân vật, bốn thẻ: Túi đồ, Trang bị, Chỉ số, Công pháp (Khang duyệt 28/12/2026). Trái là thẻ, giữa là danh sách, phải là mô tả món đang chọn.
// NhanVat.mo('tui' | 'trang-bi' | 'chi-so' | 'cong-phap'); phím B mở Túi đồ, N mở Trang bị, G mở Công pháp. Trong trận chỉ hiện tên chiêu, miêu tả chỉ có ở thẻ Công pháp.
// Đồ quái rơi nằm ở Chieu.n.tui (tên: số), thuốc ở NutMap.thuoc, linh thạch ở DanhTieng, vật phẩm truyện ở Truyen.st.do. Hình: icon/do.webp (bo-ve/ve_icon_do.py).
window.NhanVat = (() => {
  const tao = (t, c, cha, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; cha?.append(e); return e; };
  const ICON = 'tim giot khien gio co sach tui nguoi ao-1 ao-2 ao-3 ao-tap-dich banh-kho bi-dong-nuoc bo-khi-tan bo-rom but-ve-phu can-khon-quyen chum-nuoc chuong-nho coi-gia-thuoc cuoc-go cuoc-linh-van cuoc-sat da-dao-da da-heo da-nhen dan-giai-doc dan-khi-huyet dan-linh-luc dan-tang-cong dan-tang-thu dan-tang-toc day-thung de-ren den-dau giay-1 giay-2 giay-3 giay-rom go-kho goi-ba-thuoc gui-deo-lung kiem-1 kiem-2 kiem-3 la-ban-tran linh-thach-ha linh-thach-thuong linh-thach-trung linh-thach lo-luyen-dan mu-1 mu-2 mu-3 nam-tro nanh-duong-khang nanh-heo nanh-nhen ngoc-gian-trong nhan-1 nhan-2 nhan-3 non-mo o-ao o-giay o-mu o-nhan o-phap-bao o-phu o-quan o-vu-khi phap-bao-chuong phap-bao-kinh phu-bao phu-di-chuyen phu-ho-than phu-tan-cong quan-1 quan-2 quan-3 quang-dong quang-ngan quang-sat quang-vun rang-yeu-trung re-ngan-nam sach-dich-dung tam-vai thao-cam-mau thao-thanh-phe the-xe thu-nha thuoc-tri-thuong tien-coc trung-ngoc van-gio vo-yeu-trung yeu-dan-hoa yeu-dan-kim yeu-dan-moc yeu-dan-tho yeu-dan-thuy'.split(' '), icon = ma => { const e = tao('i', 'do'); e.style.setProperty('--i', ICON.indexOf(ma)); return e; };
  const b = tao('section', '', null); b.id = 'nhan-vat'; b.hidden = true; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Nhân vật');
  const hop = tao('div', 'hop', b), cot = tao('nav', '', hop), dau = tao('div', 'dau', hop), ten = tao('h2', '', dau), phu = tao('span', '', dau), dong = tao('button', 'dong', dau, 'Đóng'), giua = tao('div', 'giua', hop), nhom = tao('div', 'nhom', giua), ds = tao('div', 'ds', giua), ct = tao('div', 'ct', hop); document.getElementById('toi').before(b); cot.setAttribute('aria-label', 'Thẻ');
  let d, the = 'trang-bi', chonDo = 0, chonO = 2, chonSo = 0, dangAo = false, loiNhan = ''; // dangAo: đang xem danh sách áo
  const NHOM = [['Một mục tiêu', ['Một mục tiêu']], ['Đường, quạt', ['Đường thẳng', 'Quạt']], ['Vùng, quanh mình', ['Vùng', 'Quanh mình']], ['Bẫy, hộ thân', ['Bẫy', 'Hộ thân']]]; // bốn cột của cây chiêu
  const trongTruyen = () => !!window.Truyen?.dang;
  function moTa(hinh, t, nho, ta, them = []) { ct.replaceChildren(); const h = tao('div', 'ten', ct); h.append(hinh); const g = tao('div', '', h); tao('b', '', g, t); if (nho) tao('small', '', g, nho); tao('p', '', ct, ta); ct.append(...them.filter(Boolean)); }
  const loiBao = () => { const e = tao('small', 'bao', null, loiNhan); e.setAttribute('role', 'status'); loiNhan = ''; return e; };

  addEventListener('nhatdo', () => { if (!b.hidden && the === 'tui') ve(); });
  const nut = (chu, f, chinh) => { const e = tao('button', chinh ? 'chinh' : '', null, chu); e.onclick = () => { loiNhan = f() || ''; ve(); }; return e; }, hang = (...ds) => { const e = tao('div', 'hang'); e.append(...ds.filter(Boolean)); return e; };
  const LOAI = { dan: 'Đan', phu: 'Phù', do: 'Trang bị', nguyen: 'Nguyên liệu' };

  // ---- Túi đồ
  function monDo() {
    const r = [], t = Do.tui(); if (NutMap.thuoc) r.push({ hinh: 'thuoc-tri-thuong', ten: 'Thuốc trị thương', so: NutMap.thuoc, loai: 'Đồ dùng', ta: 'Uống vào hồi 22 khí huyết. Uống xong phải chờ 6 giây. Ngoài map bấm nút thuốc hoặc phím 1.', dung: () => NutMap.uong() });
    for (const [k, so] of Object.entries(t)) if (so > 0 && k !== 'Linh thạch') { const m = Do.MON[k]; r.push(m ? { ...m, ten: k, so, loai: m.o ? Do.O_DO[m.o] : LOAI[m.loai], kieu: m.loai, ta: m.ta + (m.ban ? ` Bán ở tiệm trong Thanh Hà thành được ${m.ban} linh thạch một cái.` : '') } : { hinh: 'goi-ba-thuoc', ten: k, so, loai: 'Nguyên liệu', ta: 'Nhặt được trên đường.' }); }
    if (trongTruyen()) for (const id of Object.keys(Truyen.st.do)) if (id !== 'tui-thuoc') r.push({ hinh: { nanh: 'nanh-duong-khang', 'bo-khi-tan': 'bo-khi-tan' }[id] || 'goi-ba-thuoc', ten: KICH_BAN.vatPham[id], so: 1, loai: 'Vật phẩm truyện', ta: 'Có được khi làm nhiệm vụ. Không bán, không mất.' });
    return r;
  }
  const oDo = (x, i, dang, f) => { const e = tao('button', 'o'); e.append(icon(x.hinh)); if (x.so > 1) tao('em', '', e, String(x.so)); e.setAttribute('aria-label', `${x.ten}, ${x.so}`); e.setAttribute('aria-pressed', i === dang); e.onclick = f; return e; };
  function veTui() {
    const m = monDo(); chonDo = Math.max(0, Math.min(chonDo, m.length - 1)); phu.textContent = `${DanhTieng.xem('thanh').linhThach} linh thạch`;
    ds.replaceChildren(...Array.from({ length: Math.max(15, Math.ceil(m.length / 5) * 5) }, (_, i) => m[i] ? oDo(m[i], i, chonDo, () => { chonDo = i; ve(); }) : tao('span', 'o')));
    const x = m[chonDo]; if (!x) return moTa(icon('tui'), 'Túi còn trống', '', 'Hạ quái ở Ruộng bậc thang và Hang linh thạch thì có da, nanh, bán được ở Thanh Hà thành. Linh thạch vào thẳng ví.'); const them = [];
    if (x.dung) them.push(nut('Uống', x.dung, 1)); else if (x.kieu === 'dan') { them.push(nut('Uống', () => Do.dungDan(x.ten), 1), tao('small', '', null, 'Gắn vào ô bấm nhanh:'), hang(...[0, 1, 2].map(i => { const e = nut(`Ô ${i + 1}`, () => Do.ganDan(x.ten, i)); e.setAttribute('aria-pressed', Do.mac().dan[i] === x.ten); return e; }))); }
    else if (x.kieu === 'phu') them.push(Do.mac().phu === x.ten ? nut('Bỏ khỏi ô phù', () => Do.coi('phu')) : nut('Mang vào ô phù', () => Do.macDo(x.ten), 1)); else if (x.kieu === 'do') them.push(nut('Mặc', () => { Do.macDo(x.ten); return 'Đã mặc ' + x.ten; }, 1));
    moTa(icon(x.hinh), x.ten, `${x.loai}, có ${x.so}`, x.ta, [...them, loiBao()]);
  }

  // ---- Trang bị: bảy ô và ô phù riêng, mỗi ô tăng một thứ (Khang duyệt 28/12). Áo phái là hình và bộ chiêu, áo mua ở tiệm là chỉ số
  const O_ = Object.entries(Do.O_DO), TANG = { 'vu-khi': 'Tăng sát thương', mu: 'Tăng linh lực', ao: 'Tăng khí huyết', quan: 'Tăng thế thủ', giay: 'Tăng tốc độ', nhan: 'Hồi linh lực nhanh hơn', 'phap-bao': 'Thêm một chiêu', phu: 'Dùng một lần, ra tức thì' }, NOI = o => ['vu-khi', 'nhan', 'phap-bao'].includes(o) ? 'Thợ rèn' : 'Người bán hàng rong';
  function nguoiDung() { const [c, q] = Chung.vai(104, 124), { ng } = Chung, cu = [ng.h, ng.lat, ng.chay, ng.t]; q.imageSmoothingEnabled = false; Object.assign(ng, { h: 'xuong', lat: false, chay: false, t: 0 }); try { Chung.veNguoi(q, 52, 114); } finally { [ng.h, ng.lat, ng.chay, ng.t] = cu; } c.className = 'nguoi'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Nhân vật của bạn'); return c; }
  const tenAo = () => Chung.AO.find(a => a[0] === Chung.ng.ao)?.[1] || '';
  function veTrangBi() {
    phu.textContent = trongTruyen() ? Truyen.ten : '';
    if (dangAo) { phu.textContent = 'Chọn áo'; hop.classList.add('ao'); ds.replaceChildren(...Chung.AO.map(([ma, t]) => { const e = tao('button', '', null, t); e.setAttribute('aria-pressed', ma === Chung.ng.ao); e.onclick = async () => { e.disabled = true; await Di.macAo(ma).catch(console.error); if (!b.hidden && dangAo) { const y = ds.scrollTop; ve(); ds.scrollTop = y; } }; return e; }));
      ct.replaceChildren(nguoiDung()); tao('b', '', ct, tenAo()); const n = tao('button', 'chinh', ct, 'Xong'); n.onclick = () => { dangAo = false; ve(); }; tao('p', '', ct, Chieu.BC.PHAI[Chung.ng.ao] ? 'Áo này có bộ chiêu của phái, xem ở thẻ Công pháp.' : 'Phái này chưa ghép chiêu, mặc vào thì chưa đánh được.'); return; }
    const luoi = tao('div', 'luoi'), m = Do.mac(); luoi.append(...O_.map(([ma, t], i) => { const e = tao('button', 'o'); e.append(icon(m[ma] ? Do.MON[m[ma]].hinh : 'o-' + ma)); e.setAttribute('aria-label', `${t}: ${m[ma] || 'trống'}`); e.setAttribute('aria-pressed', i === chonO); e.onclick = () => { chonO = i; ve(); }; return e; })); ds.replaceChildren(nguoiDung(), luoi);
    const [ma, t] = O_[chonO], co = m[ma], x = Do.MON[co], khac = Object.keys(Do.tui()).filter(k => k !== co && (ma === 'phu' ? Do.MON[k]?.loai === 'phu' : Do.MON[k]?.o === ma)), them = [];
    if (co) them.push(nut(ma === 'phu' ? 'Bỏ khỏi ô phù' : 'Cởi ra', () => Do.coi(ma))); if (khac.length) them.push(tao('small', '', null, 'Trong túi:'), ...khac.map(k => nut(k, () => Do.macDo(k), 1)));
    if (ma === 'ao') { them.push(tao('small', '', null, `Đang khoác áo ${tenAo()}: áo khoác chọn hình và bộ chiêu.`)); if (!trongTruyen()) { const n = tao('button', '', null, 'Đổi áo khoác'); n.onclick = () => { dangAo = true; ve(); }; them.push(n); } }
    moTa(icon(co ? x.hinh : 'o-' + ma), co || t, co ? t : TANG[ma], co ? x.ta : khac.length ? 'Ô còn trống, chọn món trong túi để mang.' : `Ô còn trống. ${NOI(ma)} ở Thanh Hà thành có bán.`, [...them, loiBao()]);
  }

  // ---- Tiệm: NhanVat.tiem(mã người bán) mở cùng bảng này với bộ thẻ của tiệm
  let quay = null, chonMua = 0;
  function veMua() {
    const m = Object.keys(Do.MON).filter(k => Do.BAN[the]?.(Do.MON[k])), v = DanhTieng.xem('thanh'); chonMua = Math.min(chonMua, m.length - 1); phu.textContent = `${v.linhThach} linh thạch${v.giam ? `, ${v.ten} bớt ${v.giam}%` : ''}`;
    ds.replaceChildren(...m.map((k, i) => { const e = tao('button', ''); e.append(icon(Do.MON[k].hinh)); const g = tao('span', '', e, k); const q = tao('small', '', g, String(Do.gia(k))); q.append(icon('linh-thach')); e.setAttribute('aria-label', `${k}, ${Do.gia(k)} linh thạch`); e.setAttribute('aria-pressed', i === chonMua); e.onclick = () => { chonMua = i; ve(); }; return e; }));
    const k = m[chonMua], x = Do.MON[k], co = (Do.tui()[k] || 0) + (Do.mac()[x.o] === k ? 1 : 0), g = Do.gia(k), n = nut(`Mua, ${g} linh thạch`, () => Do.mua(k), 1); n.disabled = v.linhThach < g; moTa(icon(x.hinh), k, `${x.o ? Do.O_DO[x.o] : LOAI[x.loai]}${co ? `, đang có ${co}` : ''}`, x.ta, [n, v.linhThach < g ? tao('small', '', null, `Còn thiếu ${g - v.linhThach} linh thạch`) : null, loiBao()]);
  }
  function veBan() {
    const m = Object.entries(Do.tui()).filter(([k, so]) => so > 0 && Do.MON[k]?.ban).map(([ten, so]) => ({ ...Do.MON[ten], ten, so })); chonDo = Math.max(0, Math.min(chonDo, m.length - 1)); phu.textContent = `${DanhTieng.xem('thanh').linhThach} linh thạch`; ds.replaceChildren(...Array.from({ length: 15 }, (_, i) => m[i] ? oDo(m[i], i, chonDo, () => { chonDo = i; ve(); }) : tao('span', 'o')));
    const x = m[chonDo]; if (!x) return moTa(icon('tui'), 'Không có gì để bán', '', 'Tiệm mua da và nanh. Hạ quái ở Ruộng bậc thang và Hang linh thạch thì có.', [loiBao()]); moTa(icon(x.hinh), x.ten, `Có ${x.so}, mỗi cái ${x.ban} linh thạch`, x.ta, [nut(`Bán 1, được ${x.ban}`, () => Do.ban(x.ten, 1), x.so === 1), x.so > 1 ? nut(`Bán hết, được ${x.so * x.ban}`, () => Do.ban(x.ten, x.so), 1) : null, loiBao()]);
  }

  // ---- Chỉ số: chỉ ghi số đang chạy thật trong game
  function chiSo() {
    const n = Chieu.n, c = Chieu.BC.canhCua(n), t = Chieu.congPhap().ds.at(-2), pt = c.khien ? Math.round(Math.min(.8, c.giam + (n.themThu || 0)) * 100) + '%' : 'Chưa mở', khu = (window.CANH && !trongTruyen() ? ['lang', 'thanh', 'ruong', 'hang'] : ['lang', 'ruong']).filter(k => window.DAN?.[k]);
    return [['nguoi', 'Cảnh giới', c.ten, 'Lên cảnh giới thì mở thân pháp, khiên mạnh hơn và vùng đất mới.'], ['tim', 'Khí huyết', `${Math.round(n.mau)}/${n.mauMax || 100}`, 'Về 0 thì kiệt sức. Uống thuốc trị thương để hồi.'], ['giot', 'Linh lực', `${Math.round(n.linh)}/${n.linhMax || 100}`, 'Dùng để đỡ đòn và bay. Tự hồi dần khi không dùng.'], ['khien', 'Thế thủ', pt, c.khien ? `Giữ nút khiên để dựng ${c.khien}, giảm ${pt} sát thương.${c.phan ? ' Bấm đúng nhịp thì phản đòn.' : ''}` : 'Linh lực chưa đủ để dựng khiên. Tới Luyện Khí tầng 4 thì mở Linh Khí Tráo.'], ['gio', 'Thân pháp', `${Math.floor(n.suc)}/3`, `${t.ten}: ${t.ta.replace(/\.?$/, '.')} Mỗi lần né tốn một vạch, vạch tự hồi.`],
      ['kiem-1', 'Sát thương', `${Math.round((n.heCong || 1) * 100)}%`, 'Mức thường là 100%. Vũ khí và Liệt Dương Hoàn làm tăng.'], ['giay-2', 'Tốc độ', `${Math.round(Do.toc * 100)}%`, 'Mức thường là 100%. Giày và Khinh Phong Hoàn làm tăng.'],
      ['linh-thach', 'Linh thạch', String(DanhTieng.xem('thanh').linhThach), 'Kiếm từ đánh quái và giúp người. Dùng mua đan, phù, trang bị ở Thanh Hà thành.'], ...khu.map(k => { const x = DanhTieng.xem(k); return ['co', CANH[k].ten, x.ten, `Danh tiếng ${x.diem}${x.ke ? `, tới ${x.ke} thì lên mức kế` : ''}. Giúp người ở ${CANH[k].ten} thì tăng.`]; }), ...(trongTruyen() ? [] : [['sach', 'Cống hiến Kiếm tông', String(DanhTieng.cong('kiem')), 'Làm việc trong sơn môn thì có. Sau này đổi sách chiêu ở Tàng Kinh Các.']])];
  }
  function veChiSo() { const m = chiSo(); chonSo = Math.min(chonSo, m.length - 1); phu.textContent = trongTruyen() ? Truyen.ten : ''; ds.replaceChildren(...m.map(([h, t, s], i) => { const e = tao('button', ''); e.append(icon(h)); tao('span', '', e, t); tao('b', '', e, s); e.setAttribute('aria-pressed', i === chonSo); e.onclick = () => { chonSo = i; ve(); }; return e; })); const x = m[chonSo]; moTa(icon(x[0]), x[1], x[2], x[3]); }

  // ---- Công pháp: ba thẻ con; bên trái là mô tả, bên phải là cây chiêu theo tầng sách của tông môn (Khang gửi ảnh mẫu cách xếp 28/12)
  const CON = [['phai', 'Công pháp'], ['tam', 'Tâm pháp'], ['chung', 'Chung']], TEN_TANG = ['Tầng một', 'Tầng hai', 'Tuyệt kỹ'], HOC = ['Chưa học. Sách tầng một ở Tàng Kinh Các của tông môn.', 'Chưa học. Lên nội môn mới mở tầng hai của Tàng Kinh Các.', 'Chưa học. Tới Trúc Cơ, vào nội môn thì được sư phụ dạy.'];
  let con = 'phai', chonSach = '', chonChung = 0;
  const chep = h => { if (!h.getContext) return h.cloneNode(); const c = Object.assign(document.createElement('canvas'), { width: h.width, height: h.height }); c.getContext('2d').drawImage(h, 0, 0); return c; };
  function cayChieu() { // mọi cuốn của phái: { ten, ta, loai, tang, o: ô đang mang hoặc -1, khoa }; phái chưa ghép đủ sách thì chỉ có mấy chiêu đang mang
    const hai = window.TANG_HAI?.[Chieu.phai] || [], mang = d.ds.filter(x => x.i !== undefined), co = [...Chieu.sach(0), ...Chieu.sach(3)]; if (!co.length || !mang.length) return mang.map(x => ({ ...x, tang: x.i === 3 ? 2 : 0, o: x.i }));
    return co.map(x => { const o = mang.some(q => q.i === x.o) ? x.o : -1; return { ...x, o, tang: x.loai === 'Tuyệt kỹ' ? 2 : hai.includes(x.ten) ? 1 : 0, khoa: trongTruyen() && o < 0 }; });
  }
  const nutChieu = (x, dang, f) => { const e = tao('button', 'nc' + (x.khoa ? ' khoa' : '')); e.append(x.hinh); if (x.o >= 0) tao('em', '', e, x.o === 3 ? '★' : String(x.o + 1)); e.dataset.ten = x.ten; e.setAttribute('aria-label', `${x.ten}${x.khoa ? ', chưa học' : x.o >= 0 ? ', đang mang' : ''}`); e.setAttribute('aria-pressed', dang); e.onclick = f; return e; };
  function vePhai() {
    const cay = cayChieu(); if (!cay.length) { ds.replaceChildren(); return moTa(icon('sach'), 'Chưa có công pháp', '', trongTruyen() ? 'Phàm nhân chưa tu luyện được. Vào một phái ở đài thu đồ thì học chiêu đầu tiên.' : 'Phái này chưa ghép chiêu.'); }
    let x = cay.find(q => q.ten === chonSach); if (!x) { x = cay.find(q => q.o === 0) || cay[0]; chonSach = x.ten; } const nutCua = q => nutChieu(q, q === x, () => { chonSach = q.ten; ve(); });
    const du = cay.length > 4, ra = []; if (du) { const h = tao('div', 'cot dau-cot'); for (const [t] of NHOM) tao('small', '', h, t); ra.push(h); }
    for (let t = 0; t < 3; t++) { const v = cay.filter(q => q.tang === t); if (!v.length) continue; const nay = tao('h3', '', null, TEN_TANG[t]); ra.push(nay); const h = tao('div', t === 2 ? 'cot cuoi' : 'cot'); if (du && t < 2) for (const [, loai] of NHOM) tao('div', 'nhanh', h).append(...v.filter(q => loai.includes(q.loai)).map(nutCua)); else h.append(...v.map(nutCua)); ra.push(h); }
    if (!du) ra.push(tao('p', 'nhac', null, 'Phái này đang ghép dần cho đủ 28 cuốn.')); ds.replaceChildren(...ra);
    const them = []; if (x.khoa) them.push(tao('small', 'khoa', null, HOC[x.tang])); else if (Chieu.sach(0).length && !trongTruyen()) { // đổi vào ô nào thì bấm ô đó
      const doi = k => { const e = Chieu.doiO(k, x.ma); d = Chieu.congPhap(); return e || 'Đã mang ' + x.ten; }; if (x.tang === 2) { const e = nut(x.o === 3 ? 'Đang mang' : 'Mang theo', () => doi(3), 1); e.disabled = x.o === 3; them.push(e); } else them.push(tao('small', '', null, 'Mang vào ô:'), hang(...[0, 1, 2].map(k => { const e = nut(`Ô ${k + 1}`, () => doi(k)); e.setAttribute('aria-pressed', x.o === k); e.setAttribute('aria-label', `Ô ${k + 1}, đang là ${d.ds[k].ten}`); return e; }))); } else if (x.o >= 0) them.push(tao('small', '', null, 'Đang mang.'));
    moTa(chep(x.hinh), x.ten, [x.loai !== 'Tuyệt kỹ' && x.loai, x.phu].filter(Boolean).join('. '), x.ta.replace(/\.?$/, '.'), [loiBao(), ...them]);
  }
  function veChung() { const m = d.ds.filter(x => x.i === undefined); chonChung = Math.min(chonChung, m.length - 1); ds.replaceChildren(...m.map((x, i) => { const e = tao('button', 'dong-chung'); e.append(x.hinh); tao('span', '', e, x.ten); e.setAttribute('aria-pressed', i === chonChung); e.onclick = () => { chonChung = i; ve(); }; return e; })); const x = m[chonChung]; moTa(chep(x.hinh), x.ten, x.phu, x.ta.replace(/\.?$/, '.')); }
  function veTam() { ds.replaceChildren(...Array.from({ length: 3 }, () => tao('span', 'nc khoa trong'))); moTa(icon('sach'), 'Tâm pháp', 'Chưa mở', 'Tâm pháp là công pháp luyện bên trong, tự có tác dụng, không cần bấm. Phần này chưa mở.'); }
  function veCongPhap() {
    d = Chieu.congPhap(); phu.textContent = [...new Set([d.canh, d.phai])].join(', '); hop.classList.add('con-' + con); nhom.replaceChildren(...CON.map(([ma, t]) => { const e = tao('button', ma === 'tam' ? 'khoa' : '', null, t); e.dataset.con = ma; e.setAttribute('aria-pressed', ma === con); e.onclick = () => { con = ma; ve(); ds.scrollTop = 0; }; return e; }));
    const y = ds.scrollTop; ({ phai: vePhai, tam: veTam, chung: veChung })[con](); ds.scrollTop = y;
  }

  const THE = { tui: ['Túi đồ', 'tui', veTui], 'trang-bi': ['Trang bị', 'ao-2', veTrangBi], 'chi-so': ['Chỉ số', 'nguoi', veChiSo], 'cong-phap': ['Công pháp', 'sach', veCongPhap], 'm-dan': ['Đan', 'dan-khi-huyet', veMua], 'm-phu': ['Phù', 'phu-tan-cong', veMua], 'm-mac': ['Đồ mặc', 'ao-2', veMua], 'm-khi': ['Binh khí', 'kiem-2', veMua], ban: ['Bán đồ', 'linh-thach', veBan] }, BON = ['tui', 'trang-bi', 'chi-so', 'cong-phap'], NUT_THE = {};
  for (const [ma, [t, h]] of Object.entries(THE)) { const e = NUT_THE[ma] = tao('button', ''); e.dataset.the = ma; e.append(icon(h)); tao('span', '', e, t); e.onclick = () => { the = ma; dangAo = false; chonMua = 0; ve(); ds.scrollTop = 0; }; }
  function ve() { hop.className = 'hop ' + the + (quay ? ' tiem' : ''); nhom.replaceChildren(); ten.textContent = quay ? Do.TIEM[quay][0] : THE[the][0]; cot.replaceChildren(...(quay ? Do.TIEM[quay][1] : BON).map(k => NUT_THE[k])); for (const e of cot.children) e.setAttribute('aria-pressed', e.dataset.the === the); THE[the][2](); }
  function tiem(ai) { mo(Do.TIEM[ai][1][0], ai); }
  function mo(t, ai = null) { if (!window.Chieu?.n || !window.Chieu.BC || window.Truyen?.dung) return; quay = ai; chonDo = 0; if (THE[t]) the = t; else if (!BON.includes(the)) the = 'tui'; d = Chieu.congPhap(); dangAo = false; loiNhan = ''; con = 'phai'; NutMap.dung(); ve(); b.hidden = false; dong.focus({ preventScroll: true }); }
  const tat = () => { b.hidden = true; }; dong.onclick = tat; b.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === b) tat(); });
  addEventListener('keydown', e => { const t = { KeyB: 'tui', KeyN: 'trang-bi', KeyG: 'cong-phap' }[e.code]; if (t && !e.repeat) b.hidden ? mo(t) : tat(); else if (e.code === 'Escape' && !b.hidden) tat(); });
  setInterval(() => { if (!b.hidden && window.Chieu?.n?.yen < .4) tat(); if (!b.hidden && the === 'cong-phap') return; if (!b.hidden && the === 'chi-so' && !ds.contains(document.activeElement)) { const m = chiSo(); [...ds.children].forEach((e, i) => { if (m[i] && e.lastChild.textContent !== m[i][2]) e.lastChild.textContent = m[i][2]; }); } }, 200); // đang xem mà bị đánh thì đóng lại
  return { mo, tiem, tat, icon };
})();
