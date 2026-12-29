// Một khu dựng từ hình vẽ bằng mã: nền, bóng, các vật xếp theo hàng trước sau; ban đêm nhân màu trời rồi thắp đèn.
// khu: { ten, duong, gioi: [x0, y0, x1, y1], batDau, loiRa, noi, cua, anhThem, nguoi: [[file, tên, x, y, khung?]] người, thú đứng trong khu, troi: màu trời cố định (trong hang, không theo ngày đêm), moThem(L, HINH), matNuoc(V, L), veVat(q, g, tg) -> true nếu tự vẽ }
window.taoCanh = khu => {
  const { vai, MAU_DEN, VUNG, QUANG, ng, anh, veNguoi, nhay, it } = Chung, HINH = {}, [sangC, sg] = vai(), [denC, dg] = vai(); // sangC: phần tự sáng; denC: bản đồ sáng nhỏ bằng 1/4
  const TRON = new Set(['cay', 'bui', 'truc', 'da', 'gieng', 'den-da', 'den-duong', 'co-phuon', 'co', 'bien', 'duoc', 'ho-lo']), LUA = [26, 40];
  const o = { ...khu, nguoiDung: khu.nguoi, nguoiGoc: khu.nguoi, gioiHan: khu.gioi }, [loiC, lg] = vai(120, 48), [lnC, ln] = vai(120, 48); let L, tgG = 0, ngap = 0; // ngap: phần chân đang bị lúa hoặc nước che
  const TAM = ['nen', 'bong', 'do', 'sang', ...(khu.anhThem || [])], duong = t => `${khu.duong}${t}.webp`;
  o.nap = async () => { await Promise.all(TAM.map(async t => { HINH[t] ||= await anh(duong(t)); })); if (o.L) { await catNho(); await o.doiGoc(); } };
  // Cắt ảnh nền và ảnh đồ vật thành mảnh nhỏ. Chrome chỉ giữ sẵn 64 MB ảnh cho một tấm vẽ; Thành và Kiếm tông cần 81 MB nên cứ vẽ vài món là phải dừng đẩy lệnh sang GPU (Kiếm tông 83 lần mỗi hình, Làng 6), máy mạnh cũng giật.
  // Nền: ô 512 vẽ lấn sang nhau 2 điểm cho khỏi hở đường nối. Đồ vật: tấm 1024, món đứng gần nhau nằm chung tấm. Đo bằng bo-ve/do_gpu.js.
  const OC = 512, CD = 1024, bmp = async (...a) => window.createImageBitmap ? createImageBitmap(...a) : (([im, x = 0, y = 0, w = im.width, h = im.height]) => { const [c, q] = vai(w, h); q.drawImage(im, x, y, w, h, 0, 0, w, h); return c; })(a);
  let O_ = [], NEN = null; const nghi = () => new Promise(r => setTimeout(r)); // nghỉ một nhịp giữa các mảnh cho màn chạy tiếp
  async function catNho() {
    if (NEN) return; const im = HINH.nen, dem = [], tam = [], cot = Math.ceil(L.w / OC); for (let y = 0; y < L.h; y += OC) for (let x = 0; x < L.w; x += OC) { dem.push(await bmp(im, x, y, Math.min(OC + 2, L.w - x), Math.min(OC + 2, L.h - y))); if (dem.length % 5 === 0) await nghi(); }
    const gan = new Map(); for (const v of L.vat) if (v.h >= 0 && !gan.has(v.h)) gan.set(v.h, Math.floor(v.y / 700) * 100 + Math.floor(v.x / 900)); // thứ tự theo chỗ đứng đầu tiên
    const ds = L.hinh.map((h, i) => [i, h[2], h[3], gan.get(i) ?? 1e6]).sort((a, b) => a[3] - b[3] || b[2] - a[2]), trang = [], cho = []; let t = null;
    for (const [i, w, h] of ds) { // xếp theo hàng; món cao hơn hàng thì mở hàng mới, hết chỗ thì mở tấm mới
      if (!t || t.x + w > CD) { if (t) { t.y += t.cao + 1; t.x = t.cao = 0; } } if (!t || t.y + h > CD) { t = { x: 0, y: 0, cao: 0, mon: [], w: CD, h: CD }; trang.push(t); }
      cho[i] = [trang.length - 1, t.x, t.y]; t.mon.push(i); t.x += w + 1; t.cao = Math.max(t.cao, h);
    }
    for (const t of trang) { const c = document.createElement('canvas'), q = (c.width = CD, c.height = Math.min(CD, t.y + t.cao), c.getContext('2d', { willReadFrequently: true })); for (const i of t.mon) { const h = L.hinh[i]; q.drawImage(HINH.do, h[0], h[1], h[2], h[3], cho[i][1], cho[i][2], h[2], h[3]); } if (window.createImageBitmap) { tam.push(await createImageBitmap(c)); c.width = c.height = 0; } else tam.push(c); await nghi(); }
    NEN = { o: dem, cot }; O_ = cho.map(([p, x, y]) => [tam[p], x, y]); O_.tam = tam; for (const k of ['nen', 'do']) { Chung.quen(duong(k)); HINH[k] = true; } // ảnh gốc hết việc thì trả bộ nhớ
  }
  function veNen(q, x, y, w, h) { for (let b = Math.max(0, Math.floor(y / OC)), e = Math.min(Math.ceil(L.h / OC), Math.ceil((y + h) / OC)); b < e; b++) for (let a = Math.max(0, Math.floor(x / OC)), f = Math.min(NEN.cot, Math.ceil((x + w) / OC)); a < f; a++) q.drawImage(NEN.o[b * NEN.cot + a], a * OC, b * OC); }
  o.tha = () => { traGoc(); hoiXa++; boXa(); Chung.quen(duong('xa')); for (const b of [...(NEN?.o || []), ...(O_.tam || [])]) b.close?.(); NEN = null; O_ = []; for (const t of TAM) { delete HINH[t]; Chung.quen(duong(t)); } }; // khu đi qua lâu rồi thì trả bộ nhớ (mỗi khu khoảng 60 đến 80 MB), quay lại thì nạp lại
  o.mo = async () => {
    [L] = await Promise.all([fetch(khu.duong + 'khu.json').then(r => r.json()), o.nap(), anh('ve/lua.webp').then(i => { HINH.lua = i; })]); o.L = L;
    for (const q of L.vat) { const h = L.hinh[q.h]; q.rong = h[2]; q.cao = h[3]; q.mo = 1; q.lon = h[3] > 120 && !['co', 'duoc', 'su-tu'].includes(q.t); if (q.dong) Object.assign(q, { x0: q.x, y0: q.y, cho: Math.random() * 3 }); }
    L.ga = L.vat.filter(q => q.dong === 'ga'); L.va = L.vat.flatMap(q => (q.va || []).map(v => [...v, TRON.has(q.t)])); L.khoi = L.vat.find(q => q.khoi)?.khoi[0]; xepDen(); L.goc = khu.thu && L.vat.slice();
    L.nhom = []; for (const q of L.vat) if (q.n >= 0) (L.nhom[q.n] ||= { mo: 1, cao: 0, manh: [] }).manh.push(q); for (const n of L.nhom) n.cao = Math.max(...n.manh.map(q => q.cao)); // nhà góc chéo cắt thành nhiều dải, mờ cùng nhau
    await o.xepNguoi(o.nguoiDung);
    await khu.moThem?.(L, HINH); await catNho(); await o.doiGoc();
  };
  const xepDen = () => { L.den = L.vat.flatMap(q => (q.den || []).map((d, i) => [...d, !!q.lua, q.x + i * 2.1, d[2] < 120])); for (const [x, y, r, a, mau] of L.denMau || []) L.den.push([x, y, r, a, false, x * .7, true, MAU_DEN[mau]]); };
  // Bản thử góc nhìn (Cài đặt, Góc nhìn: Thử mới). Khu có 'thu' thì có thêm tấm ve/<khu>/thu.webp vẽ lại vài món thấp xuống, lộ mặt trên. Chỉ đổi hình, bóng, đèn;
  // chỗ chặn chân và thứ tự trước sau vẫn của khu.json. Đổi qua lại ngay trong lúc chơi. Hình do <khu>/ma-ve/gieng_moi.py vẽ, mảnh toàn cảnh do bo-ve/chup_xa_thu.js chụp.
  let thu = null, luotGoc = 0; const kieuGoc = () => window.CaiDat?.lay('goc') === 'moi';
  const vaAnh = async (im, mieng, [a, b, w, h], x, y) => { const [c, q] = vai(im.width, im.height); q.drawImage(im, 0, 0); q.clearRect(x, y, w, h); q.drawImage(mieng, a, b, w, h, x, y, w, h); return bmp(c); };
  function doiMon(moi) { // đổi hình các món tại chỗ, L.vat vẫn là những món cũ
    thu.moi = moi; const ds = []; for (const m of thu.mon) { const q = L.goc[m.i], [k, d] = [moi ? m.moi : m.cu, L.hinh[moi ? m.moi.h : m.cu.h]]; Object.assign(q, k); q.rong = d[2]; q.cao = d[3]; ds.push(q); } for (const n of L.nhom) if (n) n.cao = Math.max(...n.manh.map(q => q.cao)); xepDen(); window.VatLy?.doiHinh(ds, L.monVL || []);
  }
  function traGoc() { luotGoc++; if (!thu) return; if (thu.moi) doiMon(false); L.hinh.length = thu.dau; thu.im.close?.(); if (thu.bongMoi) HINH.bong?.close?.(); thu = null; }
  o.doiGoc = async () => {
    if (!khu.thu || !NEN) return; const moi = kieuGoc(); if (moi === !!thu?.moi) { luotGoc++; return; } const l = ++luotGoc;
    try {
      if (!thu) { const [D, im] = await Promise.all([fetch(duong('thu').replace('.webp', '.json')).then(r => r.json()), anh(duong('thu')).then(i => bmp(i))]); Chung.quen(duong('thu')); if (l !== luotGoc) return im.close?.();
        const dau = L.hinh.length; for (const m of D.mon) { const q = L.goc[m.i], s = m.s; m.cu = { h: q.h, x: q.x, y: q.y, den: q.den }; m.moi = { h: L.hinh.length, x: m.x, y: m.y, den: m.den }; O_[L.hinh.length] = [im, m.h[0], m.h[1]]; L.hinh.push([...m.h, ...(s || [])]); L.hinh.at(-1).tam = im; } thu = { ...D, im, dau, moi: false }; }
      const b = await vaAnh(HINH.bong, thu.im, thu.bong[moi ? 'moi' : 'cu'], thu.bong.x, thu.bong.y); if (l !== luotGoc) return b.close?.();
      if (thu.bongMoi) HINH.bong.close?.(); else Chung.quen(duong('bong')); HINH.bong = b; thu.bongMoi = true; doiMon(moi); if (xaC) await o.napXa();
    } catch (e) { console.warn('chưa đổi được góc nhìn', e); }
  };
  // người, thú đứng yên trong khu: dải khung thở; co = [rộng, cao, chân x, chân y] của một khung. Truyện gọi lại lúc đổi cảnh để thay người (ds cùng dạng khu.nguoi).
  let luotXep = 0;
  o.xepNguoi = async ds => {
    const l = ++luotXep, them = await Promise.all((ds || []).map(async ([ma, , X, Y, co]) => {
      const [fw, fh, ox, oy] = co || [208, 176, 104, 144], b = co ? 2.4 : 1, im = await anh(`nguoi/npc/${window.NGUOI_TRUYEN?.[ma]?.hinh || ma}.webp`), n = im.width / fw, p = Math.abs(Math.sin(X * 12.9898)) * 6;
      return [Object.assign([X, Y - 4, 12 * (co ? 4 : 1), 5 * (co ? 3 : 1), !!co], { npc: true }), { t: 'npc', x: X - ox, y: Y - oy, c: Y, rong: fw, cao: fh, mo: 1, tuVe(q, tg) { q.save(); q.fillStyle = 'rgba(40,34,58,.34)'; q.beginPath(); q.ellipse(X - 3, Y, 24 * b, 8 * b, 0, 0, 7); q.fill(); q.drawImage(im, Math.floor(Chung.it ? 0 : tg * 5 + p) % n * fw, 0, fw, fh, X - ox, Y - oy, fw, fh); q.restore(); } }];
    })); if (l !== luotXep) return; // có lần xếp mới hơn thì bỏ lần này
    L.va = L.va.filter(v => !v.npc).concat(them.map(t => t[0])); L.vat = L.vat.filter(q => q.t !== 'npc').concat(them.map(t => t[1])); o.nguoiDung = ds || [];
  };
  const O = (x, y) => L.o?.[Math.floor(y / 8)]?.[Math.floor(x / 8)] || '.'; // ô 8x8: # chặn, x lúa non, v lúa chín, n ruộng nước
  o.cham = (x, y) => ({ x: .85, v: .7, n: .65 })[O(x, y)] || 1;
  // goc: tính cả đồ đang vỡ (đường tự đi, lối của dân cư nhớ lại kết quả nên phải theo lúc đồ còn nguyên)
  const dac = (x, y, goc) => O(x, y) === '#' && (goc || L.conChan?.get(Math.floor(y / 8) * L.o[0].length + Math.floor(x / 8)) !== 0);
  o.veMon = (q, i, cat, ...d) => { const h = L.hinh[i], [t, x, y] = O_[i]; q.drawImage(t, x, y, h[2], h[3] * cat, ...d); }; o.veNen = (...a) => veNen(...a); o.chanGoc = (x, y) => o.chan(x, y, true);
  // vật chặn chia theo ô 64 điểm: dò đường cho người qua đường hỏi hàng nghìn chỗ, hỏi cả khu từng chỗ thì đứng màn nửa giây
  let vaCu = null, oVa = new Map(); const RONG = [];
  function vaGan(x, y) {
    if (vaCu !== L.va) { vaCu = L.va; oVa = new Map(); for (const v of L.va) for (let b = Math.floor((v[1] - v[3] - 6) / 64), e = Math.floor((v[1] + v[3] + 6) / 64); b <= e; b++) for (let a = Math.floor((v[0] - v[2] - 13) / 64), f = Math.floor((v[0] + v[2] + 13) / 64); a <= f; a++) { const k = b * 1000 + a; oVa.has(k) ? oVa.get(k).push(v) : oVa.set(k, [v]); } }
    return oVa.get(Math.floor(y / 64) * 1000 + Math.floor(x / 64)) || RONG;
  }
  o.chan = (x, y, goc = false) => vaGan(x, y).some(v => { if (v.vo && !goc) return false; const [a, b, c, d, tron] = v; return tron ? ((x - a) / (c + 13)) ** 2 + ((y - b) / (d + 6)) ** 2 < 1 : Math.abs(x - a) < c + 13 && Math.abs(y - b) < d + 6; }) || x < khu.gioi[0] || y < khu.gioi[1] || x > khu.gioi[2] || y > khu.gioi[3] || dac(x - 9, y, goc) || dac(x + 9, y, goc);
  function buocGa(q, dt, dem) { // gà đi loanh quanh, đêm đứng yên
    q.cho -= dt; if (q.cho < 0) { if (q.di || dem > .7) { q.di = null; q.cho = 1 + Math.random() * 3; } else { const a = Math.random() * 6.28; q.di = [q.x0 + Math.cos(a) * 46, q.y0 + Math.sin(a) * 18]; q.cho = 2.5; } }
    q.nhay = 0; if (!q.di) return; const dx = q.di[0] - q.x, dy = q.di[1] - q.y, d = Math.hypot(dx, dy); if (d < 2) { q.di = null; return; }
    q.x += dx / d * 26 * dt; q.y += dy / d * 26 * dt; q.c = q.y + q.cao; q.lat = dx < 0; q.nhay = Math.abs(Math.sin(tgG * 11 + q.x0)) * 3;
  }
  const LUN = { x: 15, v: 30, n: 9 };
  o.buoc = dt => { tgG += dt; khu.buoc?.(dt, L); ngap += (LUN[O(ng.x, ng.y)] - ngap || -ngap) * Math.min(1, dt * 12); const dem = (khu.troi || Buoi.troi(Buoi.h)).den; for (const q of L.ga) buocGa(q, dt, dem); Chung.buocKhoi(dt, L.khoi); };
  function veHinh(q, i, x, y, lat) { const h = L.hinh[i], [t, tx, ty] = O_[i]; if (lat) { q.save(); q.translate(x + h[2], y); q.scale(-1, 1); q.drawImage(t, tx, ty, h[2], h[3], 0, 0, h[2], h[3]); q.restore(); } else q.drawImage(t, tx, ty, h[2], h[3], x, y, h[2], h[3]); }
  function cheChan(g, tg, X = ng.x, y0 = ng.y, w = 64, lun = ngap, chay = ng.chay) { // lội ruộng: vẽ lại một mảnh nền lên chân, mép trên lởm chởm như ngọn lúa
    if (lun < 2) return; const ngap = lun, x = Math.round(X) - w / 2, y = Math.round(y0), uot = O(X, y0) === 'n';
    lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, 120, 48); lg.fillStyle = '#000';
    for (let i = 0; i < w; i++) { const k = Math.floor((x + i) / 3), c = uot ? ngap : ngap * (.62 + .38 * Math.abs(Math.sin(k * 12.9898) * 43758.5 % 1)); lg.fillRect(i, Math.round(40 - c), 1, Math.ceil(c) + 5); }
    ln.setTransform(1, 0, 0, 1, 0, 0); ln.clearRect(0, 0, 120, 48); ln.setTransform(1, 0, 0, 1, -x, 40 - y); veNen(ln, x, y - 40, w, 48); lg.globalCompositeOperation = 'source-in'; lg.drawImage(lnC, 0, 0); g.drawImage(loiC, 0, 0, w, 48, x, y - 40, w, 48);
    if (uot) { g.strokeStyle = '#c9eeea'; for (const k of [0, 1]) { const p = (tg * (chay ? 1.6 : .5) + k * .5) % 1; g.globalAlpha = (1 - p) * .8; g.beginPath(); g.ellipse(X, y - ngap + 1, w * .22 + p * 20, 4 + p * 6, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  }
  // Tấm toàn cảnh cỡ nửa: nền, bóng, nhà, cây vẽ sẵn thành ảnh ve/<khu>/xa.webp. Xem cả khu mà vẽ từng món thì điện thoại chỉ được 3 đến 5 hình mỗi giây (clip Khang gửi 28/12/2026).
  // Trước đây vẽ lúc vào khu, làm màn đứng 1 đến 2 giây mỗi lần đổi khu. Vẽ lại khu nào thì chạy node bo-ve/chup_xa.js <khu> (gọi o.dungXa ở dưới).
  let xaC = null, hoiXa = 0, xaVa = false; const boXa = () => { if (xaVa) xaC?.close?.(); xaC = null; xaVa = false; }; // xaVa: tấm đã vá theo góc nhìn thử, là bản riêng của khu
  o.napXa = async () => { const l = ++hoiXa, i = await anh(duong('xa')).catch(() => null); if (l !== hoiXa) return; if (!i || !thu?.moi) { boXa(); xaC = i; return; } const m = await anh(duong('thu-xa')).catch(() => null), v = thu.xa, x = m && await vaAnh(i, m, [0, 0, v[2], v[3]], v[0], v[1]); if (l === hoiXa) { boXa(); xaC = x || i; if (x) { xaVa = true; Chung.quen(duong('xa')); Chung.quen(duong('thu-xa')); } } else x?.close?.(); };
  o.dungXa = () => { // vẽ từng ô cỡ thật rồi mới thu nhỏ, để các dải của một căn nhà không hở đường nối
    const C = 1024, [oC, q] = vai(C, C), [c, x] = vai(Math.ceil(L.w / 2), Math.ceil(L.h / 2)), tb = HINH.bong.width / L.w, vat = L.vat.filter(v => !v.tuVe && !v.dong).sort((a, b) => a.c - b.c); x.imageSmoothingQuality = 'medium';
    for (let Y = 0; Y < L.h; Y += C) for (let X = 0; X < L.w; X += C) {
      const w = Math.min(C, L.w - X), h = Math.min(C, L.h - Y); q.setTransform(1, 0, 0, 1, -X, -Y); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; veNen(q, X, Y, w, h); q.globalCompositeOperation = 'multiply'; q.globalAlpha = .85; q.drawImage(HINH.bong, X * tb, Y * tb, w * tb, h * tb, X, Y, w, h); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
      for (const v of vat) if (v.x < X + w && v.x + v.rong > X && v.y < Y + h && v.y + v.cao > Y && !khu.veVat?.(v, q, 0, HINH)) veHinh(q, v.h, Math.round(v.x), Math.round(v.y), v.lat);
      x.drawImage(oC, 0, 0, w, h, X / 2, Y / 2, w / 2, h / 2);
    }
    return c;
  };
  o.ve = ({ g, VW, VH, z, cx, cy, W, H, tg, toan, dt }) => {
    if (sangC.width !== VW || sangC.height !== VH) { sangC.width = VW; sangC.height = VH; denC.width = Math.ceil(VW / 4) + 1; denC.height = Math.ceil(VH / 4) + 1; }
    const T = khu.troi || Buoi.troi(Buoi.h), dat = q => q.setTransform(z, 0, 0, z, -cx * z, -cy * z), trong = (x, y, r) => x + r > cx && x - r < cx + W && y + r > cy && y - r < cy + H;
    g.imageSmoothingEnabled = sg.imageSmoothingEnabled = z !== 1; dat(g); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const tren = window.BayCao?.tren, xa = xaC && (toan || z < .95 && !(window.Bay?.leo > 1)); // xa: dùng tấm toàn cảnh, chỉ vẽ thêm người, thú và đèn
    if (xa) g.drawImage(xaC, cx / 2, cy / 2, W / 2, H / 2, cx, cy, W, H); else veNen(g, cx, cy, W, H); g.globalCompositeOperation = 'multiply'; g.globalAlpha = T.bong; const tb = HINH.bong.width / L.w; if (!xa && tb > .01) g.drawImage(HINH.bong, cx * tb, cy * tb, W * tb, H * tb, cx, cy, W, H); if (tren) { /* bay trên mái nhà, ngọn cây: bóng và người vẽ sau cùng */ } else if (window.Bay && Bay.pha !== 'dat') { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; Bay.veDat(g); } else if (ngap < 4) Chung.bong(g); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; khu.matNuoc?.({ g, tg, trong, cy, H }, L); window.VatLy?.veDat(g, trong); window.Chieu?.veDat(g);
    const thap = T.den > .02; if (thap) { sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, VW, VH); dat(sg); }
    const thay = L.vat.filter(q => xa && !(q.tuVe || q.dong || q.lua || L.hinh[q.h].length > 4) ? false : q.vl?.tt || q.x < cx + W && q.x + q.rong > cx && q.y < cy + H && q.y + q.cao > cy).concat(window.Chieu?.vatDung() || [], window.DanCu?.vat(trong) || [], window.Truyen?.vat() || [], window.Chay?.vat(trong) || [], window.HinhHe?.vat(trong) || []).sort((a, b) => a.c - b.c), oSang = []; let daVe = false; // oSang: khung các phần tự sáng đã vẽ, để vật đứng trước che lại
    const che = (x, y, w, h, veLai) => { if (thap && oSang.some(s => x < s[0] + s[2] && x + w > s[0] && y < s[1] + s[3] && y + h > s[1])) { sg.globalCompositeOperation = 'destination-out'; veLai(sg); sg.globalCompositeOperation = 'source-over'; } };
    for (const n of L.nhom) { const khuat = !toan && !tren && n.cao > 150 && n.manh.some(q => q.x < ng.x + 14 && q.x + q.rong > ng.x - 14 && q.c > ng.y && ng.y - 70 > q.y && ng.y - 30 < q.y + q.cao); n.mo += ((khuat ? 0 : 1) - n.mo) * Math.min(1, dt * 10); if (n.mo < .02) n.mo = 0; for (const q of n.manh) q.mo = n.mo; }
    const veBay = q => window.Bay ? Bay.veNguoi(q, () => veNguoi(q)) : veNguoi(q), nguoi = () => { daVe = true; veBay(g); if (!ng.bay) cheChan(g, tg); { const len = window.Bay?.cao || 0; che(ng.x - 80, ng.y - 175 - len, 160, 190 + len, veBay); } };
    for (const q of thay) {
      if (!daVe && !tren && q.c > ng.y) nguoi();
      const khuat = !tren && q.n === undefined && q.lon && q.c > ng.y && ng.x > q.x + q.rong * .1 && ng.x < q.x + q.rong * .9 && ng.y - 70 > q.y && ng.y - 40 < q.y + q.cao * (q.t === 'cay' ? .72 : .9); if (q.n === undefined) { q.mo += ((khuat && !toan ? 0 : 1) - q.mo) * Math.min(1, dt * 10); if (q.mo < .02) q.mo = 0; } if (!q.mo && !q.tuVe) continue; // vật che người thì tắt hẳn (Khang chốt 28/12/2026)
     
      if (q.tuVe) { q.tuVe(g, tg); if (q.loi) cheChan(g, tg, q.loi[0], q.loi[1], Math.min(120, q.loi[2]), LUN[O(q.loi[0], q.loi[1])] || 0, q.loi[3]); if (q.sang) { if (thap) { q.tuVe(sg, tg); if (q.oSang) oSang.push([q.x, q.y, q.rong, q.cao]); } } else if (q.rong) che(q.x, q.y, q.rong, q.cao, c => q.tuVe(c, tg)); continue; }
      const x = Math.round(q.x), y = Math.round(q.y - (q.nhay || 0)); g.globalAlpha = q.mo; const thuong = c => veHinh(c, q.h, x, y, q.lat), veQ = c => q.vl ? VatLy.veVat(q, c, thuong) : thuong(c); if (xa && !q.dong) { /* đã có trong tấm toàn cảnh */ } else if (!khu.veVat?.(q, g, tg, HINH)) veQ(g); g.globalAlpha = 1; if (!xa) che(q.x, q.y, q.rong, q.cao, c => { c.globalAlpha = q.mo; veQ(c); c.globalAlpha = 1; });
      const s = L.hinh[q.h]; if (thap && s.length > 4) { sg.globalAlpha = q.mo; sg.drawImage(s.tam || HINH.sang, s[4], s[5], s[6], s[7], x + s[8], y + s[9], s[6], s[7]); sg.globalAlpha = 1; oSang.push([x + s[8], y + s[9], s[6], s[7]]); }
      if (q.lua && T.den > .25) { const i = Math.floor(tg * 10 + q.x) % 8, b = [q.lua[0] - 13, q.lua[1] - 34, ...LUA]; for (const c of [g, sg]) c.drawImage(HINH.lua, i * 26, 0, ...LUA, ...b); oSang.push(b); }
    }
    if (!daVe) { if (tren) Bay.veDat(g); nguoi(); } Chung.veKhoi(g); Chung.veSuong(g, T.suong, L, tg);
    const toi = T.mau.some(v => v < .998) || window.Chieu?.BC?.toi() > 0 || window.Bay?.toi > 0; // tuyệt kỹ làm tối trời cả lúc giữa ngày; giữa ngày trời trắng, nhân vào không đổi gì nên bỏ cả lớp phủ cho nhẹ máy
    if (toi) {
      dg.setTransform(1, 0, 0, 1, 0, 0); dg.globalCompositeOperation = 'source-over'; dg.globalAlpha = 1; dg.fillStyle = `rgb(${T.mau.map(v => Math.round(v * 255))})`; dg.fillRect(0, 0, denC.width, denC.height); // bản đồ sáng: màu trời cộng các vũng đèn
      if (thap) { dg.setTransform(z / 4, 0, 0, z / 4, -cx * z / 4, -cy * z / 4); dg.globalCompositeOperation = 'lighter'; for (const [x, y, r, a, lua, p, , mau] of L.den) if (trong(x, y, r)) { dg.globalAlpha = Math.min(1, T.den * a * nhay(tg, lua, p)); dg.drawImage(mau || VUNG, x - r, y + 26 - r * .72, r * 2, r * 1.44); } }
      window.Chieu?.veDen(dg, z, cx, cy);
      if (window.Bay?.toi > 0) { dg.setTransform(1, 0, 0, 1, 0, 0); dg.globalCompositeOperation = 'source-over'; dg.globalAlpha = Bay.toi; dg.fillStyle = '#0a1028'; dg.fillRect(0, 0, denC.width, denC.height); dg.globalAlpha = 1; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'multiply'; g.drawImage(denC, 0, 0, denC.width * 4, denC.height * 4);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (T.nang.some(v => v >= 1)) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${T.nang.map(Math.round)})`; g.fillRect(0, 0, VW, VH); } g.globalCompositeOperation = 'source-over';
    if (thap) { g.globalAlpha = T.den; g.drawImage(sangC, 0, 0); dat(g); g.globalCompositeOperation = 'lighter'; for (const [x, y, , a, , , nho] of L.den) if (!nho && trong(x, y, 60)) { g.globalAlpha = T.den * a * .34; g.drawImage(QUANG, x - 46, y - 46, 92, 92); } if (khu.troi) { // quầng màu lớn trong hang: cộng ở tấm nhỏ bằng 1/4 rồi mới đưa lên màn, đỡ phải tô đi tô lại cả màn
        dg.setTransform(1, 0, 0, 1, 0, 0); dg.globalCompositeOperation = 'source-over'; dg.globalAlpha = 1; dg.fillStyle = '#000'; dg.fillRect(0, 0, denC.width, denC.height); dg.setTransform(z / 4, 0, 0, z / 4, -cx * z / 4, -cy * z / 4); dg.globalCompositeOperation = 'lighter'; let co = 0;
        for (const [x, y, r, a, , p, , mau] of L.den) if (mau && trong(x, y, r)) { co = 1; dg.globalAlpha = a * .24 * (it ? 1 : .88 + .12 * Math.sin(tg * 1.3 + p)); dg.drawImage(mau, x - r * .6, y - r * .45, r * 1.2, r * .9); }
        if (co) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(denC, 0, 0, denC.width * 4, denC.height * 4); dat(g); }
      } if (!khu.troi) Chung.veDom(g, T.den, L, tg, trong); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = z !== 1; dat(g); khu.veSang?.({ g, tg, trong }, L); window.Chieu?.veSang(g); window.Bay?.veSang(g); if (!toan) { window.DanCu?.veSang(g, trong); window.Truyen?.veTren(g, tg); }
    const quen = !toan && (o.nguoiDung || []).filter(q => q[4] || !window.NutMap).map(q => [Math.hypot(q[2] - ng.x, (q[3] - ng.y) * 1.6), q]).sort((a, b) => a[0] - b[0])[0]; // lại gần thì hiện tên; tên người thì nút nói chuyện đã ghi
    const gan = quen?.[1]?.[4] ? 220 : 120; if (quen?.[0] < gan) { const [, [, ten, X, y0, co]] = quen, Y = y0 - (co ? 70 : 0); g.globalAlpha = Math.min(1, (gan - quen[0]) / 30); g.font = '26px VT323, monospace'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#131c33'; g.strokeText(ten, Math.round(X), Math.round(Y - 116)); g.fillStyle = '#ffe9b0'; g.fillText(ten, Math.round(X), Math.round(Y - 116)); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  };
  return o;
};
