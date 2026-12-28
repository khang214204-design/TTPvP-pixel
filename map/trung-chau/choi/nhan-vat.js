// Menu nhân vật, bốn thẻ: Túi đồ, Trang bị, Chỉ số, Công pháp (Khang duyệt 28/12/2026). Trái là thẻ, giữa là danh sách, phải là mô tả món đang chọn.
// NhanVat.mo('tui' | 'trang-bi' | 'chi-so' | 'cong-phap'); phím B mở Túi đồ, N mở Trang bị. Trong trận chỉ hiện tên chiêu, miêu tả chỉ có ở thẻ Công pháp.
// Đồ quái rơi nằm ở Chieu.n.tui (tên: số), thuốc ở NutMap.thuoc, linh thạch ở DanhTieng, vật phẩm truyện ở Truyen.st.do. Hình: icon/do.webp (bo-ve/ve_icon_do.py).
window.NhanVat = (() => {
  const tao = (t, c, cha, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; cha?.append(e); return e; };
  const ICON = 'tim giot khien gio co sach tui nguoi ao-1 ao-2 ao-3 bo-khi-tan can-khon-quyen chuong-nho da-dao-da da-heo da-nhen dan-giai-doc dan-khi-huyet dan-linh-luc dan-tang-cong dan-tang-thu dan-tang-toc giay-1 giay-2 giay-3 goi-ba-thuoc kiem-1 kiem-2 kiem-3 linh-thach mu-1 mu-2 mu-3 nanh-duong-khang nanh-heo nanh-nhen nhan-1 nhan-2 nhan-3 o-ao o-giay o-mu o-nhan o-phap-bao o-phu o-quan o-vu-khi phap-bao-chuong phap-bao-kinh phu-bao phu-di-chuyen phu-ho-than phu-tan-cong quan-1 quan-2 quan-3 thuoc-tri-thuong yeu-dan-hoa yeu-dan-kim yeu-dan-moc yeu-dan-tho yeu-dan-thuy'.split(' '), icon = ma => { const e = tao('i', 'do'); e.style.setProperty('--i', ICON.indexOf(ma)); return e; };
  const b = tao('section', '', null); b.id = 'nhan-vat'; b.hidden = true; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Nhân vật');
  const hop = tao('div', 'hop', b), cot = tao('nav', '', hop), dau = tao('div', 'dau', hop), ten = tao('h2', '', dau), phu = tao('span', '', dau), dong = tao('button', 'dong', dau, 'Đóng'), giua = tao('div', 'giua', hop), nhom = tao('div', 'nhom', giua), ds = tao('div', 'ds', giua), ct = tao('div', 'ct', hop); document.getElementById('toi').before(b); cot.setAttribute('aria-label', 'Thẻ');
  let d, chon = 0, o = -1, xem = 0, the = 'trang-bi', chonDo = 0, chonO = 2, chonSo = 0, dangAo = false, loiNhan = ''; // o: ô chiêu đang chọn sách, -1 là không chọn; dangAo: đang xem danh sách áo
  const NHOM = [['Một mục tiêu', ['Một mục tiêu']], ['Đường, quạt', ['Đường thẳng', 'Quạt']], ['Vùng, quanh mình', ['Vùng', 'Quanh mình']], ['Bẫy, hộ thân', ['Bẫy', 'Hộ thân']]]; // sách nhiều nên chia theo kiểu đánh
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

  // ---- Công pháp
  const veSach = () => { // chọn sách cho một ô
    const v = Chieu.sach(o), m = v[xem], cu = d.ds[o]; hop.classList.add('chon'); phu.textContent = o === 3 ? 'Chọn tuyệt kỹ' : `Chọn chiêu cho ô ${o + 1}`; const thuoc = o < 3 && NHOM.find(n => n[1].includes(m.loai)); nhom.replaceChildren(...(thuoc ? NHOM : []).map(n => { const e = tao('button', '', null, n[0]); e.setAttribute('aria-pressed', n === thuoc); e.onclick = () => { xem = v.findIndex(x => n[1].includes(x.loai)); ve(); }; return e; })); ds.replaceChildren(...v.map((x, i) => { if (thuoc && !thuoc[1].includes(x.loai)) return null; const n = tao('button', ''); n.append(x.hinh); const g = tao('span', '', n, x.ten); if (x.o >= 0) tao('small', '', g, 'Đang mang'); else if (!thuoc) tao('small', '', g, x.loai); n.setAttribute('aria-pressed', i === xem); n.onclick = () => { xem = i; ve(); }; return n; }).filter(Boolean));
    ct.replaceChildren(); const g = tao('div', '', tao('div', 'ten', ct)); tao('b', '', g, m.ten); tao('small', '', g, (m.loai === 'Tuyệt kỹ' ? '' : m.loai + '. ') + m.phu); tao('p', '', ct, m.ta + '.'); const h = tao('div', 'hang', ct), mang = tao('button', 'chinh', h, m.o === o ? 'Đang ở ô này' : m.o >= 0 ? `Đổi chỗ với ${cu.ten}` : `Thay ${cu.ten}`), lui = tao('button', '', h, 'Quay lại'), bao = tao('small', 'bao', ct); bao.setAttribute('role', 'status'); mang.disabled = m.o === o;
    mang.onclick = () => { const e = Chieu.doiO(o, m.ma); if (e) { bao.textContent = e; return; } d = Chieu.congPhap(); chon = o;  o = -1; ve(); }; lui.onclick = () => { o = -1; ve(); };
  };
  function veCongPhap() { if (o >= 0) return veSach();
    const m = d.ds[chon]; phu.textContent = [...new Set([d.canh, d.phai])].join(', '); ds.replaceChildren(...d.ds.map((x, i) => { const n = tao('button', ''); n.append(i === chon ? x.hinh.cloneNode() : x.hinh, x.ten); if (i === chon && x.hinh.getContext) n.firstChild.getContext('2d').drawImage(x.hinh, 0, 0); n.setAttribute('aria-pressed', i === chon); n.onclick = () => { chon = i; ve(); }; return n; }));
    ct.replaceChildren(); const t = tao('div', 'ten', ct); t.append(m.hinh); const g = tao('div', '', t); tao('b', '', g, m.ten); if (m.phu) tao('small', '', g, m.phu); tao('p', '', ct, m.ta.replace(/\.?$/, '.')); if (m.nhan && m.nhan !== 'Tuyệt kỹ') tao('small', '', ct, 'Loại đòn: ' + m.nhan); if (m.doi) { const n = tao('button', 'chinh', ct, chon === 3 ? 'Đổi tuyệt kỹ' : 'Đổi chiêu'); n.onclick = () => { o = chon; xem = Math.max(0, Chieu.sach(o).findIndex(x => x.o === o)); ve(); }; }
  }

  const THE = { tui: ['Túi đồ', 'tui', veTui], 'trang-bi': ['Trang bị', 'ao-2', veTrangBi], 'chi-so': ['Chỉ số', 'nguoi', veChiSo], 'cong-phap': ['Công pháp', 'sach', veCongPhap], 'm-dan': ['Đan', 'dan-khi-huyet', veMua], 'm-phu': ['Phù', 'phu-tan-cong', veMua], 'm-mac': ['Đồ mặc', 'ao-2', veMua], 'm-khi': ['Binh khí', 'kiem-2', veMua], ban: ['Bán đồ', 'linh-thach', veBan] }, BON = ['tui', 'trang-bi', 'chi-so', 'cong-phap'], NUT_THE = {};
  for (const [ma, [t, h]] of Object.entries(THE)) { const e = NUT_THE[ma] = tao('button', ''); e.dataset.the = ma; e.append(icon(h)); tao('span', '', e, t); e.onclick = () => { the = ma; o = -1; dangAo = false; chonMua = 0; ve(); ds.scrollTop = 0; }; }
  function ve() { hop.className = 'hop ' + the; nhom.replaceChildren(); ten.textContent = quay ? Do.TIEM[quay][0] : THE[the][0]; cot.replaceChildren(...(quay ? Do.TIEM[quay][1] : BON).map(k => NUT_THE[k])); for (const e of cot.children) e.setAttribute('aria-pressed', e.dataset.the === the); THE[the][2](); }
  function tiem(ai) { mo(Do.TIEM[ai][1][0], ai); }
  function mo(t, ai = null) { if (!window.Chieu?.n || !window.Chieu.BC || window.Truyen?.dung) return; quay = ai; chonDo = 0; if (THE[t]) the = t; else if (!BON.includes(the)) the = 'tui'; d = Chieu.congPhap(); o = -1; dangAo = false; loiNhan = ''; chon = Math.min(chon, d.ds.length - 1); NutMap.dung(); ve(); b.hidden = false; dong.focus({ preventScroll: true }); }
  const tat = () => { b.hidden = true; }; dong.onclick = tat; b.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === b) tat(); });
  addEventListener('keydown', e => { const t = { KeyB: 'tui', KeyN: 'trang-bi' }[e.code]; if (t && !e.repeat) b.hidden ? mo(t) : tat(); else if (e.code === 'Escape' && !b.hidden) tat(); });
  setInterval(() => { if (!b.hidden && window.Chieu?.n?.yen < .4) tat(); if (!b.hidden && the === 'cong-phap') return; if (!b.hidden && the === 'chi-so' && !ds.contains(document.activeElement)) { const m = chiSo(); [...ds.children].forEach((e, i) => { if (m[i] && e.lastChild.textContent !== m[i][2]) e.lastChild.textContent = m[i][2]; }); } }, 200); // đang xem mà bị đánh thì đóng lại
  return { mo, tiem, tat, icon };
})();
