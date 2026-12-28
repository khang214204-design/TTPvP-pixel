// Truyện chương 1, đoạn Làng. Lời lấy nguyên văn từ docs/cot-truyen/chuong-1-mo-dau.md và chuong-1-toc-va-tuoi.md (đã duyệt); đổi lời ở hai file đó trước rồi mới sửa ở đây.
// Lời đổi theo tộc, tuổi, nam nữ của người đang chơi: X() trả về các cách gọi.
window.KICH_BAN = { buoc: {}, nguoi: {}, diem: {}, vat: {}, manhMoi: {}, vatPham: {} };
{
const X = window.CACH_GOI = () => { // bảng "Bốn độ tuổi"
  const { gioi, tuoi, toc_nguoi: toc } = Tao.lay(), nam = gioi === 'nam', lao = tuoi === 'lao', trung = tuoi === 'trung', Hoa = s => s[0].toUpperCase() + s.slice(1);
  const v = { nam, lao, trung, tre: !lao && !trung, toc, Hoa, khuongGoi: lao ? 'Lão hữu' : trung ? 'Hiền điệt' : nam ? 'Tiểu tử' : 'Nha đầu', tieuTu: nam ? 'tiểu tử' : 'nha đầu',
    me: lao ? 'con gái' : trung ? 'a tỷ' : 'nương',           // gọi Tô Vân Nương lúc nói về nàng
    meToi: lao ? 'con gái ta' : trung ? 'a tỷ ta' : 'nương ta', meXung: lao ? 'con' : trung ? 'a tỷ' : 'nương', toiVoiMe: lao ? (nam ? 'cha' : 'nương') : trung ? (nam ? 'đệ' : 'muội') : 'con', // nàng tự xưng, nàng gọi bạn
    man: lao ? { ta: 'cháu', goi: nam ? 'gia gia' : 'nãi nãi', ong: nam ? 'ông' : 'bà' } : trung ? { ta: 'con', goi: 'sư phụ' } : { ta: 'ta', goi: 'ngươi' } };
  v.meNguoi = lao ? 'con gái ông' : `${v.me} ngươi`; if (lao && !nam) v.meNguoi = 'con gái bà'; v.ong = lao ? (nam ? 'ông' : 'bà') : 'ngươi'; return v;
};
const MAN = 'luc-tieu-man', MANG = 'luc-tieu-man-gia', ONG = 'ong-lao', KHUONG = 'khuong-bach-nien', NANG = 'to-van-nuong', TRUONG = 'chu-thu-dien', DL = 'dan-lang-1', DL2 = 'dan-lang-2', VO = 'vo-gac-cong', CHAU = 'chau-ban-dau', TOI = 'nguoi-choi', DAU = 'Vãn Hòa thôn';
const ke = s => ({ ke: s }), n = (ai, noi, net, kia) => ({ ai, noi, net, kia });

// ---------------- buổi tối ở nhà: lời riêng từng tộc
const TOI_O_NHA = ({ meXung: N, toiVoiMe: c, me, Hoa, lao }) => { const M = Hoa(me); return {
  yeu: [`${M} gỡ mấy cọng cỏ mắc trong tai thú của bạn.`, lao ? `Ngày ${c} nhặt được con, tuyết ngập tới gối. Con nằm gọn trong cái bát này.` : `Ngày nhặt được ${c}, tuyết ngập tới gối. ${Hoa(c)} nằm gọn trong cái bát này.`],
  ho: [`${M} xách đèn lên miếu cũ, gọi bạn về ăn cháo.`, 'Miếu lạnh thế này mà cũng ngủ được. Về nhà đi, hôm nay có bánh mật.'],
  long: [`Bạn hắt hơi. Ngoài trời đổ mưa. ${M} thở dài, đặt thêm một cái chậu hứng dột.`, `${Hoa(c)} hắt hơi một cái, nhà mình lại dột thêm một chỗ.`],
  'vu-toc': [`${M} vá lại dải vải quấn cánh cho bạn.`, `Tối nay lại ngủ trên mái à? Gió lớn thì xuống, ${N} để cửa.`],
  giao: [`Bạn ngồi dưới ao, ${me} ngồi trên bờ. Tấm lụa căng giữa hai người.`, `${Hoa(c)} dệt, ${N} xe chỉ. Xong tấm này đủ tiền sửa mái nhà.`],
  ma: [`${M} đan lại vành nón che sừng cho bạn.`, `Ra ngoài nhớ đội. Không phải vì ${c} xấu. Vì người ta chưa quen.`],
  quy: [`${M} thắp ngọn đèn nhỏ trên bậu cửa. Thân hình bạn rõ dần trong ánh đèn.`, `Đèn còn sáng thì ${c} cứ về. ${Hoa(N)} không bao giờ để đèn tắt.`],
  linh: [`Trên đầu bạn có một chiếc lá úa. ${M} ngắt giúp.`, `Hôm nay ${c} ăn cháo hay uống nước? ${Hoa(N)} để cả hai đây.`],
  vu: ['Chuông xương treo trước cửa khẽ kêu, dù trời không có gió.', lao ? `${Hoa(c)} từng dặn, chuông tự kêu thì đừng ra ngoài. Tối nay ngủ sớm đi.` : `Cha ${c} dặn, chuông tự kêu thì đừng ra ngoài. Tối nay ngủ sớm đi.`],
  cu: [`Bạn ngồi ngoài sân, đầu cao ngang mái. ${M} đưa cả nồi cháo qua cửa sổ.`, `Đợi được mùa, ${N} cất cho ${c} gian nhà cao hơn.`],
  'ban-yeu': ['Bạn soi mặt trong bát cháo, một bên tai người, một bên tai thú.', `Nửa nào của ${c} thì cũng đói như nhau. Ăn đi.`],
}; };
// ---------------- vết thương cũ: câu Khương Bách Niên hỏi, chuyện cũ
const VET = { long: ['Sừng còn nhức mỗi khi trở trời chăng?', 'Năm đó sừng ngươi nứt lúc rơi xuống, lão phu gắn lại bằng nhựa cây.'], 'vu-toc': ['Cánh còn đau chăng?', 'Năm đó ngươi gãy cánh, lão phu bó ba tháng mới lành.'], giao: ['Vây còn rát chăng?', 'Năm đó ngươi mắc cạn, lão phu gánh nước tưới suốt một ngày.'],
  linh: ['Cành gãy năm đó đã liền chưa?', 'Năm đó bão quật gãy, lão phu buộc nẹp cho ngươi.'], quy: ['Đèn nhà ngươi còn đủ dầu chăng?', 'Dầu thắp đèn mỗi đêm, lão phu vẫn để phần cho ngươi.'], '': ['Vết thương trên vai còn đau chăng?', 'Năm đó ngươi ngã cây, lão phu bó thuốc ba tháng mới lành.'] };
// ---------------- trước nhà thôn trưởng: câu của thôn trưởng và lời đáp
const XET = ({ me, meToi, Hoa, meXung, toiVoiMe, lao }) => { const r = (noi, dap, net) => ({ noi, dap: n(TRUONG, dap, net || 'nghiem') }); return {
  nhan: [n(TRUONG, 'Ngươi lớn lên ở đây. Ta cũng mong là không phải nhà ngươi.', 'buon')],
  yeu: [ke(`Dân làng vây lấy bạn, không phải ${me}. Có người cầm cuốc. Tai bạn cụp xuống.`), n(TRUONG, 'Đêm qua có tiếng thú gầm. Trong thôn này, ai là thú?', 'nghiem', 'lo'), n(DL, 'Ta đã nói rồi! Nuôi yêu trong nhà, sớm muộn gì cũng có họa!', '', 'gian'),
    { ghi: 'xet-an', chon: [{ noi: 'Không phải ta.', dap: [n(DL, 'Yêu nào mà chẳng nói thế?'), ke('Vòng người khép lại gần hơn.')] }, { noi: 'Ta ngửi được mùi lạ trong bình thuốc.', dap: [n(DL, 'Vậy thuốc này ngươi đã đụng vào?'), ke('Vòng người khép lại gần hơn.')] }] },
    n(NANG, `Thuốc là tay ta đưa tới từng nhà. Muốn bắt thì bắt ta. Đừng đụng tới ${lao ? toiVoiMe + ' ta' : meXung === 'nương' ? 'con ta' : toiVoiMe + ' ta'}.`)],
  ho: [n(TRUONG, 'Hồ ly thì phải ăn gì để sống lâu, ngươi nói ta nghe xem?', 'nghiem'), { ghi: 'xet-an', chon: [r('Bánh mật.', 'Tới nước này ngươi còn đùa được?'), r('Nếu là ta, ta đã không ở lại đây.', 'Câu ấy... nghe cũng có lý.', 'lo')] }],
  long: [ke('Mọi người tránh ra cho bạn đi. Không ai dám nhìn thẳng.'), n(TRUONG, 'Đến rồng cũng không che được cho thôn này sao?', 'buon'), { ghi: 'xet-an', chon: [r('Đêm qua ta ngủ. Ta có lỗi.', 'Rồng mà cũng biết nhận lỗi. Vậy giúp thôn này đi.', 'hien'), r(`Thả ${meToi} ra.`, 'Có mưa có gió cũng vậy. Phải có chứng cứ.')] }],
  'vu-toc': [n(TRUONG, 'Ngươi ở trên mái nhà cả đêm. Không thấy gì thật à?', 'nghiem'), { ghi: 'xet-an', chon: [r('Ta nhìn trời, không nhìn đất.', 'Vậy từ nay nhìn xuống giúp ta.'), r('Sương dày, chỉ thấy vài ngọn đèn.', 'Đèn thì nhà nào chẳng có.')] }],
  giao: [ke('Một viên ngọc rơi xuống đất, lăn tới chân thôn trưởng.'), n(TRUONG, 'Ngươi đừng khóc. Khóc ra ngọc cũng không đổi được mạng người.', 'buon', 'buon'), { ghi: 'xet-an', chon: [r('Ta không đổi. Ta tìm người đã lấy.', 'Được. Vậy nhặt ngọc lên, lau mặt đi.', 'hien'), r(`${Hoa(meToi)} cần nước uống. Đừng để ${me === 'con gái' ? 'nàng' : me} khát.`, 'Ta sẽ cho người mang tới.', 'hien')] }],
  ma: [ke('Khói đen bay ra khỏi bình. Mọi con mắt quay về phía bạn.'), n(TRUONG, 'Bỏ nón xuống. Để mọi người nhìn cho rõ.', 'nghiem', 'gian'), { ghi: 'xet-an', chon: [{ lam: 'Tự tay bỏ nón xuống', dap: [ke('Đám đông lùi lại. Thôn trưởng nhìn bạn rất lâu.'), n(TRUONG, 'Ít ra ngươi không giấu.', 'hien')] }, { lam: 'Giữ chặt nón', dap: ke('Có người giật nón đi. Vân đỏ trên mặt bạn sáng lên.') }] }, n(NANG, `${lao ? 'Người' : 'Nó'} giận vì thương ta. Đừng ai sợ ${lao ? 'người' : 'nó'}.`)],
  quy: [n(TRUONG, 'Người chết thì đừng xen vào chuyện người sống.', 'nghiem'), n(NANG, 'Tối nay ai rảnh, thắp giúp ta ngọn đèn ở bậu cửa.')],
  linh: [n(TRUONG, 'Thuốc hái từ vườn ngươi. Cây cỏ có biết nói dối không?', 'nghiem'), { ghi: 'xet-an', chon: [r('Không. Nhưng cây cỏ biết sợ.', 'Sợ ai? Ngươi hỏi chúng cho ta.', 'lo'), r('Trong vườn ta không có thứ nào hại người.', 'Vậy thứ hại người từ đâu tới?')] }],
  vu: [ke('Bạn vừa rút mấy khúc xương ra, đám đông đã lùi lại.'), n(TRUONG, 'Cất mấy khúc xương đi. Đừng gọi thêm thứ gì tới nữa.', 'nghiem'), { ghi: 'xet-an', chon: [r('Ta không gọi. Ta chỉ hỏi.', 'Vậy hỏi ở chỗ khác. Ở đây có trẻ nhỏ.'), r('Đêm qua chuông nhà ta tự kêu.', 'Sao ngươi không nói sớm?', 'ngac')] }],
  cu: [n(TRUONG, 'Ngươi đứng lui ra. Che hết cả ánh sáng rồi.', 'nghiem'), { ghi: 'xet-an', chon: [{ lam: 'Lui ra một bước', dap: ke(`Nắng rọi vào sân. Bạn thấy ${me} đang run.`) }, { lam: `Đứng yên, che nắng cho ${me}`, dap: ke('Thôn trưởng nhìn cái bóng dưới đất, không nói gì nữa.') }] }],
  'ban-yeu': [n(TRUONG, 'Nửa người, nửa yêu. Ta biết tin nửa nào đây?', 'nghiem'), { ghi: 'xet-an', chon: [r(`Nửa nào cũng do ${meToi} nuôi lớn.`, 'Miệng lưỡi thì đúng là người thật.', 'hien'), r('Đêm qua ta nghe được tiếng con thú ấy.', 'Nó nói gì? Mà thôi, nói ra ai tin.', 'lo')] }],
}; };
// ---------------- manh mối riêng: chỗ chạm, chữ trên nút, chuyện xảy ra, mã manh mối
const BAN = [2790, 1330];
const RIENG = {
  yeu: [...BAN, 'Ngửi ba chiếc bình', [ke('Bạn cúi ngửi ba chiếc bình. Cả ba cùng một mùi cỏ hăng, không có trong vườn thuốc nào ở thôn.')], 'mui-co'],
  ho: [2235, 800, 'Biến thành người quen', [ke('Bạn biến thành người hàng xóm, tới gõ cửa nhà người gác cổng.'), n(VO, 'Tẩu tử đấy à? Ta sợ quá. Nửa đêm ta nghe có người ho ngay ngoài cửa sổ.')], 'tieng-ho'],
  long: [1690, 1120, 'Nhúng tay xuống giếng', [ke('Bạn nhúng tay xuống giếng, nhắm mắt nghe mạch nước chạy dưới cả thôn.')], 'gieng-sach'],
  'vu-toc': [2560, 1200, 'Bay lên mái cao nhất', [ke('Bạn bay lên mái cao nhất. Từ gốc cây đầu thôn có hai vệt bánh xe mờ chạy ra cổng bắc.')], 'vet-xe'],
  giao: [...BAN, 'Thả ngọc vào bình', [ke('Bạn thả ngọc vào từng bình. Ở bình cũ, ngọc vẫn trong. Ở bình đêm qua, ngọc đen lại.')], 'binh-dem-qua'],
  ma: [...BAN, 'Đưa tay vào khói đen', [ke('Bạn đưa tay vào làn khói đen. Khói lách qua, không nhận ra bạn.')], 'khong-ma-khi'],
  quy: [1540, 1170, 'Nhìn ngực nạn nhân', [ke('Chỉ mình bạn thấy một sợi khói xám kéo từ ngực nạn nhân ra ngoài cửa, rồi tan trong nắng.')], 'khoi-xam'],
  linh: [1130, 1420, 'Đặt tay lên luống linh thảo', [ke('Bạn đặt tay lên luống linh thảo. Cả luống rụt lại, nghiêng hết về một phía.')], 'co-so'],
  vu: [2060, 1130, 'Gieo quẻ xương', [ke('Bạn gieo quẻ ở ngã ba. Mũi xương quay một vòng, không chỉ ra ruộng mà chỉ ngược vào trong thôn.')], 'que-xuong'],
  cu: [1360, 790, 'Nhớ lại đêm qua', [ke('Bạn nhớ lại đêm nằm ngoài sân. Cả thôn tối om, chỉ có một ngọn đèn ở đầu kia sáng tới gần sáng.')], 'thuc-dem'],
  'ban-yeu': [2560, 700, 'Lắng nghe', [ke('Tiếng gầm đêm qua vang lại trong đầu bạn. Bạn chỉ hiểu được một chữ: "Đau."')], 'thu-dau'],
};
const LANG = 'Vãn Hòa thôn', mm = (ten, hinh, loi, ai, o = LANG) => ({ ten, hinh, loi, ai, o });
Object.assign(KICH_BAN.vatPham, { 'bo-khi-tan': 'Bổ khí tán', 'tui-thuoc': 'Túi thuốc trị thương' });
Object.assign(KICH_BAN.manhMoi, {
  'tieng-thu': mm('Tiếng thú ở Ruộng bậc thang', 'tieu-man', 'Nửa đêm, ta nghe có tiếng yêu thú gầm ngoài ruộng.', 'Lục Tiểu Mãn'), 'nua-thang': mm('Ai cũng uống được nửa tháng', 'ba-binh', 'Phu quân ta uống thuốc nửa tháng đều vô sự. Chỉ đêm qua mới gặp họa.', 'Vợ người gác cổng'), 'hut-hoi': mm('Có gì đó hút hơi lúc nạn nhân ngủ', 'hoi-tho', 'Tổ mẫu nói dưới giường có thứ gì đang thở.', 'Cháu bà bán đậu'),
  'moi-binh': mm('Mỗi bình chỉ cho một người', 'ba-binh', 'Tổ mẫu dặn không được uống chung bình với ai.', 'Ba nhà gặp nạn'), 'mui-co': mm('Mùi cỏ lạ', 'ba-binh', 'Cả ba bình cùng một mùi cỏ hăng, không có trong vườn thuốc nào ở thôn.', 'Bạn ngửi được'), 'tieng-ho': mm('Tiếng ho ngoài cửa sổ', 'hoi-tho', 'Nửa đêm ta nghe có người ho ngay ngoài cửa sổ.', 'Vợ người gác cổng'),
  'gieng-sach': mm('Giếng làng sạch, độc không ở trong nước', 'ba-binh', 'Mạch nước chạy dưới cả thôn đều trong.', 'Bạn nghe được'), 'vet-xe': mm('Vệt bánh xe ở đầu thôn', 'dau', 'Hai vệt bánh xe mờ chạy từ gốc cây đầu thôn ra cổng bắc.', 'Bạn nhìn từ trên cao'), 'binh-dem-qua': mm('Chỉ bình đêm qua có độc', 'binh', 'Ở bình cũ, ngọc vẫn trong. Ở bình đêm qua, ngọc đen lại.', 'Bạn thử bằng ngọc'),
  'khong-ma-khi': mm('Đây không phải ma khí', 'binh', 'Khói lách qua, không nhận ra bạn.', 'Bạn chạm vào khói'), 'khoi-xam': mm('Sợi khói xám', 'hoi-tho', 'Một sợi khói xám kéo từ ngực nạn nhân ra ngoài cửa.', 'Chỉ mình bạn thấy'), 'co-so': mm('Cỏ trong vườn sợ một thứ mới đem về', 'binh', 'Cả luống rụt lại, nghiêng hết về một phía.', 'Bạn hỏi linh thảo'),
  'que-xuong': mm('Quẻ chỉ vào trong thôn', 'dau', 'Mũi xương không chỉ ra ruộng mà chỉ ngược vào trong thôn.', 'Bạn gieo quẻ'), 'thuc-dem': mm('Có người thức cả đêm', 'ba-binh', 'Chỉ có một ngọn đèn ở đầu kia thôn sáng tới gần sáng.', 'Bạn nhớ lại'), 'thu-dau': mm('Con thú ngoài ruộng đang đau', 'dau', 'Trong tiếng gầm, bạn chỉ hiểu được một chữ: "Đau."', 'Bạn nghe được'),
});
const mang = () => window.KICH_BAN.rieng = X().toc === 'nhan' ? 'moi-binh' : RIENG[X().toc]?.[4]; KICH_BAN.mangRieng = mang; // mã manh mối riêng của tộc đang chơi

// ---------------- từng bước
const B = KICH_BAN.buoc, hoiNha = (ma, mmId, loi, them) => async T => { if (T.st.hoi.includes(ma)) return T.noi(loi(T)); await T.noi([loi(T), X().toc === 'nhan' && them(T)]); T.st.hoi.push(ma); T.mm(mmId); if (T.st.hoi.length >= 3) { if (X().toc === 'nhan') T.mm('moi-binh'); await T.sang('tui-thuoc'); } };
B['dau-tap'] = { khu: 'lang', gio: [16.3, 17.6], cho: [1910, 1770], viec: () => ({ ten: DAU, buoc: 'Đấu tập với Lục Tiểu Mãn', nguoi: 'Lục Tiểu Mãn' }),
  async vao(T) {
    const x = X(), m = x.man, tre = x.tre, M = x.Hoa(m.ta); T.dat(1910, 1770, 'len'); await T.sau(.5);
    await T.noi([n(MAN, tre ? 'Tới đây! Hôm nay ta quyết không nương tay.' : `Tới đây, ${m.goi}! Hôm nay ${m.ta} quyết không nương tay.`)]); const thang = await T.dauTap(1910, 1640); T.st.chon['dau-tap'] = thang ? 0 : 1; await T.sau(.4);
    await T.noi([n(MAN, !thang ? 'Ha ha! Ngày mai tái đấu. Kẻ thua gánh nước một tháng!' : x.trung ? 'Sư phụ nặng tay quá! Ngày mai tái đấu. Con thua thì con gánh nước một tháng!' : x.lao ? `${x.Hoa(m.goi)} đánh đau quá! Ngày mai tái đấu. Cháu thua thì cháu gánh nước một tháng!` : 'Khá lắm! Ngày mai tái đấu. Kẻ thua gánh nước một tháng!', '', 'hien'),
      ke('Cậu ta ngồi bệt xuống, mở một bình sứ nhỏ ra uống.'), n(MAN, `Bổ khí tán của Khương đại phu đấy. ${M} uống nửa tháng nay, đêm nào cũng ngủ say như chết.`),
      n(MAN, `${tre ? 'Nương ngươi' : x.trung ? 'A tỷ của sư phụ' : `Con gái ${m.goi}`} dặn ghé dược đường lấy thuốc. ${tre ? 'Mau đi' : `${x.Hoa(m.goi)} mau đi`}, trời sắp tối rồi.`)]);
    await T.sang('lay-thuoc');
  } };
B['lay-thuoc'] = { khu: 'lang', gio: [17.9, 19.2], cho: [1000, 1400], viec: () => ({ ten: DAU, buoc: `Ghé dược đường lấy thuốc cho ${X().me}`, nguoi: 'Khương Bách Niên' }),
  cham: { [KHUONG]: async T => {
    const x = X(), [hoi, cu] = VET[x.toc] || VET[''], K = (s, net, kia) => n(KHUONG, s, net, kia), P = x.ong;
    await T.noi(x.lao ? [ke('Bàn cờ bày sẵn cạnh giỏ linh thảo. Hai mái tóc bạc soi vào cùng một ngọn đèn.'), K('Lão hữu, tới trễ. Ván hôm qua còn bỏ dở.'), K(`Vai ${P} còn đau chăng? Trận dịch năm đó, ${P} cõng người suốt ba đêm, ta bó thuốc ba tháng mới lành.`),
      { ghi: 'nha-thuoc', chon: [{ noi: 'Già rồi, đau đâu chẳng được.', dap: K('Ta thì không quen được. Một ngày cũng không.') }, { noi: 'Chúng ta còn đánh được mấy ván nữa?', dap: K(`${x.Hoa(P)} hỏi câu ấy, đêm nay ta lại mất ngủ.`) }] },
      K(`Bình này của con gái ${P}. Dặn nàng uống trước khi ngủ, chớ bỏ đêm nào.`)]
      : [ke('Đại phu già Khương Bách Niên đang phơi linh thảo. Tóc và râu bạc trắng.'), K(`${x.khuongGoi}, lại đây. ${hoi}`), K(`${cu} Thoắt cái đã lớn thế này.`),
      { ghi: 'nha-thuoc', chon: [{ noi: 'Đại phu không lấy tiền, vậy sống bằng gì?', dap: K('Thôn này còn bình an, lão phu còn sống được.') }, { noi: 'Đại phu tuổi đã cao, nên nghỉ ngơi.', dap: K('Thọ nguyên có hạn. Lão phu chỉ hận trời cho quá ít.') }, { noi: `Ta tới lấy thuốc cho ${x.me}.`, dap: K('Đã gói sẵn rồi. Ngươi lúc nào cũng vội.') }] },
      K(`Bình này của ${x.meNguoi}. Dặn nàng uống trước khi ngủ, chớ bỏ đêm nào.`)]);
    T.do('bo-khi-tan'); await T.sang('ve-nha');
  } } };
B['ve-nha'] = { khu: 'lang', gio: [19.4, 21.4], cho: [1480, 760], viec: () => ({ ten: DAU, buoc: `Mang thuốc về nhà cho ${X().me}`, nguoi: 'Tô Vân Nương' }),
  cham: { [NANG]: async T => {
    const x = X(), t = TOI_O_NHA(x)[x.toc], N = s => n(NANG, s), c = x.toiVoiMe, toi = x.lao ? c : c, M = x.Hoa(x.me);
    await T.noi([ke(`${x.lao ? 'Con gái nuôi' : x.trung ? 'Chị nuôi' : 'Mẹ nuôi'}, Tô Vân Nương, đang bắc nồi cháo. Trên bàn còn ba cái giỏ không.`), t && ke(t[0]), t && N(t[1]),
      N(x.trung ? `${x.Hoa(c)} về rồi sao? Cháo còn nóng, mau ngồi xuống.` : x.lao ? `${x.Hoa(c)} về rồi sao? Cháo còn nóng, ${c} ngồi xuống đi.` : 'Về rồi sao? Cháo còn nóng, mau ngồi xuống.'), N(`Hôm nay ${x.meXung} thay Khương đại phu đưa thuốc cho ba nhà, chân mỏi rã rời.`),
      { ghi: 'o-nha', chon: [{ noi: `Ngày mai để ${toi} đi thay.`, dap: N(x.trung ? `${x.Hoa(c)} dạy người ta cả đời rồi. Lần này tới lượt ${c} đi học.` : x.lao ? `${x.Hoa(c)} nhắc chuyện tu tiên cả đời. Đài thu đồ đâu có ghi tuổi.` : 'Con lo tu luyện đi. Tông môn sắp mở đài thu đồ, đừng để lỡ tiên duyên.') },
        { noi: x.lao ? 'Con gái, tóc con có sợi bạc.' : x.trung ? 'A tỷ, tóc tỷ có sợi bạc.' : 'Nương, tóc người có sợi bạc.', net: 'lo', dap: N('Sao có thể? Hôm qua soi gương còn chưa thấy.') }] },
      ke(`Bạn đưa bình thuốc. ${M} uống, rồi thổi đèn.`), ke('Tiếng dế im bặt.')]);
    delete T.st.do['bo-khi-tan']; await T.toi(async () => { await T.sang('gieng'); T.gio(5.7); T.dat(1490, 770); }, 1.1);
  } } };
B.gieng = { khu: 'lang', gio: [5.7, 6.6], cho: [1580, 880], viec: () => ({ ten: DAU, buoc: 'Có tiếng hét ngoài giếng làng', x: 1720, y: 1190, tam: 130 }), async vao(T) { await T.noi([ke('Có tiếng hét. Dân làng vây quanh giếng.')]); },
  toi: { x: 1730, y: 1180, r: 170, async lam(T) {
    const x = X(), m = x.man, O_ = s => n(ONG, s, '', 'ngac'), quy = x.toc === 'quy';
    await T.noi([ke(`Một ông lão ngồi dưới đất, mặc đúng bộ áo tập của ${x.tre ? 'bạn thân bạn' : x.trung ? 'học trò bạn' : 'đứa nhỏ hay sang chơi với bạn'}, rộng thùng thình.`), n(DL, 'Lão nhân gia, ngươi là ai? Sao lại mặc y phục của tiểu tử kia?'), O_('Là ta, Tiểu Mãn! Vì sao không ai nhận ra ta?'), ke('Ông nhìn thấy bạn.'),
      quy && [ke(`Bạn đứng dưới chiếc dù giấy ${x.me} làm. Nắng chạm vào vạt áo, vạt áo mờ đi.`), n(DL2, 'Tránh ra. Trời sáng rồi, sao thứ này còn ở đây?'), O_(x.tre ? 'Đừng đuổi nó! Nó là bạn ta. Ta là Tiểu Mãn đây!' : `Đừng đuổi! Đó là ${m.goi} của ${m.ta}. Ta là Tiểu Mãn đây!`),
        { ghi: 'quy-gieng', chon: [{ noi: 'Ta nhận ra ngươi. Hồn ngươi vẫn còn trẻ.', dap: O_('Vậy... vậy là ta chưa phát điên.') }, { noi: 'Có thứ gì đó đang kéo ngươi.', dap: O_('Đừng dọa ta. Hôm nay ta sợ đủ rồi.') }] }],
      O_(x.tre ? 'Ngươi nói cho bọn họ đi! Hôm qua ta và ngươi còn giao đấu ở sân tập.' : `${x.Hoa(m.goi)} nói cho bọn họ đi! Hôm qua ${m.ta} và ${m.goi} còn giao đấu ở sân tập.`), x.trung && O_('Sư phụ, người đừng gọi con là lão nhân gia...'), x.lao && O_(`${x.Hoa(m.goi)}... giờ thì cháu với ${m.ong} bằng tuổi rồi.`), O_('Kẻ thua... gánh nước một tháng.'),
      { ghi: 'gieng', chon: [{ lam: 'Đỡ cậu ấy đứng dậy', dap: [ke('Tay cậu ấy nhẹ bẫng.'), O_(`Chân này... không còn là chân ${m.ta} nữa.`)] }, { noi: 'Đêm qua đã xảy ra chuyện gì?', net: 'lo', dap: O_(`${x.Hoa(m.ta)} uống thuốc rồi ngủ. Tỉnh lại đã thành thế này.`) }] },
      ke('Có người chạy tới: hai nhà nữa cũng có người già đi trong đêm.')].flat());
    await T.sang('xet-an');
  } } };
B['xet-an'] = { khu: 'lang', gio: [6.6, 8], cho: [2420, 1230], viec: () => ({ ten: DAU, buoc: 'Tới trước nhà thôn trưởng', x: 2620, y: 1330, tam: 130 }),
  toi: { x: 2680, y: 1330, r: 190, async lam(T) {
    const x = X(), t = (s, net, kia) => n(TRUONG, s, net, kia), M = x.Hoa(x.me), k = s => n(KHUONG, s);
    await T.noi([ke(`Ba bình sứ giống nhau đặt trên bàn. ${M} bị giữ giữa sân. Thôn trưởng Chu Thủ Điền đứng trước cửa.`), XET(x)[x.toc] || XET(x).nhan, (x.toc === 'nhan' || !XET(x)[x.toc]) && t('Tô Vân Nương, ba nhà gặp nạn, thuốc đều qua tay ngươi. Ngươi còn gì để nói?', 'nghiem', 'lo'),
      n(NANG, 'Ta chỉ đưa thuốc thay Khương đại phu. Chính ta cũng uống thuốc ấy!', '', 'lo'), t('Vậy đây là thứ gì?', 'nghiem'), ke('Ông mở bình lấy từ nhà bạn. Một làn khói đen mỏng bay ra.'), n(DL, 'Tà khí!', '', 'ngac'),
      k('Khoan đã. Thuốc do lão phu luyện, để lão phu uống trước mặt chư vị.'), ke('Ông uống cạn một bình chưa mở. Không có gì xảy ra.'), k('Thuốc không có vấn đề. Tà khí này là do kẻ khác hạ vào.'), k('Lão phu không tin là nàng. Mong chư vị chớ vội định tội.'),
      t('Chuyện dính tới tà tu, phàm nhân chúng ta không quản nổi. Ba ngày nữa, tiên sư trong thành sẽ tới bắt người.', ['lo', 'nghiem'], 'gian'), ke(`${M} bị dẫn đi. ${x.tre ? 'Bà' : 'Nàng'} quay lại nhìn bạn.`),
      n(NANG, x.trung ? 'Cháo a tỷ để trong nồi. Nhớ ăn cho nóng.' : x.lao ? `Cháo con để trong nồi. ${x.Hoa(x.toiVoiMe)} nhớ ăn cho nóng.` : 'Cháo nương để trong nồi. Nhớ ăn cho nóng.', '', 'buon'),
      { ghi: 'the', chon: [{ noi: 'Ta nhất định tìm ra hung thủ.', net: 'quyet', dap: t('Ngươi chỉ có ba ngày.', 'nghiem') }, { noi: `Ta lấy tính mạng bảo đảm, ${x.meToi} vô tội!`, net: 'gian', dap: t('Giữ lấy cái mạng đó mà tìm chứng cứ.', 'lo') }, { noi: `${x.Hoa(x.meToi)} từng cứu bao người trong thôn, các người quên rồi sao?`, net: 'gian', dap: t('Ta không quên. Cho nên mới có ba ngày này.', 'buon') }] },
      x.toc === 'quy' && ke('Tối đó, bạn về nhà. Đèn đã sáng sẵn. Không ai nhận là mình thắp.')].flat());
    await T.toi(() => T.sang('ba-nha'), .4);
  } } };
B['ba-nha'] = { khu: 'lang', gio: [7.6, 11], cho: [1720, 1190], viec: T => { const ds = [['luc-tieu-man-gia', 'Lục Tiểu Mãn'], [VO, 'Vợ người gác cổng'], [CHAU, 'Cháu bà bán đậu']], q = ds.find(d => !T.st.hoi.includes(d[0])) || ds[0]; return { ten: 'Ba ngày', buoc: `Hỏi chuyện ba nhà gặp nạn (${T.st.hoi.length}/3)`, nguoi: q[1] }; },
  boQua(T) { for (const m of ['tieng-thu', 'nua-thang', 'hut-hoi']) if (!T.co(m)) T.st.mm.push(m); T.st.hoi = [MANG, VO, CHAU]; },
  cham: {
    [MANG]: hoiNha(MANG, 'tieng-thu', () => n(MANG, `Nửa đêm, ${X().man.ta} nghe có tiếng yêu thú gầm ngoài ruộng.`), () => n(MANG, `Bình nào cũng ghi tên. Bình của ${X().man.ta}, nương ${X().man.ta} uống thử, Khương đại phu còn mắng cho.`)),
    [VO]: hoiNha(VO, 'nua-thang', () => n(VO, 'Phu quân ta uống thuốc nửa tháng đều vô sự. Chỉ đêm qua mới gặp họa.', '', 'lo'), () => n(VO, 'Phu quân ta kêu bình đêm qua đắng hơn mọi hôm.')),
    [CHAU]: hoiNha(CHAU, 'hut-hoi', () => n(CHAU, 'Tổ mẫu nói dưới giường có thứ gì đang thở.', '', 'ngac'), () => n(CHAU, 'Tổ mẫu dặn không được uống chung bình với ai.')),
  } };
B['tui-thuoc'] = { khu: 'lang', gio: [8, 12], cho: [2560, 800], viec: () => ({ ten: 'Ba ngày', buoc: 'Gặp đại phu ở cổng bắc', nguoi: 'Khương Bách Niên' }), async vao(T) { T.bao('Đủ ba manh mối. Cổng bắc đã mở', 3600); }, boQua(T) { if (!T.st.thuoc) T.thuoc(3); },
  cham: { 'khuong-bach-nien-1': async T => { const x = X(); await T.noi([ke('Đại phu đứng cạnh cổng, đưa bạn một túi thuốc trị thương.'), n('khuong-bach-nien-1', `Ngoài ruộng có yêu thú. Cẩn thận, ${x.meNguoi} còn chờ ${x.ong} trở về.`), ke('Gió thổi qua. Giữa mái tóc bạc trắng của ông có một lọn đen. Không ai nhắc tới.')]); T.do('tui-thuoc'); T.thuoc(3); await T.sang('len-ruong'); } } };

// ---------------- ai đứng ở đâu, tùy đã tới bước nào
const GOC = { nang: [NANG, 'Tô Vân Nương', 1420, 705], khuong: [KHUONG, 'Khương Bách Niên', 910, 1340], truong: [TRUONG, 'Chu Thủ Điền', 2885, 1243], kho: ['canh-kho', 'Người canh kho', 3040, 1316], vo: [VO, 'Vợ người gác cổng', 2330, 744] };
KICH_BAN.nguoi.lang = T => {
  const b = T.st.buoc, { nang, khuong, truong, kho, vo } = GOC, man = (x, y) => [MAN, 'Lục Tiểu Mãn', x, y];
  if (T.truoc('gieng')) return [nang, khuong, truong, kho, vo, ...(T.dau ? [] : [b === 'dau-tap' ? man(...(T.st.cho || [1910, 1640])) : man(1830, 1660)])];
  if (b === 'gieng') return [[MANG, 'Ông lão', 1730, 1150], [DL, 'Dân làng', 1610, 1120], [DL2, 'Dân làng', 1870, 1125], [CHAU, 'Cháu bà bán đậu', 1935, 1165], khuong, truong, kho];
  if (b === 'xet-an') return [truong, [NANG, 'Tô Vân Nương', 2740, 1290], [KHUONG, 'Khương Bách Niên', 2600, 1235], [DL, 'Dân làng', 2500, 1290], [DL2, 'Dân làng', 2930, 1345], kho, [MANG, 'Lục Tiểu Mãn', 1465, 1132]];
  const sau = [truong, kho, vo, [MANG, 'Lục Tiểu Mãn', 1465, 1132], [CHAU, 'Cháu bà bán đậu', 1250, 1030], [DL, 'Dân làng', 1980, 1190], [DL2, 'Dân làng', 2130, 905]];
  return b === 'ba-nha' ? [...sau, khuong] : T.truoc('nguoi-mua') ? [...sau, ['khuong-bach-nien-1', 'Khương Bách Niên', 2620, 650]] : [...sau, ['khuong-bach-nien-2', 'Khương Bách Niên', 1375, 1150]]; // xong Ruộng: đại phu ngồi cạnh Tiểu Mãn, tóc thêm mấy lọn đen
};
KICH_BAN.canGap = T => T.st.buoc === 'ba-nha' ? [MANG, VO, CHAU].filter(m => !T.st.hoi.includes(m)) : [];
KICH_BAN.diem.lang = T => { const r = RIENG[X().toc]; if (!r || T.truoc('ba-nha') || T.co(r[4])) return []; const [x, y, ten, loi, id] = r; return [{ ma: 'rieng', ten, x, y, lam: async T => { await T.noi(loi); T.mm(id); } }]; };
KICH_BAN.vat.lang = T => T.truoc('xet-an') ? [] : [{ x: BAN[0], y: BAN[1] - 14, ve: veBan }]; // bàn đặt ba bình sứ trước nhà thôn trưởng
function veBan(q, x, y) { x = Math.round(x); y = Math.round(y); const o = (a, b, w, h, m) => { q.fillStyle = m; q.fillRect(x + a, y + b, w, h); }; o(-34, -4, 70, 7, 'rgba(36,28,52,.3)'); for (const a of [-28, 22]) { o(a - 2, -26, 10, 28, '#2a1712'); o(a, -26, 6, 26, '#7a4a28'); } o(-36, -36, 72, 14, '#2a1712'); o(-34, -34, 68, 6, '#b87a44'); o(-34, -28, 68, 4, '#8a5630'); for (const a of [-22, 0, 22]) { o(a - 8, -56, 16, 22, '#1c2a3a'); o(a - 6, -50, 12, 14, '#dfe9ee'); o(a - 6, -50, 4, 14, '#ffffff'); o(a - 3, -55, 6, 5, '#9db4c4'); o(a - 4, -58, 8, 4, '#a8362c'); } }
// lời lúc không có việc: nhắc lại câu gần nhất, không thêm chuyện mới
KICH_BAN.ranh = (T, ma) => { const x = X(), b = T.st.buoc; return ({
  [MAN]: () => [n(MAN, `${x.tre ? 'Mau đi' : `${x.Hoa(x.man.goi)} mau đi`}, trời sắp tối rồi.`)], [KHUONG]: () => b === 've-nha' ? [n(KHUONG, 'Dặn nàng uống trước khi ngủ, chớ bỏ đêm nào.')] : null, [NANG]: () => b === 'lay-thuoc' ? null : null,
  [TRUONG]: () => T.truoc('ba-nha') ? null : [n(TRUONG, 'Ngươi chỉ có ba ngày.', 'nghiem')], [MANG]: () => [n(MANG, `Chân này... không còn là chân ${x.man.ta} nữa.`)], [VO]: () => T.truoc('ba-nha') ? null : [n(VO, 'Phu quân ta uống thuốc nửa tháng đều vô sự. Chỉ đêm qua mới gặp họa.')], [CHAU]: () => T.truoc('ba-nha') ? null : [n(CHAU, 'Tổ mẫu nói dưới giường có thứ gì đang thở.')],
  'khuong-bach-nien-1': () => [n('khuong-bach-nien-1', `Cẩn thận, ${x.meNguoi} còn chờ ${x.ong} trở về.`)], 'ong-giu-ruong': () => [n('ong-giu-ruong', T.truoc('duong-khang') ? 'Phía trên toàn heo rừng phát cuồng.' : 'Bọn họ chỉ nói người mua không tiện lộ mặt.')],
  'khuong-bach-nien-2': () => T.st.da['don-ba'] ? [n('khuong-bach-nien-2', 'Để ta sai người dọn đi.')] : (T.st.da['don-ba'] = 1, [ke(`Khương Bách Niên đang ngồi cạnh Lục Tiểu Mãn, thay khăn cho cậu ấy.`), n('khuong-bach-nien-2', `Bã thuốc ngoài ruộng? ${x.khuongGoi}, nhãn lực khá lắm.`), n('khuong-bach-nien-2', 'Lão phu già rồi, đổ ở đâu cũng quên mất. Để ta sai người dọn đi.'), ke('Tóc ông giờ đã có mấy lọn đen.')]),
})[ma]?.() || null; };
}
