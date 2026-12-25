// Luật đấu: nhân vật, đòn đánh, chiêu, va chạm, thiên kiếp và máy đấu.
// Tốc độ tính bằng px/giây, thời gian bằng giây. Khối mô phỏng chạy cố định 60 bước/giây.
const DT = 1 / 60, G = 1150;
const TOI_DA = { mau: 1000, linh: 100, tuyet: 100, thu: 100 };

const NV = {
  'kiem-khach': {
    ten: 'Nữ kiếm khách', hanh: 'Kim', mau: '#8fc4fa', sang: '#d6eeff', nhanh: 1.07, danh: 'kiem', no: 'no-kiem', nut: '#4a78d0',
    ta: 'Tầm kiếm dài, áp sát nhanh. Hành Kim: xuyên thế đỡ.',
    c1: { ten: 'Trảm Nguyệt', bt: 'kiem-khi', linh: 20, hoi: 2.4 },
    c2: { ten: 'Đạp Tuyết Thứ', bt: 'thuan-tram', linh: 28, hoi: 4.5 },
    tuyet: { ten: 'Vạn Kiếm Quy Tông', bt: 'van-kiem' },
  },
  'thieu-nien': {
    ten: 'Thiếu niên áo ngọc', hanh: 'Mộc', mau: '#5fe0b0', sang: '#c8ffe8', nhanh: 1, danh: 'chuong', no: 'no-ngoc', nut: '#1c7560',
    ta: 'Khống chế tốt. Hành Mộc: trói chân, đánh trúng hồi chút máu.',
    c1: { ten: 'Thanh Mộc Chưởng', bt: 'cau-ngoc', linh: 20, hoi: 2.2 },
    c2: { ten: 'Linh Đằng Trận', bt: 'linh-dang', linh: 30, hoi: 5.5, vung: 1 },
    tuyet: { ten: 'Đại Thủ Ấn', bt: 'dai-thu-an' },
  },
  'lao-gia': {
    ten: 'Lão giả tóc bạc', hanh: 'Hỏa', mau: '#ff9a3c', sang: '#ffe0a0', nhanh: .92, danh: 'gay', no: 'no-lua', nut: '#c23f1a',
    ta: 'Đánh xa mạnh, đi chậm. Hành Hỏa: thiêu đốt theo thời gian.',
    c1: { ten: 'Hỏa Cầu Thuật', bt: 'hoa-cau', linh: 20, hoi: 2.2 },
    c2: { ten: 'Tam Trụ Hỏa', bt: 'hoa-tru', linh: 32, hoi: 5.5, vung: 1 },
    tuyet: { ten: 'Hỏa Long Xuất Uyên', bt: 'hoa-long' },
  },
};
const BI = { ten: 'Đốt Mạch', mau: 80, hoi: 18, dai: 6 };
const HE_SO = .62;                                    // nhân chung mọi sát thương, chỉnh trận dài hay ngắn ở đây
const HU_CHIEU = '#b06cff';
const BAO = { do: '#4fb4ff', ne: '#ff3b30' };           // địch loé xanh: đỡ được; loé đỏ: phải né
const SUC = 3, HOI_SUC = 1.3;                         // vạch thể lực để né, giây hồi mỗi vạch
const KHUNG_DO = .17;                                 // bấm đỡ sớm hơn đòn tới chừng này giây là đỡ hoàn mỹ

// Đòn cận chiến. tl: [khung, thời lượng]; bỏ trống thì lấy fps của bộ hình.
const DON = {
  danh1: { a: 'danh1', dmg: 34, stun: .36, day: 70, buoc: 90 },
  danh2: { a: 'danh2', dmg: 38, stun: .40, day: 80, buoc: 110 },
  danh3: { a: 'danh3', dmg: 64, stun: .5, day: 250, buoc: 150, nga: 1, vy: -230, nang: 1 },
  hu: { a: 'danh3', dmg: 60, stun: .7, day: 120, buoc: 170, phaDo: 1, nang: 1, mau: HU_CHIEU, tl: [[0, .1], [1, .16], [2, .2], [3, .05], [4, .09], [5, .08], [6, .09], [7, .08]] },
  khong: { a: 'danh3', dmg: 46, stun: .38, day: 120, buoc: 0, tl: [[2, .06], [3, .05], [4, .1], [5, .08], [6, .1]] },
  dam: { a: 'dam', dmg: 98, stun: .5, day: 210, buoc: 0, nga: 1, vy: -200, nang: 1, chieu: 1, tl: [[0, .1], [1, .1], [2, .07], [3, .14], [4, .1], [5, .1]] },
  phep: { a: 'phep' },
  bi: { a: 'tuyet', tl: [[0, .05], [1, .07], [2, .09], [3, .22], [0, .06]] },
  tuyet: { a: 'tuyet', tl: [[0, .06], [1, .08], [2, .1], [3, .3], [4, .2], [5, .07], [6, .12], [7, .1], [8, .1], [9, .1]] },
};

