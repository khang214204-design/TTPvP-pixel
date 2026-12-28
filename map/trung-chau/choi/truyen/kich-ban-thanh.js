// Truyện chương 1, đoạn Thanh Hà thành. Lời lấy nguyên văn từ docs/cot-truyen/chuong-1-thanh-lon.md (đã duyệt), đổi xưng hô theo chuong-1-toc-va-tuoi.md. Câu dẫn cảnh (ke) nào tài liệu không có thì chỉ tả việc đang xảy ra.
{
const X = CACH_GOI, ke = s => ({ ke: s }), n = (ai, noi, net, kia) => ({ ai, noi, net, kia }), B = KICH_BAN.buoc, MUA = 'Người mua không lộ mặt', THANH = 'Thanh Hà thành', O = 52, RUOU = 5; // RUOU: giá vò rượu, số thử
const GAC = 'gac-cong', RONG = 'ban-rong', QUAN = 'chu-tuu-quan', DAU = 'dau-gia', REN = 'tho-ren', KHO = 'quan-kho', LAO = 'truong-lao', HV = 'ho-ve', BIA = [2034, 1341], XE = [920, 1290];
Object.assign(KICH_BAN.vatPham, { 'hop-go': 'Hộp gỗ của người mua', 'vu-khi-nanh': 'Vũ khí đúc nanh Đương Khang', chuong: 'Chuông nhỏ của Đương Khang' });
const mm = (ten, hinh, loi, ai, o) => ({ ten, hinh, loi, ai, o });
Object.assign(KICH_BAN.manhMoi, {
  'doan-nien': mm('Thuốc có Đoạn Niên thảo, không tiệm nào bán', 'binh', 'Cỏ tà. Thành chủ cấm bán đã nửa năm nay.', 'Người bán hàng rong', THANH),
  'xe-dem': mm('Cỗ xe nửa đêm ở kho hàng', 'dau', 'Cuối tháng nào cũng có một cỗ xe rời kho hàng lúc nửa đêm. Bánh xe quấn vải, đi không một tiếng động.', 'Chủ tửu quán', THANH),
  'sau-rem': mm('Người mua ngồi sau rèm, hay ho', 'hoi-tho', 'Khách ngồi sau rèm. Ta chỉ nghe tiếng ho.', 'Người chủ trì đấu giá', THANH),
  'o-van-hoa': mm('Người mua ở ngay Vãn Hòa thôn', 'ba-binh', 'Hộp gỗ, một chiếc. Giờ Tý, không ghi nơi gửi, nơi nhận là Vãn Hòa thôn.', 'Sổ kho hàng', THANH),
});

// ---------------- các phái ở đài thu đồ: phái đã có bộ chiêu mới nhận người
const PHAI = { 'kiem-tong': ['Kiếm tông', 'Áp sát, đánh nhanh.', 2290, 1165, 'Kiếm Ảnh Phân Quang'], 'dan-tong': ['Đan tông', 'Lửa và độc, hồi sức.', 1800, 1165, 'Đan Hỏa'], 'nho-mon': ['Nho môn', 'Viết chữ, cấm đoán.', 1800, 1292, 'Chữ Trảm'], 'dao-mon': ['Đạo môn', 'Giữ xa, sét và ngũ hành.', 2288, 1300, 'Ngũ Hành Bạo Phá'] };
const HANH = [['kim', 'Kim', 'Sắc bén. Nhớ giữ cho mình một cái vỏ.'], ['moc', 'Mộc', 'Bền bỉ. Gãy một cành thì mọc cành khác.'], ['thuy', 'Thủy', 'Mềm mại. Đá cứng mấy cũng có ngày mòn.'], ['hoa', 'Hỏa', 'Rực rỡ. Đốt đường mà đi, đừng đốt chính mình.'], ['tho', 'Thổ', 'Vững vàng. Ngã ở đâu, đứng dậy ở đó.']];
let bia = 0; // giờ bia bắt đầu sáng năm màu, chỉ để vẽ
async function chamBia(T) {
  const x = X(), L = (s, net) => n(LAO, s, net);
  if (T.st.can) return T.noi([ke('Người của các phái đứng dưới cờ, chờ bạn chọn.')]);
  await T.toi(() => { T.dat(2012, 1352, 'len'); T.nhin(140); }, .5); await T.noi([ke('Tấm bia đá đứng giữa quảng trường. Trưởng lão ngồi bên lư hương.'), L('Đặt tay lên bia.'), { lam: () => { bia = performance.now(); } }, ke('Bia sáng lên năm màu cùng lúc. Đám đông im lặng nhìn.'), L('Năm hành đều đang gọi. Ngươi nghe tiếng của hành nào?'),
    { ghi: 'linh-can', chon: HANH.map(([ma, ten, dap]) => ({ lam: ten, dap: [{ lam: () => T.linhCan(ma) }, ke(`Bia chỉ còn một màu ${ten}. Từ đây chiêu của bạn mang màu và hiệu ứng của hành ${ten}.`), L(dap)] })) },
    L('Linh căn đã có. Giờ ta hỏi ngươi một câu. Vì sao muốn tu tiên?'),
    { ghi: 'vi-sao-tu-tien', chon: [{ noi: `Để cứu ${x.meToi}.`, dap: L('Vậy nhớ lấy hôm nay. Nhiều kẻ tu tới cuối, đã quên mình muốn cứu ai.') }, { noi: 'Để không ai ức hiếp được ta.', dap: L('Mạnh lên không khó. Biết dừng tay mới khó.') }, { noi: 'Để sống thật lâu.', dap: L('Thật thà đấy. Nhưng đi lệch một bước là thành tà tu.') }] },
    ke('Người của các phái đứng dưới cờ. Nói chuyện, xem họ múa thử chiêu, rồi chọn một phái.')]);
}
async function muaThu(T, ma) { // người của phái đánh thử vào hình nộm
  const [, , X0, Y0, ten] = PHAI[ma], ben = X0 < 2048 ? 1 : -1, C = Chieu.BC, m0 = C.PHAI[ma].chieu.concat([0, 1, 2, 3].map(k => { try { return C.cong.goc(ma, k); } catch { return null; } })).find(m => m?.ten === ten), d = Chieu.themNom(X0 + ben * 150, Y0 + 24), a = Math.atan2(48, ben * 150), gia = { x: X0 + ben * 14, y: Y0 + 4, goc: a, mau: 100, linh: 100, suc: 3, tang: 5, bat: 0, canh: 'truc' };
  T.dat(X0 + ben * 40, Y0 + 96, 'len'); await T.sau(.5); T.bao(ten, 2600); C.tha(m0, ma, gia, a, { dx: d.x, dz: d.y / .5, dich: d }); await T.sau(3); Chieu.bot(d);
}
const hoiPhai = ma => async T => {
  const [ten, y] = PHAI[ma];
  if (T.st.phai) return T.noi([ke(T.st.phai === ma ? `Đồng môn ${ten} gật đầu chào bạn.` : `Bạn đã là đệ tử ${PHAI[T.st.phai][0]}.`)]); if (!T.st.can) return T.noi([ke('Phải chạm bia đá trước. Trưởng lão đang chờ bên lư hương.')]);
  for (;;) {
    let k = 2; await T.noi([ke(`Cờ ${ten}. ${y}`), { chon: [{ lam: 'Xem múa thử chiêu', dap: { lam: () => { k = 0; } } }, { lam: `Vào ${ten}`, dap: { lam: () => { k = 1; } } }, { lam: 'Xem phái khác' }] }]); if (k === 2) return; if (k === 0) { await muaThu(T, ma); continue; }
    await T.toi(() => T.vaoPhai(ma), .3); const c = Chieu.congPhap().ds; T.st.do['ao-phai'] = 1; HoiThoai.the('Cảnh giới', 'Luyện Khí', `Đệ tử ngoại môn ${ten}`); HoiThoai.the('Chiêu đầu tiên', c[0].ten); HoiThoai.the('Sách thân pháp', c.at(-2).ten);
    await T.noi([ke(`Bạn mặc áo đệ tử ngoại môn ${ten}, nhận chiêu ${c[0].ten} và sách thân pháp ${c.at(-2).ten}.`)]); if (T.st.buoc === 'thu-do') await T.toi(() => T.sang('kho-dem'), .3); return;
  }
};
const DAI = Object.fromEntries([[LAO, chamBia], ...Object.keys(PHAI).map(p => ['phai-' + p, hoiPhai(p)])]);

// ---------------- hỏi ba người
const BA = [[RONG, 'Người bán hàng rong', 'doan-nien'], [QUAN, 'Chủ tửu quán', 'xe-dem'], [DAU, 'Người chủ trì đấu giá', 'sau-rem']], soHoi = T => BA.filter(b => T.co(b[2])).length;
async function du(T, id) { T.mm(id); if (soHoi(T) >= 3) await T.sang('kho-ngay'); }
const tinXe = [n(QUAN, 'Cuối tháng nào cũng có một cỗ xe rời kho hàng lúc nửa đêm. Bánh xe quấn vải, đi không một tiếng động.'), n(QUAN, 'Đêm nay lại là cuối tháng.')];
const RIENG = {
  [RONG]: async T => { const r = s => n(RONG, s); await T.noi([ke('Bạn mở gói bã thuốc đặt lên quầy linh thảo.'), r('Cất đi mau! Trong bã này có Đoạn Niên thảo.'), { ghi: 'hoi-rong', chon: [{ noi: 'Đoạn Niên thảo là gì?', dap: r('Cỏ tà. Thành chủ cấm bán đã nửa năm nay.') }, { noi: 'Tiệm nào còn bán?', dap: r('Không tiệm nào dám bày. Hỏi nữa là ta dọn hàng.') }] }]); await du(T, 'doan-nien'); },
  [QUAN]: async T => {
    if (T.st.say) return T.noi([ke('Ba gã say còn đang phá quán.')]); if (T.st.ruou) { await T.noi(tinXe); return du(T, 'xe-dem'); } let k = -1, thieu = false; await T.noi([n(QUAN, 'Muốn hỏi tin thì gọi rượu trước. Quy củ của quán.'), { chon: [{ lam: `Mua một vò rượu (${RUOU} linh thạch)`, dap: { lam: () => { k = 0; thieu = !DanhTieng.tieu(RUOU); if (!thieu) { T.st.ruou = 1; T.luu(); } /* thoát giữa chừng thì lần sau khỏi trả tiền lại */ } } }, { lam: 'Đuổi giúp ba gã say đang phá quán', dap: { lam: () => { k = 1; } } }] }, () => k === 0 ? thieu ? ke('Bạn không đủ linh thạch. Ba gã say vẫn đang phá quán.') : tinXe : ke('Ba gã say lảo đảo quay lại nhìn bạn.')]);
    if (k === 0 && !thieu) return du(T, 'xe-dem'); if (k === 1) { T.st.say = 1; T.st.dem = {}; T.luu(); T.thaQuai(); T.bao('Đuổi ba gã say khỏi quán', 2600); }
  },
  [DAU]: async T => { const d = s => n(DAU, s), CAU = [['Ai đã mua?', 'Khách ngồi sau rèm. Ta chỉ nghe tiếng ho.'], ['Người ấy trả bằng gì?', 'Không phải linh thạch. Là linh thảo, hái còn đẫm sương.'], ['Các người không hỏi lai lịch sao?', 'Hỏi thì còn ai dám tới?']], con = new Set([0, 1, 2]);
    const hoi = () => ({ chon: [...[...con].map(i => ({ noi: CAU[i][0], dap: [{ lam: () => con.delete(i) }, d(CAU[i][1]), hoi] })), ...(con.has(0) ? [] : [{ lam: 'Thôi hỏi' }])] }); // phải hỏi ai đã mua rồi mới thôi được, vì manh mối nằm ở câu đó
    await T.noi([d('Đoạn Niên thảo? Nửa năm trước, nhà này từng bán một gốc. Bán xong thì có lệnh cấm.'), () => con.size ? hoi() : null]); await du(T, 'sau-rem'); },
};
const thoRen = T => T.st.do.nanh && !T.st.do['vu-khi-nanh'] ? async T => { await T.noi([ke('Bạn đưa chiếc nanh Đương Khang. Thợ rèn đúc nó vào vũ khí của bạn.')]); T.do('vu-khi-nanh'); } : T.chon('duong-khang') === 0 && T.qua('duong-khang') && !T.st.do.chuong ? async T => { await T.noi([ke('Thợ rèn nhìn Đương Khang nhỏ đi sau bạn, tháo một cái chuông nhỏ tặng nó.'), n(REN, 'Hồi bé ta từng nghe nó kêu. Năm ấy được mùa lớn.')]); T.do('chuong'); } : null;
const quanh = (T, them = {}) => { const r = { ...DAI, ...them }, t = thoRen(T); if (t) r[REN] = t; if (T.st.can && T.st.phai) delete r[LAO]; return r; };

// ---------------- sổ kho: bảng bốn dòng, chạm dòng đáng ngờ nhất
const SO = [['Giờ Ngọ', 'Tửu quán', 'Khách điếm', 'Rượu, mười vò'], ['Giờ Mùi', 'Tiệm rèn', 'Đài thu đồ', 'Kiếm gỗ, hai mươi thanh'], ['Giờ Tý', 'Không ghi', 'Vãn Hòa thôn', 'Hộp gỗ, một chiếc'], ['Giờ Dần', 'Vãn Hòa thôn', 'Không ghi', 'Linh thảo, ba bó']];
const moSo = () => new Promise(xong => {
  const g = document.createElement('div'); g.id = 'so-kho'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', 'Sổ kho'); g.innerHTML = '<div class="trang"><h2>Sổ kho, chạm dòng đáng ngờ nhất</h2><div class="dau"><span>Giờ</span><span>Nơi gửi</span><span>Nơi nhận</span><span>Hàng</span></div></div>';
  const tat = i => { removeEventListener('keydown', phim, true); g.remove(); xong(i); }, phim = e => { e.stopImmediatePropagation(); if (SO[e.key - 1]) tat(e.key - 1); };
  SO.forEach((d, i) => { const b = document.createElement('button'); b.append(...d.map(t => Object.assign(document.createElement('span'), { textContent: t }))); b.onclick = e => { e.stopPropagation(); tat(i); }; g.firstChild.append(b); }); g.addEventListener('pointerdown', e => e.stopPropagation()); addEventListener('keydown', phim, true); document.getElementById('khung').append(g);
});
const docSo = () => { let k; return [{ lam: async () => { k = await moSo(); } }, () => k === 2 ? ke('Hộp gỗ, một chiếc. Xe không chỉ chở linh thảo ra, nó còn chở hàng cấm vào.') : [n(KHO, k === 3 ? 'Đó là tiền công. Thứ được mua mới đáng xem.' : 'Giữa trưa thì có gì phải giấu?'), ...docSo()]]; };

// ---------------- từng bước
const NGAY = [7, 17.4];
B['nguoi-mua'] = { khu: 'thanh', gio: [7, 11], cho: [1010, 790], viec: () => ({ ten: MUA, buoc: 'Vào Thanh Hà thành dò hỏi. Còn hai ngày', nguoi: 'Đệ tử gác cổng' }), boQua(T) { T.st.chon['gac-cong'] ??= 0; },
  toi: { x: 1010, y: 760, r: 190, async lam(T) {
    const x = X(), g = s => n(GAC, s); await T.noi([ke('Người xếp hàng dài qua cầu đá. Cờ đỏ, cờ xanh treo khắp phố. Hôm nay là ngày các phái mở đài thu đồ.'), g('Dừng bước. Vào Thanh Hà thành có việc gì?'),
      { ghi: 'gac-cong', chon: [{ noi: 'Ta tới hỏi về vụ án ở Vãn Hòa thôn.', dap: g('Án tà tu do tông môn xử. Phàm nhân miễn hỏi.') }, { noi: `${x.Hoa(x.meToi)} bị oan. Cho ta gặp tiên sư.`, dap: g('Ngày nào cũng có người nói câu ấy.') }, { noi: 'Ta tới dự thu đồ.', dap: g('Vậy thì nhanh chân. Mặt trời lặn là đóng đài.') }] }, g('Muốn tông môn nghe ngươi nói, trước hết phải là người của tông môn.')]);
    await T.sang('hoi-thanh');
  } } };
B['hoi-thanh'] = { khu: 'thanh', gio: NGAY, cho: [1500, 1020], viec: T => { const q = T.st.say ? null : BA.find(b => !T.co(b[2])); return { ten: MUA, buoc: T.st.say ? `Đuổi ba gã say khỏi quán (${T.st.dem['ga-say'] || 0}/3)` : `Đem gói bã thuốc đi hỏi trong thành (${soHoi(T)}/3)${T.st.phai ? '' : '. Dự thu đồ trước hoặc sau đều được'}`, ...(T.st.say ? { x: 1180, y: 800, tam: 200 } : { nguoi: q?.[1] }) }; },
  cham: T => quanh(T, Object.fromEntries(BA.filter(b => !T.co(b[2])).map(b => [b[0], RIENG[b[0]]]))), danh: T => !!T.st.say, ha: { 'ga-say': 3 }, quai: T => T.st.say ? [['ga-say', 1200, 800, 40, 'ga-say-1'], ['ga-say', 1270, 850, 40, 'ga-say-2'], ['ga-say', 1120, 840, 40, 'ga-say-1']].slice(T.st.dem['ga-say'] || 0) : [],
  async xong(T) { delete T.st.say; Chieu.n.mau = Math.max(Chieu.n.mau, 60); await T.noi([ke('Ba gã say bỏ chạy. Chủ tửu quán lau tay, bước ra.'), ...tinXe]); await du(T, 'xe-dem'); },
  boQua(T) { delete T.st.say; for (const b of BA) if (!T.co(b[2])) T.st.mm.push(b[2]); } };
B['kho-ngay'] = { khu: 'thanh', gio: NGAY, cho: [1090, 1300], viec: () => ({ ten: MUA, buoc: 'Tới kho hàng hỏi về cỗ xe nửa đêm', nguoi: 'Quản kho' }),
  cham: T => quanh(T, { [KHO]: async T => { await T.noi([n(KHO, 'Sổ kho chỉ mở cho người của tông môn. Ngươi là ai?'), ke(T.st.phai ? 'Quản kho nhìn áo đệ tử của bạn, hẹn nửa đêm quay lại.' : 'Phải vào một phái ở đài thu đồ rồi mới hỏi được.')]); if (T.st.phai) await T.toi(() => T.sang('kho-dem'), .3); else await T.sang('thu-do'); } }) };
B['thu-do'] = { khu: 'thanh', gio: NGAY, cho: [2048, 1340], viec: T => ({ ten: MUA, buoc: T.st.can ? 'Chọn một phái dưới cờ' : 'Chạm bia đá ở đài thu đồ', ...(T.st.can ? { x: 2048, y: 1330, tam: 330 } : { nguoi: 'Trưởng lão' }) }), cham: quanh, async boQua(T) { if (!T.st.can) T.linhCan('hoa'); T.st.chon['vi-sao-tu-tien'] ??= 0; if (!T.st.phai) await T.vaoPhai('kiem-tong'); } };
B['kho-dem'] = { khu: 'thanh', gio: [22.9, 23.9], cho: [1090, 1300], viec: () => ({ ten: MUA, buoc: 'Nửa đêm, quay lại kho hàng', nguoi: 'Quản kho' }), boQua: T => T.co('o-van-hoa') || T.st.mm.push('o-van-hoa'),
  cham: { [KHO]: async T => { await T.noi([n(KHO, 'Thì ra là đệ tử tông môn. Thất lễ rồi. Sổ đây, xem nhanh cho.'), ...docSo()]); T.mm('o-van-hoa'); await T.noi([n(KHO, 'Cỗ xe đang ở sân sau. Ta chưa thấy gì hết.')]); await T.sang('san-kho'); } } };
B['san-kho'] = { khu: 'thanh', gio: [22.9, 23.95], cho: [1090, 1300], viec: T => ({ ten: MUA, buoc: `Hai hộ vệ áo đen chắn cỗ xe (${(T.st.dem['ho-ve-dao'] || 0) + (T.st.dem['ho-ve-phi-toa'] || 0)}/2)`, x: 1010, y: 1300, tam: 160 }), danh: () => true, ha: { 'ho-ve-dao': 1, 'ho-ve-phi-toa': 1 },
  quai: T => [['ho-ve-dao', 1010, 1296, 0], ['ho-ve-phi-toa', 948, 1262, 0]].filter(q => !T.st.dem[q[0]]),
  async vao(T) { // Đương Khang đi theo thì húc ngã một tên lúc mở trận
    await T.noi([ke('Hai hộ vệ áo đen chắn trước cỗ xe.')]); if (T.chon('duong-khang') !== 0) return; await T.sau(.5); const d = Chieu.nom.find(d => d.ma === 'ho-ve-dao'), b = Chieu.n.ban; if (!d || !b) return; [b.x, b.y] = [d.x + 34, d.y + 6]; d.trung({ st: 110, day: 40, nga: true, goc: Math.PI, khung: 0 }); d.lau = 2.2; T.bao('Đương Khang húc ngã một tên', 2400); },
  async xong(T) {
    const h = s => n(HV, s); await T.noi([ke('Tên cầm đao bỏ chạy. Tên còn lại quỳ xuống.'), h('Ta chỉ giao hàng! Đặt hộp ở gốc cây đầu thôn rồi đi. Sáng ra, linh thảo đã nằm sẵn ở đó.'), h('Ta chưa từng thấy mặt kẻ nhận.'), ke('Trong hộp có một gốc Đoạn Niên thảo và mảnh giấy đóng nửa con dấu đỏ.')]);
    T.do('hop-go'); await T.toi(async () => { donHoVe(); await T.sang('trinh-hop'); }, .3); }, boQua(T) { T.st.do['hop-go'] = 1; donHoVe(); } };
function donHoVe() { for (const d of [...Chieu.nom]) if (/^ho-ve/.test(d.ma)) Chieu.bot(d); }
B['trinh-hop'] = { khu: 'thanh', gio: [4.5, 5.5], cho: [1900, 1400], viec: () => ({ ten: MUA, buoc: 'Gần sáng, đem chiếc hộp tới quảng trường cho trưởng lão', nguoi: 'Trưởng lão' }), boQua(T) { T.st.ngay = 1; },
  cham: { [LAO]: async T => { const x = X(), L = s => n(LAO, s); await T.noi([ke('Trưởng lão xem chiếc hộp rất lâu.'), L(`Người mua ở Vãn Hòa thôn. Chứng cứ này chỉ càng buộc tội ${x.lao ? 'con gái ngươi' : x.meNguoi}.`), { ghi: 'trinh-hop', chon: [{ noi: `${x.Hoa(x.meToi)} không biết gì về thứ cỏ này!`, dap: L('Ta tin ngươi. Người đi bắt thì chưa chắc.') }, { noi: 'Cho ta tự tra án.', dap: L('Tra án tà tu phải có lệnh bài.') }] }, L('Lệnh bài chỉ trao cho đệ tử thắng tỉ thí. Theo ta về sơn môn.')]); T.st.ngay = 1; await T.sang('ve-son-mon'); } } };
B['ve-son-mon'] = { khu: 'thanh', gio: [5.5, 17.4], cho: [2048, 1340], viec: () => ({ ten: 'Lệnh bài tra án', buoc: 'Lên sơn môn dự tỉ thí. Còn một ngày', x: 2790, y: 850, tam: 200 }), cham: quanh, async vao(T) { T.bao('Truyện viết tới đây. Đoạn Sơn môn đang làm, bạn cứ dạo thành hoặc về thăm làng', 6000); } };

// ---------------- người trong thành theo bước
KICH_BAN.nguoi.thanh = T => {
  const goc = CANH.thanh.nguoiGoc, b = T.st.buoc, dem = ['kho-dem', 'san-kho'].includes(b), gac = [GAC, 'Đệ tử gác cổng', 1090, 742]; if (dem) return [gac, ...(b === 'kho-dem' ? goc.filter(q => q[0] === KHO) : [])];
  return [gac, ...goc.filter(q => !(q[0] === 'chan-truyen' || q[0] === 'ngoai-mon')), ...(b === 'trinh-hop' ? [] : Object.entries(PHAI).map(([p, [ten, , x, y]]) => ['phai-' + p, `Đệ tử ${ten}`, x, y]))];
};
{ const cu = KICH_BAN.canGap; KICH_BAN.canGap = T => { const b = T.st.buoc; return b === 'hoi-thanh' ? [...(T.st.say ? [] : BA.filter(q => !T.co(q[2])).map(q => q[0])), ...(T.st.phai ? [] : T.st.can ? Object.keys(PHAI).map(p => 'phai-' + p) : [LAO])] : b === 'thu-do' && T.st.can ? Object.keys(PHAI).map(p => 'phai-' + p) : cu(T); }; }
KICH_BAN.vat.thanh = T => [{ x: BIA[0], y: BIA[1], tren: 330, ve: (q, x, y, tg) => veBia(q, x, y, tg, T.st.can) }, ...(['kho-dem', 'san-kho'].includes(T.st.buoc) ? [{ x: XE[0], y: XE[1], va: [44, 14], ve: veXe }] : [])];
KICH_BAN.diem.thanh = () => [];
{ // về làng sau khi vào phái: tóc Khương Bách Niên đã đen quá nửa
  const lang = KICH_BAN.nguoi.lang, ranh = KICH_BAN.ranh, K3 = 'khuong-bach-nien-3'; KICH_BAN.nguoi.lang = T => lang(T).map(q => T.st.phai && q[0] === 'khuong-bach-nien-2' ? [K3, ...q.slice(1)] : q);
  KICH_BAN.ranh = (T, ma) => {
    const x = X(), k = s => n(K3, x.lao ? s.replace('lão phu', 'ta') : s);
    if (ma === K3) return T.st.da['bia-cu'] ? [k('Vào được tông môn rồi sao? Tốt. Tốt lắm.')] : (T.st.da['bia-cu'] = 1, [ke('Tóc Khương Bách Niên đã đen quá nửa. Dân làng khen thuốc của ông tốt.'), k('Vào được tông môn rồi sao? Tốt. Tốt lắm.'), k('Năm xưa, lão phu cũng từng đặt tay lên tấm bia ấy.'), { ghi: 'bia-cu', chon: [{ noi: 'Bia có sáng không?', dap: k('Có. Chỉ là sáng quá yếu, không ai buồn nhìn.') }, { noi: 'Đại phu cũng từng muốn tu tiên?', dap: k('Ai mà chẳng từng muốn.') }] }, ke('Ông che miệng, ho một tiếng, rồi quay vào trong.')]);
    if (ma === GAC) return [n(GAC, T.st.phai ? 'Vậy thì nhanh chân. Mặt trời lặn là đóng đài.' : 'Muốn tông môn nghe ngươi nói, trước hết phải là người của tông môn.')].slice(T.st.phai ? 1 : 0).concat(T.st.phai ? [ke('Đệ tử gác cổng thấy áo tông môn, tránh đường cho bạn.')] : []);
    if (ma === LAO && T.st.phai) return [T.st.ngay === 1 ? n(LAO, 'Lệnh bài chỉ trao cho đệ tử thắng tỉ thí. Theo ta về sơn môn.') : ke('Trưởng lão ngồi bên lư hương, mắt nhắm hờ.')]; if (ma === KHO && T.truoc('kho-ngay')) return [n(KHO, 'Sổ kho chỉ mở cho người của tông môn. Ngươi là ai?')]; if (ma === QUAN && T.co('xe-dem')) return [n(QUAN, 'Muốn hỏi tin thì gọi rượu trước. Quy củ của quán.')]; if (ma === DAU && T.co('sau-rem')) return [n(DAU, 'Hỏi thì còn ai dám tới?')];
    return ranh(T, ma);
  };
}

// ---------------- vật vẽ tay: chữ sáng trên bia, cỗ xe
const MAU = { kim: '#ffd84a', moc: '#8fe07a', thuy: '#6ab8ff', hoa: '#ff7a3a', tho: '#d8a050' };
const CHU = [1045, 1067, 1087, 1110, 1131]; // năm chữ có sẵn trên bia, từ trên xuống: kim, mộc, thủy, hỏa, thổ
function veBia(q, x, y, tg, can) { // chữ trên bia sáng theo hành
  const { ng } = Chung, sang = bia ? Math.min(1, (performance.now() - bia) / 900) : 0; if (!can && !sang || (Math.abs(ng.x - x) < 90 && ng.y < y && ng.y > y - 330)) return; // đứng sau đài thì đài ẩn, chữ ẩn theo
  Object.entries(MAU).forEach(([h, m], i) => { const Y = CHU[i], net = m => { q.fillStyle = m; for (let k = -13; k < 13; k += 2) q.fillRect(x + k, Math.round(Y - 2 + k * .5), 2, 5); q.fillRect(x - 2, Y - 8, 5, 17); }; if (can && can !== h) return net('#4c5262'); if (!can && sang <= i / 6) return; const n = Chung.it ? 1 : .8 + .2 * Math.sin(tg * 3 + i); q.save(); q.globalCompositeOperation = 'lighter'; for (const [r, a] of can ? [[60, .16], [40, .24], [22, .34]] : [[46, .1], [30, .16], [17, .24]]) { q.globalAlpha = a * n; q.fillStyle = m; q.beginPath(); q.arc(x, Y, r, 0, 7); q.fill(); } q.restore(); net(m); q.fillStyle = '#fffbe8'; q.fillRect(x - 1, Y - 6, 2, 12); });
}
function veXe(q, x, y) { // cỗ xe phủ bạt, bánh quấn vải
  x = Math.round(x); y = Math.round(y); const o = (a, b, w, h, m) => { q.fillStyle = m; q.fillRect(x + a, y + b, w, h); }; q.fillStyle = 'rgba(36,28,52,.36)'; q.beginPath(); q.ellipse(x, y + 4, 70, 18, 0, 0, 7); q.fill();
  o(-58, -40, 116, 20, '#1e120e'); o(-56, -38, 112, 16, '#6a4426'); o(-56, -38, 112, 5, '#93643a'); for (let i = -48; i < 52; i += 20) o(i, -33, 2, 11, '#4a2e18'); o(56, -32, 40, 7, '#1e120e'); o(56, -30, 38, 3, '#7a5230');
  for (let i = 0; i < 26; i++) { const p = i / 25, w = 50 - Math.max(0, p - .55) * 60; o(-w, -40 - i * 2, w * 2, 2, i % 9 === 0 ? '#2c3448' : '#3b465e'); o(-w, -40 - i * 2, 14, 2, '#56637e'); } o(-26, -92, 52, 3, '#1e2230'); o(-51, -46, 102, 3, '#252c3e');
  for (const a of [-34, 34]) { for (let r = 21; r > 0; r -= 3) { q.fillStyle = r > 18 ? '#1e120e' : r > 12 ? '#b7a98c' : r > 9 ? '#8a7d64' : '#5a3a22'; q.beginPath(); q.arc(x + a, y - 14, r, 0, 7); q.fill(); } o(a - 2, -34, 4, 7, '#d8ccb0'); o(a - 2, -1, 4, 7, '#8a7d64'); o(a - 21, -16, 7, 4, '#d8ccb0'); o(a + 14, -16, 7, 4, '#8a7d64'); }
}
}
