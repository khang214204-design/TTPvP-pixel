// Đi thử trong khu: đi lại, máy quay, đồng hồ, nút bấm. Chỉ nạp khu đang đứng.
{
const $ = id => document.getElementById(id), man = $('man'), g = man.getContext('2d', { alpha: false }), { ng } = Chung;
let S, VW = 0, VH = 0, toan = false, tg = 0, cu = 0, noi = '', ghi = '', dangMo = false, ben = 1;
const may = { x: 0, y: 0, z: 1, dx: 0, dy: 0 }, can = { x: 0, y: 0, id: null, goc: null }, phim = new Set(), daMo = new Set();

function doCo() { // một điểm vẽ là bội (nửa) nguyên của điểm màn hình để nét đều
  const d = Math.min(devicePixelRatio || 1, 3), w = ngang.w * d, h = ngang.h * d, k0 = Math.max(1, Math.round(h / (S?.tam || 590) * 2) / 2), k = k0 / Math.max(1, Math.min(2, (window.CaiDat?.lay('xa') || 100) / 100)); /* xa: Cài đặt, Tầm nhìn */ // tam: khu nào cần nhìn rộng hơn thì ghi số lớn hơn 590
  VW = Math.ceil(w / k); VH = Math.ceil(h / k); man.width = VW; man.height = VH; man.style.imageRendering = k % 1 ? 'auto' : 'pixelated'; NutMap.co(); if (S) theo(0);
}
// ---- bước đi: vướng thì trượt theo mép vật cản. Hướng trượt chọn một bên rồi giữ bên đó, nhìn trước vài điểm để không gập ghềnh theo từng ô
const GOC = [0, 12, 24, 36, 48, 60, 72, 80].map(v => v * Math.PI / 180); let truot = null, nhanh = 1, doc = .82; /* doc: đi lên xuống chậm hơn đi ngang chừng này, khu nhìn từ cao hơn thì ghi doc riêng */ // truot: hướng vừa trượt; nhanh: hệ số lội ruộng, đổi dần
const xoay = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const vuong = (x, y) => window.BayCao ? BayCao.chan(x, y) : S.chan(x, y); // đang bay thì chỗ chặn tuỳ độ cao
function chonHuong(x, y, v, tuDi) {
  const chan = vuong, thong = ([a, b], xa) => { for (const k of xa) if (chan(ng.x + a * k, ng.y + b * k * doc)) return false; return true; };
  for (const xa of tuDi ? [[v]] : [[v, 7, 14], [v, 7], [v]]) for (const s of truot ? [ben, -ben] : [0]) for (const g of GOC) for (const q of s ? [s] : [ben, -ben]) { const h = xoay(x, y, g * q); if (thong(h, xa)) { if (g) ben = q; return [h, g]; } }
  for (const s of [ben, -ben]) { const h = xoay(x, y, s * Math.PI / 2); for (let k = 6; k <= 66; k += 6) { const p = ng.x + h[0] * k, q = ng.y + h[1] * k * doc; if (chan(p, q)) break; if (chan(p + x * 16, q + y * 13)) continue; if (thong(h, [v])) { ben = s; return [h, 1]; } break; } } // vật nhỏ như cột đèn: bước ngang sang bên hở
  return null;
}
function buocNguoi(dt) {
  let x = can.x + (phim.has('p') - phim.has('t')), y = can.y + (phim.has('x') - phim.has('l')); ng.can = [x, y]; if (window.Chieu?.khoa) return; if (window.BayCao?.keo(dt)) { ng.t += dt * 6; return; } if (window.Bay?.khoa) { ng.chay = false; ng.t += dt * 6; return; } // đang ra chiêu thì bộ chiêu giữ người, ng.can để biết né về đâu
  let tuDi = false; if (Math.hypot(x, y) > .15) NutMap.dung(); else { const h = NutMap.huong(); if (h) { [x, y] = h; tuDi = true; } } const d = Math.hypot(x, y); ng.chay = d > .15; ng.cham = d < (ng.cham ? .66 : .56); if (!ng.chay) { ng.t += dt * 6; truot = null; return; }
  nhanh += ((ng.bay ? 1 : S.cham(ng.x, ng.y)) * (window.Bay?.nhanh() || 1) * (window.Do?.toc || 1) - nhanh) * (1 - Math.exp(-dt * 12)); const v = 215 * Math.min(1, d) * dt * nhanh; x /= d; y /= d; ng.t += dt * 12;
  if (Math.abs(x) > Math.abs(y) * (ng.h === 'ngang' ? .75 : 1.05)) { ng.h = 'ngang'; ng.lat = x < 0; } else { ng.h = y > 0 ? 'xuong' : 'len'; ng.lat = false; } // đẩy cần chéo thì giữ dáng đang có, không lật qua lật lại
  const c = chonHuong(x, y, v, tuDi); if (!c) { truot = null; return; } let [h, g] = c;
  if (truot) { const k = 1 - Math.exp(-dt * 22), a = truot[0] + (h[0] - truot[0]) * k, b = truot[1] + (h[1] - truot[1]) * k, m = Math.hypot(a, b); if (m > .3 && !vuong(ng.x + a / m * v, ng.y + b / m * v * doc)) h = [a / m, b / m]; }
  truot = g || (truot && h[0] * x + h[1] * y < .995) ? h : null; const w = v * (.5 + .5 * Math.max(0, h[0] * x + h[1] * y)); const k = vuong(ng.x + h[0] * w, ng.y + h[1] * w * doc) ? v : w; ng.x += h[0] * k; ng.y += h[1] * k * doc; // chỗ đã xem là cách v; bước ngắn hơn mà rơi trúng góc vật cản thì đi đủ v
}
// Máy quay bản thử (Cài đặt, Góc nhìn: Thử mới): nhìn trước về hướng đang đi; đứng lại, đang ra chiêu hay đổi chiều chớp nhoáng thì giữ chỗ đang nhìn. Gặp trùm thì nhìn vào khoảng giữa người và trùm.
const truoc = { x: 0, y: 0, hx: 0, hy: 0, cu: null }; // x, y: khoảng lệch đang dùng; hx, hy: hướng đi đã làm êm
function nhinTruoc(dt, W, H) {
  const c = truoc, cu = c.cu; c.cu = [ng.x, ng.y, S]; if (window.CaiDat?.lay('goc') !== 'moi' || toan || !dt || !cu || cu[2] !== S) { c.x = c.y = c.hx = c.hy = 0; return; }
  const a = ng.x - cu[0], b = (ng.y - cu[1]) / .82, d = Math.hypot(a, b), e = 1 - Math.exp(-dt * 1.8); if (ng.chay && !window.Chieu?.khoa && d > .3 && d < 40) { c.hx += (a / d - c.hx) * e; c.hy += (b / d - c.hy) * e; }
  const t = window.Chieu?.nom?.find(q => q.trum && q.hien > .5 && q.mau > 0 && !['ngu', 've'].includes(q.tt)), kep = (v, m) => Math.max(-m, Math.min(m, v)), X = t ? kep((t.x - ng.x) * .5, W * .27) : c.hx * W * .11, Y = t ? kep((t.y - ng.y) * .5, H * .16) : c.hy * H * .09, k = 1 - Math.exp(-dt * 2.4), v = 300 * dt; // 300: máy quay không lia nhanh hơn chừng này
  c.x += kep((X - c.x) * k, v); c.y += kep((Y - c.y) * k, v);
}
// dt 0: nhảy thẳng tới chỗ người. Độ trễ tính theo thời gian thật, nên khung hình dài ngắn khác nhau thì người vẫn đứng yên một chỗ trên màn, không giật
function theo(dt) {
  const L = S.L, leo = window.Bay?.leo || 0, z = toan ? Math.max(VW / L.w, VH / L.h) : leo > 1 ? Math.max(VW / L.w, VH / L.h, 1 - .28 * (leo - 1)) : 1, k = dt ? 1 - Math.exp(-dt * 7) : 1, kep = (v, m) => m < 0 ? m / 2 : Math.max(0, Math.min(m, v)); may.z += (z - may.z) * k; if (Math.abs(may.z - z) < .004) may.z = z;
  const W = VW / may.z, H = VH / may.z; nhinTruoc(dt, W, H); const x = kep(ng.x + truoc.x - W / 2, L.w - W), y = kep(ng.y + truoc.y - 50 - 44 * leo - (window.Truyen?.nhin || 0) - H / 2, L.h - H), tre = (v, cu, m) => dt ? m + (v - cu) * (1 - k) - (m - cu) * k / (dt * 7) : m;
  may.x = kep(tre(may.x, may.dx, x), L.w - W); may.y = kep(tre(may.y, may.dy, y), L.h - H); may.dx = x; may.dy = y;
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
function buoc(dt) { tg += dt; Buoi.buoc(dt); if (toan || dangQua || window.Truyen?.dung) { ng.chay = false; ng.t += dt * 6; } else buocNguoi(dt); if (!window.Truyen?.dung) window.Chieu?.buoc(dt); window.Do?.buoc(dt); window.Truyen?.buoc(dt); window.VatLy?.buoc(dt); window.Bay?.buoc(dt); window.BayCao?.buoc(dt); if (dt) theo(dt); S.buoc(dt); if (window.Nguoi3D?.san) Nguoi3D.buoc(dt, S.ky || .5); window.DanCu?.buoc(dt); dongHo(); xemNoi(); xemCua(); const c = toan || window.Truyen?.dung ? null : S.cua?.find(({ o: [a, b, c, d] }) => ng.x > a && ng.y > b && ng.x < c && ng.y < d); if (c && !window.Truyen?.chanCua(c)) qua(c); }
const lech = { x: 0, y: 0 }; // khoảng cách người tới góc máy quay, tính bằng điểm chẵn; chỉ đổi khi lệch hẳn, để người và nền không làm tròn lệch nhau mà rung một điểm
function chot(t, v, m) { // máy quay chạm mép khu thì đứng yên, còn lại đi đúng theo bước của người
  const p = Math.round(ng[t]), d = p - v, mep = v <= 0 || v >= m; if (mep || Math.abs(d - lech[t]) > .8) lech[t] = Math.round(d); return mep ? v : p - lech[t];
}
function ve(dt = 0) { const z = may.z, tr = z === 1 ? Math.round : v => v, [lx, ly] = (window.Bay?.toi > 0 && window.Bay.rung()) || window.Chieu?.rung() || [0, 0], rung = window.CaiDat?.lay('rung') === false ? 0 : 1, giu = (v, m) => m < 0 ? v : Math.max(0, Math.min(m, v)); S.ve({ g, VW, VH, z, cx: tr(giu((z === 1 && S.L.w > VW ? chot('x', may.x, S.L.w - VW) : may.x) + lx * rung, S.L.w - VW / z)), cy: tr(giu((z === 1 && S.L.h > VH ? chot('y', may.y, S.L.h - VH) : may.y) + ly * rung, S.L.h - VH / z)), W: VW / z, H: VH / z, tg, toan, dt }); NutMap.ve(may, VW, VH, tg, toan); }
const nhip = []; let tDo = 0; // đo nhịp hình trong 10 giây gần nhất, hiện ở bảng Thử để biết máy có bị khựng không
function doNhip(t) {
  if (cu && t - cu < 2000) nhip.push([t, t - cu]); while (nhip[0]?.[0] < t - 10000) nhip.shift(); if (t - tDo < 1000 || $('nut').hidden) return; tDo = t;
  const gan = nhip.filter(n => n[0] > t - 1000).length; $('nhip').textContent = `Hình: ${gan} khung/giây, khựng lâu nhất ${Math.round(Math.max(0, ...nhip.map(n => n[1])))} ms`;
}
let soKhung = 0, hong = 0; // số khung liên tiếp bị lỗi
function vong(t) { // hẹn khung sau trước đã: một khung lỗi thì bỏ khung đó, game không đứng
  requestAnimationFrame(vong); if (window.CaiDat?.lay('nhe') && t - cu < 30 && t > cu) return; soKhung++; doNhip(t); const dt = Math.min(.05, (t - cu) / 1000 || 0); cu = t; if (dangMo || document.hidden || matHinh) return;
  try { buoc(dt); ve(dt); if (hong) { hong = 0; if (!$('tai').dataset.giu) $('tai').hidden = true; } } catch (e) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (++hong === 1) console.error(e); if (hong === 30) { $('tai').textContent = 'Lỗi, chụp màn này gửi Claude: ' + String(e.stack || e).slice(0, 260); $('tai').hidden = false; } }
}
// Điện thoại thiếu bộ nhớ hình thì trình duyệt xoá sạch mọi tấm vẽ, màn thành đen. Lúc đó nhớ chỗ đứng rồi tự mở lại trang.
let matHinh = false; const chup = () => ({ che: window.Truyen?.dang ? 'truyen' : 'thu', ma: S.ma, x: ng.x, y: ng.y, h: Buoi.h, ao: ng.ao, nv: window.Tao?.lay() }), KHO = 'ttpvp-mo-lai';
function moLai() {
  if (matHinh || !S) return; matHinh = true; let gan = false; try { const cu = JSON.parse(sessionStorage.getItem(KHO) || 'null'); gan = cu && Date.now() - cu.luc < 60000; sessionStorage.setItem(KHO, JSON.stringify({ luc: Date.now(), ...chup() })); } catch { gan = true; /* không nhớ được thì chờ người chơi bấm */ }
  const t = $('tai'); t.hidden = false; t.dataset.giu = 1; if (!gan) { t.textContent = 'Máy vừa hết bộ nhớ hình, đang mở lại…'; setTimeout(() => location.reload(), 500); } else { t.textContent = 'Máy hết bộ nhớ hình. Chạm vào đây để mở lại.'; t.style.pointerEvents = 'auto'; t.onclick = () => location.reload(); }
}
man.addEventListener('contextlost', () => setTimeout(moLai, 300)); setInterval(() => { if (g.isContextLost?.()) moLai(); }, 1500);

// ---- điều khiển: chạm ở đâu cần hiện ở đó; máy tính dùng mũi tên hoặc WASD
const khung = $('khung'), PHIM = { ArrowUp: 'l', KeyW: 'l', ArrowDown: 'x', KeyS: 'x', ArrowLeft: 't', KeyA: 't', ArrowRight: 'p', KeyD: 'p' };
addEventListener('keydown', e => { if (PHIM[e.code]) { phim.add(PHIM[e.code]); e.preventDefault(); } }); addEventListener('keyup', e => phim.delete(PHIM[e.code])); addEventListener('blur', () => { phim.clear(); thaCan(); });
khung.addEventListener('pointerdown', e => { if (e.target.closest('button') || can.id !== null || toan || window.Truyen?.dung) return; const [x, y] = ngang.diem(e), c = $('can'), yen = window.CaiDat?.lay('can') === 'yen', tam = yen ? [c.offsetLeft + 58, c.offsetTop + 58] : [x, y]; if (yen && Math.hypot(x - tam[0], y - tam[1]) > 120) return; can.id = e.pointerId; can.goc = tam; c.hidden = false; c.style.left = x + 'px'; c.style.top = y + 'px'; try { khung.setPointerCapture(e.pointerId); } catch { /* con trỏ giả lập */ } if (yen) keoCan(e); });
const keoCan = e => { if (e.pointerId !== can.id) return; const [x, y] = ngang.diem(e); let dx = (x - can.goc[0]) / 46, dy = (y - can.goc[1]) / 46; const d = Math.max(1, Math.hypot(dx, dy)); dx /= d; dy /= d; can.x = dx; can.y = dy; $('can').firstElementChild.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; }; khung.addEventListener('pointermove', keoCan);
function thaCan(e) { if (e && e.pointerId !== can.id) return; can.id = null; can.x = can.y = 0; $('can').hidden = true; $('can').firstElementChild.style.transform = ''; }
khung.addEventListener('pointerup', thaCan); khung.addEventListener('pointercancel', thaCan); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
$('buoi').append(...Buoi.TEN.map(b => { const n = document.createElement('button'); n.textContent = b.ten; n.dataset.ma = b.ma; n.onclick = () => Buoi.sang(b.ma); return n; }));
$('tua').onclick = () => { Buoi.nhanh = !Buoi.nhanh; $('tua').setAttribute('aria-pressed', Buoi.nhanh); };
$('toan').onclick = () => { toan = !toan; thaCan(); $('toan').setAttribute('aria-pressed', toan); };

// Khu kế bên nạp trước khi người chơi tới gần cửa, để qua cửa là vào ngay. Chỉ giữ hình của khu đang đứng và một khu nữa.
const dangNap = new Map(); let gioCua = 0;
function napKhu(ma) { if (!dangNap.has(ma)) dangNap.set(ma, (async () => { const m = CANH[ma]; if (daMo.has(ma)) await m.nap(); else { await m.mo(); daMo.add(ma); } })().finally(() => dangNap.delete(ma))); return dangNap.get(ma); }
function xemCua() { // mỗi nửa giây xem có cửa nào gần không
  if (tg - gioCua < .5 || dangMo || dangQua || toan) return; gioCua = tg; const kc = c => { const [a, b, x, y] = c.o; return Math.hypot(Math.max(a - ng.x, 0, ng.x - x), Math.max(b - ng.y, 0, ng.y - y)); }, c = S.cua?.filter(c => CANH[c.canh] && kc(c) < 1300).sort((a, b) => kc(a) - kc(b))[0]; if (!c || S.sapToi === c.canh || dangNap.size) return;
  S.sapToi = c.canh; for (const k of daMo) if (CANH[k] !== S && k !== c.canh) CANH[k].tha(); napKhu(c.canh).catch(() => { S.sapToi = ''; });
}
async function sangCanh(ma, luu) { // luu: { x, y, huong } chỗ đứng khi vào
  if (dangMo) return; dangMo = true; const m = CANH[ma];
  try { const cho = setTimeout(() => { $('tai').textContent = `Đang vào ${m.ten}…`; $('tai').hidden = false; }, 350); try { await napKhu(ma); } finally { clearTimeout(cho); } await window.Truyen?.vaoCanh(m, ma); } catch (e) { loi(e); return; }
  if (S && S !== m) for (const k of daMo) if (CANH[k] !== S && k !== ma && !dangNap.has(k)) CANH[k].tha(); // chỉ giữ hình của khu này và khu vừa rời
  S = m; S.ma = ma; doc = m.doc || .82; dispatchEvent(new CustomEvent('gocnhin', { detail: m.ky || .5 })); S.sapToi = ''; dangMo = false; setTimeout(() => S === m && m.napXa(), 1200); doCo(); Chung.KHOI.length = 0; [ng.x, ng.y] = m.batDau; ng.h = luu?.huong || 'xuong'; ng.lat = false; if (luu?.x && !m.chan(luu.x, luu.y)) { ng.x = luu.x; ng.y = luu.y; }
  window.VatLy?.vaoCanh(m); window.Chay?.vaoCanh(m); window.Ham?.vaoCanh(m); window.BayCao?.vaoCanh(m); window.Bay?.vaoCanh(m); window.Chieu?.vaoCanh({ hinhNom: window.Truyen?.dang && Truyen.st.buoc === 'dau-tap' ? [] : m.hinhNom, quai: window.Truyen?.dang ? Truyen.quai(m) : m.quai, chan: m.chan }); window.Truyen?.vaoXong(m); NutMap.vaoCanh(m).catch(console.error); window.DanCu?.vaoCanh(m).catch(console.error); $('tai').hidden = true; $('khu').textContent = 'Sang ' + CANH[m.sang].ten; man.setAttribute('aria-label', m.ten); noi = null; theo(0);
}
let dangQua = false;
async function qua({ canh, den, huong, giua }) { // qua lối ra: tối màn, đổi khu, sáng lại
  if (dangQua) return; dangQua = true; $('toi').classList.add('hien'); await new Promise(r => setTimeout(r, 240));
  await giua?.(); await sangCanh(canh, den ? { x: den[0], y: den[1], huong } : null); $('toi').classList.remove('hien'); dangQua = false;
}
// đang ra chiêu thì bộ chiêu chưa cho đổi phái, nên đợi xong chiêu rồi mới thay áo
async function macAo(ma) { const i = Math.max(0, Chung.AO.findIndex(a => a[0] === ma)), [m, ten] = Chung.AO[i]; while (window.Chieu?.BC?.dangTung()) await new Promise(r => setTimeout(r, 60)); await Chung.mac(m); if (ng.ao !== m) return; const coChieu = !!window.Chieu?.BC.PHAI[m]; window.Chieu?.tat(!coChieu); if (coChieu) await (Chieu.phai !== m ? Chieu.doi(m, true) : Chieu.napHinh(m)); if (ng.ao !== m) return; if (window.Bay && Bay.pha !== 'dat') { await Bay.doiAo(); window.Chieu?.tat(true); } $('ao').textContent = 'Áo: ' + ten; if (!window.Tao) Chung.anh(`nguoi/ao/${Chung.AO[(i + 1) % Chung.AO.length][0]}.webp`); } // nạp sẵn bộ kế tiếp
addEventListener('doiphai', e => { if (ng.ao !== e.detail) macAo(e.detail).catch(console.error); }); // áo và bộ chiêu luôn cùng một phái; áo chưa có chiêu thì ẩn nút chiêu
$('ao').onclick = () => macAo(Chung.AO[(Chung.AO.findIndex(a => a[0] === ng.ao) + 1) % Chung.AO.length][0]).catch(console.error);
$('khu').onclick = () => qua({ canh: S.sang });
$('vaothanh').onclick = () => qua({ canh: 'thanh' });
$('tap').onclick = () => { if (!window.Chieu?.BC.PHAI[ng.ao]) macAo('kiem-tong').catch(console.error); qua({ canh: 'lang', den: CANH.lang.sanTap, huong: 'len' }); }; // tới thẳng chỗ hình nộm, mặc sẵn áo có bộ chiêu
const loi = e => { $('tai').hidden = false; $('tai').textContent = 'Không mở được khu này, tải lại trang giúp mình.'; console.error(e); };
async function mo(luu) {
  let che = luu.che || (CANH[location.hash.slice(1)] || luu.ma ? 'thu' : ''), moi, tap; $('tai').textContent = 'Đang mở…'; if (che === 'truyen' && !Truyen.daLuu()) che = ''; if (!che) ({ che, moi, tap } = await Cong.mo()); if (che === 'truyen') { luu = { ...luu, ...Truyen.mo(moi) }; } $('tai').hidden = false; if (!moi && che === 'thu' && !luu.ma && Tao.lay()?.ao === 'tho-ngan') luu.ao = 'kiem-tong';
  if (luu.h >= 0) Buoi.h = luu.h; if (luu.nv) await window.Tao?.dat(luu.nv); await window.Tao?.mo(macAo).catch(console.error); await window.Chieu?.mo('chieu/'); await macAo(luu.ao || window.Tao?.lay()?.ao || 'kiem-tong'); doCo(); await sangCanh(CANH[luu.ma] ? luu.ma : CANH[location.hash.slice(1)] ? location.hash.slice(1) : 'lang', luu); ngang.khi = doCo; doCo();
  window.claude?.hot?.snapshot?.(chup);
  window.Di = { get soKhung() { return soKhung; }, ng, may, buoc, ve, sangCanh, canh: () => S, qua, macAo, thaCan, doCo, datToan: v => { toan = v; theo(0); } }; requestAnimationFrame(vong); window.Truyen?.sanSang(); if (tap) $('tap').click();
}
const daLuu = () => { try { const d = JSON.parse(sessionStorage.getItem(KHO) || 'null'); if (d && !d.dung && Date.now() - d.luc < 30000) { sessionStorage.setItem(KHO, JSON.stringify({ ...d, dung: 1 })); return d; } } catch { /* không có thì vào như thường */ } };
const bat = d => mo(d || daLuu() || {}).catch(loi); if (window.claude?.hot?.ready) window.claude.hot.ready(bat); else bat(window.claude?.hot?.data);
}
