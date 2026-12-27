// Đi thử trong khu: đi lại, máy quay, đồng hồ, nút bấm. Chỉ nạp khu đang đứng.
{
const $ = id => document.getElementById(id), man = $('man'), g = man.getContext('2d', { alpha: false }), { ng } = Chung;
let S, VW = 0, VH = 0, toan = false, tg = 0, cu = 0, noi = '', ghi = '', dangMo = false, ben = 1;
const may = { x: 0, y: 0, z: 1 }, can = { x: 0, y: 0, id: null, goc: null }, phim = new Set(), daMo = new Set();

function doCo() { // một điểm vẽ là bội (nửa) nguyên của điểm màn hình để nét đều
  const d = Math.min(devicePixelRatio || 1, 3), w = ngang.w * d, h = ngang.h * d, k = Math.max(1, Math.round(h / (S?.tam || 590) * 2) / 2); // tam: khu nào cần nhìn rộng hơn thì ghi số lớn hơn 590
  VW = Math.ceil(w / k); VH = Math.ceil(h / k); man.width = VW; man.height = VH; man.style.imageRendering = k % 1 ? 'auto' : 'pixelated'; NutMap.co(); if (S) theo(1);
}
function buocNguoi(dt) {
  let x = can.x + (phim.has('p') - phim.has('t')), y = can.y + (phim.has('x') - phim.has('l')); ng.can = [x, y]; if (window.Chieu?.khoa) return; // đang ra chiêu thì bộ chiêu giữ người, ng.can để biết né về đâu
  if (Math.hypot(x, y) > .15) NutMap.dung(); else { const h = NutMap.huong(); if (h) [x, y] = h; } const d = Math.hypot(x, y); ng.chay = d > .15; ng.cham = d < .6; if (!ng.chay) { ng.t += dt * 6; return; }
  const v = 215 * Math.min(1, d) * dt * S.cham(ng.x, ng.y), chan = S.chan; x /= d; y /= d;
  if (Math.abs(x) > Math.abs(y) * .9) { ng.h = 'ngang'; ng.lat = x < 0; } else { ng.h = y > 0 ? 'xuong' : 'len'; ng.lat = false; }
  const a = ng.x + x * v, b = ng.y + y * v * .82; let di = false; if (!chan(a, ng.y)) { ng.x = a; di = true; } if (!chan(ng.x, b)) { ng.y = b; di = true; }
  if (chan(a, b)) lach: for (const s of [ben, -ben]) for (let k = 6; k <= 66; k += 6) { // vướng vật nhỏ như cột đèn: bước sang bên hở gần nhất rồi đi tiếp
    const p = ng.x - y * s * k, q = ng.y + x * s * k * .82; if (chan(p, q)) break; if (chan(p + x * 16, q + y * 13)) continue;
    const e = ng.x - y * s * v * .8, f = ng.y + x * s * v * .66; if (!chan(e, f)) { ng.x = e; ng.y = f; ben = s; di = true; break lach; }
  }
  if (!di) for (const s of [1, -1]) if (!chan(ng.x + y * s * v, ng.y + x * s * v)) { ng.x += y * s * v * .6; ng.y += x * s * v * .6; break; } // vướng thì trượt sang bên
  ng.t += dt * 12;
}
function theo(k) {
  const L = S.L, z = toan ? Math.max(VW / L.w, VH / L.h) : 1, kep = (v, m) => m < 0 ? m / 2 : Math.max(0, Math.min(m, v)); may.z += (z - may.z) * k; if (Math.abs(may.z - z) < .004) may.z = z;
  const W = VW / may.z, H = VH / may.z, x = kep(ng.x - W / 2, L.w - W), y = kep(ng.y - 50 - H / 2, L.h - H); may.x = kep(may.x + (x - may.x) * k, L.w - W); may.y = kep(may.y + (y - may.y) * k, L.h - H);
}

// ---- đồng hồ nhỏ: mặt trời, mặt trăng chạy theo vòng cung
const mg = $('mat').getContext('2d');
function dongHo() {
  const h = Buoi.h, ngay = h >= 5 && h < 19, t = ngay ? (h - 5) / 14 : ((h + 5) % 24) / 10, x = 8 + t * 56, y = 34 - Math.sin(t * Math.PI) * 24, T = Buoi.troi(h), tron = (x, y, r, m) => { mg.fillStyle = m; mg.beginPath(); mg.arc(x, y, r, 0, 7); mg.fill(); }, troi = `rgb(${[92, 160, 220].map((v, i) => Math.round(v * T.mau[i] ** 1.6 + T.nang[i] * 2))})`;
  mg.fillStyle = troi; mg.fillRect(0, 0, 72, 40); if (T.den > .5) { mg.fillStyle = '#fff4c8'; for (const [a, b] of [[9, 8], [23, 5], [40, 12], [55, 6], [64, 17], [31, 19]]) mg.fillRect(a, b, 1, 1); }
  tron(x, y, 6, ngay ? '#ffdf7a' : '#f4f0dc'); if (!ngay) tron(x + 3, y - 2, 5, troi);
  mg.fillStyle = '#1c3a35'; mg.beginPath(); for (const [a, b] of [[0, 40], [0, 34], [16, 27], [30, 35], [48, 25], [72, 36], [72, 40]]) mg.lineTo(a, b); mg.fill();
  const b = Buoi.buoi(), s = b.ten + Buoi.canh(); if (s !== ghi) { ghi = s; $('tenbuoi').textContent = b.ten; $('tencanh').textContent = Buoi.canh(); for (const n of $('buoi').children) n.setAttribute('aria-pressed', n.dataset.ma === b.ma); }
}
function xemNoi() {
  const gan = ([x, y, r]) => Math.hypot(ng.x - x, (ng.y - y) * 1.4) < r, s = toan ? '' : S.loiRa.find(gan)?.[3] || S.noi.find(([, ...q]) => gan(q))?.[0] || '';
  if (s !== noi) { noi = s; if (s) $('noi').textContent = s; $('noi').classList.toggle('hien', !!s); }
}
function buoc(dt) { tg += dt; Buoi.buoc(dt); if (toan || dangQua) { ng.chay = false; ng.t += dt * 6; } else buocNguoi(dt); window.Chieu?.buoc(dt); theo(Math.min(1, dt * 7)); S.buoc(dt); dongHo(); xemNoi(); const c = toan ? null : S.cua?.find(({ o: [a, b, c, d] }) => ng.x > a && ng.y > b && ng.x < c && ng.y < d); if (c) qua(c); }
function ve(dt = 0) { const z = may.z, tr = z === 1 ? Math.round : v => v, [lx, ly] = window.Chieu?.rung() || [0, 0], giu = (v, m) => m < 0 ? v : Math.max(0, Math.min(m, v)); S.ve({ g, VW, VH, z, cx: tr(giu(may.x + lx, S.L.w - VW / z)), cy: tr(giu(may.y + ly, S.L.h - VH / z)), W: VW / z, H: VH / z, tg, toan, dt }); NutMap.ve(may, VW, VH, tg, toan); }
function vong(t) { const dt = Math.min(.05, (t - cu) / 1000 || 0); cu = t; if (!dangMo && !document.hidden) { buoc(dt); ve(dt); } requestAnimationFrame(vong); }

// ---- điều khiển: chạm ở đâu cần hiện ở đó; máy tính dùng mũi tên hoặc WASD
const khung = $('khung'), PHIM = { ArrowUp: 'l', KeyW: 'l', ArrowDown: 'x', KeyS: 'x', ArrowLeft: 't', KeyA: 't', ArrowRight: 'p', KeyD: 'p' };
addEventListener('keydown', e => { if (PHIM[e.code]) { phim.add(PHIM[e.code]); e.preventDefault(); } }); addEventListener('keyup', e => phim.delete(PHIM[e.code])); addEventListener('blur', () => { phim.clear(); thaCan(); });
khung.addEventListener('pointerdown', e => { if (e.target.closest('button') || can.id !== null || toan) return; const [x, y] = ngang.diem(e), c = $('can'); can.id = e.pointerId; can.goc = [x, y]; c.hidden = false; c.style.left = x + 'px'; c.style.top = y + 'px'; try { khung.setPointerCapture(e.pointerId); } catch { /* con trỏ giả lập */ } });
khung.addEventListener('pointermove', e => { if (e.pointerId !== can.id) return; const [x, y] = ngang.diem(e); let dx = (x - can.goc[0]) / 46, dy = (y - can.goc[1]) / 46; const d = Math.max(1, Math.hypot(dx, dy)); dx /= d; dy /= d; can.x = dx; can.y = dy; $('can').firstElementChild.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; });
function thaCan(e) { if (e && e.pointerId !== can.id) return; can.id = null; can.x = can.y = 0; $('can').hidden = true; $('can').firstElementChild.style.transform = ''; }
khung.addEventListener('pointerup', thaCan); khung.addEventListener('pointercancel', thaCan); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
$('buoi').append(...Buoi.TEN.map(b => { const n = document.createElement('button'); n.textContent = b.ten; n.dataset.ma = b.ma; n.onclick = () => Buoi.sang(b.ma); return n; }));
$('tua').onclick = () => { Buoi.nhanh = !Buoi.nhanh; $('tua').setAttribute('aria-pressed', Buoi.nhanh); };
$('toan').onclick = () => { toan = !toan; thaCan(); $('toan').setAttribute('aria-pressed', toan); };

async function sangCanh(ma, luu) { // luu: { x, y, huong } chỗ đứng khi vào
  if (dangMo) return; dangMo = true; const m = CANH[ma];
  try { if (!daMo.has(ma)) { $('tai').textContent = `Đang vào ${m.ten}…`; $('tai').hidden = false; await m.mo(); daMo.add(ma); } } catch (e) { loi(e); return; }
  S = m; S.ma = ma; dangMo = false; doCo(); Chung.KHOI.length = 0; [ng.x, ng.y] = m.batDau; ng.h = luu?.huong || 'xuong'; ng.lat = false; if (luu?.x && !m.chan(luu.x, luu.y)) { ng.x = luu.x; ng.y = luu.y; }
  window.Chieu?.vaoCanh({ hinhNom: m.hinhNom, quai: m.quai, chan: m.chan }); NutMap.vaoCanh(m).catch(console.error); $('tai').hidden = true; $('khu').textContent = 'Sang ' + CANH[m.sang].ten; man.setAttribute('aria-label', m.ten); noi = null; theo(1);
}
let dangQua = false;
async function qua({ canh, den, huong }) { // qua lối ra: tối màn, đổi khu, sáng lại
  if (dangQua) return; dangQua = true; $('toi').classList.add('hien'); await new Promise(r => setTimeout(r, 240));
  await sangCanh(canh, den ? { x: den[0], y: den[1], huong } : null); $('toi').classList.remove('hien'); dangQua = false;
}
// đang ra chiêu thì bộ chiêu chưa cho đổi phái, nên đợi xong chiêu rồi mới thay áo
async function macAo(ma) { const i = Math.max(0, Chung.AO.findIndex(a => a[0] === ma)), [m, ten] = Chung.AO[i]; while (window.Chieu?.BC?.dangTung()) await new Promise(r => setTimeout(r, 60)); await Chung.mac(m); if (ng.ao !== m) return; const coChieu = !!window.Chieu?.BC.PHAI[m]; window.Chieu?.tat(!coChieu); if (coChieu) await (Chieu.phai !== m ? Chieu.doi(m, true) : Chieu.napHinh(m)); if (ng.ao !== m) return; $('ao').textContent = 'Áo: ' + ten; if (!window.Tao) Chung.anh(`nguoi/ao/${Chung.AO[(i + 1) % Chung.AO.length][0]}.webp`); } // nạp sẵn bộ kế tiếp
addEventListener('doiphai', e => { if (ng.ao !== e.detail) macAo(e.detail).catch(console.error); }); // áo và bộ chiêu luôn cùng một phái; áo chưa có chiêu thì ẩn nút chiêu
$('ao').onclick = () => macAo(Chung.AO[(Chung.AO.findIndex(a => a[0] === ng.ao) + 1) % Chung.AO.length][0]).catch(console.error);
$('khu').onclick = () => qua({ canh: S.sang });
$('tap').onclick = () => { if (!window.Chieu?.BC.PHAI[ng.ao]) macAo('kiem-tong').catch(console.error); qua({ canh: 'lang', den: CANH.lang.sanTap, huong: 'len' }); }; // tới thẳng chỗ hình nộm, mặc sẵn áo có bộ chiêu
const loi = e => { $('tai').hidden = false; $('tai').textContent = 'Không mở được khu này, tải lại trang giúp mình.'; console.error(e); };
async function mo(luu) {
  if (luu.h >= 0) Buoi.h = luu.h; if (luu.nv) await window.Tao?.dat(luu.nv); await window.Tao?.mo(macAo).catch(console.error); await window.Chieu?.mo('chieu/'); await macAo(luu.ao || window.Tao?.lay()?.ao || 'kiem-tong'); doCo(); await sangCanh(CANH[luu.ma] ? luu.ma : 'lang', luu); ngang.khi = doCo; doCo();
  window.claude?.hot?.snapshot?.(() => ({ ma: S.ma, x: ng.x, y: ng.y, h: Buoi.h, ao: ng.ao, nv: window.Tao?.lay() }));
  window.Di = { ng, may, buoc, ve, sangCanh, canh: () => S, datToan: v => { toan = v; theo(1); } }; requestAnimationFrame(vong);
}
const bat = d => mo(d || {}).catch(loi); if (window.claude?.hot?.ready) window.claude.hot.ready(bat); else bat(window.claude?.hot?.data);
}
