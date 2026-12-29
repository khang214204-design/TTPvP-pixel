// Nhân vật pixel 3D (Khang duyệt 29/12/2026): hình vẽ sẵn 8 hướng từ khung xương 3D (nhan-vat/pixel-3d/ve_bo.py), xoay từng nấc nên đổi hướng không lật phắt. Mới có áo Kiếm tông, đang chạy thử trong Hầm mỏ.
// Nguoi3D.bat(true | false) tắt mở; choi-chieu.js hỏi Nguoi3D.dung(phái) rồi giao phần vẽ người cho ve(). Hướng h: 0 nhìn xuống màn, tăng ngược kim đồng hồ: 1 xuống phải, 2 phải, 4 lên, 6 trái.
window.Nguoi3D = (() => {
  const { ng, vai } = Chung, W = 256, H = 216, PI2 = Math.PI * 2, SO = { dung: 6, chay: 8, danh1: 6, danh2: 7, danh3: 8, dam: 6, phep: 8, tuyet: 10, ne: 4, do: 4, trung: 4 }; // SO: số khung của dải hình cũ, để đổi sang khung mới
  let S = null, IM = null, mo = true, nap = null, h = 0, dich = 0, hen = 0, tg = 0, pha = 0, phaDi = 0, cu = null, nhip = 0; const [to, tq] = vai(W, H);
  const napHinh = () => nap ||= Promise.all([fetch('nguoi-3d/so.json').then(r => { if (!r.ok) throw Error('nguoi-3d/so.json ' + r.status); return r.json(); }), ...Array.from({ length: 8 }, (_, i) => Chung.anh(`nguoi-3d/${i}.webp`))]).then(([s, ...im]) => { S = s; IM = im; }).catch(e => { nap = null; console.error('Dùng nhân vật cũ:', e); });
  const tha = () => { if (!nap) return; for (let i = 0; i < 8; i++) Chung.quen(`nguoi-3d/${i}.webp`); S = IM = nap = null; }; // rời khu thử thì trả bộ nhớ
  const goc = a => ((Math.round(Math.atan2(Math.cos(a), Math.sin(a)) / PI2 * 8) % 8) + 8) % 8; // góc trên sàn (0 là phải, tăng là xuống) ra một trong 8 hướng
  const dung = phai => !!S && mo && phai === 'kiem-tong';
  function buoc(dt, K) { // gọi mỗi khung: bước chân đi theo quãng đường thật nên không trượt, mặt xoay dần về hướng đi
    tg += dt; const dx = cu ? ng.x - cu[0] : 0, dy = cu ? (ng.y - cu[1]) / K : 0, d = Math.hypot(dx, dy); cu = [ng.x, ng.y]; if (d > 60) return;
    if (ng.chay) { pha = (pha + d / 128) % 1; phaDi = (phaDi + d / 66) % 1; if (d > .4) { const a = Math.atan2(dx, dy) / PI2 * 8, l = ((a - dich) % 8 + 12) % 8 - 4; if (Math.abs(l) > .62) dich = ((Math.round(a) % 8) + 8) % 8; } } else pha = phaDi = 0;
    if ((nhip -= dt) <= 0 && h !== dich) { nhip = .032; const l = ((dich - h) % 8 + 8) % 8; h = (h + (l <= 4 ? 1 : 7)) % 8; }
  }
  function khung(dt, i) {
    if (dt === 'muot') return S.dang.muot[0] + Math.min(i, S.dang.muot[1] - 1);
    if (dt === 'chay') { const di = ng.cham && ng.chay, [a, n] = S.dang[di ? 'di' : 'chay']; return a + Math.floor((di ? phaDi : pha) * n) % n; }
    const [a, n] = S.dang[dt] || S.dang.dung; if (dt === 'dung') { const t = tg / 1.8 % 1, k = Math.floor(t * n); return a + (k === n - 2 && Math.floor(tg / 1.8) % 3 ? n - 3 : k); } // khung kế cuối là chớp mắt, ba vòng mới chớp một lần
    return a + Math.max(0, Math.min(n - 1, Math.floor(i / SO[dt] * n)));
  }
  function ve(q, x, y, a, dt, i, mau, mo_ = 1, xem = false) { // a: góc đang nhắm khi ra đòn, null thì theo hướng đi; mau: tô đặc cho viền và bóng lướt; xem: hình trong bảng Nhân vật
    if (a !== null && !mau && !xem) h = dich = goc(a); const k = xem ? 0 : a === null ? h : goc(a), [sx, sy, w, c, lx, ly] = S.o[k][khung(dt, i)], [cx, cy] = S.chan; let im = IM[k], ox = sx, oy = sy;
    if (mau) { tq.globalCompositeOperation = 'copy'; tq.drawImage(im, sx, sy, w, c, 0, 0, w, c); tq.globalCompositeOperation = 'source-in'; tq.fillStyle = mau; tq.fillRect(0, 0, W, H); im = to; ox = oy = 0; }
    q.save(); q.globalAlpha *= mo_; for (const [dx, dy] of mau && mo_ === 1 ? [[-2, 0], [2, 0], [0, -2], [0, 2]] : [[0, 0]]) q.drawImage(im, ox, oy, w, c, x + dx - cx + lx, y + dy - cy + ly, w, c); q.restore();
  }
  let nhat = null; const muot = goc_ => S && (nhat?.S === S ? nhat : nhat = { S, dai: 47, nhat: S.nhat.map((m, j) => ({ ...goc_.nhat[j], ...m })) }); // giờ trúng, bước tới giữ như bản cũ; chỉ thay hình và đường kiếm
  return { napHinh, tha, dung, buoc, ve, goc, muot, bat(v) { mo = v; if (v) return napHinh(); }, get mo() { return mo; }, get san() { return !!S; }, get h() { return h; }, dat(v) { h = dich = v; }, khung };
})();
