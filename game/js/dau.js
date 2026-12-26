// Luật đấu: nhân vật, đòn đánh, chiêu, va chạm, thiên kiếp và máy đấu.
// Mặt sàn là mặt phẳng (x, z), z hướng về phía người xem; h là độ cao khỏi sàn. Lên màn hình: (x, z*K - h).
// Tốc độ tính bằng px/giây, thời gian bằng giây. Khối mô phỏng chạy cố định 60 bước/giây.
const DT = 1 / 60, G = 1150;
const TOI_DA = { mau: 1000, linh: 100, tuyet: 100, thu: 100 };

const NV = {
  'kiem-khach': {
    ten: 'Nữ kiếm khách', hanh: 'Kim', mau: '#8fc4fa', sang: '#d6eeff', nhanh: 1.07, danh: 'kiem', tam: 80, no: 'no-kiem', nut: '#4a78d0',
    ta: 'Tầm kiếm dài, áp sát nhanh. Hành Kim: xuyên thế đỡ.',
    c1: { ten: 'Trảm Nguyệt', bt: 'tram-nguyet', linh: 20, hoi: 2.4, nham: { h: 'quat', r: 132, cung: 1.57 } },
    c2: { ten: 'Đạp Tuyết Thứ', bt: 'thuan-tram', linh: 28, hoi: 4.5, nham: { h: 'duong', dai: 230, be: 30 } },
    tuyet: { ten: 'Vạn Kiếm Quy Tông', bt: 'van-kiem', nham: { h: 'vong', r: 96 } },
  },
  'thieu-nien': {
    ten: 'Thiếu niên áo ngọc', hanh: 'Mộc', mau: '#5fe0b0', sang: '#c8ffe8', nhanh: 1, danh: 'chuong', tam: 58, no: 'no-ngoc', nut: '#1c7560',
    ta: 'Khống chế tốt. Hành Mộc: trói chân, đánh trúng hồi chút máu.',
    c1: { ten: 'Thanh Mộc Chưởng', bt: 'cau-ngoc', linh: 20, hoi: 2.2, nham: { h: 'duong', dai: 420, be: 22 } },
    c2: { ten: 'Linh Đằng Trận', bt: 'linh-dang', linh: 30, hoi: 5.5, vung: 1, nham: { h: 'vong', r: 56 } },
    tuyet: { ten: 'Đại Thủ Ấn', bt: 'dai-thu-an', nham: { h: 'vong', r: 104 } },
  },
  'lao-gia': {
    ten: 'Lão giả tóc bạc', hanh: 'Hỏa', mau: '#ff9a3c', sang: '#ffe0a0', nhanh: .92, danh: 'gay', tam: 70, no: 'no-lua', nut: '#c23f1a',
    ta: 'Đánh xa mạnh, đi chậm. Hành Hỏa: thiêu đốt theo thời gian.',
    c1: { ten: 'Hỏa Cầu Thuật', bt: 'hoa-cau', linh: 20, hoi: 2.2, nham: { h: 'duong', dai: 420, be: 22 } },
    c2: { ten: 'Tam Trụ Hỏa', bt: 'hoa-tru', linh: 32, hoi: 5.5, vung: 1, nham: { h: 'duong', dai: 336, be: 42 } },
    tuyet: { ten: 'Hỏa Long Xuất Uyên', bt: 'hoa-long', nham: { h: 'duong', dai: 480, be: 60 } },
  },
};
const BI = { ten: 'Đốt Mạch', mau: 80, hoi: 18, dai: 6 };
const HE_SO = .7;                                    // nhân chung mọi sát thương, chỉnh trận dài hay ngắn ở đây
const HU_CHIEU = '#b06cff';
const TRANG_DO = '#ff3b38';
const MAU_HE = { Kim: '#ffe48a', Mộc: '#7be05a', Hỏa: '#ff7a2e' };   // đánh thật viền màu hệ, hư chiêu viền tím
const MAU_PHE = ['#5fffc0', '#ff4a3c'];               // vùng trên đất: xanh ngọc của mình, đỏ của địch
const SUC = 3, HOI_SUC = 1.3;                         // vạch thể lực để né, giây hồi mỗi vạch
const KHUNG_DO = .17;                                 // bấm đỡ sớm hơn đòn tới chừng này giây là đỡ hoàn mỹ

// Đòn cận chiến. tl: [khung, thời lượng], bỏ trống thì lấy fps của bộ hình.
// cung: nửa góc quét tính bằng radian; xa: hệ số tầm; quet: vệt chém đi từ góc nào tới góc nào.
const DON = {
  danh1: { a: 'danh1', dmg: 34, stun: .36, day: 70, buoc: 90, cung: 1.05, quet: [-1.15, 1.15] },
  danh2: { a: 'danh2', dmg: 38, stun: .40, day: 80, buoc: 110, cung: 1.05, quet: [1.15, -1.15] },
  danh3: { a: 'danh3', dmg: 64, stun: .5, day: 250, buoc: 150, nga: 1, vh: 230, nang: 1, cung: 1.4, xa: 1.15, quet: [-1.7, 1.7] },
  hu: { a: 'danh3', dmg: 60, stun: .7, day: 120, buoc: 170, phaDo: 1, nang: 1, cung: .9, xa: 1.1, quet: [-.9, .9], mau: HU_CHIEU, tl: [[0, .1], [1, .16], [2, .2], [3, .05], [4, .09], [5, .08], [6, .09], [7, .08]] },
  dam: { a: 'dam', dmg: 98, stun: .5, day: 210, buoc: 0, nga: 1, vh: 200, nang: 1, chieu: 1, cung: .7, quet: [-.25, .25], tl: [[0, .1], [1, .1], [2, .07], [3, .14], [4, .1], [5, .1]] },
  tram: { a: 'danh3', dmg: 88, stun: .5, day: 170, buoc: 60, nang: 1, chieu: 1, cung: 1.57, xa: 1.5, quet: [-1.57, 1.57], mau: TRANG_DO, ret: 5, tl: [[0, .08], [1, .1], [2, .1], [3, .04], [4, .1], [5, .08], [6, .09], [7, .08]] },
  phep: { a: 'phep' },
  bi: { a: 'tuyet', tl: [[0, .05], [1, .07], [2, .09], [3, .22], [0, .06]] },
  tuyet: { a: 'tuyet', tl: [[0, .06], [1, .08], [2, .1], [3, .3], [4, .2], [5, .07], [6, .12], [7, .1], [8, .1], [9, .1]] },
};

