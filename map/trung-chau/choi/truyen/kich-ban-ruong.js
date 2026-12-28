// Truyện chương 1, đoạn Ruộng bậc thang. Lời lấy nguyên văn từ docs/cot-truyen/chuong-1-ruong-bac-thang.md (đã duyệt).
{
const X = CACH_GOI, ONG = 'ong-giu-ruong', ke = s => ({ ke: s }), n = (noi, net, kia) => ({ ai: ONG, noi, net, kia }), B = KICH_BAN.buoc, HEO = 'Heo rừng phát cuồng', RUONG = 'Ruộng bậc thang', VUON = [2125, 1478];
Object.assign(KICH_BAN.vatPham, { 'goi-ba': 'Gói bã thuốc', nanh: 'Nanh Đương Khang' });
Object.assign(KICH_BAN.manhMoi, {
  'thu-gia': { ten: 'Thú cũng già đi', hinh: 'dau', loi: 'Con này còn nhỏ mà răng đã rụng gần hết, lông bạc nửa lưng.', ai: 'Bạn xem xác heo rừng', o: 'Bậc dưới' },
  'ba-thuoc': { ten: 'Bã thuốc đổ ngoài ruộng', hinh: 'binh', loi: 'Mùi giống hệt Bổ khí tán ở nhà. Khói đen mỏng bốc lên khi lại gần.', ai: 'Bạn xem đống bã', o: 'Vườn thuốc' },
  'an-ba': { ten: 'Đương Khang ăn bã thuốc nên phát điên', hinh: 'duong-khang', loi: 'Trong miệng nó toàn bã thuốc.', ai: 'Bạn gặp Đương Khang', o: 'Bãi đất trên cùng' },
});
const bac = () => X().lao ? 'lão huynh' : 'lão bá';
B['len-ruong'] = { khu: 'ruong', gio: [9, 13], cho: [540, 1560], viec: T => ({ ten: 'Ba ngày', buoc: 'Lên Ruộng bậc thang tìm con thú gầm trong đêm', nguoi: 'Ông giữ ruộng' }),
  cham: { [ONG]: async T => {
    await T.noi([ke('Ông giữ ruộng ngồi băng tay trước chòi. Lúa quanh đó bị giẫm nát.'), n('Đứng lại! Phía trên toàn heo rừng phát cuồng.'), n('Ngay cả Đương Khang cũng hóa điên. Trăm năm nay nó chưa từng hại ai...'),
      { ghi: 'choi', chon: [{ noi: 'Đương Khang là gì?', dap: n('Linh thú giữ ruộng này. Năm nào nó cất tiếng kêu, năm đó được mùa.') }, { noi: `Đêm qua ${bac()} nghe thấy gì?`, dap: n('Nó kêu. Nhưng nghe như tiếng khóc.', '', 'lo') }, { noi: `Thương thế của ${bac()} ra sao?`, net: 'lo', dap: n('Không chết được. Nó húc ta xong lại đứng nhìn, như muốn cầu cứu.') }] }]);
    await T.sang('heo-rung');
  } } };
B['heo-rung'] = { khu: 'ruong', gio: [9.5, 15], cho: [1100, 1700], ha: { 'heo-rung': 5 }, viec: T => ({ ten: HEO, buoc: `Đuổi đàn heo rừng ở bậc dưới (${T.st.dem['heo-rung'] || 0}/5)`, x: 1480, y: 1780, tam: 330 }), xong: T => T.sang('xem-xac'), boQua(T) { T.st.xac = [1500, 1780]; } };
B['xem-xac'] = { khu: 'ruong', gio: [9.5, 15], viec: T => ({ ten: HEO, buoc: 'Xem xác con heo rừng', x: T.st.xac[0], y: T.st.xac[1] + 20, tam: 90 }), boQua: T => T.st.mm.push('thu-gia') };
B['heo-lon'] = { khu: 'ruong', gio: [9.5, 15.5], cho: [1240, 1480], ha: { 'heo-lon': 3 }, viec: T => ({ ten: HEO, buoc: `Đuổi heo lớn chắn lối lên bậc giữa (${T.st.dem['heo-lon'] || 0}/3)`, x: 1140, y: 1380, tam: 200 }), xong: T => T.sang('vuon-thuoc') };
B['vuon-thuoc'] = { khu: 'ruong', gio: [9.5, 15.5], cho: [1900, 1470], viec: () => ({ ten: HEO, buoc: 'Xem vườn thuốc cạnh guồng nước', x: VUON[0] - 50, y: VUON[1] + 14, tam: 110 }), boQua(T) { T.st.mm.push('ba-thuoc'); T.st.do['goi-ba'] = 1; } };
B['duong-khang'] = { khu: 'ruong', gio: [10, 16], cho: [2860, 860], viec: () => ({ ten: HEO, buoc: 'Lên bãi đất trên cùng gặp Đương Khang', x: 3060, y: 830, tam: 240 }), mo: (T, S) => { if (S.ma === 'ruong') T.them(['duong-khang', 3290, 790, 330]); }, boQua(T) { T.st.chon['duong-khang'] ??= 0; T.st.mm.push('an-ba'); for (const d of [...Chieu.nom]) if (d.trum) Chieu.bot(d); Trum.an(); },
  async haTrum(T) {
    await T.noi([ke('Hết máu, nó nằm xuống, thở nặng. Trong miệng nó toàn bã thuốc.'), { ghi: 'duong-khang', chon: [{ lam: 'Moi bã thuốc trong miệng nó ra', dap: ke('Nó sống. Từ đó nó thu nhỏ lại, đi theo nhặt đồ giúp bạn.') }, { lam: 'Kết liễu cho nó đỡ đau', dap: ke('Bạn được chiếc nanh để rèn vũ khí. Lúa trên ruộng úa dần.') }] }]);
    await T.toi(async () => { for (const d of [...Chieu.nom]) if (d.trum) Chieu.bot(d); await T.sang('ve-choi'); }, .5); T.mm('an-ba'); if (T.chon('duong-khang') === 1) T.do('nanh');
  } };
B['ve-choi'] = { khu: 'ruong', gio: [14, 17.6], cho: [540, 1560], viec: () => ({ ten: HEO, buoc: 'Quay lại chòi nghỉ báo cho ông giữ ruộng', nguoi: 'Ông giữ ruộng' }),
  cham: { [ONG]: async T => {
    await T.noi([n(T.chon('duong-khang') === 1 ? 'Vậy là từ nay, ruộng này không còn ai báo mùa nữa.' : 'Nó trở về rồi! Ân này, lão hủ suốt đời không quên.', '', T.chon('duong-khang') === 1 ? 'buon' : 'hien'), ke(T.st.do['goi-ba'] ? 'Bạn đưa gói bã thuốc cho ông xem.' : 'Bạn kể chuyện đống bã thuốc cho ông nghe.'), n('Thứ này sao? Mỗi tháng đều có xe từ thành tới chở linh thảo, chỉ đi vào ban đêm.'), n('Lão hủ từng hỏi. Bọn họ chỉ nói người mua không tiện lộ mặt.'),
      { ghi: 've-choi', chon: [{ noi: 'Xe ấy đi về đâu?', dap: n('Qua cầu gỗ, vào thành. Ngươi thử tới phường thị dò hỏi.') }, { noi: `Vì sao ${bac()} không báo thôn trưởng?`, dap: n('Linh thảo của thôn, thuốc cũng phát cho thôn. Lão hủ tưởng đó là việc thiện.') }] }]);
    T.st.ngay = 2; await T.sang('nguoi-mua');
  } } };
B['nguoi-mua'] = { khu: 'thanh', cho: [1000, 760], viec: T => ({ ten: 'Người mua không lộ mặt', buoc: 'Vào Thanh Hà thành dò hỏi. Còn hai ngày', x: 1698, y: 1085, tam: 200 }), async vao(T) { T.bao('Truyện viết tới đây. Đoạn Thanh Hà thành đang làm, bạn cứ dạo thành', 6000); } };

KICH_BAN.nguoi.ruong = () => [[ONG, 'Ông giữ ruộng', 440, 1500]];
KICH_BAN.diem.ruong = T => {
  const b = T.st.buoc; if (b === 'xem-xac') return [{ ma: 'xac', ten: 'Xem xác', x: T.st.xac[0], y: T.st.xac[1], lam: async T => { await T.noi([ke('Con này còn nhỏ mà răng đã rụng gần hết, lông bạc nửa lưng.')]); T.mm('thu-gia'); await T.sang('heo-lon'); } }];
  if (b === 'vuon-thuoc') return [{ ma: 'ba', ten: 'Xem đống bã', x: VUON[0], y: VUON[1], lam: async T => {
    const ngui = { lam: 'Ngửi thử', dap: ke('Mùi giống hệt Bổ khí tán ở nhà.') }, goi = { lam: 'Gói một ít mang theo', dap: { lam: () => T.do('goi-ba') } };
    await T.noi([ke('Một đống bã thuốc đổ sau luống hoa, quanh đó đầy dấu chân heo. Khói đen mỏng bốc lên khi bạn lại gần.'), { ghi: 'ba-thuoc', chon: [ngui, goi] }, () => ({ chon: [T.chon('ba-thuoc') === 0 ? goi : ngui, { lam: 'Đi tiếp' }] })]); T.mm('ba-thuoc'); await T.sang('duong-khang');
  } }]; return [];
};
const HEO_NAM = new Image; HEO_NAM.src = 'nguoi/quai/heo-rung/nga-ngang.webp';
KICH_BAN.vat.ruong = T => [...(T.st.buoc === 'xem-xac' ? [{ x: T.st.xac[0], y: T.st.xac[1], ve: (q, x, y) => { if (HEO_NAM.width) q.drawImage(HEO_NAM, HEO_NAM.width - 208, 0, 208, 176, Math.round(x) - 104, Math.round(y) - 144, 208, 176); } }] : []), ...(T.st.da['don-ba'] ? [] : [{ x: VUON[0], y: VUON[1], ve: veBa }])];
const bam = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
function veBa(q, x, y, tg) { // đống bã thuốc: vụn lá sẫm màu, khói đen mỏng khi có người lại gần
  x = Math.round(x); y = Math.round(y); q.fillStyle = 'rgba(36,28,52,.32)'; q.beginPath(); q.ellipse(x, y + 2, 50, 18, 0, 0, 7); q.fill();
  for (let i = 0; i < 420; i++) { const a = bam(i) * 2 - 1, h = bam(i + 99) * (1 - Math.abs(a)) * 38, c = 3 + Math.floor(bam(i + 7) * 4); q.fillStyle = ['#1f1a16', '#3a3020', '#4c4a2a', '#2c2430', '#5d5232'][i % 5]; q.fillRect(Math.round(x + a * 44), Math.round(y + 10 - h - bam(i + 3) * 12 * (1 - Math.abs(a))), c, c - 1); }
  if (Math.hypot(Chung.ng.x - x, (Chung.ng.y - y) * 2) < 330) for (let i = 0; i < 12; i++) { const p = Chung.it ? .4 : (tg * .28 + i / 12) % 1, r = 5 + p * 12; q.globalAlpha = .6 * Math.sin(p * 3.14); q.fillStyle = i % 2 ? '#241a30' : '#0f0c16'; q.beginPath(); q.arc(Math.round(x + (bam(i) - .5) * 34 + Math.sin(p * 5 + i) * 8), Math.round(y - 24 - p * 80), r, 0, 7); q.fill(); } q.globalAlpha = 1;
}
KICH_BAN.chanCua = (T, khu, den) => khu === 'lang' ? (T.truoc('len-ruong') ? 'Cổng bắc chưa mở. Làm xong việc trong thôn đã' : den === 'hang' ? 'Đoạn truyện ở đây đang làm' : '') : khu === 'ruong' && den === 'thanh' && T.truoc('nguoi-mua') ? 'Cổng cầu gỗ chưa mở. Giúp ông giữ ruộng trước đã' : khu === 'thanh' && den !== 'ruong' ? 'Đoạn truyện ở đây đang làm' : '';
}
