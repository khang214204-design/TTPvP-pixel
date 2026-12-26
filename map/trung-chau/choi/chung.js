// Đồ dùng chung cho mọi khu: bảng vẽ phụ, đốm đèn, đom đóm, khói, sương, và nhân vật.
window.CANH = {}; // mỗi khu tự ghi tên vào đây: { mo(), chan(x, y), buoc(dt), ve(V) }
window.Chung = (() => {
  const vai = (w = 1, h = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  function dom(r, mau) { const [c, q] = vai(r * 2, r * 2), d = q.createRadialGradient(r, r, 0, r, r, r); for (const [k, a] of [[0, 1], [.25, .72], [.5, .34], [.75, .1], [1, 0]]) d.addColorStop(k, `rgba(${mau},${a})`); q.fillStyle = d; q.fillRect(0, 0, r * 2, r * 2); return c; }
  const VUNG = dom(64, '200,98,22'), QUANG = dom(32, '255,176,80'), SUONG = dom(64, '226,232,240');
  const it = matchMedia('(prefers-reduced-motion: reduce)').matches, HINH = {}, KHOI = [];
  const DOM = Array.from({ length: 40 }, (_, i) => ({ x: (i * 911 % 1000) / 1000, y: .16 + (i * 577 % 1000) / 1250, p: i * 1.7 })), MAY = Array.from({ length: 9 }, (_, i) => ({ x: i * 390, y: .16 + (i * 487 % 1000) / 1250, r: 360 + (i % 3) * 120 }));
  const ng = { x: 0, y: 0, h: 'xuong', lat: false, chay: false, t: 0 };
  async function anh(duong) { if (!HINH[duong]) HINH[duong] = (async () => { const i = new Image(); i.src = duong; await i.decode(); return i; })(); return HINH[duong]; }
  // Áo của nhân vật: mỗi bộ một tấm 8 cột, 9 hàng (đứng, đi, chạy; mỗi dáng ba hướng xuống, ngang, lên), khung 208x176, chân ở (104, 144).
  const AO = [['tho-ngan', 'Vải thô ngắn'], ['tho-dai', 'Vải thô dài'], ['kiem-tong', 'Kiếm tông'], ['dao-mon', 'Đạo môn'], ['phat-mon', 'Phật môn'], ['nho-mon', 'Nho môn'], ['dan-tong', 'Đan tông'], ['khi-tong', 'Khí tông'], ['am-luat', 'Âm luật môn'], ['hop-hoan', 'Hợp Hoan tông'], ['huyet-sat', 'Huyết sát tông'], ['tran-tong', 'Trận tông'], ['ngu-thu', 'Ngự thú tông'], ['quy-tong', 'Quỷ tông'], ['ngu-doc', 'Ngũ độc môn'], ['khoi-loi', 'Khôi lỗi môn'], ['sat-thu', 'Sát thủ lâu'], ['thuong-hoi', 'Thương hội'], ['long', 'Áo Long tộc'], ['vu', 'Áo Vu tộc'], ['cu', 'Áo Cự nhân'], ['yeu', 'Áo Yêu tộc'], ['vu-toc', 'Áo Vũ tộc'], ['quy', 'Áo Quỷ tộc'], ['ban-yeu', 'Áo Bán yêu']], DANG = { dung: [0, 6], di: [3, 8], chay: [6, 8] }, HUONG = { xuong: 0, ngang: 1, len: 2 }; let tamAo;
  async function mac(ma) { const im = await anh(`nguoi/ao/${ma}.webp`); tamAo = im; ng.ao = ma; }
  function veNguoi(q, x = Math.round(ng.x), y = Math.round(ng.y)) { const [hang, n] = DANG[ng.chay ? (ng.cham ? 'di' : 'chay') : 'dung'], i = Math.floor(ng.t) % n; q.save(); q.translate(x, y); if (ng.lat) q.scale(-1, 1); q.drawImage(tamAo, i * 208, (hang + HUONG[ng.h]) * 176, 208, 176, -104, -144, 208, 176); q.restore(); }
  const nhay = (tg, lua, p) => it ? 1 : lua ? .86 + .14 * Math.sin(tg * 9 + p) * Math.sin(tg * 5.3 + p) : .96 + .04 * Math.sin(tg * 2 + p);
  let tre = 0;
  function buocKhoi(dt, cho, mau = .55) { tre -= dt; if (tre < 0 && cho) { tre = .55; KHOI.push({ x: cho[0], y: cho[1], t: 0, a: mau }); } for (const k of KHOI) { k.t += dt; k.x += dt * (7 + k.t * 3); k.y -= dt * 20; } if (KHOI[0]?.t > 5) KHOI.shift(); }
  function veKhoi(g) { for (const k of KHOI) { const p = k.t / 5, r = 6 + p * 15; g.globalAlpha = k.a * (1 - p) * Math.min(1, k.t * 3); g.fillStyle = '#e4e0e4'; g.beginPath(); g.arc(k.x, k.y, r, 0, 7); g.fill(); g.fillStyle = '#c3bfcc'; g.beginPath(); g.arc(k.x - r * .3, k.y + r * .3, r * .6, 0, 7); g.fill(); } g.globalAlpha = 1; }
  function veSuong(g, muc, L, tg) { if (muc < .02) return; const cu = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.globalAlpha = muc * .34; for (const m of MAY) g.drawImage(SUONG, (m.x + tg * 9) % (L.w + 900) - 450 - m.r, m.y * L.h - m.r * .3, m.r * 2, m.r * .6); g.globalAlpha = 1; g.imageSmoothingEnabled = cu; }
  function veDom(g, muc, L, tg, trong) { if (muc < .5) return; for (const d of DOM) { const x = d.x * L.w + Math.sin(tg * .5 + d.p) * 34, y = d.y * L.h + Math.sin(tg * .8 + d.p * 2) * 16, a = Math.max(0, Math.sin(tg * 1.4 + d.p * 3)); if (a > .05 && trong(x, y, 12)) { g.globalAlpha = a * .5 * muc; g.drawImage(QUANG, x - 11, y - 11, 22, 22); g.globalAlpha = a * muc; g.fillStyle = '#f2ff9a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); } } g.globalAlpha = 1; }
  function bong(g) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .5; g.fillStyle = '#3a3450'; g.beginPath(); g.ellipse(ng.x - 3, ng.y, 24, 8, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  return { vai, dom, VUNG, QUANG, SUONG, it, ng, anh, AO, mac, veNguoi, nhay, KHOI, buocKhoi, veKhoi, veSuong, veDom, bong };
})();
