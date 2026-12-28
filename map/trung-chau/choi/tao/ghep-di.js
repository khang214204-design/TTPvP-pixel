// Ghép nhân vật người chơi tự tạo thành dải khung hình đứng, đi, chạy ba hướng, dùng ngay trên map.
//   const D = await taoDi('di/')            thư mục chứa các file của xuat_di.py; nhận cả hàm (tên) => Promise<JSON>
//   const c = await D.tam(n)                n là lựa chọn của màn Tạo nhân vật (sau G.sua); c là một canvas
// Tấm 8 cột, 9 hàng, khung 208x176, chân ở (104, 144): đứng 6 khung, đi 8, chạy 8; mỗi dáng ba hàng xuống, ngang (nhìn phải,
// lật để đi trái), lên. Đúng cách xếp của tấm áo trong trang đi thử trên map, nên thay thẳng vào chỗ đó được.
//   const h = await D.tamDanh(n)           chỉ cho áo Kiếm tông, Đan tông, Nho môn, Đạo môn (D.DANH.has(n.ao)); h là { xuong, ngang, len, trai }
// Mỗi canvas 10 cột, 11 hàng, đúng cách xếp của chieu/nguoi/<phái>-<hướng>.webp; trai đã quay trái sẵn, vũ khí vẫn ở tay phải.
//   const m = await D.tamMuot(n)           ba nhát đánh thường mượt (chieu/ma-ve/danh_muot.py ... tao); m là { anh, o: { hướng: [[x, y, rộng, cao, lệch x, lệch y], ...] } }
// Mọi hình cắt sát người rồi xếp chung một canvas cho nhẹ; lệch tính từ góc khung 208x176.
//   const b = await D.tamBay(n)            tư thế gọi vật bay, nhảy lên, đứng bay, đáp đất: tấm 8 cột, 6 hàng; D.CHO_BAY cho biết
// { hướng: { dáng: [hàng, cột, số khung] } }. Chỉ cần nạp khi người chơi đã lên Trúc Cơ. phi-hanh.js dùng tấm này.
async function taoDi(nguon) {
  const tai = typeof nguon === 'function' ? nguon : ten => fetch(`${nguon}${ten}.json`).then(r => { if (!r.ok) throw new Error(`Thiếu file ${ten}`); return r.json(); });
  const C = await tai('chung'), [W, H] = C.khung_hinh, nho = new Map(), DANG = ['dung', 'di', 'chay'], HUONG = ['xuong', 'ngang', 'len'], DANH = new Set(['kiem-tong', 'dan-tong', 'nho-mon', 'dao-mon', 'tho-ngan']);

  async function mo(ten) { // mỗi file: nhiều lớp xếp chung một tấm, mỗi điểm là số thứ tự màu
    const j = await tai(ten), nhi = Uint8Array.from(atob(j.diem), c => c.charCodeAt(0));
    const tho = new Uint8Array(await new Response(new Blob([nhi]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
    if (!j.hai) return { ...j, diem: tho };
    const nua = tho.length / 2, diem = new Uint16Array(nua);
    for (let i = 0; i < nua; i++) diem[i] = tho[i] | tho[nua + i] << 8;
    return { ...j, diem };
  }
  const lay = ten => { // nhớ file đã mở, lỗi thì lần sau thử lại
    if (!nho.has(ten)) nho.set(ten, mo(ten).catch(e => { nho.delete(ten); throw e; }));
    return nho.get(ten);
  };

  // ---- màu, cùng cách với ghep.js
  const so = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mau32 = h => { const [r, g, b] = so(h); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };
  const doiSang = (h, d) => '#' + so(h).map((c, i) => Math.max(0, Math.min(255, Math.round(d < 0 ? c * (1 + d) + [0, 0, 6][i] : c + (255 - c) * d))).toString(16).padStart(2, '0')).join('');
  const dai5 = (h, cac) => cac.map(d => doiSang(h, d));
  const daiDa = v => C.da[v] || dai5(v, [-.34, -.16, 0, .4, -.56]);
  const daiToc = v => C.toc[v] || dai5(v, [-.55, -.34, 0, .22, .45]);
  const VIEN = mau32(C.vien);

  function bangMau(n, toc, sg) {
    const da = daiDa(n.da), doi = { [C.dau_mat]: n.trong, [C.dau_may]: sg ? doiSang(toc[1], -.2) : toc[0] };
    C.dau_da.forEach((c, i) => { doi[c] = da[i]; });
    C.dau_toc.forEach((c, i) => { doi[c] = toc[i]; });
    return (tam, nhat) => tam.mau.map(c => mau32(doi[c] || (nhat && c === C.vien ? '#5b5058' : c)));
  }

  // Các lớp phải vẽ cho một hướng, từ dưới lên. [tấm, tên, có bay theo tóc, viền nhạt, hạ thấp]; tên là hàm thì đổi theo khung
  // danh: hướng trong file đòn đánh (xuong, ngang, len, trai); khi đó đuôi, cánh mượn khung của dáng đứng rồi nghiêng theo người
  function xepLop(n, huong, dau, ao, duoi, sg, danh) {
    const L = [], che = n.dau.includes('khan-che'), mai = C.khong_mai.includes(n.toc) ? '' : n.mai, dd = n.dac_diem, rau = n.gioi === 'nam' && n.tuoi !== 'thieu' && !che ? n.rau : '';
    const than = lop => L.push([ao, k => `${danh || huong}/${k}/${lop}`]), sau = lop => duoi && L.push([duoi, (k, _, i) => `${huong}/${danh ? 'dung' + Math.floor(i) % 6 : k}/${lop}`]);
    const toc = ten => L.push([dau, ten, true, true]), mat = ten => L.push([dau, ten]);
    const maiChe = mai === 'ngang' || mai === 'roi', ngoai = ['bang-tran', 'khan-che'], trong = n.dau.filter(k => !ngoai.includes(k));
    const mieng = `mieng${n.mat === 'dai' ? 1 : 0}-${n.mieng}`, mk = nham => 'mk-' + (nham ? 'nhay' : n.mat_kieu);
    const ha = dd.startsWith('tram-') && !['nua-bui', 'bui-cao', 'can-ben'].includes(n.toc) ? 8 : 0;
    if (huong === 'xuong') {
      if (danh) than('s'); // tay đưa ra sau lưng
      sau(0); toc('t-sau-' + n.toc); than(0);
      mat('t-mat-' + n.mat); mat((_, nham) => 't-' + mk(nham));
      if (!maiChe) mat('t-may-' + n.may);
      mat('t-' + mieng); mat('t-dau-' + n.trang_diem);
      if (rau) toc('t-rau-' + rau);
      trong.forEach(k => mat('t-dau-' + k));
      toc(`t-dinh${sg}-${n.toc}`);
      if (mai) toc(`t-mai${sg}-${mai}`);
      toc(`t-bui${sg}-${n.toc}`);
      n.dau.filter(k => ngoai.includes(k)).forEach(k => mat('t-dau-' + k));
      L.push([dau, 't-dd-' + dd, false, false, ha]);
      than(1);
    } else if (huong === 'len') {
      const truoc = /^(sung-|tai-|mot-)/.test(dd); // tai, sừng mọc phía trước nên tóc sau đầu che chân
      than(0); sau(0);
      if (truoc) mat('l-dd-' + dd);
      toc(`l-toc${sg}-${n.toc}`);
      n.dau.filter(k => ngoai.includes(k)).forEach(k => mat('l-dau-' + k));
      if (!truoc) L.push([dau, 'l-dd-' + dd, false, false, ha]);
    } else {
      const canh = n.sau_nguoi === 'canh-vu';
      if (canh) sau(0); else toc(`n-sau${sg}-${n.toc}`);
      if (!canh) sau(0);
      than(0);
      if (canh) { sau(1); toc(`n-sau${sg}-${n.toc}`); }
      toc(`n-nguc${sg}-${n.toc}`);
      mat('n-mat-' + n.mat); mat((_, nham) => 'n-' + mk(nham));
      if (!maiChe) mat('n-may-' + n.may);
      mat('n-' + mieng); mat('n-dau-' + n.trang_diem);
      trong.forEach(k => mat('n-dau-' + k));
      if (rau) toc('n-rau-' + rau);
      mat('n-ddx-' + dd);
      toc(`n-toc${sg}-${n.toc}-${mai}`);
      n.dau.filter(k => ngoai.includes(k)).forEach(k => mat('n-dau-' + k));
      L.push([dau, 'n-dd-' + dd, false, false, ha]);
      than(1);
    }
    return L;
  }

  const tamDau = new Uint32Array(W * H);
  function xoay(ra, tu, [deg, dx, dy], [px, py]) { // nghiêng tấm tu quanh (px, py) rồi đặt lên ra, mỗi điểm lấy đúng một điểm cũ nên nét không nhoè
    const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) {
      const u = x + .5 - px - dx, v = y + .5 - py - dy, a = Math.floor(px + u * c + v * s), b = Math.floor(py - u * s + v * c);
      if (a >= 0 && b >= 0 && a < W && b < H) { const m = tu[b * W + a]; if (m) ra[o] = m; }
    }
  }
  // f: nhún, chồm, tóc bay, nhắm mắt; đòn đánh có thêm độ nghiêng, dời ngang, dời dọc của cả người quanh điểm tam
  function ve(ra, L, khung, i, f, ao, duoi, [yDau, kDau], tam) {
    ra.fill(0);
    const [bob0, lean, sway, nham, ...xf] = f, bob = Math.round(bob0), dx0 = Math.round(lean), nghieng = xf.some(v => v);
    if (nghieng) xf[2] += bob0 - bob; // phần lẻ dồn vào lúc nghiêng cho đầu khít cổ
    let dich = ra;
    const xong = () => { if (dich !== ra) { xoay(ra, tamDau, xf, tam); dich = ra; } };
    for (const [t, ten, bay, nhat, ha = 0] of L) {
      const v = t.lop[typeof ten === 'function' ? ten(khung, nham, i) : ten];
      if (!v) continue;
      const [x, y, w, h, dx, dy] = v, bang = nhat ? t.nhat : t.thuong, daudi = t !== ao && t !== duoi, theo = tam && t === duoi;
      if (nghieng && t !== ao) { if (dich === ra) { tamDau.fill(0); dich = tamDau; } } else xong(); // thân cầm vũ khí đã vẽ nghiêng sẵn, đầu và đuôi thì chưa
      const oy = dy + (daudi ? bob + ha : theo ? bob : 0);
      for (let j = 0; j < h; j++) {
        const yy = oy + j;
        if (yy < 0 || yy >= H) continue;
        // đuôi tóc bay: càng xa đỉnh đầu càng lệch nhiều
        const lech = daudi ? bay ? Math.round(lean - sway * kDau * Math.max(0, Math.min(1, (dy + j - yDau) / (24 * kDau)))) : dx0 : theo ? Math.round(lean * .4) : 0;
        for (let k = 0, a = (y + j) * t.rong + x, o = yy * W + dx + lech; k < w; k++) {
          const c = t.diem[a + k];
          if (c) dich[o + k] = bang[c - 1];
        }
      }
    }
    xong();
  }
  function vien(ra, co) {
    co.set(ra);
    for (let y = 1; y < H - 1; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) if (!co[i] && (co[i - 1] || co[i + 1] || co[i - W] || co[i + W])) ra[i] = VIEN;
  }
  // Quỷ tộc: người hơi trong, quầng sáng lam, chân tan thành khói (như ghep.js)
  const KHOI = [[-15, -3, 9, 3.4], [14, -4, 10, 3.6], [-3, -1, 12, 3], [-20, -9, 4, 2.4], [21, -11, 4, 2.6], [5, -8, 9, 3], [-9, -9, 7, 2.6]];
  function hoaQuy(ra, t) {
    const [cx, cy] = C.chan, dat = (i, a) => { ra[i] = (0xffe9b4 | Math.round(a) << 24) >>> 0; };
    let vong = [];
    for (let y = 0, i = 0; y < H; y++) {
      const a = Math.round(255 * Math.max(0, Math.min(.9, (cy + 2 - y) / 34)));
      for (let x = 0; x < W; x++, i++) if (ra[i]) { ra[i] = (ra[i] & 0xffffff | a << 24) >>> 0; vong.push(i); }
    }
    for (const a of [150, 95, 60, 30]) {
      const moi = [];
      for (const i of vong) {
        const x = i % W, y = (i - x) / W;
        for (const [j, co] of [[i - 1, x > 0], [i + 1, x < W - 1], [i - W, y > 0], [i + W, y < H - 1]]) if (co && !ra[j]) { dat(j, a * Math.max(.12, Math.min(1, (cy + 6 - y) / 30))); moi.push(j); }
      }
      vong = moi;
    }
    KHOI.forEach(([dx, dy, rx, ry], k) => {
      const X = cx + dx + Math.sin(t + k * 1.7) * 1.6; // khói lượn nhẹ theo khung
      for (let y = Math.floor(cy + dy - ry); y <= cy + dy + ry; y++) for (let x = Math.floor(X - rx); x <= X + rx; x++) {
        const q = 1 - ((x - X) / rx) ** 2 - ((y - cy - dy) / ry) ** 2, i = y * W + x;
        if (q > 0 && x >= 0 && x < W && y >= 0 && y < H && (ra[i] >>> 24) < 150) dat(i, q > .5 ? 150 : 90);
      }
    });
  }

  async function mang(n, tenAo) { // nạp các file cần cho người này, đổi sang màu đã chọn
    const voc = `${n.gioi}-${n.tuoi}${n.toc_nguoi === 'cu' ? '-cu' : ''}`;
    const [dau0, ao0, duoi0] = await Promise.all([lay('dau-' + voc), lay(`${tenAo}-${voc}-${n.ao}`), n.sau_nguoi ? lay(`duoi-${voc}-${n.sau_nguoi}`) : null]);
    const toc = daiToc(n.toc_mau), [r, g, b] = so(toc[2]), sg = r * .3 + g * .59 + b * .11 > 105 ? 1 : 0, bang = bangMau(n, toc, sg);
    const to = t => t && { ...t, thuong: bang(t, false), nhat: bang(t, n.toc_mau === 'bac') };
    return { dau: to(dau0), ao: to(ao0), duoi: to(duoi0), sg, co: C.dau[voc] };
  }
  const ra = new Uint32Array(W * H), co = new Uint32Array(W * H), hinh = new ImageData(new Uint8ClampedArray(ra.buffer), W, H);
  const vai = (cot, hang) => { const c = document.createElement('canvas'); c.width = W * cot; c.height = H * hang; return c; };

  async function tam(n) {
    const { dau, ao, duoi, sg, co: cd } = await mang(n, 'ao'), c = vai(8, 9), q = c.getContext('2d');
    HUONG.forEach((huong, cot) => {
      const L = xepLop(n, huong, dau, ao, duoi, sg);
      DANG.forEach((k, hang) => C.khung[huong][k].forEach((f, i, F) => {
        ve(ra, L, k + i, i, f, ao, duoi, cd);
        vien(ra, co);
        if (n.toc_nguoi === 'quy') hoaQuy(ra, i / F.length * Math.PI * 2);
        q.putImageData(hinh, i * W, (hang * 3 + cot) * H);
      }));
    });
    return c;
  }

  async function tamDanh(n) {
    const nap = nho.get('#danh') || tai('chung-danh').catch(e => { nho.delete('#danh'); throw e; });
    nho.set('#danh', nap);
    const [D, { dau, ao, duoi, sg, co: cd }] = await Promise.all([nap, mang(n, 'danh')]), o = {};
    for (const h of [...HUONG, 'trai']) {
      const L = xepLop(n, h === 'trai' ? 'ngang' : h, dau, ao, duoi, sg, h), c = o[h] = vai(10, D.thu_tu.length), q = c.getContext('2d');
      D.thu_tu.forEach((k, hang) => D.khung[n.ao][h][k].forEach((f, i, F) => {
        ve(ra, L, k + i, i, f, ao, duoi, cd, D.tam);
        vien(ra, co);
        if (n.toc_nguoi === 'quy') hoaQuy(ra, i / F.length * Math.PI * 2);
        if (h === 'trai') for (let y = 0; y < H; y++) ra.subarray(y * W, y * W + W).reverse();
        q.putImageData(hinh, i * W, hang * H);
      }));
      await new Promise(r => setTimeout(r)); // nhường cho game vẽ giữa hai hướng
    }
    return o;
  }
  async function tamMuot(n) {
    const nap = nho.get('#muot') || tai('chung-muot').catch(e => { nho.delete('#muot'); throw e; });
    nho.set('#muot', nap);
    const [D, { dau, ao, duoi, sg, co: cd }] = await Promise.all([nap, mang(n, 'muot')]), hinhCat = [], RONG = 1024;
    for (const h of [...HUONG, 'trai']) {
      const L = xepLop(n, h === 'trai' ? 'ngang' : h, dau, ao, duoi, sg, h);
      D.khung[n.ao][h].forEach((f, i, F) => {
        ve(ra, L, 'm' + i, i / 5, f, ao, duoi, cd, D.tam); // đuôi, cánh đổi dáng chậm hơn thân năm lần
        vien(ra, co);
        if (n.toc_nguoi === 'quy') hoaQuy(ra, i / F.length * Math.PI * 2);
        if (h === 'trai') for (let y = 0; y < H; y++) ra.subarray(y * W, y * W + W).reverse();
        let x0 = W, x1 = 0, y0 = H, y1 = 0;
        for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) if (ra[k]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const w = x1 - x0 + 1, cao = y1 - y0 + 1, d = new Uint32Array(w * cao);
        for (let y = 0; y < cao; y++) d.set(ra.subarray((y0 + y) * W + x0, (y0 + y) * W + x0 + w), y * w);
        hinhCat.push({ h, i, w, cao, x0, y0, d });
      });
      await new Promise(r => setTimeout(r));
    }
    let x = 0, y = 0, hang = 0;
    for (const c of [...hinhCat].sort((a, b) => b.cao - a.cao)) { if (x + c.w > RONG) { x = 0; y += hang; hang = 0; } c.x = x; c.y = y; x += c.w; hang = Math.max(hang, c.cao); }
    const anh = document.createElement('canvas'), q = anh.getContext('2d'), o = {};
    anh.width = RONG; anh.height = y + hang;
    for (const c of hinhCat) { q.putImageData(new ImageData(new Uint8ClampedArray(c.d.buffer), c.w, c.cao), c.x, c.y); (o[c.h] ||= [])[c.i] = [c.x, c.y, c.w, c.cao, c.x0, c.y0]; }
    return { anh, o };
  }
  const CHO_BAY = {};
  async function tamBay(n) {
    const nap = nho.get('#bay') || tai('chung-bay').catch(e => { nho.delete('#bay'); throw e; });
    nho.set('#bay', nap);
    const [B, { dau, ao, duoi, sg, co: cd }] = await Promise.all([nap, mang(n, 'bay')]), c = vai(8, 6), q = c.getContext('2d');
    Object.assign(CHO_BAY, B.cho);
    for (const h of HUONG) {
      const L = xepLop(n, h, dau, ao, duoi, sg, h); // đuôi, cánh mượn khung của dáng đứng
      for (const [k, [hang, cot]] of Object.entries(B.cho[h])) B.khung[h][k].forEach((f, i, F) => {
        ve(ra, L, k + i, i, f, ao, duoi, cd, C.chan);
        vien(ra, co);
        if (n.toc_nguoi === 'quy') hoaQuy(ra, i / F.length * Math.PI * 2);
        q.putImageData(hinh, (cot + i) * W, hang * H);
      });
    }
    return c;
  }
  return { tam, tamDanh, tamMuot, tamBay, CHO_BAY, DANH, yDau: n => C.dau[`${n.gioi}-${n.tuoi}${n.toc_nguoi === 'cu' ? '-cu' : ''}`][0],  KHUNG: C.khung_hinh, CHAN: C.chan };
}
