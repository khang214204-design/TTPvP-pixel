// Ghép nhân vật từ các lớp đã vẽ sẵn. File ghep-day-du.js là file này kèm dữ liệu (KHO).
//   const G = await taoGhep(KHO)
//   G.NHOM                các thẻ, thẻ con và lựa chọn: [{ma, ten, muc: [{khoa, ten, kieu, chon: [{v, ten, toc?}]}]}]
//                         kieu: 'mot' chọn một, 'nhieu' chọn nhiều (n[khoa] là mảng), 'mau' ô màu (nhận thêm màu tự chọn '#rrggbb')
//   G.ghep(n, {nham})     canvas cả người, 1 điểm vẽ = 1 điểm ảnh. nham: đang chớp mắt
//   G.oNho(khoa, v, n)    canvas ô nhỏ chỉ có món đó, cỡ cố định theo khoá. Mục màu trả về ba sắc độ
//   G.CHAN, G.tamMat(n)   điểm giữa hai chân, giữa khuôn mặt, tính trong canvas của ghep
//   G.MAC_DINH, G.ngauNhien(giuToc), G.sua(n), G.doiToc(n, toc)
//   G.muc(khoa, n)        lựa chọn đang dùng được; mảng rỗng thì ẩn mục đó (râu của nữ, mái của tóc húi cua...)
async function taoGhep(KHO) {
  const [RONG, CAO] = KHO.cua, B = KHO.chon;
  const nhi = Uint8Array.from(atob(KHO.diem), c => c.charCodeAt(0));
  const tho = new Uint8Array(await new Response(new Blob([nhi]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const nua = tho.length / 2, diem = new Uint16Array(nua); // nửa đầu là byte thấp, nửa sau là byte cao của số màu
  for (let i = 0; i < nua; i++) diem[i] = tho[i] | tho[nua + i] << 8;
  const ds = (cac) => cac.map(([v, ten, toc]) => ({ v, ten, ...(Array.isArray(toc) ? { toc } : {}) }));
  const muc = (khoa, ten, kieu, cac) => ({ khoa, ten, kieu, chon: ds(cac) });
  const NHOM = [
    { ma: 'tong', ten: 'Tổng', muc: [muc('toc_nguoi', 'Tộc', 'mot', B.TOC_NGUOI), muc('gioi', 'Giới tính', 'mot', B.GIOI), muc('tuoi', 'Tuổi', 'mot', B.TUOI), muc('da', 'Màu da', 'mau', B.DA)] },
    { ma: 'toc', ten: 'Tóc', muc: [muc('toc', 'Kiểu tóc', 'mot', B.TOC), muc('mai', 'Mái', 'mot', B.MAI), muc('toc_mau', 'Màu tóc', 'mau', B.TOC_MAU)] },
    { ma: 'mat', ten: 'Mặt', muc: [muc('mat', 'Khuôn mặt', 'mot', B.MAT), muc('may', 'Lông mày', 'mot', B.MAY), muc('mat_kieu', 'Mắt', 'mot', B.MAT_KIEU), muc('trong', 'Màu mắt', 'mau', B.TRONG), muc('mieng', 'Miệng', 'mot', B.MIENG),
      muc('trang_diem', 'Trang điểm', 'mot', B.TRANG_DIEM), muc('dau', 'Dấu riêng', 'nhieu', B.DAU), muc('rau', 'Râu', 'mot', B.RAU)] },
    { ma: 'dac-diem', ten: 'Đặc điểm', muc: [muc('dac_diem', 'Tai và sừng', 'mot', B.DAC_DIEM), muc('sau_nguoi', 'Đuôi và cánh', 'mot', B.SAU_NGUOI)] },
    { ma: 'ao', ten: 'Mặc thử', muc: [muc('ao', 'Áo', 'mot', B.AO)] },
  ];
  const TAT_CA = NHOM.flatMap(g => g.muc), TIM = Object.fromEntries(TAT_CA.map(m => [m.khoa, m]));
  const MAC_DINH = { toc_nguoi: 'nhan', gioi: 'nam', tuoi: 'thanh', da: 'trang', toc: 'duoi-ngua', mai: 'chu-m', toc_mau: 'den', mat: 'nhon', may: 'ngang', mat_kieu: 'thuong', trong: '#6b4128', mieng: 'mim', trang_diem: '', dau: [], rau: '', dac_diem: '', sau_nguoi: '', ao: 'tho-ngan' };

  // ---- màu
  const so = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mau32 = h => { const [r, g, b] = so(h); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };
  const laMau = v => /^#[0-9a-f]{6}$/i.test(v);
  function doiSang(h, d) { // d < 0: tối và hơi ngả lạnh, d > 0: sáng hơn
    return '#' + so(h).map((c, i) => {
      const x = d < 0 ? c * (1 + d) + [0, 0, 6][i] : c + (255 - c) * d;
      return Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
    }).join('');
  }
  const dai = (h, cac) => cac.map(d => doiSang(h, d));
  const daiDa = v => KHO.da[v] || dai(v, [-.34, -.16, 0, .4, -.56]);
  const daiToc = v => KHO.toc[v] || dai(v, [-.55, -.34, 0, .22, .45]);
  const sangKhong = v => { const [r, g, b] = so(daiToc(v)[2]); return r * .3 + g * .59 + b * .11 > 105 ? 1 : 0; };

  const than = n => `${n.gioi}-${n.tuoi}${n.toc_nguoi === 'cu' ? '-cu' : ''}/`;
  const coRau = n => n.gioi === 'nam' && n.tuoi !== 'thieu';
  const coMai = n => !B.KHONG_MAI.includes(n.toc);

  // ---- ghép lớp. chi: danh sách nhóm lớp cần vẽ, bỏ trống là vẽ hết
  function ve(n, { nham = false, chi = null } = {}) {
    const ra = new Uint32Array(RONG * CAO), p = than(n), sg = sangKhong(n.toc_mau), da = daiDa(n.da), toc = daiToc(n.toc_mau);
    const doi = {};
    KHO.dau_da.forEach((c, i) => { doi[c] = da[i]; });
    KHO.dau_toc.forEach((c, i) => { doi[c] = toc[i]; });
    doi[KHO.dau_mat] = n.trong;
    doi[KHO.dau_may] = sg ? doiSang(toc[1], -.2) : toc[0];
    const thuong = KHO.mau.map(c => mau32(doi[c] || c));
    const nhat = n.toc_mau === 'bac' ? KHO.mau.map((c, i) => c === KHO.vien ? mau32('#5b5058') : thuong[i]) : thuong;
    const lop = (nhom, ten, bang = thuong, ha = 0) => {
      const v = (!chi || chi.includes(nhom)) && KHO.lop[p + ten];
      if (!v) return;
      const [x, y, w, h, dx, dy] = v;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const c = diem[(y + j) * KHO.rong + x + i];
        if (c) ra[(dy + ha + j) * RONG + dx + i] = bang[c - 1];
      }
    };
    const che = n.dau.includes('khan-che'), mai = coMai(n) ? n.mai : '';
    lop('sau_nguoi', 'sn-' + n.sau_nguoi);
    lop('toc', 'sau-' + n.toc, nhat);
    lop('ao', 'ao-' + n.ao);
    lop('mat', 'mat-' + n.mat);
    lop('mat_kieu', 'mk-' + (nham ? 'nhay' : n.mat_kieu));
    if (chi || mai !== 'ngang' && mai !== 'roi') lop('may', 'may-' + n.may);
    lop('mieng', `mieng${n.mat === 'dai' ? 1 : 0}-${n.mieng}`);
    lop('trang_diem', 'dau-' + n.trang_diem);
    if (coRau(n) && !che) lop('rau', 'rau-' + n.rau, nhat);
    const ngoai = ['bang-tran', 'khan-che'];
    n.dau.filter(k => !ngoai.includes(k)).forEach(k => lop('dau', 'dau-' + k));
    lop('toc', `dinh${sg}-${n.toc}`, nhat);
    if (mai) lop('mai', `mai${sg}-${mai}`, nhat);
    lop('toc', `bui${sg}-${n.toc}`, nhat);
    n.dau.filter(k => ngoai.includes(k)).forEach(k => lop('dau', 'dau-' + k));
    const tram = n.dac_diem.startsWith('tram-') && !['nua-bui', 'bui-cao', 'can-ben'].includes(n.toc); // không có búi trên đỉnh thì cài trâm thấp xuống
    lop('dac_diem', 'dd-' + n.dac_diem, thuong, tram && !chi ? 8 : 0);
    if (!chi || chi.some(k => k === 'ao' || k === 'toc' || k === 'mat')) { // viền ngoài
      const co = ra.slice(), vien = mau32(KHO.vien);
      for (let y = 0; y < CAO; y++) for (let x = 0; x < RONG; x++) {
        const i = y * RONG + x;
        if (!co[i] && (x && co[i - 1] || x < RONG - 1 && co[i + 1] || y && co[i - RONG] || y < CAO - 1 && co[i + RONG])) ra[i] = vien;
      }
    }
    if (n.toc_nguoi === 'quy' && !chi) hoaQuy(ra);
    return ra;
  }
  // Quỷ tộc: người hơi trong, quầng sáng lam quanh mình, chân tan thành khói
  const KHOI = [[-15, -3, 9, 3.4], [14, -4, 10, 3.6], [-3, -1, 12, 3], [-20, -9, 4, 2.4], [21, -11, 4, 2.6], [5, -8, 9, 3], [-9, -9, 7, 2.6]];
  function hoaQuy(ra) {
    const [cx, cy] = KHO.chan, dat = (i, a) => { ra[i] = (0xffe9b4 | Math.round(a) << 24) >>> 0; };
    for (let y = 0; y < CAO; y++) {
      const a = Math.round(255 * Math.max(0, Math.min(.9, (cy + 2 - y) / 34)));
      for (let i = y * RONG; i < (y + 1) * RONG; i++) if (ra[i]) ra[i] = (ra[i] & 0xffffff | a << 24) >>> 0;
    }
    let vong = [];
    for (let i = 0; i < ra.length; i++) if (ra[i]) vong.push(i);
    for (const a of [150, 95, 60, 30]) {
      const moi = [];
      for (const i of vong) {
        const x = i % RONG, y = (i - x) / RONG;
        for (const [j, co] of [[i - 1, x > 0], [i + 1, x < RONG - 1], [i - RONG, y > 0], [i + RONG, y < CAO - 1]]) if (co && !ra[j]) { dat(j, a * Math.max(.12, Math.min(1, (cy + 6 - y) / 30))); moi.push(j); }
      }
      vong = moi;
    }
    for (const [dx, dy, rx, ry] of KHOI) for (let y = Math.floor(cy + dy - ry); y <= cy + dy + ry; y++) for (let x = Math.floor(cx + dx - rx); x <= cx + dx + rx; x++) {
      const k = 1 - ((x - cx - dx) / rx) ** 2 - ((y - cy - dy) / ry) ** 2, i = y * RONG + x;
      if (k > 0 && x >= 0 && x < RONG && y >= 0 && y < CAO && (ra[i] >>> 24) < 150) dat(i, k > .5 ? 150 : 90);
    }
  }
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function ghep(n, tuy) {
    const c = canvas(RONG, CAO);
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(ve(n, tuy).buffer), RONG, CAO), 0, 0);
    return c;
  }
  const tamMat = n => { const [, , w, h, dx, dy] = KHO.lop[than(n) + 'mat-tron']; return [dx + (w >> 1), dy + (h >> 1)]; };

  // ---- ô nhỏ: [rộng, cao, lệch giữa mặt theo x và y, các nhóm lớp được vẽ]
  const O = {
    toc: [64, 72, 32, 38, ['mat', 'toc']], mai: [44, 44, 22, 25, ['mat', 'toc', 'mai']], mat: [36, 36, 18, 19, ['mat']], may: [28, 16, 14, 15, ['may']], mat_kieu: [28, 16, 14, 9, ['mat_kieu']], mieng: [16, 12, 8, 1, ['mieng']],
    trang_diem: [32, 32, 16, 17, ['mat', 'trang_diem']], dau: [36, 34, 18, 18, ['mat', 'dau']], rau: [36, 44, 18, 16, ['mat', 'rau']], dac_diem: [56, 56, 28, 42, ['dac_diem']],
  };
  function oNho(khoa, v, n) {
    n = khoa === 'toc_nguoi' ? doiToc(n, v) : { ...n, [khoa]: khoa === 'dau' ? [v] : v };
    if (TIM[khoa].kieu === 'mau') {
      const c = canvas(3, 3), g = c.getContext('2d'), m = khoa === 'da' ? daiDa(v).slice(1, 4) : khoa === 'toc_mau' ? daiToc(v).slice(1, 4) : [doiSang(v, -.3), v, doiSang(v, .25)];
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { g.fillStyle = m[Math.max(0, Math.min(2, 1 + Math.sign(x - y)))]; g.fillRect(x, y, 1, 1); }
      return c;
    }
    if (khoa === 'toc_nguoi' || khoa === 'gioi' || khoa === 'tuoi') { // chân dung từ vai trở lên
      const c = canvas(60, 72), [x, y] = tamMat(n);
      c.getContext('2d').drawImage(ghep(n), 30 - x, 44 - y);
      return c;
    }
    if (khoa === 'ao' || khoa === 'sau_nguoi') {
      const c = khoa === 'ao' ? canvas(72, 100) : canvas(116, 80);
      c.getContext('2d').drawImage(ghep(n, { chi: [khoa] }), c.width / 2 - KHO.chan[0], c.height - 2 - KHO.chan[1] + (khoa === 'ao' ? 0 : 10));
      return c;
    }
    const [w, h, dx, dy, chi] = O[khoa], nen = khoa === 'dac_diem' ? n : { ...n, dac_diem: '', sau_nguoi: '' }, [x, y] = tamMat(n), c = canvas(w, h);
    if (khoa === 'toc') nen.mai = '';
    if (khoa === 'rau') Object.assign(nen, { gioi: 'nam', tuoi: n.tuoi === 'thieu' ? 'thanh' : n.tuoi, dau: [] });
    c.getContext('2d').drawImage(ghep(nen, { chi }), dx - x, dy - y);
    return c;
  }

  // ---- bảng chọn
  function lua(khoa, n) {
    if (khoa === 'rau' && !coRau(n) || khoa === 'mai' && !coMai(n)) return [];
    return TIM[khoa].chon;
  }
  function sua(n) {
    const m = { ...MAC_DINH, dau: [] };
    for (const { khoa, kieu, chon } of TAT_CA) {
      const v = n && n[khoa], co = x => chon.some(o => o.v === x);
      if (kieu === 'nhieu') m[khoa] = Array.isArray(v) ? v.filter(co) : [];
      else if (co(v) || kieu === 'mau' && laMau(v)) m[khoa] = v;
    }
    return m;
  }
  function doiToc(n, toc) { // bỏ món riêng của tộc cũ, thay bằng món mặc định của tộc mới
    const thay = B.TOC_NGUOI.find(t => t[0] === toc)[2], cu = B.TOC_NGUOI.find(t => t[0] === n.toc_nguoi)[2], m = { ...n, toc_nguoi: toc };
    for (const k in cu) if (n[k] === cu[k]) m[k] = MAC_DINH[k];
    if (toc !== n.toc_nguoi) Object.assign(m, { dac_diem: '', sau_nguoi: '' });
    return Object.assign(m, thay);
  }
  function ngauNhien(toc) {
    const rut = a => a[Math.floor(Math.random() * a.length)], n = {};
    for (const { khoa, chon } of TAT_CA) n[khoa] = rut(chon).v;
    const t = toc || rut(B.TOC_NGUOI)[0], thay = B.TOC_NGUOI.find(x => x[0] === t)[2];
    Object.assign(n, { toc_nguoi: t, da: rut(['trang', 'trang', 'hong', 'ngam', 'nau', 'sam']), dau: Math.random() < .25 ? [rut(B.DAU)[0]] : [], trang_diem: Math.random() < .3 ? rut(B.TRANG_DIEM.slice(0, 9))[0] : '', dac_diem: '', sau_nguoi: '', ao: rut(['tho-ngan', 'tho-dai']) });
    n.toc_mau = n.tuoi === 'lao' ? rut(['bac', 'bac', 'muoi']) : rut(['den', 'huyen', 'nau', 'do', 'den', 'huyen', 'nau', 'vang']);
    if (n.mieng === 'son' && n.gioi === 'nam') n.mieng = 'mim';
    if (Math.random() < .5) n.rau = '';
    const { toc: bo, toc_mau: bo2, ...giu } = thay;
    Object.assign(n, giu);
    for (const [k, cac] of [['dac_diem', B.DAC_DIEM], ['sau_nguoi', B.SAU_NGUOI]]) {
      const hop = cac.filter(o => o[2].includes(t));
      if (n[k] && hop.length) n[k] = rut(hop)[0];
    }
    return sua(n);
  }
  return { NHOM, MAC_DINH, CHAN: KHO.chan, RONG, CAO, ghep, oNho, tamMat, muc: lua, sua, doiToc, ngauNhien, coRau, coMai };
}