const Dau = (() => {
  let A, B, dan = [], vung = [], hat = [], chu = [], fx = [], viec = [];
  let t = 0, dung = 0, cham = 1, chamT = 0, rung = 0, toi = 0, canhTuyet = null, kiep = 0, kiepT = 0, setT = 0, luot = null, tap = null, ketThuc = null, tuXem = false, choDanh = false, thongBao = null;
  const it = { rung: true };

  const dt_ = (f, k) => BO_HINH.nhan_vat[f.k].dong_tac[k];
  function taoNV(k, phe, x, ai) {
    return { k, d: NV[k], phe, ai, x, y: 0, vx: 0, vy: 0, dir: phe ? -1 : 1, mau: TOI_DA.mau, xam: 0, tre: TOI_DA.mau, linh: 60, tuyet: 0, thu: 100, suc: SUC,
      st: 'dung', t: 0, mv: null, bat: 0, hoi: { c1: 0, c2: 0, bi: 0, ne: 0 }, dem: null, demT: 0, chuoi: 0, chuoiT: 0, chuoiMax: 0, chuoiST: 0, chop: 0, chay: 0, troi: 0, dotMach: 0, cuoiTrung: 9,
      tk: { do: 0, ne: 0 }, vao: { x: 0, do: false, giu: false }, bong: [], lucDo: -9, hoiThu: 0, buoc: 0 };
  }
  const kia = f => f === A ? B : A;
  const tren = f => f.y >= 0;                         // đang đứng trên đất
  const mat = f => SAN + f.y - 58;                    // tâm thân
  const tuDo = f => f.st === 'dung' || f.st === 'do';

  // ---- hiệu ứng phụ
  function hatRa(n, x, y, mau, v = 120, o = {}) {
    for (let i = 0; i < n; i++) { const g = rand(0, 6.28), s = rand(.25, 1) * v; hat.push({ x, y, vx: Math.cos(g) * s + (o.vx || 0), vy: Math.sin(g) * s + (o.vy || 0), t: 0, doi: rand(.2, .55) * (o.doi || 1), mau: Array.isArray(mau) ? mau[i % mau.length] : mau, g: o.g ?? 300, c: o.c || (Math.random() < .4 ? 2 : 1) }); }
    if (hat.length > 420) hat.splice(0, hat.length - 420);
  }
  const bui = (x, n = 8) => hatRa(n, x, SAN + 2, ['#927266', '#785c57', '#b08a72'], 70, { vy: -26, g: 90, doi: 1.2 });
  const hu = (ten, x, y, o = {}) => fx.push({ ten, x, y, t: 0, ...o });
  const noiChu = (s, x, y, mau, co = 16) => chu.push({ s, x, y, mau, co, t: 0 });
  const rungMan = v => { rung = Math.max(rung, v); };
  const chamLai = (h, s) => { cham = h; chamT = s; };
  const sau = (s, f) => viec.push({ t: s, f });

  // ---- chuyển trạng thái
  function dat(f, st, o) { f.st = st; f.t = 0; f.mv = null; if (o) Object.assign(f, o); }
  function raDon(f, k, o = {}) {
    const m = DON[k], b = dt_(f, m.a), tl = m.tl || Array.from({ length: b.so_khung }, (_, i) => [i, 1 / b.fps]);
    const lay = f.ai ? BAC[f.ai.bac].bao * ({ danh1: 1, phep: 1, dam: .5 }[k] || 0) : 0;   // máy ra đòn có nhịp lấy đà để người chơi kịp thấy
    let q = lay; const moc = tl.map(([i, s]) => (q += s, [i, q]));
    f.st = 'don'; f.t = 0;
    f.mv = { k, m, b, moc, dai: q, i: moc[0][0], trung: false, xong: false, trungDich: false, id: ++id, ...o };
    if (tren(f)) f.dir = Math.sign(kia(f).x - f.x) || f.dir;
    if (m.phaDo) { Am.phat('bao'); hu('vongnho', f.x, mat(f), { mau: mauDon(f, m), theo: f }); }
  }
  let id = 0;
  const mauDon = (f, m) => m.phaDo && f.phe ? BAO.ne : m.mau;     // hư chiêu của địch màu đỏ, của mình màu tím
  const khungDon = mv => { for (const [i, q] of mv.moc) if (mv.t0 < q) return i; return mv.moc.at(-1)[0]; };

  // ---- nhận đòn. h: {dmg, stun, day, vy, nga, phaDo, x, chu, hanh, nang, dan}
  function trungDon(d, h) {
    const a = h.chu, tapDo = tap && d === B;
    if (ketThuc || (d.het && d.st === 'bay')) return 'hut';
    if (d.bat > 0) {
      if (d.st === 'ne' && !d.neDep && a) {
        d.neDep = true; d.tk.ne++; d.suc = Math.min(SUC, d.suc + 1);
        noiChu('Né đẹp!', d.x, mat(d) - 62, '#a8e8ff'); chamLai(.35, .28); d.tuyet = Math.min(100, d.tuyet + 8); d.linh = Math.min(100, d.linh + 10);
        Am.phat('ne'); Map_.coVu(.3);
      }
      return 'ne';
    }
    const huong = Math.sign(h.x - d.x) || -d.dir;
    if (d.st === 'do' && huong === d.dir && tren(d) && !h.khongDo) {
      if (h.phaDo) { phaThu(d, h); return 'trung'; }
      if (d.t < KHUNG_DO && d.parry) {                         // đỡ hoàn mỹ
        d.tk.do++;
        noiChu('Đỡ hoàn mỹ!', d.x, mat(d) - 62, '#ffe27a'); hu('hu:toe-do', d.x + d.dir * 26, mat(d), { k: 2 }); hatRa(18, d.x + d.dir * 24, mat(d), ['#ffe9a0', '#ffffff', '#ffb347'], 210);
        d.linh = Math.min(100, d.linh + 18); d.tuyet = Math.min(100, d.tuyet + 12);
        dung = .09; chamLai(.35, .3); rungMan(3); Am.phat('parry'); Map_.coVu(.5);
        if (!h.dan && a && a.st === 'don') { dat(a, 'choang', { dai: .8 }); a.vx = -a.dir * 120; }
        return 'parry';
      }
      const xuyen = h.hanh === 'Kim' ? .26 : .12, st = h.dmg * xuyen * HE_SO;
      d.xam = Math.min(TOI_DA.mau - d.mau + st, d.xam + st); d.mau = Math.max(1, d.mau - st);
      d.thu -= h.dmg * (h.thu || .36); d.hoiThu = 1.1; d.t = Math.max(d.t, .2); d.bi = .16;
      d.vx = -d.dir * h.day * .6; if (a && !h.dan) a.vx -= a.dir * 40;
      dung = .035; Am.phat('do'); hu('hu:toe-do', d.x + d.dir * 24, h.y || mat(d));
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
      if (n === 6 || n === 10) { Map_.coVu(.8); Am.phat('reo', 1); a.tuyet = Math.min(100, a.tuyet + 8); noiChu('Khán giả reo hò!', a.x, mat(a) - 74, '#ffcf6a'); }
    }
    d.tuyet = Math.min(100, d.tuyet + st * .075);
    if (h.hanh === 'Hỏa' && h.chieu) d.chay = 3;
    if (h.hanh === 'Mộc' && h.chieu) d.troi = 1.6;
    noiChu(st, d.x + rand(-8, 8), mat(d) - 44, h.nang ? '#ffd257' : '#fff2d0', h.nang ? 32 : 16);
    const hy = h.y || mat(d) + rand(-10, 6), hx = d.x + huong * 8;
    hu('hu:toe-trung', hx, hy); if (h.nang) hu('cham', hx, hy);
    hatRa(h.nang ? 20 : 11, hx, hy, h.hanhMau || ['#ffffff', '#ffe6a6', '#d8343a'], h.nang ? 230 : 160, { vx: -huong * 90, vy: -40 });
    dung = h.dung ?? (h.nang ? .085 : .05); rungMan(h.nang ? 4 : 2); Am.phat(h.nang ? 'trungNang' : 'trung');
    Map_.coVu(h.nang ? .25 : .08);
    if (d.mau <= 0) {
      if (tapDo || tap) { d.mau = TOI_DA.mau; d.tre = TOI_DA.mau; d.xam = 0; noiChu('Hồi đầy máu', d.x, mat(d) - 80, '#7ff0c0'); } else return chet(d, a, huong), 'trung';
    }
    const eo = d.dir;
    d.dir = huong || eo;
    if (h.nga || !tren(d) || n >= 9) {                    // hất lên, ngã
      dat(d, 'bay'); d.vy = n >= 9 ? -170 : (h.vy || -150); d.y = Math.min(d.y, -1); d.vx = -d.dir * h.day * .8; d.nayTuong = h.nang && h.day > 200;
      if (n >= 9) d.het = true;
    } else { dat(d, 'trung', { dai: h.stun * Math.max(.6, 1 - (n - 1) * .05) }); d.vx = -d.dir * h.day; }
    return 'trung';
  }
  function phaThu(d, h) {
    d.thu = 40; dat(d, 'choang', { dai: 1.15 }); d.vx = -d.dir * 90; d.hoiThu = 2;
    noiChu('Phá thủ!', d.x, mat(d) - 62, '#d9a8ff', 32); hu('no-kiem', d.x + d.dir * 14, mat(d)); hatRa(24, d.x + d.dir * 14, mat(d), ['#d9a8ff', '#ffffff', '#8f5be0'], 240);
    dung = .1; rungMan(5); Am.phat('phaThu'); Map_.coVu(.5);
  }
  function chet(d, a, huong) {
    d.mau = 0; dat(d, 'bay'); d.het = true; d.dir = huong || d.dir; d.vy = -290; d.vx = -d.dir * 190; d.y = -1;
    ketThuc = { thua: d, thang: kia(d), t: 0 }; dan = []; vung = []; viec = [];
    dung = .2; chamLai(.24, 1.1); rungMan(7); toi = .8; Am.phat('trungNang'); Am.phat('khoaMau'); Map_.coVu(1);
    hatRa(46, d.x, mat(d), ['#d8343a', '#8c1f26', '#ffb347'], 260, { vy: -60, doi: 1.6 });
  }

  // ---- chiêu
  function phongDan(f, o) {
    const p = dt_(f, 'phep').diem_phong;
    dan.push({ chu: f, phe: f.phe, x: f.x + f.dir * (p[0] - 89), y: SAN + f.y + p[1] - 120, dir: f.dir, t: 0, r: 16, song: 2.2, ...o });
  }
  const hinhTrung = f => ({ chu: f, hanh: f.d.hanh, chieu: 1, hanhMau: [f.d.sang, f.d.mau, '#ffffff'] });
  function datVung(f, x, r, cho, o) { vung.push({ chu: f, phe: f ? f.phe : 2, x: kep(x, -BIEN, BIEN), r, cho, t: 0, ...o }); }

  const CHIEU = {
    'kiem-khach': {
      c1: f => { Am.phat('kiem'); Am.phat('vungNang'); phongDan(f, { loai: 'kiem-khi', vx: 380, y: SAN + f.y - 54, r: 20, cao: 46, dmg: 88, stun: .42, day: 170, xuyen: 1 }); },
    },
    'thieu-nien': {
      c1: f => { Am.phat('ngoc'); phongDan(f, { loai: 'hu:dan-ngoc', vx: 330, dmg: 84, stun: .46, day: 200 }); },
      c2: f => {
        Am.phat('ngoc'); const d = kia(f), x = d.x + kep(d.vx * .3, -50, 50);
        datVung(f, x, 44, .62, { no: v => {
          hu('linh-dang', v.x, SAN + 4, { w: 84, h: 108, n: 8, fps: 11, day: 1 }); Am.phat('dat'); Am.phat('noNgoc'); rungMan(3); hatRa(18, v.x, SAN, ['#66a868', '#927266', '#a5d989'], 190, { vy: -90 });
          Map_.nut(v.x, '#3fc79a', 40);
          quet(f, v, { dmg: 104, stun: .6, day: 40, nga: 1, vy: -430, nang: 1, ...hinhTrung(f) });
        } });
      },
    },
    'lao-gia': {
      c1: f => { Am.phat('lua'); phongDan(f, { loai: 'hu:dan-lua', vx: 300, vy: 60, dmg: 66, stun: .4, day: 170 }); },
      c2: f => {
        Am.phat('lua');
        for (let i = 0; i < 3; i++) datVung(f, f.x + f.dir * (78 + i * 74), 32, .5 + i * .2, { no: v => {
          hu('hoa-tru', v.x, SAN + 6, { w: 60, h: 130, n: 8, fps: 14, day: 1, sang: '#ff8a30' }); Am.phat('noLua'); rungMan(2); Map_.themVet({ loai: 'chay', x: v.x, y: 4, r: 24, doi: 8 });
          quet(f, v, { dmg: 46, stun: .45, day: 60, nga: 1, vy: -300, nang: 1, ...hinhTrung(f) });
        } });
      },
    },
  };
  function quet(f, v, h) {                                // vùng nổ trúng ai không
    for (const d of f ? [kia(f)] : [A, B]) if (Math.abs(d.x - v.x) < v.r + 8 && d.y > -90) trungDon(d, { x: v.x, ...h, dan: 1, khongDo: 1 });
  }

  const TUYET = {
    'kiem-khach'(f) {                                     // kiếm hiện sau lưng rồi trút xuống
      const d = kia(f), N = 15;
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1) - .5;
        dan.push({ chu: f, phe: f.phe, loai: 'kiem-roi', x: f.x - f.dir * 20 + u * 190, y: SAN - 128 - Math.cos(u * 3) * 34, t: -i * .02, bay: .55 + i * .075, r: 13, dmg: 32, stun: .4, day: 16, song: 4, goc: -Math.PI / 2 });
      }
      datVung(f, d.x, 62, .75, { theo: d, theoDen: .5, giu: 1.2, doDuoc: 1 });
      sau(.75 + N * .075, () => { if (ketThuc) return; const x = d.x; hu('no-kiem', x, SAN - 50, { k: 2 }); });
      return .4;
    },
    'thieu-nien'(f) {
      const d = kia(f);
      datVung(f, d.x, 74, 1.02, { theo: d, theoDen: .55, tay: 1, no: v => {
        Am.phat('dat'); Am.phat('noNgoc'); rungMan(8); dung = .12; toi = .35; hu('no-ngoc', v.x, SAN - 24, { k: 2 }); hatRa(50, v.x, SAN - 6, ['#9cf5cf', '#3fc79a', '#927266'], 300, { vy: -120, doi: 1.4 }); bui(v.x - 50, 14); bui(v.x + 50, 14);
        Map_.nut(v.x, '#5fe0b0', 74); Map_.sang(1);
        quet(f, v, { dmg: 268, stun: .9, day: 150, nga: 1, vy: -340, nang: 1, thu: .3, ...hinhTrung(f) });
      } });
      return .3;
    },
    'lao-gia'(f) {
      dan.push({ chu: f, phe: f.phe, loai: 'rong', x: f.x - f.dir * 60, y: SAN + 60, x0: f.x - f.dir * 60, dir: f.dir, t: -.12, r: 34, cao: 40, vx: 330, dmg: 40, stun: .4, day: 36, vy: -150, song: 3.2, lan: 0, duong: [], nga: 0 });
      Am.phat('lua'); return .3;
    },
  };
  function tungTuyet(f) {
    f.tuyet = 0; raDon(f, 'tuyet');
    canhTuyet = { f, t: 0, dai: .78 }; Am.phat('tuLuc'); Map_.coVu(1); Am.phat('reo', .8);
    f.bat = 1.0;
  }

  // ---- điều khiển một nhân vật
  function nhan(f, k) { f.dem = k; f.demT = .2; }         // nhớ nút bấm trong 0,2 giây
  function dungDuoc(f, k) {
    if (k === 'c1' || k === 'c2') return f.hoi[k] <= 0 && f.linh >= f.d[k].linh;
    if (k === 'bi') return f.hoi.bi <= 0 && f.mau > BI.mau + 20 && f.dotMach <= 0;
    if (k === 'tuyet') return f.tuyet >= 100;
    if (k === 'ne') return f.hoi.ne <= 0 && f.suc >= 1;
    return true;
  }
  function lam(f, k) {
    if (!dungDuoc(f, k)) {
      if (f.phe === 0 && !f.ai && f.demT > .18) { noiChu(k === 'ne' ? 'Hết thể lực' : k === 'tuyet' ? 'Chưa đủ khí' : k === 'bi' ? 'Chưa dùng được' : f.hoi[k] > 0 ? 'Chưa hồi chiêu' : 'Thiếu linh lực', f.x, mat(f) - 66, '#c9b0b0'); }
      f.dem = null; return;
    }
    f.dem = null;
    if (k === 'danh') { if (!tren(f)) return f.daKhong ? 0 : (f.daKhong = true, raDon(f, 'khong'), Am.phat('vung')); return raDon(f, 'danh1', { giuTu: f.vao.giu }); }
    if (k === 'hu') return raDon(f, 'hu');
    if (k === 'nhay') { if (tren(f) && f.troi <= 0) { dat(f, 'nhay'); f.vy = -400; f.y = -.1; f.vx = f.vao.x * 150 * f.d.nhanh; f.daKhong = false; Am.phat('nhay'); bui(f.x, 5); } return; }
    if (k === 'ne') {
      const h = Math.abs(f.vao.x) > .3 ? Math.sign(f.vao.x) : -f.dir;
      dat(f, 'ne', { neDep: false, neHuong: h }); f.bat = .24; f.hoi.ne = .4; f.suc -= 1; f.vx = h * (f.troi > 0 ? 190 : 400); f.y = Math.min(f.y, 0);
      Am.phat('ne'); bui(f.x, 7); return;
    }
    if (k === 'tuyet') return tren(f) ? tungTuyet(f) : 0;
    if (k === 'bi') {
      f.hoi.bi = BI.hoi; f.mau -= BI.mau; f.xam = Math.min(TOI_DA.mau - f.mau, f.xam + BI.mau * .5); f.dotMach = BI.dai; f.linh = 100; raDon(f, 'bi'); Am.phat('huyet');
      noiChu(BI.ten + '!', f.x, mat(f) - 66, '#ff9a8a'); hatRa(30, f.x, mat(f), ['#ff5a4a', '#8c1f26', '#ffb0a0'], 170, { g: -80 }); return;
    }
    if (!tren(f)) return;
    f.hoi[k] = f.d[k].hoi; f.linh -= f.d[k].linh; f.tenChieu = { s: f.d[k].ten, t: 1 };
    if (f.k === 'kiem-khach' && k === 'c2') { raDon(f, 'dam'); Am.phat('vungNang'); return; }
    raDon(f, 'phep', { phong: CHIEU[f.k][k], vung: f.d[k].vung });
  }

  function buocNV(f) {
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
    if (f.dotMach > 0 && Math.random() < .5) hatRa(1, f.x + rand(-16, 16), SAN + f.y - rand(0, 100), ['#ff5a4a', '#ffb0a0'], 20, { g: -160, vy: -40, c: 2 });
    if (f.troi > 0 && Math.random() < .3) hatRa(1, f.x + rand(-14, 14), SAN + f.y - rand(0, 30), ['#66a868', '#a5d989'], 14, { g: 40 });
    if ((f.demT -= DT) <= 0) f.dem = null;
    const vao = f.vao;

    switch (f.st) {
      case 'dung': case 'do': {
        if (f.st === 'dung') f.dir = Math.sign(d.x - f.x) || f.dir;
        if (f.dem) { const k = f.dem; if (f.st === 'do') f.dir = Math.sign(d.x - f.x) || f.dir; lam(f, k); if (f.st !== 'dung' && f.st !== 'do') break; }
        if (vao.do && tren(f)) {
          if (f.st !== 'do') { f.parry = t - f.lucDo > .32; f.lucDo = t; dat(f, 'do'); }
          f.vx *= .8; break;
        }
        if (f.st === 'do') { if (f.bi > 0) break; dat(f, 'dung'); }
        const tien = vao.x * f.dir > 0, chay = tien && Math.abs(vao.x) > .55;
        const v = Math.abs(vao.x) > .2 ? Math.sign(vao.x) * (chay ? 172 : tien ? 110 : 118) * s : 0;
        f.vx += (v - f.vx) * .3; f.chayNhanh = chay && v;
        f.buoc += Math.abs(f.vx) * DT; if (f.buoc > 46) { f.buoc = 0; if (chay) bui(f.x - f.dir * 6, 2); }
        break;
      }
      case 'nhay': f.vx += (vao.x * 160 * s - f.vx) * .04; if (f.dem === 'danh') lam(f, 'danh'); break;
      case 'ne': {
        if (f.t < .22) { if (Math.round(f.t * 60) % 3 === 0) f.bong.push({ x: f.x, y: f.y, t: 0, a: dangVe(f), dir: f.dir }); } else f.vx *= .74;
        if (f.t > .24 && f.dem && f.dem !== 'ne') { const k = f.dem; dat(f, tren(f) ? 'dung' : 'nhay'); f.dir = Math.sign(d.x - f.x) || f.dir; lam(f, k); break; }
        if (f.t > .34) dat(f, tren(f) ? 'dung' : 'nhay');
        break;
      }
      case 'don': buocDon(f, d); break;
      case 'trung': f.vx *= .86; if (f.t > f.dai) { dat(f, 'dung'); } break;
      case 'choang': f.vx *= .86; if (f.t > f.dai) dat(f, 'dung'); break;
      case 'bay': break;
      case 'nam': f.vx *= .8; if (!f.chetHan && f.t > .42) { dat(f, 'day'); f.bat = .75; } break;
      case 'day': if (f.t > .34) dat(f, 'dung'); break;
      case 'thang': f.vx *= .8; break;
    }
    // rơi, chạm đất, chạm kết giới
    if (f.y < 0 || f.vy < 0) {
      if (!(f.st === 'don' && f.mv && f.mv.k !== 'khong')) f.vy += G * DT * (f.st === 'bay' ? .92 : 1); else f.vy += G * DT;
      f.y += f.vy * DT;
      if (f.y >= 0) {
        f.y = 0; f.vy = 0; f.daKhong = false;
        if (f.st === 'bay') { dat(f, 'nam'); f.bat = 9; if (f.mau <= 0) { f.chetHan = true; } f.het = false; Am.phat('nga'); rungMan(3); bui(f.x, 16); kia(f).chuoiT = Math.min(kia(f).chuoiT, .25); }
        else if (f.st === 'nhay' || (f.st === 'don' && f.mv.k === 'khong')) { dat(f, 'dung'); Am.phat('dap'); bui(f.x, 5); }
      }
    } else if (!tuDo(f) && f.st !== 'ne' && f.st !== 'don') f.vx *= .92;
    f.x += f.vx * DT;
    if (Math.abs(f.x) > BIEN) {
      const b = f.x > 0 ? 1 : 0;
      f.x = BIEN * Math.sign(f.x);
      if (f.st === 'bay' && f.nayTuong && Math.abs(f.vx) > 90) {
        f.nayTuong = false; f.vx *= -.55; f.vy = -190; Map_.chopKetGioi(b); Am.phat('ketGioi'); rungMan(5); dung = .06;
        if (f.mau > 40) { f.mau -= 36; noiChu(36, f.x, mat(f) - 40, '#ff9a6a'); }
        hatRa(22, f.x, mat(f), ['#ffd28a', '#ff6a3a', '#ffffff'], 200);
      } else { if (Math.abs(f.vx) > 60) Map_.chopKetGioi(b); f.vx = 0; }
    }
    for (let i = f.bong.length; i--;) if ((f.bong[i].t += DT) > .26) f.bong.splice(i, 1);
  }

  function buocDon(f, d) {
    const mv = f.mv, m = mv.m;
    mv.t0 = f.t; const i = khungDon(mv); const moi = i !== mv.i; mv.i = i;
    // giữ nút đánh: đổi thành hư chiêu trước khi đòn thứ nhất kịp chạm
    if (!f.vao.giu) mv.giuTu = false;
    if (mv.k === 'danh1' && mv.giuTu && f.vao.giu && f.t > .165 && !mv.trung) { mv.giuTu = false; raDon(f, 'hu'); return; }
    const kt = mv.b.khung_trung, kp = mv.b.khung_phong;
    if (tren(f)) f.vx *= mv.k === 'dam' ? .9 : .84;
    if (moi && mv.k !== 'phep' && mv.k !== 'tuyet' && mv.k !== 'bi' && i === Math.max(1, kt - 1)) {
      if (m.buoc) { const xa = Math.abs(d.x - f.x); f.vx = f.dir * m.buoc * (xa > 60 ? 1.9 : xa > 40 ? 1 : .3); }
      Am.phat(m.nang ? 'vungNang' : f.k === 'kiem-khach' ? 'kiem' : 'vung');
    }
    if (mv.k === 'dam' && moi && i === 2) { f.vx = f.dir * 860; Am.phat('kiem'); bui(f.x, 10); f.bat = Math.max(f.bat, .1); }
    if (mv.k === 'dam' && i >= 2 && i <= 3 && Math.round(f.t * 60) % 2 === 0) f.bong.push({ x: f.x, y: f.y, t: 0, a: dangVe(f), dir: f.dir });
    if (kt !== undefined && m.dmg && i >= kt && i <= kt + 1 && !mv.trung) {
      const xa = (d.x - f.x) * f.dir, tam = mv.b.tam_voi + 12;
      if (!mv.vet && tren(f)) { mv.vet = 1; Map_.themVet({ loai: 'chem', x: f.x + f.dir * 34, y: rand(2, 14), dir: f.dir, r: m.nang ? 62 : 40, cong: m.nang ? 5 : 3, mau: mauDon(f, m) || f.d.mau, doi: 8 }); }
      if (xa > -16 && xa < tam && d.y - f.y > -84 && d.y - f.y < 92) {
        mv.trung = true;
        mv.kq = trungDon(d, { ...m, chu: f, x: f.x, y: mat(d) + (mv.k === 'danh2' ? -12 : mv.k === 'danh1' ? 6 : 0), hanh: f.d.hanh, hanhMau: m.mau ? ['#ffffff', mauDon(f, m)] : [f.d.sang, f.d.mau, '#ffffff'] });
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
    if (f.t >= mv.dai) { if (tren(f)) dat(f, 'dung'); else dat(f, 'nhay'); }
  }

  // ---- đạn, vùng nổ
  function buocDan() {
    for (const p of dan) {
      p.t += DT;
      if (p.loai === 'kiem-roi') { buocKiem(p); continue; }
      if (p.loai === 'rong') { buocRong(p); continue; }
      p.x += p.dir * p.vx * DT; if (p.vy) p.y = Math.min(SAN - 40, p.y + p.vy * DT);
      if (Math.random() < .7) hatRa(1, p.x - p.dir * 14, p.y + rand(-8, 8), [p.chu.d.mau, p.chu.d.sang], 20, { vx: -p.dir * 50, g: 0 });
      const d = p.phe ? A : B;
      if (Math.abs(p.x - d.x) < p.r + 10 && Math.abs(p.y - mat(d)) < (p.cao || 26) + 40 && !p.xong) {
        const kq = trungDon(d, { ...p, chu: p.chu, vy: undefined, dan: 1, x: p.x - p.dir * 30, y: p.y, nang: 1, ...hinhTrung(p.chu) });
        if (kq === 'parry') { p.phe ^= 1; p.chu = d; p.dir *= -1; p.vx *= 1.3; p.t = 0; p.phan = 1; continue; }
        if (kq !== 'ne') { no(p); }
      }
      for (const q of dan) if (q !== p && !q.xong && !p.xong && q.phe !== p.phe && q.vx && p.vx && q.loai !== 'rong' && Math.abs(q.x - p.x) < 24) { no(p); no(q); rungMan(3); }
      if (Math.abs(p.x) > BIEN + 16 && !p.xong) { Map_.chopKetGioi(p.x > 0 ? 1 : 0); no(p); }
    }
    dan = dan.filter(p => !p.xong && p.t < p.song);
  }
  function no(p) { p.xong = true; const n = p.chu.d.no; hu(n, p.x, p.y); hatRa(16, p.x, p.y, [p.chu.d.mau, p.chu.d.sang], 180); Am.phat({ 'no-lua': 'noLua', 'no-ngoc': 'noNgoc', 'no-kiem': 'noKiem' }[n]); }
  function buocKiem(p) {
    const d = p.phe ? A : B;
    if (p.t < p.bay) {                                    // treo sau lưng, xoay mũi về phía địch
      const g = Math.atan2(mat(d) - p.y, d.x - p.x); let e = g - p.goc; e = Math.atan2(Math.sin(e), Math.cos(e)); p.goc += e * .12;
      p.y -= 6 * DT; if (p.t > p.bay - DT * 1.5) { p.lx = kep(d.x + rand(-36, 36), -BIEN, BIEN); p.goc = Math.atan2(SAN - 30 - p.y, p.lx - p.x); Am.phat('kiem'); }
      return;
    }
    p.x += Math.cos(p.goc) * 900 * DT; p.y += Math.sin(p.goc) * 900 * DT;
    if (!p.cham && Math.abs(p.x - d.x) < 22 && p.y > mat(d) - 46 && p.y < mat(d) + 60) { p.cham = 1; const kq = trungDon(d, { ...p, vy: undefined, dan: 1, x: p.x - Math.sign(Math.cos(p.goc)) * 30, dung: .02, thu: .5, ...hinhTrung(p.chu) }); if (kq !== 'ne') p.xong = true; }
    if (p.y > SAN + 4) { p.xong = true; hu('kiem-cam', p.x, SAN + rand(-2, 12), { goc: p.goc, doi: 1.6 }); hatRa(5, p.x, SAN, ['#d6eeff', '#927266'], 110, { vy: -50 }); rungMan(1); }
  }
  function buocRong(p) {
    if (p.t < 0) return;
    const d = p.phe ? A : B, u = p.t;
    p.x = p.x0 + p.dir * p.vx * u;
    p.y = u < .3 ? SAN + 50 - u / .3 * 150 : SAN - 74 + Math.sin((u - .3) * 7) * 36;
    p.duong.unshift([p.x, p.y]); if (p.duong.length > 90) p.duong.pop();
    hatRa(2, p.x + rand(-20, 20), p.y + rand(-20, 20), ['#ff9a3c', '#ffd257', '#d9541c'], 60, { g: -60, c: 2 });
    if (Math.round(u * 60) % 8 === 0) Map_.themVet({ loai: 'chay', x: p.x, y: 6, r: 18, doi: 5 });
    if ((p.lan -= DT) <= 0 && u > .15) {
      let trung = false;
      for (let i = 0; i < p.duong.length; i += 8) if (Math.abs(p.duong[i][0] - d.x) < 30 && Math.abs(p.duong[i][1] - mat(d)) < 66) trung = true;
      if (trung) { const kq = trungDon(d, { ...p, chu: p.chu, vy: -150, nga: p.so > 4, dan: 1, x: d.x - p.dir * 30, dung: .03, thu: .34, ...hinhTrung(p.chu) }); if (kq !== 'ne') { p.so = (p.so || 0) + 1; p.lan = .13; if (p.so > 6) p.lan = 9; } }
    }
    if (u > .4 && Math.round(u * 60) % 20 === 0) Am.phat('lua');
  }
  function buocVung() {
    for (const v of vung) {
      v.t += DT;
      if (v.theo && v.t < v.theoDen) v.x += (kep(v.theo.x, -BIEN, BIEN) - v.x) * .14;
      if (!v.da && v.t >= v.cho) { v.da = true; if (v.no) v.no(v); }
    }
    vung = vung.filter(v => v.t < v.cho + (v.giu || .1));
  }

  // ---- thiên kiếp: trận kéo dài thì trời đánh sét, buộc hai bên phân sinh tử
  const GIO_KIEP = 60;
  function buocKiep() {
    if (tap || ketThuc || choDanh) return;
    if (t > GIO_KIEP && !kiepT) { kiepT = .001; thongBao = { s: 'Thiên kiếp giáng lâm!', t: 2.4, mau: '#d9c0ff' }; Am.phat('set'); Map_.chopSet(1); Map_.coVu(1); setT = 2; }
    if (!kiepT) return;
    kiepT += DT; kiep = Math.min(1, kiepT / 2);
    if ((setT -= DT) <= 0) {
      setT = Math.max(.8, 2.1 - kiepT * .03);
      const m = Math.random() < .5 ? A : B;
      datVung(null, m.x + rand(-60, 60), 34, .8, { no: v => {
        hu('set', v.x, SAN, { doi: .32, tia: Array.from({ length: 14 }, () => rand(-9, 9)) }); Map_.chopSet(1); Map_.nut(v.x, '#c9b8ff', 34); Am.phat('set'); rungMan(5); hatRa(20, v.x, SAN, ['#ffffff', '#c9b8ff', '#8f7be8'], 220, { vy: -80 });
        quet(null, v, { dmg: 92, stun: .5, day: 60, nga: 1, vy: -230, nang: 1, chu: null, hanhMau: ['#ffffff', '#c9b8ff'] });
      } });
      Am.phat('bao');
    }
  }

  // ---- máy đấu: cảnh giới chỉ đổi phản xạ và cách nghĩ, không cộng máu hay sát thương
  const BAC = {
    'luyen-khi': { ten: 'Luyện Khí', bao: .24, px: .30, nghi: .5, do: .28, parry: .04, ne: .12, noi: .45, chieu: .35, hu: .15, tuyet: .35 },
    'truc-co': { ten: 'Trúc Cơ', bao: .15, px: .2, nghi: .3, do: .5, parry: .16, ne: .3, noi: .75, chieu: .6, hu: .45, tuyet: .7 },
    'kim-dan': { ten: 'Kim Đan', bao: .08, px: .12, nghi: .16, do: .66, parry: .36, ne: .48, noi: .95, chieu: .85, hu: .75, tuyet: .95 },
  };
  function may(f) {
    const q = f.ai, b = BAC[q.bac], d = kia(f), xa = Math.abs(d.x - f.x), h = Math.sign(d.x - f.x) || 1, v = f.vao;
    q.t = (q.t || 0) - DT; q.giuDo = (q.giuDo || 0) - DT;
    v.do = q.giuDo > 0;
    if (tap) return mayTap(f, q, d, xa, h);
    // nhận ra đòn tới
    let de = null;
    if (d.st === 'don' && d.mv.m.dmg && !d.mv.trung && xa < (d.mv.b.tam_voi || 60) + 40) de = { id: d.mv.id, hu: d.mv.m.phaDo, tl: d.mv.b.khung_trung };
    for (const p of dan) if (p.phe !== f.phe && p.vx && Math.abs(p.x - f.x) < p.vx * (b.px + .22) && (f.x - p.x) * p.dir > 0) de = { id: p, dan: 1 };
    for (const z of vung) if (z.phe !== f.phe && Math.abs(z.x - f.x) < z.r + 14 && z.cho - z.t < .5 + b.px) de = { id: z, vung: z };
    if (de && de.id !== q.daThay) { q.daThay = de.id; q.cho = b.px * rand(.7, 1.25); q.de = de; }
    if (q.de && (q.cho -= DT) <= 0) {
      const e = q.de; q.de = null; const r = Math.random();
      if (tuDo(f)) {
        if (e.vung) { if (r < .3 + b.ne) { v.x = Math.sign(f.x - e.vung.x) || -h; if (Math.abs(f.x + v.x * 90) > BIEN) v.x *= -1; if (Math.random() < b.ne) nhan(f, 'ne'); q.t = .3; } }
        else if (e.hu) { if (r < b.ne) { v.x = -h; nhan(f, 'ne'); } else if (r < b.ne + b.noi * .5) nhan(f, 'danh'); }
        else if (r < b.parry) { q.giuDo = rand(.2, .35); f.lucDo = -9; }
        else if (r < b.parry + b.do) { q.giuDo = rand(.35, .7); f.lucDo = t; }
        else if (r < b.parry + b.do + b.ne * .6) { v.x = Math.random() < .35 ? h : -h; nhan(f, 'ne'); }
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
    if (q.t > 0 || q.giuDo > 0) return;
    q.t = b.nghi * rand(.6, 1.5); v.x = 0;
    if (!tuDo(f)) { q.t = .06; return; }
    const r = Math.random(), hoDich = d.st === 'choang' || d.st === 'trung' || (d.st === 'don' && d.mv.trung && d.t > .3), nguy = d.st === 'nam' || d.st === 'day' || d.bat > .2;
    if (f.tuyet >= 100 && !nguy && r < b.tuyet * (hoDich ? .9 : .3) && xa < 260) return nhan(f, 'tuyet');
    if (f.hoi.bi <= 0 && f.mau > 260 && f.mau < 620 && f.linh < 30 && xa > 130 && r < .3 * b.chieu) return nhan(f, 'bi');
    if (nguy && xa < 90) { v.x = r < .5 ? -h : 0; q.t = .25; return; }
    if (xa > 190) {
      if (r < b.chieu * .5 && dungDuoc(f, 'c1')) return nhan(f, 'c1');
      if (r < b.chieu * .75 && f.k === 'thieu-nien' && dungDuoc(f, 'c2')) return nhan(f, 'c2');
      v.x = h; if (r > .93) nhan(f, 'nhay');
    } else if (xa > 92) {
      if (r < b.chieu * .3 && dungDuoc(f, 'c2')) return nhan(f, 'c2');
      if (r < b.chieu * .4 && dungDuoc(f, 'c1')) return nhan(f, 'c1');
      if (r > .94) { v.x = h; nhan(f, 'nhay'); q.nhay = 1; return; }
      if (r > .82) { v.x = -h; q.t *= .7; return; }
      if (r > .74 && dungDuoc(f, 'ne')) { v.x = h; nhan(f, 'ne'); return; }
      v.x = h; q.t = Math.min(q.t, .14);
    } else {
      if (d.st === 'do' && Math.random() < b.hu) return nhan(f, 'hu');
      if (hoDich || r < .5 + b.noi * .22) return nhan(f, 'danh');
      if (r < .8) { v.x = -h; q.t = rand(.15, .35); return; }
      q.giuDo = rand(.25, .5); f.lucDo = t;
    }
    if (f.st === 'nhay' && xa < 90) nhan(f, 'danh');
  }
  function mayTap(f, q, d, xa, h) {                       // bù nhìn trong chế độ tập chiêu
    const v = f.vao; v.x = 0; v.do = false;
    if (tap.kieu === 1) v.do = tuDo(f) || f.st === 'do';
    if (tap.kieu === 2 && tuDo(f)) { if (xa > 66) v.x = h; else if (q.t <= 0) { nhan(f, Math.random() < .25 ? 'hu' : 'danh'); q.t = 1.5; } }
  }

  // ---- báo hiệu cho người chơi
  function baoHieu(f) {                                    // f đang lấy đà ra đòn gì: 'do' đỡ được, 'ne' phải né
    if (f.st !== 'don') return null;
    const mv = f.mv, moc = mv.b.khung_trung ?? mv.b.khung_phong;
    if (moc === undefined || mv.i >= moc || mv.k === 'tuyet' || mv.k === 'bi') return null;
    return mv.m.phaDo || mv.vung ? 'ne' : 'do';
  }
  function denLuc() {                                      // còn bao lâu đòn đỡ được gần nhất chạm người chơi
    let q = Infinity; const xa = Math.abs(B.x - A.x);
    if (baoHieu(B) === 'do' && B.mv.m.dmg && xa < B.mv.b.tam_voi + (B.mv.k === 'dam' ? 120 : 44)) {
      const j = B.mv.moc.findIndex(([i]) => i >= B.mv.b.khung_trung); q = B.mv.moc[j - 1][1] - B.t;
    }
    for (const p of dan) if (p.phe && p.vx && p.loai !== 'rong' && (A.x - p.x) * p.dir > 0) q = Math.min(q, Math.max(0, Math.abs(A.x - p.x) - p.r - 10) / p.vx);
    return q;
  }
  const phaiNe = () => (baoHieu(B) === 'ne' && B.mv.m.phaDo && Math.abs(B.x - A.x) < B.mv.b.tam_voi + 50) || vung.some(v => v.phe && !v.da && !v.doDuoc && Math.abs(v.x - A.x) < v.r + 10);

  // ---- một bước mô phỏng
  function buoc() {
    if (canhTuyet) {                                      // cảnh diễn tuyệt chiêu, dưới 0,8 giây
      canhTuyet.t += DT; const f = canhTuyet.f; f.t = Math.min(f.t + DT, .5); f.mv.t0 = f.t; f.mv.i = khungDon(f.mv);
      buocPhu(DT);
      if (canhTuyet.t > canhTuyet.dai) { canhTuyet = null; f.t = .54; f.bat = TUYET[f.k](f) + .3; toi = .5; }
      return;
    }
    if (dung > 0) { dung -= DT; for (const f of [A, B]) f.chop = Math.max(0, f.chop - DT); buocPhu(DT * .2); return; }
    if (!choDanh && !ketThuc) t += DT;
    if (ketThuc) {
      ketThuc.t += DT; const w = ketThuc.thang;
      if (ketThuc.t > .5 && w.st !== 'thang' && tuDo(w)) dat(w, 'thang');
      w.vao.x = 0; w.vao.do = false; w.dem = null; w.bat = 1;
    }
    for (const f of [A, B]) if (f.ai && !choDanh && !ketThuc) may(f);
    for (const f of [A, B]) { if (choDanh) { f.vao.x = 0; f.dem = null; } buocNV(f); }
    // hai thân không chồng lên nhau
    const dx = B.x - A.x, cach = 34;
    if (Math.abs(dx) < cach && A.y > -46 && B.y > -46 && ![A, B].some(f => f.st === 'ne' || f.st === 'nam' || f.st === 'bay' || f.st === 'day' || (f.mv && f.mv.k === 'dam'))) {
      const e = (cach - Math.abs(dx)) / 2 * (Math.sign(dx) || 1) * .5; A.x = kep(A.x - e, -BIEN, BIEN); B.x = kep(B.x + e, -BIEN, BIEN);
    }
    buocDan(); buocVung(); buocKiep(); buocPhu(DT);
    for (const v of viec) v.t -= DT; for (const v of viec.filter(v => v.t <= 0)) v.f(); viec = viec.filter(v => v.t > 0);
  }
  function buocPhu(dt) {
    toi = Math.max(0, toi - dt * 1.8);
    for (const p of hat) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; if (p.y > SAN + 14 && p.vy > 0) { p.y = SAN + 14; p.vy *= -.3; p.vx *= .6; } }
    hat = hat.filter(p => p.t < p.doi);
    for (const c of chu) c.t += dt; chu = chu.filter(c => c.t < .9);
    for (const e of fx) e.t += dt; fx = fx.filter(e => e.t < doiFx(e));
    if (thongBao && (thongBao.t -= dt) <= 0) thongBao = null;
  }

  // ---- vẽ
  function dangVe(f) {                                    // trạng thái -> [động tác, khung]
    const L = k => { const b = dt_(f, k); return Math.floor(f.t * b.fps) % b.so_khung; }, M = (k, x = 1) => { const b = dt_(f, k); return Math.min(b.so_khung - 1, Math.floor(f.t * b.fps * x)); };
    switch (f.st) {
      case 'dung': {
        const v = Math.abs(f.vx); if (v < 24) return ['dung', L('dung')];
        if (f.chayNhanh) return ['chay', L('chay')];
        const i = L('di'); return ['di', f.vx * f.dir > 0 ? i : 7 - i];
      }
      case 'do': return ['do', f.bi > 0 ? 3 : f.t < .05 ? 0 : 1 + Math.floor(f.t * 3) % 2];
      case 'ne': return f.neHuong === f.dir ? ['chay', 2 + Math.floor(f.t * 14) % 3] : ['ne', M('ne')];
      case 'nhay': return ['nhay', f.vy < -260 ? 0 : f.vy < 0 ? 1 : f.vy < 200 ? 2 : 3];
      case 'don': return [f.mv.m.a, f.mv.i];
      case 'trung': return ['trung', f.t < .08 ? 0 : f.t < f.dai - .14 ? 1 : f.t < f.dai - .06 ? 2 : 3];
      case 'choang': return ['trung', 1 + Math.floor(f.t * 5) % 2];
      case 'bay': return ['nga', f.vy < -120 ? 1 : f.vy < 60 ? 2 : 3];
      case 'nam': return ['nga', Math.min(7, 4 + Math.floor(f.t * 12))];
      case 'day': return ['nga', Math.max(0, 3 - Math.floor(f.t * 12))];
      case 'thang': return ['dung', L('dung')];
    }
    return ['dung', 0];
  }
  function veNV(g, f, ox, bongDo) {
    const [k, i] = dangVe(f), b = dt_(f, k), im = H[b.file], x = Math.round(ox + f.x), y = Math.round(SAN + f.y);
    if (bongDo) {                                         // bóng đổ về phía trước, trăng ở sau lưng
      const s = toMau(im, '#0c060c');
      g.save(); g.globalAlpha = .42 * kep(1 + f.y / 160, .3, 1); g.transform(f.dir, 0, -.55 + f.x / 1400, -.24, x, SAN + 1);
      g.drawImage(s, i * 176, 0, 176, 128, -89, -120, 176, 128); g.restore();
      g.globalAlpha = .4; g.fillStyle = '#0c060c'; for (let q = -2; q <= 2; q++) { const w = Math.round(17 * Math.sqrt(1 - q * q / 7)); g.fillRect(x - w, SAN + q, w * 2, 1); } g.globalAlpha = 1;
      return;
    }
    const lat = f.dir < 0, px = lat ? x - 87 : x - 89, py = y - 120;
    for (const s of f.bong) { const [kk, ii] = s.a; g.globalAlpha = .42 * (1 - s.t / .26); khung(g, toMau(H[dt_(f, kk).file], f.d.nut), ii, 176, 128, Math.round(ox + s.x) - (s.dir < 0 ? 87 : 89), Math.round(SAN + s.y) - 120, s.dir < 0); g.globalAlpha = 1; }
    if (f.dotMach > 0) { quang(g, x, y - 50, 60, '#ff3b30', .22); }
    if (f.st === 'do' && f.t < KHUNG_DO && f.parry) for (const [a, c] of [[-1, 0], [1, 0], [0, -1]]) khung(g, toMau(im, '#ffe27a'), i, 176, 128, px + a, py + c, lat);
    const bao = baoHieu(f), mb = bao && (f.phe && !tuXem ? BAO[bao] : f.mv.m.phaDo && HU_CHIEU);
    if (mb) {                                             // viền sáng hai lớp quanh người đang lấy đà
      const vien = toMau(im, mb);
      g.globalAlpha = .45; for (const [a, c] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) khung(g, vien, i, 176, 128, px + a, py + c, lat);
      g.globalAlpha = 1; for (const [a, c] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) khung(g, vien, i, 176, 128, px + a, py + c, lat);
      quang(g, x, y - 52, 64, mb, .3);
    }
    const nhay = f.st === 'day' || (f.bat > 0 && f.bat < 9 && f.st === 'dung' && !ketThuc) ? Math.floor(f.bat * 22) % 2 : 0;
    g.globalAlpha = nhay ? .55 : 1;
    khung(g, im, i, 176, 128, px, py, lat);
    if (f.chop > 0) khung(g, toMau(im, '#ffffff'), i, 176, 128, px, py, lat);
    else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .3; khung(g, vienSang(im), i, 176, 128, px, py, lat); g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = 1;
    const dd = b.dau_duoc && b.dau_duoc[i];
    if (dd && !f.chetHan) {
      const e = BO_HINH.hieu_ung['lua-duoc'], lx = x + (dd[0] - 89) * f.dir, ly = py + dd[1];
      khung(g, H['hu:lua-duoc'], Math.floor(gio * 12) % 8, 24, 36, lx - e.tam[0], ly - e.tam[1], lat); quang(g, lx, ly - 10, 48, '#ff9a40', .4 + Math.sin(gio * 19) * .04);
    }
    if (b.vet && f.st === 'don' && f.mv.k !== 'bi') { const mv = mauDon(f, f.mv.m), v = mv ? toMau(H[b.vet], mv) : H[b.vet]; khung(g, v, i, 176, 128, px, py, lat); if (i === b.khung_trung) quang(g, x + f.dir * 40, y - 56, 54, mv || f.d.mau, .4); }
    if (f.st === 'choang') for (let q = 0; q < 3; q++) { const a = gio * 6 + q * 2.1; g.fillStyle = '#ffe27a'; g.fillRect(Math.round(x + Math.cos(a) * 16 - f.dir * 10), Math.round(y - 112 + Math.sin(a) * 4), 2, 2); }
    if (f.st === 'do') { const a = f.t < KHUNG_DO && f.parry ? .5 : .16 + f.thu / 700; quang(g, x + f.dir * 20, y - 58, 42, f.thu < 30 ? '#ff6a5a' : '#ffd98a', a); }
  }
  let gio = 0;
  const doiFx = e => e.ten === 'cham' ? .22 : e.ten === 'vongnho' ? .3 : e.doi ? e.doi : e.n ? e.n / e.fps : e.ten.startsWith('hu:') ? BO_HINH.hieu_ung[e.ten.slice(3)].so_khung / BO_HINH.hieu_ung[e.ten.slice(3)].fps : 7 / 16;
  function veFx(g, e, ox) {
    const x = Math.round(ox + (e.theo ? e.theo.x : e.x)), y = Math.round(e.y);
    if (e.ten === 'cham') return khung(g, H.cham, Math.min(4, Math.floor(e.t * 24)), 72, 72, x - 36, y - 36);
    if (e.ten === 'vongnho') { const r = Math.round(36 * (1 - e.t / .3)) + 4; vongTron(g, x, y, r, r, e.mau, 1); return; }
    if (e.ten === 'kiem-cam') { g.save(); g.globalAlpha = kep((e.doi - e.t) * 2, 0, 1); g.translate(x, y); g.rotate(e.goc); g.drawImage(H['phi-kiem'], -56, -7); g.restore(); return; }
    if (e.ten === 'set') {
      const a = 1 - e.t / e.doi;
      for (const [w, m] of [[7, '#6a4fd0'], [4, '#c9b8ff'], [2, '#ffffff']]) {
        g.fillStyle = m; g.globalAlpha = kep(a * 1.4, 0, 1); let px = x;
        e.tia.forEach((d, i) => { const nx = i === e.tia.length - 1 ? x : x + d, n = 18; for (let q = 0; q < n; q++) g.fillRect(Math.round(px + (nx - px) * q / n - w / 2), Math.round(i * 18 + q), w, 1); px = nx; });
      }
      g.globalAlpha = 1; return quang(g, x, y - 10, 110, '#b8a4ff', a);
    }
    if (e.n) { const i = Math.min(e.n - 1, Math.floor(e.t * e.fps)); khung(g, H[e.ten], i, e.w, e.h, x - e.w / 2, y - e.h + 2); if (e.sang) quang(g, x, y - 50, 78, e.sang, .5); return; }
    if (e.ten.startsWith('hu:')) { const m = BO_HINH.hieu_ung[e.ten.slice(3)], i = Math.min(m.so_khung - 1, Math.floor(e.t * m.fps)), k = e.k || 1; g.drawImage(H[e.ten], i * m.khung[0], 0, m.khung[0], m.khung[1], x - m.tam[0] * k, y - m.tam[1] * k, m.khung[0] * k, m.khung[1] * k); return; }
    const i = Math.min(6, Math.floor(e.t * 16)), k = e.k || 1;
    g.drawImage(H[e.ten], i * 96, 0, 96, 96, x - 48 * k, y - 48 * k, 96 * k, 96 * k);
    quang(g, x, y, 80 * k, { 'no-ngoc': '#5fe0b0', 'no-lua': '#ff8a30', 'no-kiem': '#8fc4fa' }[e.ten], .5 * (1 - i / 7));
  }
  function vongTron(g, x, y, rx, ry, mau, day, dut) {
    g.fillStyle = mau; const n = Math.max(16, Math.round((rx + ry) * 3.2));
    for (let i = 0; i < n; i++) { if (dut && Math.floor(i / n * 28) % 2) continue; const a = i / n * 6.2832; g.fillRect(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), day, 1); }
  }
  function veVung(g, v, ox) {                             // vòng báo: đỏ phải né, xanh lam đỡ được, xanh ngọc của mình, tím là thiên kiếp
    if (v.da && !v.giu) return;
    const mau = v.phe === 2 ? '#c9b8ff' : !v.phe ? '#5fffc0' : v.doDuoc ? BAO.do : '#ff4a3c', x = ox + v.x, y = SAN + 2, u = kep(v.t / v.cho, 0, 1), ry = v.r * .17;
    g.globalAlpha = .26; g.fillStyle = mau;
    for (let i = -Math.floor(ry * u); i <= ry * u; i++) { const w = v.r * u * Math.sqrt(Math.max(0, 1 - (i / (ry * u + .01)) ** 2)); g.fillRect(Math.round(x - w), Math.round(y + i), Math.round(w * 2), 1); }
    g.globalAlpha = 1; vongTron(g, x, y, v.r, ry, mau, 2, v.phe === 1 && !v.doDuoc); quang(g, x, y, v.r, mau, .16 + u * .24);
  }
  function veDan(g, p, ox) {
    if (p.t < 0 && p.loai !== 'kiem-roi') return;
    const x = Math.round(ox + p.x), y = Math.round(p.y);
    if (p.loai === 'kiem-khi') { quang(g, x, y, 60, '#8fc4fa', .45); return khung(g, H['kiem-khi'], Math.floor(p.t * 14) % 4, 44, 72, x - 22, y - 36, p.dir < 0); }
    if (p.loai === 'kiem-roi') {
      if (p.t < 0) return; const a = kep(p.t / .15, 0, 1);
      g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(p.goc); g.drawImage(H['phi-kiem'], -40, -7);
      if (p.t > p.bay) { g.globalAlpha = .4; g.drawImage(toMau(H['phi-kiem'], '#4a78d0'), -76, -7); } g.restore(); return quang(g, x, y, 24, '#8fc4fa', .3 * a);
    }
    if (p.loai === 'rong') {
      const q = p.duong, dot = [];                           // rải đốt thân cách đều theo chiều dài đường bay
      for (let i = 1, du = -30; i < q.length && dot.length < 13; i++) {
        const L = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); du += L;
        if (du >= 23) { du -= 23; dot.push([q[i][0], q[i][1], Math.atan2(q[i - 1][1] - q[i][1], (q[i - 1][0] - q[i][0]) * p.dir)]); }
      }
      for (let i = dot.length - 1; i >= 0; i--) {
        const [dx, dy, goc] = dot[i], k = Math.min(1, .35 + (12 - i) * .13);
        g.save(); g.translate(Math.round(ox + dx), Math.round(dy)); g.scale(p.dir * k, k); g.rotate(goc); g.drawImage(H['rong-dot'], -22, -24); g.restore();
        if (i % 3 === 0) quang(g, ox + dx, dy, 42, '#ff7a30', .25);
      }
      const c = q[Math.min(q.length - 1, 5)] || [p.x - p.dir, p.y], goc = kep(Math.atan2(p.y - c[1], (p.x - c[0]) * p.dir), -.7, .7);
      g.save(); g.translate(x, y); g.scale(p.dir, 1); g.rotate(goc); g.drawImage(H['rong-dau'], (Math.floor(p.t * 8) % 2) * 92, 0, 92, 70, -34, -40, 92, 70); g.restore();
      return quang(g, x, y, 110, '#ff8a30', .4);
    }
    const m = BO_HINH.hieu_ung[p.loai.slice(3)];
    khung(g, H[p.loai], Math.floor(p.t * m.fps) % m.so_khung, m.khung[0], m.khung[1], p.dir > 0 ? x - m.tam[0] : x - m.khung[0] + m.tam[0], y - m.tam[1], p.dir < 0);
    quang(g, x, y, 54, p.chu.d.mau, .45);
  }
  function ve(g, cam, VW, thoiGian) {
    gio = thoiGian; const ox = VW / 2 - cam;
    Map_.sau(g, cam, VW, gio, kiep); Map_.dai(g, cam, VW, gio, kiep);
    veNV(g, A, ox, true); veNV(g, B, ox, true);
    for (const v of vung) veVung(g, v, ox);
    const p = canhTuyet ? kep(Math.min(canhTuyet.t / .15, (canhTuyet.dai - canhTuyet.t) / .12), 0, 1) : 0;
    const [f1, f2] = A.st === 'don' ? [B, A] : [A, B];
    if (canhTuyet) {
      const f = canhTuyet.f; veNV(g, kia(f), ox); g.globalAlpha = .8 * p; g.fillStyle = '#07030a'; g.fillRect(0, 0, VW, 300); g.globalAlpha = 1;
      const x = ox + f.x, y = SAN - 58, r = canhTuyet.t / canhTuyet.dai;
      g.globalCompositeOperation = 'lighter'; g.fillStyle = f.d.mau;
      for (let i = 0; i < 26; i++) { const a = i * 2.4, q = (1 - ((r * 1.7 + i * .137) % 1)) * 120 + 14; g.globalAlpha = .7 * p; g.fillRect(Math.round(x + Math.cos(a) * q), Math.round(y + Math.sin(a) * q * .8), 2, 2); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      quang(g, x, y, 120, f.d.mau, .55 * p); vongTron(g, x, SAN + 2, 50 * r + 14, 9 * r + 3, f.d.sang, 2); veNV(g, f, ox);
    } else { veNV(g, f1, ox); veNV(g, f2, ox); }
    for (const v of vung) if (v.tay && v.t > .3) {            // bàn tay khổng lồ từ trời
      const u = kep((v.t - .3) / (v.cho - .3), 0, 1), y = -210 + (SAN - 172 + 210 + 8) * u * u * u, x = ox + v.x;
      g.globalAlpha = kep(u * 3, 0, .94); khung(g, H['dai-thu-an'], Math.floor(gio * 10) % 4, 190, 200, x - 92, y, v.chu.dir < 0); g.globalAlpha = 1; quang(g, x, y + 120, 130, '#5fe0b0', .4);
    }
    for (const q of dan) veDan(g, q, ox);
    for (const e of fx) veFx(g, e, ox);
    for (const h of hat) { g.fillStyle = h.mau; g.fillRect(Math.round(ox + h.x), Math.round(h.y), h.c, h.c); }
    Map_.truoc(g, cam, VW, gio, A.x, B.x);
    for (const c of chu) { const e = Math.min(1, c.t / .12); viet(g, c.s, kep(ox + c.x, 30, VW - 30), c.y - 22 * (1 - (1 - c.t / .9) ** 3) - (1 - e) * 6, c.mau, { canh: .5, co: c.co, a: kep((.9 - c.t) * 4, 0, 1) }); }
    if (toi > 0) { g.globalAlpha = kep(toi * .5, 0, .5); g.fillStyle = ketThuc ? '#5a0a10' : '#fff0d0'; g.fillRect(0, 0, VW, 300); g.globalAlpha = 1; }
  }

  return {
    batDau(o) {
      A = taoNV(o.a, 0, -95, null); B = taoNV(o.b, 1, 95, { bac: o.bac }); if (o.xem) A.ai = { bac: o.bac }; tuXem = !!o.xem;
      tap = o.tap ? { kieu: 0 } : null; dan = []; vung = []; hat = []; chu = []; fx = []; viec = []; t = 0; dung = 0; cham = 1; chamT = 0; rung = 0; toi = 0; canhTuyet = null; kiep = 0; kiepT = 0; ketThuc = null; choDanh = true; thongBao = null; Map_.khoi();
    },
    tha() { choDanh = false; }, nhan, buoc, ve, noiChu, bui,
    // tiến theo thời gian thật, đã tính chậm lại khi có khoảnh khắc đẹp
    he(dt) { if (chamT > 0) { chamT -= dt; return cham; } return 1; },
    layRung() { const r = it.rung ? rung : 0; rung = rung > .3 ? rung * .86 : 0; return r; },
    get a() { return A; }, get b() { return B; }, get t() { return t; }, get tap() { return tap; }, get ketThuc() { return ketThuc; }, get canhTuyet() { return canhTuyet; }, get thongBao() { return thongBao; }, get kiep() { return kiepT > 0; }, get choDanh() { return choDanh; },
    BAC, GIO_KIEP, it, dungDuoc, denLuc, phaiNe,
    _: { get dan() { return dan; }, get vung() { return vung; }, dat, raDon, lam },
  };
})();