const Dau = (() => {
  let A, B, dan = [], vung = [], hat = [], chu = [], fx = [], viec = [];
  let satT = 0, t = 0, dung = 0, cham = 1, chamT = 0, rung = 0, toi = 0, canhTuyet = null, kiep = 0, kiepT = 0, setT = 0, luot = null, tap = null, ketThuc = null, tuXem = false, choDanh = false, thongBao = null;
  const it = { rung: true, chop: true };

  const dt_ = (f, k) => BO_HINH.nhan_vat[f.k].dong_tac[k];
  function taoNV(k, phe, x, ai) {
    return { k, d: NV[k], phe, ai, x, z: 0, h: 0, vx: 0, vz: 0, vh: 0, goc: phe ? Math.PI : 0, mau: TOI_DA.mau, xam: 0, tre: TOI_DA.mau, linh: 60, tuyet: 0, thu: 100, suc: SUC,
      st: 'dung', t: 0, mv: null, bat: 0, hoi: { c1: 0, c2: 0, bi: 0, ne: 0 }, dem: null, demT: 0, chuoi: 0, chuoiT: 0, chuoiMax: 0, chuoiST: 0, chop: 0, chay: 0, troi: 0, dotMach: 0, cuoiTrung: 9,
      tk: { do: 0, ne: 0 }, vao: { x: 0, z: 0, do: false, giu: false }, bong: [], lucDo: -9, hoiThu: 0, buoc: 0 };
  }
  const kia = f => f === A ? B : A;
  const tren = f => f.h <= 0;                         // đang đứng trên đất
  const my = f => f.z * K - f.h;                      // toạ độ dọc trên màn hình của bàn chân
  const mat = f => my(f) - 58;                        // tâm thân
  const tuDo = f => f.st === 'dung' || f.st === 'do';
  const kc = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
  const huong = (a, b) => Math.atan2(b.z - a.z, b.x - a.x);
  const lech = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const dayDi = (f, g, v) => { f.vx = Math.cos(g) * v; f.vz = Math.sin(g) * v; };
  const ham = (f, k) => { f.vx *= k; f.vz *= k; };
  const quayVe = f => { f.goc = huong(f, kia(f)); };

  // ---- hiệu ứng phụ
  function hatRa(n, x, y, mau, v = 120, o = {}) {
    for (let i = 0; i < n; i++) { const g = rand(0, 6.28), s = rand(.25, 1) * v; hat.push({ x, y, san: (o.san ?? y + 60) + rand(-6, 6), vx: Math.cos(g) * s + (o.vx || 0), vy: Math.sin(g) * s + (o.vy || 0), t: 0, doi: rand(.2, .55) * (o.doi || 1), mau: Array.isArray(mau) ? mau[i % mau.length] : mau, g: o.g ?? 300, c: o.c || (Math.random() < .4 ? 2 : 1) }); }
    if (hat.length > 420) hat.splice(0, hat.length - 420);
  }
  const bui = (f, n = 8) => hatRa(n, f.x, f.z * K + 2, ['#626d8b', '#495372', '#8b95ab'], 70, { vy: -20, g: 60, doi: 1.2, san: f.z * K + 8 });
  const hu = (ten, x, y, o = {}) => fx.push({ ten, x, y, t: 0, ...o });
  const noiChu = (s, x, y, mau, co = 16) => chu.push({ s, x, y, mau, co, t: 0 });
  const rungMan = v => { rung = Math.max(rung, v); };
  const chamLai = (h, s) => { cham = h; chamT = s; };
  const song = (x, z, r, mau, doi = .38) => fx.push({ ten: 'song', x, y: z * K, r, mau, doi, t: 0 });   // vòng sóng lan trên sàn
  const sau = (s, f) => viec.push({ t: s, f });

  // ---- chuyển trạng thái
  function dat(f, st, o) { f.st = st; f.t = 0; f.mv = null; if (o) Object.assign(f, o); }
  function raDon(f, k, o = {}) {
    const m = DON[k], b = dt_(f, m.a), tl = m.tl || Array.from({ length: b.so_khung }, (_, i) => [i, 1 / b.fps]);
    const lay = f.ai ? BAC[f.ai.bac].bao * ({ danh1: 1, phep: 1, tram: .6, dam: .5 }[k] || 0) : 0;   // máy ra đòn có nhịp lấy đà để người chơi kịp thấy
    let q = lay; const moc = tl.map(([i, s]) => (q += s, [i, q]));
    f.st = 'don'; f.t = 0;
    f.mv = { k, m, b, moc, dai: q, i: moc[0][0], trung: false, xong: false, trungDich: false, id: ++id, ...o };
    if (tren(f)) quayVe(f);
    if (m.phaDo) { Am.phat('bao'); hu('vongnho', f.x, mat(f), { mau: mauDon(f, m), theo: f }); }
  }
  let id = 0;
  const mauDon = (f, m) => m.mau;
  const THEM = { dam: 130, tram: 84 }, voi = f => f.d.tam + (THEM[f.mv.k] || 44);   // tầm phải dè chừng khi f đang ra đòn
  const khungDon = mv => { for (const [i, q] of mv.moc) if (mv.t0 < q) return i; return mv.moc.at(-1)[0]; };

  // ---- nhận đòn. h: {dmg, stun, day, vy, nga, phaDo, x, chu, hanh, nang, dan}
  function trungDon(d, h) {
    const a = h.chu, tapDo = tap && d === B;
    if (ketThuc || (d.het && d.st === 'bay')) return 'hut';
    if (d.bat > 0) {
      if (d.st === 'ne' && !d.neDep && a) {
        d.neDep = true; d.tk.ne++; d.suc = Math.min(SUC, d.suc + 1);
        noiChu('Né đẹp!', d.x, mat(d) - 62, '#a8e8ff', 32); chamLai(.35, .28); d.tuyet = Math.min(100, d.tuyet + 8); d.linh = Math.min(100, d.linh + 10);
        Am.phat('ne'); Map_.coVu(.3);
      }
      return 'ne';
    }
    const toi_ = h.goc ?? Math.atan2(d.z - h.z, d.x - h.x);          // hướng lực đẩy
    if (d.st === 'do' && lech(d.goc, toi_ + Math.PI) < 1.3 && tren(d) && !h.khongDo) {
      const dx = d.x + Math.cos(d.goc) * 24, dy = mat(d) + Math.sin(d.goc) * 14;
      if (h.phaDo) { phaThu(d, h); return 'trung'; }
      if (d.t < KHUNG_DO && d.parry) {                         // đỡ hoàn mỹ
        d.tk.do++;
        noiChu('Đỡ hoàn mỹ!', d.x, mat(d) - 62, '#ffe27a', 32); hu('hu:toe-do', dx, dy, { k: 2 }); hatRa(18, dx, dy, ['#ffe9a0', '#ffffff', '#ffb347'], 210); song(d.x, d.z, 90, '#ffe27a');
        d.linh = Math.min(100, d.linh + 18); d.tuyet = Math.min(100, d.tuyet + 12);
        dung = .09; chamLai(.35, .3); satT = .34; rungMan(4); Am.phat('parry'); Map_.coVu(.5);
        if (!h.dan && a && a.st === 'don') { dat(a, 'choang', { dai: .8 }); dayDi(a, a.goc, -120); }
        return 'parry';
      }
      const xuyen = h.hanh === 'Kim' ? .6 : .45, st = h.dmg * xuyen * HE_SO;
      d.xam = Math.min(TOI_DA.mau - d.mau + st, d.xam + st); d.mau = Math.max(1, d.mau - st);
      d.thu -= h.dmg * (h.thu || .36); d.hoiThu = 1.1; d.t = Math.max(d.t, .2); d.bi = .16;
      dayDi(d, toi_, h.day * .6); if (a && !h.dan) dayDi(a, a.goc, -40);
      d.tuyet = Math.min(100, d.tuyet + h.dmg * .1);           // đỡ giảm 55% sát thương và tích nộ; hành Kim xuyên thêm
      dung = .04; Am.phat('do'); hu('hu:toe-do', dx, dy);
      if (d.thu <= 0) phaThu(d, h);
      return 'do';
    }
    // trúng thật
    if (a) {
      if (a.chuoiT <= 0) { a.chuoi = 0; a.chuoiST = 0; }
      a.chuoi++; a.chuoiT = 1.3; a.chuoiMax = Math.max(a.chuoiMax, a.chuoi);
    }
    const n = a ? a.chuoi : 1, giam = Math.max(.4, 1 - Math.max(0, n - 2) * .09), manh = a && a.dotMach > 0 ? 1.2 : 1;
    const st = Math.round(h.dmg * HE_SO * giam * manh * rand(.96, 1.04));
    d.mau -= st; d.xam = Math.min(TOI_DA.mau - Math.max(0, d.mau), d.xam * .5 + st * .28); d.cuoiTrung = 0; d.chop = .055;
    if (a) {
      a.chuoiST += st; a.tuyet = Math.min(100, a.tuyet + st * .13); a.linh = Math.min(100, a.linh + (h.chieu ? 0 : 5));
      if (h.hanh === 'Mộc' && a.mau < TOI_DA.mau) a.mau = Math.min(TOI_DA.mau, a.mau + st * .08);
      if (n === 6 || n === 10) { Map_.coVu(.8); Am.phat('reo', 1); a.tuyet = Math.min(100, a.tuyet + 8); noiChu('Khán giả reo hò!', a.x, mat(a) - 74, '#ffcf6a', 32); }
    }
    d.tuyet = Math.min(100, d.tuyet + st * .075);
    if (h.hanh === 'Hỏa' && h.chieu) d.chay = 3;
    if (h.hanh === 'Mộc' && h.chieu) d.troi = 1.6;
    noiChu(st, d.x + rand(-8, 8), mat(d) - 44, h.nang ? '#ffd257' : '#fff2d0', h.nang ? 48 : 32);
    const hy = mat(d) + rand(-10, 6), hx = d.x - Math.cos(toi_) * 8;
    hu('hu:toe-trung', hx, hy); if (h.nang) hu('cham', hx, hy);
    hatRa(h.nang ? 20 : 11, hx, hy, h.hanhMau || ['#ffffff', '#ffe6a6', '#d8343a'], h.nang ? 230 : 160, { vx: Math.cos(toi_) * 90, vy: Math.sin(toi_) * 50 - 40 });
    dung = h.dung ?? (h.nang ? .07 : .05); rungMan(h.nang ? 4 : 2); Am.phat(h.nang ? 'trungNang' : 'trung');
    Map_.coVu(h.nang ? .25 : .08); if (h.nang) satT = .3;
    if (d.mau <= 0) {
      if (tapDo || tap) { d.mau = TOI_DA.mau; d.tre = TOI_DA.mau; d.xam = 0; noiChu('Hồi đầy máu', d.x, mat(d) - 80, '#7ff0c0', 32); } else return chet(d, a, toi_), 'trung';
    }
    d.goc = toi_ + Math.PI;
    if (h.nga || !tren(d) || n >= 9) {                    // hất lên, ngã
      dat(d, 'bay'); d.vh = n >= 9 ? 170 : (h.vh || 150); d.h = Math.max(d.h, 1); dayDi(d, toi_, h.day * .8); d.nayTuong = h.nang && h.day > 200;
      if (n >= 9) d.het = true;
    } else { dat(d, 'trung', { dai: h.stun * Math.max(.6, 1 - (n - 1) * .05) }); dayDi(d, toi_, h.day); }
    return 'trung';
  }
  function phaThu(d, h) {
    d.thu = 40; dat(d, 'choang', { dai: 1.15 }); dayDi(d, d.goc, -90); d.hoiThu = 2;
    noiChu('Phá thủ!', d.x, mat(d) - 62, '#d9a8ff', 48); hu('no-kiem', d.x, mat(d)); song(d.x, d.z, 110, '#d9a8ff'); hatRa(24, d.x, mat(d), ['#d9a8ff', '#ffffff', '#8f5be0'], 240);
    satT = .4; dung = .1; rungMan(5); Am.phat('phaThu'); Map_.coVu(.5);
  }
  function chet(d, a, g) {
    d.mau = 0; dat(d, 'bay'); d.het = true; d.goc = g + Math.PI; d.vh = 290; dayDi(d, g, 190); d.h = 1;
    ketThuc = { thua: d, thang: kia(d), t: 0 }; dan = []; vung = []; viec = [];
    dung = .2; chamLai(.24, 1.1); rungMan(7); toi = .8; Am.phat('trungNang'); Am.phat('khoaMau'); Map_.coVu(1);
    hatRa(46, d.x, mat(d), ['#d8343a', '#8c1f26', '#ffb347'], 260, { vy: -60, doi: 1.6 });
  }

  // ---- chiêu
  function phongDan(f, o) {
    const g = f.goc; dan.push({ chu: f, phe: f.phe, x: f.x + Math.cos(g) * 30, z: f.z + Math.sin(g) * 30, h: 48, goc: g, t: 0, r: 18, song: 2.2, ...o });
  }
  const hinhTrung = f => ({ chu: f, hanh: f.d.hanh, chieu: 1, hanhMau: [f.d.sang, f.d.mau, '#ffffff'] });
  function datVung(f, x, z, r, cho, o) { const q = Math.hypot(x, z), k = q > BIEN ? BIEN / q : 1; vung.push({ chu: f, phe: f ? f.phe : 2, x: x * k, z: z * k, r, cho, t: 0, ...o }); }

  const CHIEU = {
    'thieu-nien': {
      c1: f => { Am.phat('ngoc'); phongDan(f, { loai: 'hu:dan-ngoc', v: 340, dmg: 84, stun: .46, day: 200 }); },
      c2: f => {
        Am.phat('ngoc'); const q = diem(f, .3);
        datVung(f, q.x, q.z, 56, .66, { no: v => {
          for (const [a, b] of [[0, -16], [-26, 8], [26, 10]]) hu('linh-dang', v.x + a, (v.z + b) * K + 4, { w: 84, h: 108, n: 8, fps: 11, san: 1 });
          Am.phat('dat'); Am.phat('noNgoc'); rungMan(4); hatRa(24, v.x, v.z * K, ['#66a868', '#626d8b', '#a5d989'], 190, { vy: -90, san: v.z * K + 14 });
          Map_.nut(v.x, v.z, '#3fc79a', 60);
          quet(f, v, { dmg: 104, stun: .6, day: 40, nga: 1, vh: 430, nang: 1, ...hinhTrung(f) });
        } });
      },
    },
    'lao-gia': {
      c1: f => { Am.phat('lua'); phongDan(f, { loai: 'hu:dan-lua', v: 310, dmg: 66, stun: .4, day: 170 }); },
      c2: f => {
        Am.phat('lua');
        for (let i = 0; i < 4; i++) datVung(f, f.x + Math.cos(f.goc) * (78 + i * 72), f.z + Math.sin(f.goc) * (78 + i * 72), 42, .5 + i * .16, { no: v => {
          hu('hoa-tru', v.x, v.z * K + 6, { w: 60, h: 130, n: 8, fps: 14, sang: '#ff8a30', san: 1 }); Am.phat('noLua'); rungMan(2); Map_.themVet({ loai: 'chay', x: v.x, z: v.z, r: 34, doi: 8 }); song(v.x, v.z, 60, '#ff8a30', .3);
          quet(f, v, { dmg: 46, stun: .45, day: 60, nga: 1, vh: 300, nang: 1, ...hinhTrung(f) });
        } });
      },
    },
  };
  function quet(f, v, h) {                                // vùng nổ trúng ai không
    for (const d of f ? [kia(f)] : [A, B]) if (kc(d, v) < v.r + 8 && d.h < 90) trungDon(d, { x: v.x, z: v.z, ...h, dan: 1, khongDo: 1 });
  }

  const TUYET = {
    'kiem-khach'(f) {                                     // kiếm trận treo trên đầu địch rồi trút xuống, phải chạy ra khỏi vòng
      const d = diem(f), N = 18; let v0;
      datVung(f, d.x, d.z, 96, .8 + N * .07, { theo: d.co ? null : kia(f), theoDen: .5 }); v0 = vung.at(-1);
      for (let i = 0; i < N; i++) {
        const g = i / N * 6.283 * 2.4, q = i % 3 === 0 ? 0 : rand(24, 84);
        dan.push({ chu: f, phe: f.phe, loai: 'kiem-roi', v0, lx: Math.cos(g) * q, lz: Math.sin(g) * q, x: d.x, z: d.z, h: 210, t: -i * .02, bay: .72 + i * .07, r: 30, dmg: 34, stun: .4, day: 12, song: 4 });
      }
      sau(.8 + N * .07, () => { if (ketThuc) return; hu('no-kiem', v0.x, v0.z * K - 30, { k: 2 }); song(v0.x, v0.z, 120, '#d6eeff'); });
      return .4;
    },
    'thieu-nien'(f) {
      const d = diem(f);
      datVung(f, d.x, d.z, 104, 1.02, { theo: d.co ? null : kia(f), theoDen: .55, tay: 1, no: v => {
        const y = v.z * K; Am.phat('dat'); Am.phat('noNgoc'); rungMan(9); dung = .12; toi = .35; hu('no-ngoc', v.x, y - 24, { k: 2 }); song(v.x, v.z, 190, '#9cf5cf', .5); hatRa(60, v.x, y - 6, ['#9cf5cf', '#3fc79a', '#626d8b'], 320, { vy: -120, doi: 1.4, san: y + 30 });
        Map_.nut(v.x, v.z, '#5fe0b0', 120); Map_.sang(1);
        quet(f, v, { dmg: 268, stun: .9, day: 150, nga: 1, vh: 340, nang: 1, ...hinhTrung(f) });
      } });
      return .3;
    },
    'lao-gia'(f) {
      const g = f.goc; dan.push({ chu: f, phe: f.phe, loai: 'rong', x: f.x, z: f.z, x0: f.x - Math.cos(g) * 60, z0: f.z - Math.sin(g) * 60, h: 0, goc: g, tho: f.mv.nham ? .25 : .9, t: -.12, r: 40, v: 330, dmg: 40, stun: .4, day: 36, song: 3, lan: 0, duong: [], so: 0 });
      Am.phat('lua'); return .3;
    },
  };
  function tungTuyet(f) {
    f.tuyet = 0; raDon(f, 'tuyet');
    canhTuyet = { f, t: 0, dai: .78 }; Am.phat('tuLuc'); Map_.coVu(1); Am.phat('reo', .8);
    f.bat = 1.0;
  }

  // ---- điều khiển một nhân vật
  function nhan(f, k, nham) { f.dem = k; f.demT = .2; f.demNham = nham; }   // nham: {goc, xa} khi người chơi tự nhắm, bỏ trống thì tự nhắm vào địch
  const diem = (f, du = 0) => { const n = f.mv && f.mv.nham, d = kia(f); return n ? { x: f.x + Math.cos(n.goc) * n.xa, z: f.z + Math.sin(n.goc) * n.xa, co: 1 } : { x: d.x + kep(d.vx * du, -50, 50), z: d.z + kep(d.vz * du, -50, 50) }; };
  const theoNham = (f, n) => { if (n) { f.goc = n.goc; f.mv.nham = n; } };
          // nhớ nút bấm trong 0,2 giây
  function dungDuoc(f, k) {
    if (k === 'c1' || k === 'c2') return f.hoi[k] <= 0 && f.linh >= f.d[k].linh;
    if (k === 'bi') return f.hoi.bi <= 0 && f.mau > BI.mau + 20 && f.dotMach <= 0;
    if (k === 'tuyet') return f.tuyet >= 100 && !canhTuyet;
    if (k === 'ne') return f.hoi.ne <= 0 && f.suc >= 1;
    return true;
  }
  function lam(f, k) {
    if (!dungDuoc(f, k)) {
      if (f.phe === 0 && !f.ai && f.demT > .18) { noiChu(k === 'ne' ? 'Hết thể lực' : k === 'tuyet' ? 'Chưa đủ khí' : k === 'bi' ? 'Chưa dùng được' : f.hoi[k] > 0 ? 'Chưa hồi chiêu' : 'Thiếu linh lực', f.x, mat(f) - 66, '#c9b0b0', 32); }
      f.dem = null; return;
    }
    f.dem = null; const n = f.demNham; f.demNham = null;
    if (!tren(f)) return;
    if (k === 'danh') return raDon(f, 'danh1', { giuTu: f.vao.giu });
    if (k === 'hu') return raDon(f, 'hu');
    if (k === 'ne') {                                       // lướt theo cần; không kéo cần thì lùi ra xa địch
      const h = Math.hypot(f.vao.x, f.vao.z) > .3 ? Math.atan2(f.vao.z, f.vao.x) : huong(kia(f), f);
      dat(f, 'ne', { neDep: false }); f.goc = h; f.bat = .15; f.hoi.ne = .4; f.suc -= 1; dayDi(f, h, f.troi > 0 ? 190 : 400);
      Am.phat('ne'); bui(f, 7); return;
    }
    if (k === 'tuyet') { tungTuyet(f); return theoNham(f, n); }
    if (k === 'bi') {
      f.hoi.bi = BI.hoi; f.mau -= BI.mau; f.xam = Math.min(TOI_DA.mau - f.mau, f.xam + BI.mau * .5); f.dotMach = BI.dai; f.linh = 100; raDon(f, 'bi'); Am.phat('huyet');
      noiChu(BI.ten + '!', f.x, mat(f) - 66, '#ff9a8a', 32); song(f.x, f.z, 90, '#ff5a4a'); hatRa(30, f.x, mat(f), ['#ff5a4a', '#8c1f26', '#ffb0a0'], 170, { g: -80 }); return;
    }
    f.hoi[k] = f.d[k].hoi; f.linh -= f.d[k].linh; f.tenChieu = { s: f.d[k].ten, t: 1 };
    if (f.k === 'kiem-khach' && k === 'c1') { raDon(f, 'tram'); theoNham(f, n); Am.phat('kiem'); return; }
    if (f.k === 'kiem-khach' && k === 'c2') { raDon(f, 'dam'); theoNham(f, n); Am.phat('vungNang'); return; }
    raDon(f, 'phep', { phong: CHIEU[f.k][k], vung: f.d[k].vung, bao: f.d[k].nham }); theoNham(f, n);
  }

  function buocNV(f) {
    if (canhTuyet && canhTuyet.f === f) return;
    const d = kia(f), s = f.d.nhanh * (f.troi > 0 ? .45 : 1);
    f.t += DT; f.bat = Math.max(0, f.bat - DT); f.chop = Math.max(0, f.chop - DT); f.troi = Math.max(0, f.troi - DT); f.dotMach = Math.max(0, f.dotMach - DT);
    f.bi = Math.max(0, (f.bi || 0) - DT); f.cuoiTrung += DT; f.chuoiT -= DT; if (f.tenChieu && (f.tenChieu.t -= DT) <= 0) f.tenChieu = null;
    for (const k in f.hoi) f.hoi[k] = Math.max(0, f.hoi[k] - DT * (tap && f === A && k !== 'ne' ? 2.5 : 1));
    f.linh = Math.min(100, f.linh + DT * (tap && f === A ? 40 : 8.5)); if (tap && f === A) f.tuyet = Math.min(100, f.tuyet + DT * 25);
    if (f.st !== 'ne') f.suc = Math.min(SUC, f.suc + DT / HOI_SUC);
    f.hoiThu -= DT; if (f.st !== 'do' && f.hoiThu <= 0) f.thu = Math.min(100, f.thu + DT * 26);
    if (f.cuoiTrung > 2.2 && f.xam > 0 && f.mau > 0 && !ketThuc) { const q = Math.min(f.xam, DT * 34); f.xam -= q; f.mau = Math.min(TOI_DA.mau, f.mau + q); }
    f.tre += (Math.max(f.mau, 0) - f.tre) * (f.cuoiTrung > .5 ? .09 : 0); if (f.tre < f.mau) f.tre = f.mau;
    if (f.chay > 0) { f.chay -= DT; if (f.mau > 6) f.mau -= DT * 8; if (Math.random() < .4) hatRa(1, f.x + rand(-14, 14), mat(f) + rand(-30, 40), ['#ff9a3c', '#ffd257', '#d9541c'], 24, { g: -120, vy: -30, c: 2 }); }
    if (f.dotMach > 0 && Math.random() < .5) hatRa(1, f.x + rand(-16, 16), my(f) - rand(0, 100), ['#ff5a4a', '#ffb0a0'], 20, { g: -160, vy: -40, c: 2 });
    if (f.troi > 0 && Math.random() < .3) hatRa(1, f.x + rand(-14, 14), my(f) - rand(0, 30), ['#66a868', '#a5d989'], 14, { g: 40 });
    if ((f.demT -= DT) <= 0) f.dem = null;
    const vao = f.vao;

    switch (f.st) {
      case 'dung': case 'do': {
        if (f.dem) { lam(f, f.dem); if (!tuDo(f)) break; }
        if (vao.do && tren(f)) {
          if (f.st !== 'do') { f.parry = t - f.lucDo > .32; f.lucDo = t; dat(f, 'do'); }
          quayVe(f); ham(f, .8); break;
        }
        if (f.st === 'do') { if (f.bi > 0) break; dat(f, 'dung'); }
        const q = Math.min(1, Math.hypot(vao.x, vao.z)), v = q > .2 ? (q > .55 ? 178 : 100) * s : 0, g = Math.atan2(vao.z, vao.x);
        f.vx += (Math.cos(g) * v - f.vx) * .3; f.vz += (Math.sin(g) * v - f.vz) * .3; f.diChuyen = v > 0;
        if (v) { let e = Math.atan2(Math.sin(g - f.goc), Math.cos(g - f.goc)); f.goc += e * .35; } else if (f.t > .12) quayVe(f);
        if (!v !== !f.dangDi) { f.dangDi = v > 0; f.t = 0; }
        f.buoc += Math.hypot(f.vx, f.vz) * DT; if (f.buoc > 46) { f.buoc = 0; if (q > .55) bui(f, 2); }
        break;
      }
      case 'ne': {
        if (f.t < .22) { if (Math.round(f.t * 60) % 3 === 0) themBong(f); } else ham(f, .74);
        if (f.t > .24 && f.dem && f.dem !== 'ne') { const k = f.dem; dat(f, 'dung'); quayVe(f); lam(f, k); break; }
        if (f.t > .34) { dat(f, 'dung'); }
        break;
      }
      case 'don': buocDon(f, d); break;
      case 'trung': ham(f, .86); if (f.t > f.dai) { dat(f, 'dung'); } break;
      case 'choang': ham(f, .86); if (f.t > f.dai) dat(f, 'dung'); break;
      case 'bay': break;
      case 'nam': ham(f, .8); if (!f.chetHan && f.t > .42) { dat(f, 'day'); f.bat = .75; } break;
      case 'day': if (f.t > .34) dat(f, 'dung'); break;
      case 'thang': ham(f, .8); break;
    }
    // rơi, chạm đất, chạm kết giới
    if (f.h > 0 || f.vh > 0) {
      f.vh -= G * DT * (f.st === 'bay' ? .92 : 1); f.h += f.vh * DT;
      if (f.h <= 0) {
        f.h = 0; f.vh = 0;
        if (f.st === 'bay') { dat(f, 'nam'); f.bat = 9; if (f.mau <= 0) { f.chetHan = true; } f.het = false; Am.phat('nga'); rungMan(3); bui(f, 16); kia(f).chuoiT = Math.min(kia(f).chuoiT, .25); }
      }
    } else if (!tuDo(f) && f.st !== 'ne' && f.st !== 'don') ham(f, .92);
    f.x += f.vx * DT; f.z += f.vz * DT;
    const xa = Math.hypot(f.x, f.z);
    if (xa > BIEN) {
      const nx = f.x / xa, nz = f.z / xa, vn = f.vx * nx + f.vz * nz;
      f.x = nx * BIEN; f.z = nz * BIEN;
      if (f.st === 'bay' && f.nayTuong && vn > 90) {
        f.nayTuong = false; f.vx -= nx * vn * 1.55; f.vz -= nz * vn * 1.55; f.vh = 190; Map_.chopKetGioi(Math.atan2(nz, nx)); Am.phat('ketGioi'); rungMan(5); dung = .06;
        if (f.mau > 40) { f.mau -= 36; noiChu(36, f.x, mat(f) - 40, '#ff9a6a', 32); }
        hatRa(22, f.x, mat(f), ['#ffd28a', '#ff6a3a', '#ffffff'], 200);
      } else if (vn > 0) { if (vn > 60) Map_.chopKetGioi(Math.atan2(nz, nx), .5); f.vx -= nx * vn; f.vz -= nz * vn; }
    }
    for (let i = f.bong.length; i--;) if ((f.bong[i].t += DT) > .26) f.bong.splice(i, 1);
  }

  const themBong = f => f.bong.push({ x: f.x, y: my(f), t: 0, hinh: hinhNV(f) });
  function buocDon(f, d) {
    const mv = f.mv, m = mv.m;
    mv.t0 = f.t; const i = khungDon(mv); const moi = i !== mv.i; mv.i = i;
    // giữ nút đánh: đổi thành hư chiêu trước khi đòn thứ nhất kịp chạm
    if (!f.vao.giu) mv.giuTu = false;
    if (mv.k === 'danh1' && mv.giuTu && f.vao.giu && f.t > .165 && !mv.trung) { mv.giuTu = false; raDon(f, 'hu'); return; }
    const kt = mv.b.khung_trung, kp = mv.b.khung_phong;
    ham(f, mv.k === 'dam' ? .9 : .84);
    if (kt !== undefined && i < kt - 1 && mv.k !== 'dam') { const g = huong(f, d); f.goc += Math.atan2(Math.sin(g - f.goc), Math.cos(g - f.goc)) * .12; }   // còn lấy đà thì còn xoay theo địch
    if (moi && mv.k !== 'phep' && mv.k !== 'tuyet' && mv.k !== 'bi' && i === Math.max(1, kt - 1)) {
      if (m.buoc) { const xa = kc(f, d); dayDi(f, f.goc, m.buoc * (xa > f.d.tam * .9 ? 2.1 : xa > 44 ? 1 : .2)); }
      Am.phat(m.nang ? 'vungNang' : f.k === 'kiem-khach' ? 'kiem' : 'vung');
    }
    if (mv.k === 'dam' && moi && i === 2) { dayDi(f, f.goc, 860); Am.phat('kiem'); bui(f, 10); f.bat = Math.max(f.bat, .1); }
    if (mv.k === 'dam' && i >= 2 && i <= 3 && Math.round(f.t * 60) % 2 === 0) themBong(f);
    if (kt !== undefined && m.dmg && i >= kt && i <= kt + 1 && !mv.trung) {
      const xa = kc(f, d), tam = f.d.tam * (m.xa || 1) + 12;
      if (!mv.vet) { mv.vet = 1; Map_.themVet({ loai: 'chem', x: f.x, z: f.z, goc: f.goc, r: tam * .8, quet: m.quet, day: m.ret || (m.nang ? 3 : 2), mau: mauDon(f, m) || (f.d.danh === 'kiem' ? '#5fe0b0' : MAU_HE[f.d.hanh]), doi: m.ret ? 8 : 7 }); }
      if (xa < tam && (xa < 30 || lech(huong(f, d), f.goc) < m.cung) && d.h < 100) {
        mv.trung = true;
        mv.kq = trungDon(d, { ...m, chu: f, x: f.x, z: f.z, goc: huong(f, d), hanh: f.d.hanh, hanhMau: m.mau ? ['#ffffff', mauDon(f, m)] : [f.d.sang, f.d.mau, '#ffffff'] });
        if (f.st !== 'don') return;
        if (mv.kq === 'trung') mv.trungDich = true;
      }
    }
    if (mv.phong && kp !== undefined && i >= kp) { const p = mv.phong; mv.phong = null; p(f); }
    if (mv.k === 'tuyet' && i >= 6 && !mv.xong) { mv.xong = true; Am.phat('vungNang'); }
    // nối đòn
    const sauDon = kt !== undefined && i > kt;
    if (f.dem && sauDon) {
      const k = f.dem;
      if (k === 'danh' && mv.k === 'danh1') { f.dem = null; return raDon(f, 'danh2'); }
      if (k === 'danh' && mv.k === 'danh2') { f.dem = null; return raDon(f, 'danh3'); }
      if (['danh1', 'danh2', 'danh3'].includes(mv.k)) {
        if (k === 'hu' && mv.k !== 'danh3') { f.dem = null; return raDon(f, 'hu'); }
        if ((k === 'c1' || k === 'c2' || k === 'tuyet' || k === 'bi') && dungDuoc(f, k)) return lam(f, k);
        if (k === 'ne' && dungDuoc(f, k) && i > kt + 1) return lam(f, k);
      }
    }
    if (f.t >= mv.dai) dat(f, 'dung');
  }

  // ---- đạn, vùng nổ
  function buocDan() {
    for (const p of dan) {
      p.t += DT;
      if (p.loai === 'kiem-roi') { buocKiem(p); continue; }
      if (p.loai === 'rong') { buocRong(p); continue; }
      const cx = Math.cos(p.goc), cz = Math.sin(p.goc); p.x += cx * p.v * DT; p.z += cz * p.v * DT;
      if (Math.random() < .8) hatRa(1, p.x - cx * 14, p.z * K - p.h + rand(-8, 8), [p.chu.d.mau, p.chu.d.sang], 20, { vx: -cx * 50, vy: -cz * 30, g: 0, c: 2 });
      const d = p.phe ? A : B, dx = d.x - p.x, dz = d.z - p.z;
      if (Math.abs(dx * cx + dz * cz) < p.r + 10 && Math.abs(dz * cx - dx * cz) < (p.be || p.r) + 8 && d.h < 90 && !p.xong) {
        const kq = trungDon(d, { ...p, chu: p.chu, dan: 1, h: undefined, nang: 1, ...hinhTrung(p.chu) });
        if (kq === 'parry') { p.phe ^= 1; p.goc = huong(d, p.chu); p.chu = d; p.v *= 1.3; p.t = 0; p.phan = 1; continue; }
        if (kq !== 'ne') { no(p); }
      }
      for (const q of dan) if (q !== p && !q.xong && !p.xong && q.phe !== p.phe && q.v && p.v && q.loai !== 'rong' && kc(q, p) < 34) { no(p); no(q); rungMan(3); }
      const xa = Math.hypot(p.x, p.z); if (xa > BIEN + 22 && !p.xong) { Map_.chopKetGioi(Math.atan2(p.z, p.x), .7); no(p); }
    }
    dan = dan.filter(p => !p.xong && p.t < p.song);
  }
  function no(p) { p.xong = true; const n = p.chu.d.no; hu(n, p.x, p.z * K - p.h); hatRa(16, p.x, p.z * K - p.h, [p.chu.d.mau, p.chu.d.sang], 180); Am.phat({ 'no-lua': 'noLua', 'no-ngoc': 'noNgoc', 'no-kiem': 'noKiem' }[n]); }
  function buocKiem(p) {
    const d = p.phe ? A : B;
    if (p.t < p.bay) { p.x = p.v0.x + p.lx; p.z = p.v0.z + p.lz; p.h = 210 + Math.sin(p.t * 5 + p.lx) * 4; if (p.t > p.bay - DT * 1.5) Am.phat('kiem'); return; }
    p.h -= 1250 * DT;
    if (p.h <= 0) {
      p.h = 0; p.xong = true; const y = p.z * K;
      if (kc(p, d) < p.r && d.h < 90) trungDon(d, { ...p, h: undefined, dan: 1, khongDo: 1, dung: .02, ...hinhTrung(p.chu) });
      hu('kiem-cam', p.x, y, { doi: 1.6, san: 1 }); song(p.x, p.z, 26, '#d6eeff', .22); hatRa(5, p.x, y, ['#d6eeff', '#626d8b'], 110, { vy: -50, san: y + 6 }); rungMan(1);
    }
  }
  function buocRong(p) {                                  // rồng lửa lượn trên sàn, đầu ngoái nhẹ theo địch
    if (p.t < 0) return;
    const d = p.phe ? A : B, u = p.t, g = Math.atan2(d.z - p.z0, d.x - p.x0);
    p.goc += kep(Math.atan2(Math.sin(g - p.goc), Math.cos(g - p.goc)), -1, 1) * p.tho * DT;
    p.x0 += Math.cos(p.goc) * p.v * DT; p.z0 += Math.sin(p.goc) * p.v * DT;
    const l = Math.sin(u * 7) * 52; p.x = p.x0 - Math.sin(p.goc) * l; p.z = p.z0 + Math.cos(p.goc) * l; p.h = 44 * Math.min(1, u * 4) + Math.sin(u * 5) * 8;
    const y = p.z * K - p.h;
    p.duong.unshift([p.x, y, p.z]); if (p.duong.length > 90) p.duong.pop();
    hatRa(2, p.x + rand(-20, 20), y + rand(-20, 20), ['#ff9a3c', '#ffd257', '#d9541c'], 60, { g: -60, c: 2 });
    if (Math.round(u * 60) % 7 === 0 && Math.hypot(p.x, p.z) < BIEN + 10) Map_.themVet({ loai: 'chay', x: p.x, z: p.z, r: 24, doi: 5 });
    if ((p.lan -= DT) <= 0 && u > .15) {
      let trung = false;
      for (let i = 0; i < p.duong.length; i += 8) if (Math.hypot(p.duong[i][0] - d.x, p.duong[i][2] - d.z) < p.r) trung = true;
      if (trung) { const kq = trungDon(d, { ...p, chu: p.chu, h: undefined, vh: 150, nga: p.so > 4, dan: 1, x: p.x0 - Math.cos(p.goc) * 90, z: p.z0 - Math.sin(p.goc) * 90, goc: p.goc, dung: .03, thu: .34, ...hinhTrung(p.chu) }); if (kq !== 'ne') { p.so++; p.lan = .13; if (p.so > 6) p.lan = 9; } }
    }
    if (u > .4 && Math.round(u * 60) % 20 === 0) Am.phat('lua');
  }
  function buocVung() {
    for (const v of vung) {
      v.t += DT;
      if (v.theo && v.t < v.theoDen) { v.x += (v.theo.x - v.x) * .14; v.z += (v.theo.z - v.z) * .14; }
      if (!v.da && v.t >= v.cho) { v.da = true; if (v.no) v.no(v); }
    }
    vung = vung.filter(v => v.t < v.cho + (v.giu || .1));
  }

  // ---- thiên kiếp: trận kéo dài thì trời đánh sét, buộc hai bên phân sinh tử
  const GIO_KIEP = 60, anToan = () => BIEN - (BIEN - 130) * kep((kiepT - 2) / 40, 0, 1);
  function buocKiep() {
    if (tap || ketThuc || choDanh) return;
    if (t > GIO_KIEP && !kiepT) { kiepT = .001; thongBao = { s: 'Thiên kiếp giáng lâm!', t: 2.4, mau: '#d9c0ff' }; Am.phat('set'); Map_.chopSet(1); Map_.coVu(1); setT = 2; }
    if (!kiepT) return;
    kiepT += DT; kiep = Math.min(1, kiepT / 2);
    if ((setT -= DT) <= 0) {
      setT = Math.max(.8, 2.1 - kiepT * .03);
      const R = anToan(), ngoai = [A, B].filter(f => Math.hypot(f.x, f.z) > R - 6), m = ngoai[Math.floor(Math.random() * ngoai.length)];
      const g = rand(0, 6.283), xa = rand(R + 48, Math.max(R + 48, BIEN)), sx = m ? m.x + rand(-24, 24) : Math.cos(g) * xa, sz = m ? m.z + rand(-24, 24) : Math.sin(g) * xa;
      if (R > BIEN - 40 && !m) { setT = .4; return; }          // vùng ngoài còn quá hẹp thì chưa đánh
      datVung(null, sx, sz, 48, .85, { no: v => {
        const y = v.z * K; hu('set', v.x, y, { doi: .32, tia: Array.from({ length: 18 }, () => rand(-12, 12)) }); Map_.chopSet(1); Map_.nut(v.x, v.z, '#c9b8ff', 52); Am.phat('set'); rungMan(6); hatRa(24, v.x, y, ['#ffffff', '#c9b8ff', '#8f7be8'], 240, { vy: -80, san: y + 16 }); song(v.x, v.z, 90, '#c9b8ff');
        quet(null, v, { dmg: 92, stun: .5, day: 60, nga: 1, vh: 230, nang: 1, chu: null, hanhMau: ['#ffffff', '#c9b8ff'] });
      } });
      Am.phat('bao');
    }
  }

  // ---- máy đấu: độ khó chỉ đổi phản xạ và cách nghĩ, không cộng máu hay sát thương
  const BAC = {
    'de': { ten: 'Dễ', bao: .24, px: .30, nghi: .5, do: .28, parry: .04, ne: .12, noi: .45, chieu: .35, hu: .15, tuyet: .35 },
    'vua': { ten: 'Vừa', bao: .15, px: .2, nghi: .3, do: .5, parry: .16, ne: .3, noi: .75, chieu: .6, hu: .45, tuyet: .7 },
    'kho': { ten: 'Khó', bao: .08, px: .12, nghi: .16, do: .66, parry: .36, ne: .48, noi: .95, chieu: .85, hu: .75, tuyet: .95 },
  };
  function may(f) {
    const q = f.ai, b = BAC[q.bac], d = kia(f), xa = kc(f, d), h = huong(f, d), v = f.vao, tam = f.d.tam;
    const di = (g, m = 1) => { v.x = Math.cos(g) * m; v.z = Math.sin(g) * m; }, dung_ = () => { v.x = v.z = 0; };
    q.t = (q.t || 0) - DT; q.giuDo = (q.giuDo || 0) - DT; q.vong ||= 1;
    v.do = q.giuDo > 0;
    if (tap) return mayTap(f, q, d, xa, h);
    // nhận ra đòn tới
    let de = null;
    if (d.st === 'don' && d.mv.m.dmg && !d.mv.trung && xa < voi(d)) de = { id: d.mv.id, hu: d.mv.m.phaDo };
    for (const p of dan) if (p.phe !== f.phe && p.v && kc(p, f) < p.v * (b.px + .24) && lech(huong(p, f), p.goc) < .5) de = { id: p, dan: p };
    for (const z of vung) if (z.phe !== f.phe && kc(z, f) < z.r + 14 && z.cho - z.t < .6 + b.px) de = { id: z, vung: z };
    if (de && de.id !== q.daThay) { q.daThay = de.id; q.cho = b.px * rand(.7, 1.25); q.de = de; }
    if (q.de && (q.cho -= DT) <= 0) {
      const e = q.de; q.de = null; const r = Math.random();
      if (tuDo(f)) {
        if (e.vung) { if (r < .35 + b.ne) { let g = huong(e.vung, f); if (Math.hypot(f.x + Math.cos(g) * 90, f.z + Math.sin(g) * 90) > BIEN) g += 1.4 * q.vong; di(g); if (Math.random() < b.ne) nhan(f, 'ne'); q.t = .4; } }
        else if (e.hu) { if (r < b.ne) { di(h + Math.PI + rand(-.9, .9)); nhan(f, 'ne'); } else if (r < b.ne + b.noi * .5) nhan(f, 'danh'); }
        else if (r < b.parry) { q.giuDo = rand(.2, .35); f.lucDo = -9; }
        else if (e.dan && r < b.parry + b.ne) { di(e.dan.goc + 1.57 * q.vong); q.t = .3; if (Math.random() < .5) nhan(f, 'ne'); }   // bước ngang tránh đạn
        else if (r < b.parry + b.do) { q.giuDo = rand(.35, .7); f.lucDo = t; }
        else if (r < b.parry + b.do + b.ne * .6) { di(Math.random() < .35 ? h + 1.2 * q.vong : h + Math.PI); nhan(f, 'ne'); }
      }
    }
    // nối đòn khi đang đánh trúng
    if (f.st === 'don' && f.mv.trung && f.mv.id !== q.noi) {
      q.noi = f.mv.id;
      if (Math.random() < b.noi) {
        if (f.mv.kq === 'do' && Math.random() < b.hu) nhan(f, 'hu');
        else if (f.mv.k === 'danh3' || Math.random() < .2) { if (f.tuyet >= 100 && Math.random() < b.tuyet) nhan(f, 'tuyet'); else if (Math.random() < b.chieu) nhan(f, dungDuoc(f, 'c2') && Math.random() < .5 ? 'c2' : 'c1'); }
        else nhan(f, 'danh');
        f.demT = .4;
      }
    }
    if (kiepT && tuDo(f) && Math.hypot(f.x, f.z) > anToan() - 24) { di(Math.atan2(-f.z, -f.x)); q.giuDo = 0; return; }   // chạy vào khu an toàn
    if (q.t > 0 || q.giuDo > 0) return;
    q.t = b.nghi * rand(.6, 1.5); dung_(); if (Math.random() < .2) q.vong *= -1;
    if (!tuDo(f)) { q.t = .06; return; }
    const r = Math.random(), hoDich = d.st === 'choang' || d.st === 'trung' || (d.st === 'don' && d.mv.trung && d.t > .3), nguy = d.st === 'nam' || d.st === 'day' || d.bat > .2;
    if (f.tuyet >= 100 && !nguy && r < b.tuyet * (hoDich ? .9 : .3) && xa < 280) return nhan(f, 'tuyet');
    if (f.hoi.bi <= 0 && f.mau > 260 && f.mau < 620 && f.linh < 30 && xa > 130 && r < .3 * b.chieu) return nhan(f, 'bi');
    if (nguy && xa < 110) { if (r < .5) di(h + Math.PI); else di(h + 1.57 * q.vong, .5); q.t = .3; return; }
    if (xa > 230) {
      if (f.k !== 'kiem-khach' && r < b.chieu * .5 && dungDuoc(f, 'c1')) return nhan(f, 'c1');
      if (r < b.chieu * .75 && f.k === 'thieu-nien' && dungDuoc(f, 'c2')) return nhan(f, 'c2');
      di(h + rand(-.5, .5)); q.t = Math.min(q.t, .3);
    } else if (xa > tam + 26) {
      if (r < b.chieu * .3 && dungDuoc(f, 'c2')) return nhan(f, 'c2');
      if (r < b.chieu * .42 && (f.k !== 'kiem-khach' || xa < 126) && dungDuoc(f, 'c1')) return nhan(f, 'c1');
      if (r > .76) { di(h + 1.5 * q.vong); q.t = rand(.2, .5); return; }                     // đi vòng quanh dò sơ hở
      if (r > .7 && dungDuoc(f, 'ne')) { di(h + .5 * q.vong); nhan(f, 'ne'); return; }
      di(h + rand(-.3, .3)); q.t = Math.min(q.t, .14);
    } else {
      if (d.st === 'do' && Math.random() < b.hu) return nhan(f, 'hu');
      if (f.k === 'kiem-khach' && r < b.chieu * .2 && dungDuoc(f, 'c1')) return nhan(f, 'c1');
      if (hoDich || r < .5 + b.noi * .22) return nhan(f, 'danh');
      if (r < .84) { di(h + (r < .7 ? 1.7 : 2.6) * q.vong); q.t = rand(.15, .4); return; }
      q.giuDo = rand(.25, .5); f.lucDo = t;
    }
  }
  function mayTap(f, q, d, xa, h) {                       // bù nhìn trong chế độ tập chiêu
    const v = f.vao; v.x = v.z = 0; v.do = false;
    if (tap.kieu === 1) v.do = tuDo(f) || f.st === 'do';
    if (tap.kieu === 2 && tuDo(f)) { if (xa > f.d.tam) { v.x = Math.cos(h); v.z = Math.sin(h); } else if (q.t <= 0) { nhan(f, Math.random() < .25 ? 'hu' : 'danh'); q.t = 1.5; } }
  }

  // ---- báo hiệu cho người chơi
  function baoHieu(f) {                                    // f đang lấy đà ra đòn gì: 'do' đỡ được, 'ne' phải né
    if (f.st !== 'don') return null;
    const mv = f.mv, moc = mv.b.khung_trung ?? mv.b.khung_phong;
    if (moc === undefined || mv.i >= moc || mv.k === 'tuyet' || mv.k === 'bi') return null;
    return mv.m.phaDo || mv.vung ? 'ne' : 'do';
  }
  const lucTrung = f => { const mv = f.mv, m = mv.b.khung_trung ?? mv.b.khung_phong, j = mv.moc.findIndex(([i]) => i >= m); return j > 0 ? mv.moc[j - 1][1] : .01; };
  function denLuc() {                                      // còn bao lâu đòn đỡ được gần nhất chạm người chơi
    let q = Infinity; const xa = kc(A, B);
    if (baoHieu(B) === 'do' && B.mv.m.dmg && xa < voi(B)) q = lucTrung(B) - B.t;
    for (const p of dan) if (p.phe && p.v && p.loai !== 'rong' && lech(huong(p, A), p.goc) < .35) q = Math.min(q, Math.max(0, kc(p, A) - p.r - 10) / p.v);
    return q;
  }
  const phaiNe = () => (baoHieu(B) === 'ne' && B.mv.m.phaDo && kc(A, B) < B.d.tam + 50) || vung.some(v => v.phe && !v.da && kc(v, A) < v.r + 10);

  // ---- một bước mô phỏng
  function buoc() {
    if (canhTuyet) {                                      // cảnh diễn tuyệt chiêu dưới 0,8 giây, trận vẫn chạy; chỉ người ra chiêu đứng vận công
      canhTuyet.t += DT; const f = canhTuyet.f; f.t = Math.min(f.t + DT, .5); f.mv.t0 = f.t; f.mv.i = khungDon(f.mv);
      if (ketThuc) canhTuyet = null;
      else if (canhTuyet.t > canhTuyet.dai) { canhTuyet = null; f.t = .54; f.bat = TUYET[f.k](f) + .3; toi = .5; }
    }
    if (dung > 0) { dung -= DT; for (const f of [A, B]) f.chop = Math.max(0, f.chop - DT); buocPhu(DT * .2); return; }
    if (!choDanh && !ketThuc) t += DT;
    if (ketThuc) {
      ketThuc.t += DT; const w = ketThuc.thang;
      if (ketThuc.t > .5 && w.st !== 'thang' && tuDo(w)) dat(w, 'thang');
      w.vao.x = w.vao.z = 0; w.vao.do = false; w.dem = null; w.bat = 1;
    }
    for (const f of [A, B]) if (f.ai && !choDanh && !ketThuc) may(f);
    for (const f of [A, B]) { if (choDanh) { f.vao.x = f.vao.z = 0; f.dem = null; } buocNV(f); }
    // hai thân không chồng lên nhau
    const cach = 36, xa = kc(A, B);
    if (xa < cach && A.h < 46 && B.h < 46 && ![A, B].some(f => f.st === 'ne' || f.st === 'nam' || f.st === 'bay' || f.st === 'day' || (f.mv && f.mv.k === 'dam'))) {
      const g = xa > .1 ? huong(A, B) : 0, e = (cach - xa) / 4; A.x -= Math.cos(g) * e; A.z -= Math.sin(g) * e; B.x += Math.cos(g) * e; B.z += Math.sin(g) * e;
    }
    buocDan(); buocVung(); buocKiep(); buocPhu(DT);
    for (const v of viec) v.t -= DT; for (const v of viec.filter(v => v.t <= 0)) v.f(); viec = viec.filter(v => v.t > 0);
  }
  function buocPhu(dt) {
    toi = Math.max(0, toi - dt * 1.8);
    for (const p of hat) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; if (p.y > p.san && p.vy > 0) { p.y = p.san; p.vy *= -.3; p.vx *= .6; } }
    hat = hat.filter(p => p.t < p.doi);
    for (const c of chu) c.t += dt; chu = chu.filter(c => c.t < .9);
    for (const e of fx) e.t += dt; fx = fx.filter(e => e.t < doiFx(e));
    if (thongBao && (thongBao.t -= dt) <= 0) thongBao = null;
  }

  // ---- vẽ
  function dangVe(f) {                                    // trạng thái -> [động tác, khung]
    const L = k => { const b = dt_(f, k); return Math.floor(f.t * b.fps) % b.so_khung; }, M = (k, x = 1) => { const b = dt_(f, k); return Math.min(b.so_khung - 1, Math.floor(f.t * b.fps * x)); };
    switch (f.st) {
      case 'dung': return f.dangDi ? ['chay', L('chay')] : ['dung', L('dung')];
      case 'do': return ['do', f.bi > 0 ? 3 : f.t < .05 ? 0 : 1 + Math.floor(f.t * 3) % 2];
      case 'ne': return ['ne', M('ne')];
      case 'don': return [f.mv.m.a, f.mv.i];
      case 'trung': return ['trung', f.t < .08 ? 0 : f.t < f.dai - .14 ? 1 : f.t < f.dai - .06 ? 2 : 3];
      case 'choang': return ['trung', 1 + Math.floor(f.t * 5) % 2];
      case 'bay': return ['nga', f.vh > 120 ? 1 : f.vh > -60 ? 2 : 3];
      case 'nam': return ['nga', Math.min(7, 4 + Math.floor(f.t * 12))];
      case 'day': return ['nga', Math.max(0, 3 - Math.floor(f.t * 12))];
    }
    return ['dung', L('dung')];
  }
  // chọn hình theo hướng nhìn; thiếu hướng chéo thì dùng hướng thẳng gần nhất
  function layHinh(k, dt, i, goc) {
    const b = BO_HINH.nhan_vat[k].dong_tac[dt], x = Math.cos(goc), z = Math.sin(goc), lat = x < 0; let h;
    if (b.huong['cheo-xuong'] && Math.abs(Math.abs(x) - Math.abs(z)) < .54) h = z > 0 ? 'cheo-xuong' : 'cheo-len';
    else h = Math.abs(x) >= Math.abs(z) * .8 ? 'ngang' : z > 0 ? 'xuong' : 'len';
    const q = b.huong[h]; return { im: H[q.file], i, lat: (h === 'ngang' || h[0] === 'c') && lat, q };
  }
  const hinhNV = f => { const [k, i] = dangVe(f); return layHinh(f.k, k, i, f.goc); };
  function anh(g, h, im, x, y) { khung(g, im, h.i, KHUNG[0], KHUNG[1], Math.round(x) - (h.lat ? KHUNG[0] - TAM[0] : TAM[0]), Math.round(y) - TAM[1], h.lat); }
  function veDang(g, k, dt, i, goc, x, y) { const h = layHinh(k, dt, i, goc); anh(g, h, h.im, x, y); }

  function veBong(g, f, ox, oy) {                          // bóng đổ xuôi về phía người xem
    const h = hinhNV(f), x = Math.round(ox + f.x), y = Math.round(oy + f.z * K);
    g.save(); g.globalAlpha = .34 * kep(1 - f.h / 160, .3, 1); g.transform(h.lat ? -1 : 1, 0, -.52, -.34, x + f.h * .3, y + f.h * .2);
    g.drawImage(toMau(h.im, '#07050d'), h.i * KHUNG[0], 0, KHUNG[0], TAM[1] + 2, -TAM[0], -TAM[1], KHUNG[0], TAM[1] + 2); g.restore();
    g.globalAlpha = .42; g.fillStyle = '#07050d'; const r = 21 * kep(1 - f.h / 260, .5, 1); for (let q = -7; q <= 7; q++) { const w = Math.round(r * Math.sqrt(1 - q * q / 56)); g.fillRect(x - w, y + q, w * 2, 1); } g.globalAlpha = 1;
    // vòng chân: mình xanh ngọc, địch đỏ, để không lẫn hai người
    if (!tuXem) { g.globalAlpha = .55; vongTron(g, x, y, 25, 25 * K, f.phe ? '#ff8a4a' : '#5fffc0', 2); g.globalAlpha = 1; }
  }
  const TAM_VIEN = [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]], BON = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function veNV(g, f, ox, oy) {
    const h = hinhNV(f), im = h.im, x = ox + f.x, y = oy + my(f);
    for (const s of f.bong) { g.globalAlpha = .42 * (1 - s.t / .26); anh(g, s.hinh, toMau(s.hinh.im, f.d.nut), ox + s.x, oy + s.y); g.globalAlpha = 1; }
    if (f.dotMach > 0) quang(g, x, y - 50, 78, '#ff3b30', .3);
    if (f.st === 'do' && f.t < KHUNG_DO && f.parry) for (const [a, c] of BON) anh(g, h, toMau(im, '#ffe27a'), x + a, y + c);
    const bao = baoHieu(f), mb = bao && (f.mv.m.phaDo ? HU_CHIEU : MAU_HE[f.d.hanh]);
    if (mb) {                                             // viền sáng hai lớp quanh người đang lấy đà
      const vien = toMau(im, mb);
      g.globalAlpha = .45; for (const [a, c] of TAM_VIEN) anh(g, h, vien, x + a, y + c);
      g.globalAlpha = 1; for (const [a, c] of BON) anh(g, h, vien, x + a, y + c);
    }
    const nhay = f.st === 'day' || (f.bat > 0 && f.bat < 9 && f.st === 'dung' && !ketThuc) ? Math.floor(f.bat * 22) % 2 : 0;
    const truoc = f.st === 'don' && Math.sin(f.goc) > -.2;     // chém xuống thì vệt nằm trên người, chém lên thì nằm sau lưng
    if (!truoc) veChem(g, f, x, y);
    // ngọn lửa đầu gậy của lão giả
    const dd = h.q.dau_duoc && h.q.dau_duoc[h.i], lua = () => { if (!dd || f.chetHan) return; const e = BO_HINH.hieu_ung['lua-duoc'], X = x + (dd[0] - TAM[0]) * (h.lat ? -1 : 1), Y = y + dd[1] - TAM[1]; khung(g, H['hu:lua-duoc'], Math.floor(gio * 12) % e.so_khung, e.khung[0], e.khung[1], X - e.tam[0], Y - e.tam[1]); quang(g, X, Y - 10, 48, '#ff9a40', .4); };
    if (h.q.lua_khuat && h.q.lua_khuat[h.i]) lua();
    g.globalAlpha = nhay ? .55 : 1; anh(g, h, im, x, y);
    if (f.chop > 0 && it.chop) anh(g, h, toMau(im, '#ffffff'), x, y);
    g.globalAlpha = 1; if (!(h.q.lua_khuat && h.q.lua_khuat[h.i])) lua();
    if (truoc) veChem(g, f, x, y);
    if (f.st === 'choang') for (let q = 0; q < 3; q++) { const a = gio * 6 + q * 2.1; g.fillStyle = '#ffe27a'; g.fillRect(Math.round(x + Math.cos(a) * 18), Math.round(y - 112 + Math.sin(a) * 6), 3, 3); }
    if (f.st === 'do') {                                   // lá chắn khí trước mặt
      const m = f.thu < 30 ? '#ff6a5a' : f.t < KHUNG_DO && f.parry ? '#fff2b0' : '#ffd98a'; g.fillStyle = m;
      for (let a = -1; a <= 1; a += .05) for (const r of [34, 37]) { g.globalAlpha = (r > 35 ? .9 : .4) * (1 - a * a * .6); g.fillRect(Math.round(x + Math.cos(f.goc + a) * r), Math.round(y - 44 + Math.sin(f.goc + a) * r * K), 2, 9); }
      g.globalAlpha = 1;
    }
  }
  function veChem(g, f, x, y) {                            // vệt chém quét theo góc đánh trên mặt phẳng ngang
    if (f.st !== 'don' || !f.mv.m.quet) return;
    const mv = f.mv, m = mv.m, kt = mv.b.khung_trung, j = mv.moc.findIndex(([i]) => i >= kt); if (j < 1) return;
    const u = (f.t - mv.moc[j - 1][1] + .035) / .2; if (u < 0 || u > 1) return;
    const [a0, a1] = m.quet, dau = Math.min(1, u * 2.4), duoi = kep(u * 1.7 - .7, 0, 1), R = f.d.tam * (m.xa || 1) + 6, mau = mauDon(f, m), cs = m.ret ? ['#8c1420', mau, '#ffffff'] : mau ? [mau, '#ffd9ff', '#ffffff'] : f.d.danh === 'kiem' ? ['#1c7560', '#5fe0b0', '#ffffff'] : [f.d.nut, MAU_HE[f.d.hanh], '#ffffff'], day = m.ret ? 46 : m.nang ? 20 : 14, n = Math.round(Math.abs(a1 - a0) * R / 1.6);
    for (let i = Math.floor(n * duoi); i < n * dau; i++) {
      const q = i / n, a = f.goc + a0 + (a1 - a0) * q, w = Math.sin(q * Math.PI) ** .7 * day * (1 - duoi * .6) * (.35 + .65 * (q - duoi) / Math.max(.01, dau - duoi)), c = Math.cos(a), s = Math.sin(a);
      for (const [l, r0, r1, al] of [[0, -1, 0, .55], [1, -.62, 0, .9], [2, -.25, .06, 1]]) {
        g.globalAlpha = al; g.fillStyle = cs[l];
        for (let r = R + w * r0; r < R + w * r1 + 1; r += 2) g.fillRect(Math.round(x + c * r), Math.round(y - 46 + s * r * K), 2, 2);
      }
    }
    g.globalAlpha = 1;
  }

  let gio = 0;
  const doiFx = e => e.ten === 'cham' ? .22 : e.ten === 'vongnho' ? .3 : e.doi ? e.doi : e.n ? e.n / e.fps : e.ten.startsWith('hu:') ? BO_HINH.hieu_ung[e.ten.slice(3)].so_khung / BO_HINH.hieu_ung[e.ten.slice(3)].fps : 7 / 16;
  const MAU_NO = { 'no-ngoc': '#5fe0b0', 'no-lua': '#ff8a30', 'no-kiem': '#8fc4fa' };
  function veFx(g, e, ox, oy) {
    const x = Math.round(ox + (e.theo ? e.theo.x : e.x)), y = Math.round(oy + (e.theo ? mat(e.theo) : e.y));
    if (e.ten === 'cham') return khung(g, H.cham, Math.min(4, Math.floor(e.t * 24)), 72, 72, x - 36, y - 36);
    if (e.ten === 'vongnho') { const r = Math.round(48 * (1 - e.t / .3)) + 6; vongTron(g, x, y, r, r, e.mau, 2); return; }
    if (e.ten === 'song') { const u = e.t / e.doi, r = e.r * (1 - (1 - u) ** 2); g.globalAlpha = 1 - u; vongTron(g, x, y, r, r * K, e.mau, 3); vongTron(g, x, y, r * .82, r * K * .82, e.mau, 1); g.globalAlpha = 1; return; }
    if (e.ten === 'kiem-cam') { g.save(); g.globalAlpha = kep((e.doi - e.t) * 2, 0, 1); g.translate(x, y - 20); g.rotate(Math.PI / 2); g.drawImage(H['phi-kiem'], 0, 0, 58, 14, -34, -7, 58, 14); g.restore(); return; }
    if (e.ten === 'set') {
      const a = 1 - e.t / e.doi;
      for (const [w, m] of [[11, '#6a4fd0'], [6, '#c9b8ff'], [3, '#ffffff']]) {
        g.fillStyle = m; g.globalAlpha = kep(a * 1.4, 0, 1); let px = x;
        e.tia.forEach((d, i) => { const nx = i === e.tia.length - 1 ? x : x + d, n = 30; for (let q = 0; q < n; q++) g.fillRect(Math.round(px + (nx - px) * q / n - w / 2), Math.round(y - (e.tia.length - i) * n + q), w, 1); px = nx; });
      }
      g.globalAlpha = 1; return;
    }
    if (e.n) { const i = Math.min(e.n - 1, Math.floor(e.t * e.fps)); khung(g, H[e.ten], i, e.w, e.h, x - e.w / 2, y - e.h + 2); return; }
    if (e.ten.startsWith('hu:')) { const m = BO_HINH.hieu_ung[e.ten.slice(3)], i = Math.min(m.so_khung - 1, Math.floor(e.t * m.fps)), k = e.k || 1; g.drawImage(H[e.ten], i * m.khung[0], 0, m.khung[0], m.khung[1], x - m.tam[0] * k, y - m.tam[1] * k, m.khung[0] * k, m.khung[1] * k); return; }
    const i = Math.min(6, Math.floor(e.t * 16)), k = e.k || 1;
    g.drawImage(H[e.ten], i * 96, 0, 96, 96, x - 48 * k, y - 48 * k, 96 * k, 96 * k);
  }
  function vongTron(g, x, y, rx, ry, mau, day, dut) {
    g.fillStyle = mau; const n = Math.max(16, Math.round((rx + ry) * 3.2 / Math.max(1, day * .7)));
    for (let i = 0; i < n; i++) { if (dut && Math.floor(i / n * 28) % 2) continue; const a = i / n * 6.2832; g.fillRect(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), day, Math.max(1, day - 1)); }
  }
  // hàng phù văn chạy theo cung tròn bán kính r, từ góc a0 dài một cung `dai`
  const PHU = [0x5AEB, 0x3EF9, 0x76D5, 0x2F7A, 0x7D2D, 0x55DF, 0x6BB6, 0x1FD5];
  function phuVan(g, x, y, r, a0, dai, xoay) {
    const n = Math.max(3, Math.round(r * dai / 19)), kin = dai > 6.2;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i + .5) / n * dai + (kin ? xoay : 0), m = PHU[(i * 5 + (n & 7)) % 8];
      g.save(); g.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); g.rotate(a + Math.PI / 2); g.globalAlpha = .85;
      for (let k = 0; k < 15; k++) if (m >> k & 1) g.fillRect((k % 3 - 1.5) * 2, (Math.floor(k / 3) - 2.5) * 2, 2, 2);
      g.restore();
    }
  }
  const mauVung = v => v.phe === 2 ? '#c9b8ff' : MAU_PHE[v.phe];
  function veVung(g, v, ox, oy) {                         // vòng báo: đỏ phải ra khỏi, xanh ngọc của mình, tím là thiên kiếp
    if (v.da) return;
    const mau = mauVung(v), x = ox + v.x, y = oy + v.z * K, u = kep(v.t / v.cho, 0, 1), ry = v.r * K, r = v.r * u;
    g.globalAlpha = .13; g.fillStyle = mau; for (let i = -Math.floor(ry); i <= ry; i++) { const w = v.r * Math.sqrt(Math.max(0, 1 - (i / ry) ** 2)); g.fillRect(Math.round(x - w), Math.round(y + i), Math.round(w * 2), 1); }
    g.globalAlpha = .3; for (let i = -Math.floor(r * K); i <= r * K; i++) { const w = r * Math.sqrt(Math.max(0, 1 - (i / (r * K + .01)) ** 2)); g.fillRect(Math.round(x - w), Math.round(y + i), Math.round(w * 2), 1); }
    g.globalAlpha = 1; vongTron(g, x, y, v.r, ry, mau, 3, v.phe === 1); vongTron(g, x, y, v.r * .8, ry * .8, mau, 1);
    // trận pháp: vòng phù văn xoay chậm, sao trong lòng, bốn mũi khoá mục tiêu khép lại khi sắp nổ
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(1, K); g.fillStyle = g.strokeStyle = mau; g.lineWidth = 1.5;
    phuVan(g, 0, 0, v.r * .9, 0, 6.2832, gio * (v.phe ? -.5 : .5));
    g.globalAlpha = .5; g.rotate(gio * (v.phe ? .35 : -.35)); g.beginPath(); for (let c = 0; c < 2; c++) for (let i = 0; i < 4; i++) { const a = c * Math.PI / 3 + i * 2.0944; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * v.r * .8, Math.sin(a) * v.r * .8); } g.stroke();
    g.restore();
  }
  function veDan(g, p, ox, oy) {
    if (p.t < 0) return;
    const x = Math.round(ox + p.x), y0 = Math.round(oy + p.z * K), y = Math.round(y0 - p.h), nam = () => { g.save(); g.translate(x, y); g.transform(1, 0, 0, K, 0, 0); g.rotate(p.goc); g.scale(1, 1 / Math.sqrt(K)); };
    if (p.loai !== 'rong') { g.globalAlpha = .35; g.fillStyle = '#07050d'; g.fillRect(x - 9, y0 - 2, 18, 5); g.fillRect(x - 6, y0 - 4, 12, 9); g.globalAlpha = 1; }
    if (p.loai === 'kiem-roi') {
      const a = kep(p.t / .15, 0, 1); g.save(); g.globalAlpha = a; g.translate(x, y - 40); g.rotate(Math.PI / 2); g.drawImage(H['phi-kiem'], -40, -7);
      if (p.t > p.bay) { g.globalAlpha = .4; g.drawImage(toMau(H['phi-kiem'], '#4a78d0'), -90, -7); } g.restore(); return;
    }
    if (p.loai === 'rong') {
      const q = p.duong, dot = [];                           // rải đốt thân cách đều theo chiều dài đường bay
      for (let i = 1, du = -30; i < q.length && dot.length < 14; i++) {
        const L = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); du += L;
        if (du >= 23) { du -= 23; dot.push([q[i][0], q[i][1], Math.atan2(q[i - 1][1] - q[i][1], q[i - 1][0] - q[i][0]), q[i][2]]); }
      }
      g.globalAlpha = .3; g.fillStyle = '#07050d'; for (const [dx, , , dz] of dot) g.fillRect(Math.round(ox + dx) - 14, Math.round(oy + dz * K) - 4, 28, 9); g.globalAlpha = 1;
      const ve1 = (im, sx, w, h, X, Y, cx, cy, goc, k) => { const l = Math.cos(goc) < 0; g.save(); g.translate(Math.round(X), Math.round(Y)); if (l) g.scale(-1, 1); g.rotate(l ? Math.PI - goc : goc); g.scale(k, k); g.drawImage(im, sx, 0, w, h, -cx, -cy, w, h); g.restore(); };
      for (let i = dot.length - 1; i >= 0; i--) { const [dx, dy, goc] = dot[i]; ve1(H['rong-dot'], 0, H['rong-dot'].width, H['rong-dot'].height, ox + dx, oy + dy, 22, 24, goc, Math.min(1, .35 + (13 - i) * .12)); }
      const c = q[Math.min(q.length - 1, 5)]; if (c) ve1(H['rong-dau'], (Math.floor(p.t * 8) % 2) * 92, 92, 70, x, y, 34, 40, Math.atan2(y - oy - c[1], p.x - c[0]), 1); return;
    }
    const m = BO_HINH.hieu_ung[p.loai.slice(3)];
    nam(); g.scale(1.25, 1.25); g.drawImage(H[p.loai], (Math.floor(p.t * m.fps) % m.so_khung) * m.khung[0], 0, m.khung[0], m.khung[1], -m.tam[0], -m.tam[1], m.khung[0], m.khung[1]); g.restore();
  }
  // hình báo đòn trên đất: quạt, đường thẳng hoặc vòng tròn; phần đậm đầy dần, đầy hẳn là lúc trúng
  function veHinh(g, x, y, goc, h, mau, u, dich) {        // viền liền là của mình, viền đứt là của địch
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(1, K); g.rotate(goc); g.fillStyle = g.strokeStyle = mau; g.lineWidth = 2.5;
    const ve1 = k => { g.beginPath(); if (h.h === 'quat') { g.moveTo(0, 0); g.arc(0, 0, h.r * k, -h.cung, h.cung); g.closePath(); } else if (h.h === 'vong') g.arc(0, 0, h.r * k, 0, 6.3); else g.rect(14, -h.be, (h.dai - 14) * k, h.be * 2); };
    g.globalAlpha = .16; ve1(1); g.fill(); if (u > 0) { g.globalAlpha = .3; ve1(u); g.fill(); }
    // lưới chéo mờ bên trong, viền đôi, phù văn dọc mép và vạch sáng chạy tới lúc trúng
    g.save(); ve1(1); g.clip(); g.globalAlpha = .3; g.lineWidth = 1.2; g.beginPath(); const L = h.dai || h.r; for (let i = -L; i < L * 2; i += 22) { g.moveTo(i, -L); g.lineTo(i + L * 2, L); g.moveTo(i, L); g.lineTo(i + L * 2, -L); } g.stroke(); g.restore();
    g.lineWidth = 2.5; g.globalAlpha = .9; if (dich) g.setLineDash([12, 7]); ve1(1); g.stroke(); g.setLineDash([]);
    if (h.h === 'quat') { g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, h.r - 16, -h.cung, h.cung); g.stroke(); phuVan(g, 0, 0, h.r - 8, -h.cung, h.cung * 2, 0); }
    if (u > 0 && h.h !== 'vong') { g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = '#ffffff'; g.beginPath(); if (h.h === 'quat') g.arc(0, 0, h.r * u, -h.cung, h.cung); else { const X = 14 + (h.dai - 14) * u; g.moveTo(X, -h.be); g.lineTo(X, h.be); } g.stroke(); }
    g.restore();
  }
  let nhamXem = null;                                      // hình ngắm khi người chơi giữ và kéo nút chiêu
  function veBaoDon(g, ox, oy) {
    const b = !tuXem && baoHieu(B);
    if (b) { const m = B.mv.m, h = B.mv.k === 'dam' ? B.d.c2.nham : m.quet ? { h: 'quat', r: B.d.tam * (m.xa || 1) + 12, cung: m.cung } : B.mv.bao; if (h && h.h !== 'vong') veHinh(g, ox + B.x, oy + B.z * K, B.goc, h, MAU_PHE[1], kep(B.t / lucTrung(B), 0, 1), true); }
    if (nhamXem) { const { h, goc, xa, huy } = nhamXem, v = h.h === 'vong'; veHinh(g, ox + A.x + (v ? Math.cos(goc) * xa : 0), oy + (A.z + (v ? Math.sin(goc) * xa : 0)) * K, goc, h, huy ? '#8a8a96' : MAU_PHE[0], 0); }
  }
  function denSang(ox, oy) {                               // đèn của trận đấu, góp vào bản đồ sáng
    const D = Map_.den;
    for (const f of [A, B]) { D(ox + f.x, oy + mat(f), 120, '#a7b0d8', .35); if (f.dotMach > 0) D(ox + f.x, oy + mat(f), 130, '#ff5a4a', .8); if (f.st === 'don' && f.mv.m.quet) D(ox + f.x + Math.cos(f.goc) * 40, oy + mat(f) + Math.sin(f.goc) * 24, 110, mauDon(f, f.mv.m) || f.d.mau, .7); if (f.st === 'do') D(ox + f.x, oy + mat(f), 90, '#ffd98a', .7); }
    for (const p of dan) if (p.t >= 0) D(ox + p.x, oy + p.z * K - p.h * .6, p.loai === 'rong' ? 210 : p.loai === 'kiem-roi' ? 60 : 130, p.loai === 'rong' ? '#ff8a30' : p.chu.d.mau, p.loai === 'kiem-roi' ? .5 : .95);
    for (const v of vung) if (!v.da) D(ox + v.x, oy + v.z * K, v.r * 1.6, mauVung(v), .4 + v.t / v.cho * .4);
    for (const e of fx) { const a = 1 - e.t / doiFx(e), m = MAU_NO[e.ten] || (e.ten === 'set' ? '#b8a4ff' : e.ten === 'hoa-tru' ? '#ff8a30' : e.ten === 'linh-dang' ? '#5fe0b0' : e.ten === 'hu:toe-do' || e.ten === 'cham' ? '#ffe0a0' : null); if (m) D(ox + e.x, oy + e.y, (e.ten === 'set' ? 260 : 150) * (e.k || 1), m, a); }
  }
  function ve(g, camX, camY, VW, VH, thoiGian) {
    gio = thoiGian; const ox = Math.round(VW / 2 - camX), oy = Math.round(VH / 2 - camY);
    Map_.nen(g, camX, camY, VW, VH, gio, kiep);
    veBaoDon(g, ox, oy); veBong(g, A, ox, oy); veBong(g, B, ox, oy);
    if (kiepT) { const R = anToan(); g.globalAlpha = .85 + Math.sin(gio * 4) * .15; vongTron(g, ox, oy, R, R * K, '#e6dcff', 5); vongTron(g, ox, oy, R - 7, (R - 7) * K, '#8f7be8', 1); g.globalAlpha = 1; }
    for (const v of vung) veVung(g, v, ox, oy);
    for (const e of fx) if (e.ten === 'song') veFx(g, e, ox, oy);
    // mọi thứ đứng trên sàn xếp theo chiều sâu
    const ds = Map_.vat(gio);
    for (const f of [A, B]) ds.push([f.z * K + (f.st === 'don' ? .1 : 0), () => veNV(g, f, ox, oy)]);
    for (const q of dan) if (q.loai !== 'kiem-roi' && q.loai !== 'rong') ds.push([q.z * K, () => veDan(g, q, ox, oy)]);
    for (const e of fx) if (e.san) ds.push([e.y, () => veFx(g, e, ox, oy)]);
    ds.sort((a, b) => a[0] - b[0]); for (const [, v] of ds) v(g, ox, oy);
    Map_.ketGioi(g, ox, oy, gio, [A, B]);
    for (const v of vung) if (v.tay && !v.da && v.t > .3) {   // bàn tay khổng lồ từ trời
      const u = kep((v.t - .3) / (v.cho - .3), 0, 1), y = -330 + (v.z * K - 140 + 330) * u * u * u, x = ox + v.x;
      g.globalAlpha = kep(u * 3, 0, .94); khung(g, H['dai-thu-an'], Math.floor(gio * 10) % 4, 190, 200, x - 92, oy + y); g.globalAlpha = 1;
    }
    for (const q of dan) if (q.loai === 'kiem-roi' || q.loai === 'rong') veDan(g, q, ox, oy);
    denSang(ox, oy); Map_.anhSang(g, ox, oy, VW, VH, gio, kiep);
    // phần tự phát sáng vẽ sau bóng tối
    for (const e of fx) if (!e.san && e.ten !== 'song') veFx(g, e, ox, oy);
    for (const p of dan) if (p.t >= 0) quang(g, ox + p.x, oy + p.z * K - p.h, p.loai === 'rong' ? 120 : p.loai === 'kiem-roi' ? 30 : 66, p.loai === 'rong' ? '#ff8a30' : p.chu.d.mau, p.loai === 'kiem-roi' ? .25 : .45);
    for (const e of fx) if (MAU_NO[e.ten]) quang(g, ox + e.x, oy + e.y, 96 * (e.k || 1), MAU_NO[e.ten], .5 * (1 - e.t / doiFx(e)));
    for (const h of hat) { g.fillStyle = h.mau; g.fillRect(Math.round(ox + h.x), Math.round(oy + h.y), h.c + 1, h.c + 1); }
    if (canhTuyet) {
      const p = kep(Math.min(canhTuyet.t / .06, (.42 - canhTuyet.t) / .12), 0, 1), f = canhTuyet.f, x = ox + f.x, y = oy + mat(f), r = canhTuyet.t / canhTuyet.dai;
      g.globalAlpha = .8 * p; g.fillStyle = '#07030a'; g.fillRect(0, 0, VW, VH);
      g.globalCompositeOperation = 'lighter'; g.fillStyle = f.d.mau;
      for (let i = 0; i < 34; i++) { const a = i * 2.4, q = (1 - ((r * 1.7 + i * .137) % 1)) * 170 + 16; g.globalAlpha = .7; g.fillRect(Math.round(x + Math.cos(a) * q), Math.round(y + Math.sin(a) * q * .8), 3, 3); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      quang(g, x, y, 170, f.d.mau, .3 + .2 * p); vongTron(g, x, y + 58, 80 * r + 20, (80 * r + 20) * K, f.d.sang, 3); vongTron(g, x, y + 58, 56 * r + 12, (56 * r + 12) * K, f.d.mau, 2); veNV(g, f, ox, oy);
    }
    for (const c of chu) { const e = Math.min(1, c.t / .12); viet(g, c.s, kep(ox + c.x, 60, VW - 60), oy + c.y - 34 * (1 - (1 - c.t / .9) ** 3) - (1 - e) * 8, c.mau, { canh: .5, co: c.co, a: kep((.9 - c.t) * 4, 0, 1) }); }
    if (toi > 0 && it.chop) { g.globalAlpha = kep(toi * .5, 0, .5); g.fillStyle = ketThuc ? '#5a0a10' : '#fff0d0'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
  }

  return {
    batDau(o) {
      A = taoNV(o.a, 0, -110, null); B = taoNV(o.b, 1, 110, { bac: o.bac }); if (o.xem) A.ai = { bac: o.bac }; tuXem = !!o.xem;
      tap = o.tap ? { kieu: 0 } : null; dan = []; vung = []; hat = []; chu = []; fx = []; viec = []; t = 0; dung = 0; cham = 1; chamT = 0; rung = 0; toi = 0; canhTuyet = null; kiep = 0; kiepT = 0; ketThuc = null; choDanh = true; thongBao = null; Map_.khoi();
    },
    tha() { choDanh = false; }, nhan, buoc, ve, noiChu, bui,
    // tiến theo thời gian thật, đã tính chậm lại khi có khoảnh khắc đẹp
    he(dt) { satT = Math.max(0, satT - dt); if (chamT > 0) { chamT -= dt; return cham; } return 1; },
    layRung() { const r = it.rung ? rung : 0; rung = rung > .3 ? rung * .86 : 0; return r; },
    get a() { return A; }, get b() { return B; }, get t() { return t; }, get tap() { return tap; }, get ketThuc() { return ketThuc; }, get canhTuyet() { return canhTuyet; }, get satOng() { return satT > 0; }, get thongBao() { return thongBao; }, get kiep() { return kiepT > 0; }, get choDanh() { return choDanh; },
    veDang, set nhamXem(v) { nhamXem = v; }, BAC, GIO_KIEP, it, dungDuoc, denLuc, phaiNe,
    _: { get dan() { return dan; }, get vung() { return vung; }, dat, raDon, lam },
  };
})();
