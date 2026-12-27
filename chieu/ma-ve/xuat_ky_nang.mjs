// Từ gói tu-tien-skills/ làm ra chieu/ky-nang/goi.json (dữ liệu game đọc) và các tấm hình hiệu ứng, rồi chép cả chieu/ sang map.
// Khang sửa data/*.json trong gói thì chạy lại lệnh này; sai chỗ nào nó báo chỗ đó và không ghi gì.
//   node xuat_ky_nang.mjs          chỉ dữ liệu
//   node xuat_ky_nang.mjs ve       thêm phần vẽ hiệu ứng, cần thư viện pixelfx (MIT):
//     git clone https://github.com/patch-gg/pixelfx ~/pixelfx && git -C ~/pixelfx checkout 5294518ce7c72e48b6100a744596e0acf57f2826
//     PIXELFX=~/pixelfx node xuat_ky_nang.mjs ve
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url'; import { createRequire } from 'module';
const DAY = path.dirname(fileURLToPath(import.meta.url)), CHIEU = path.join(DAY, '..'), KHO = path.join(CHIEU, '..'), GOI = path.join(KHO, 'tu-tien-skills'), RA = path.join(CHIEU, 'ky-nang');
const doc = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.error(`Không đọc được ${path.relative(KHO, f)}: ${e.message}`); process.exit(1); } };
const ds = (ten, khoa) => { const v = doc(path.join(GOI, 'data', ten + '.json')); return Array.isArray(v) ? v : v[khoa || ten]; };
const kn = ds('skills'), phai = ds('sects'), bang = ds('palettes'), he = ds('elements'), bs = doc(path.join(RA, 'bo-sung.json')), sai = [];

// ---- kiểm
const co = new Set(), la = (v, a, b) => typeof v === 'number' && v >= a && v <= b, heCo = new Set((Array.isArray(he) ? he : he.elements || []).map(e => e.id)), bangCo = Object.fromEntries((Array.isArray(bang) ? bang : Object.entries(bang).map(([id, v]) => ({ id, ...v }))).map(b => [b.id, b]));
for (const k of kn) {
  const loi = s => sai.push(`${k.id || k.name}: ${s}`); if (!k.id) loi('thiếu id'); if (co.has(k.id)) loi('trùng id'); co.add(k.id); if (!k.name) loi('thiếu tên');
  if (!la(k.cost?.cooldown, 0, 600)) loi('hồi chiêu phải từ 0 đến 600'); if (!la(k.combat?.dmgMult, 0, 20)) loi('dmgMult phải từ 0 đến 20'); if (!la(k.combat?.hits, 0, 40)) loi('hits phải từ 0 đến 40'); for (const c of ['qi', 'resourceGain', 'resourceConsume']) if (k.cost?.[c] !== undefined && !la(k.cost[c], 0, 1000)) loi(c + ' sai');
  if (k.element && heCo.size && !heCo.has(k.element)) loi('không có hệ ' + k.element); if (k.vfx?.paletteId && !bangCo[k.vfx.paletteId]) loi('không có bảng màu ' + k.vfx.paletteId);
}
for (const p of phai) for (const [o, id] of Object.entries(p.slotSkillIds)) if (!co.has(id)) sai.push(`phái ${p.id}, ô ${o}: không có kỹ năng ${id}`);
for (const k of bs.sach) { // chiêu làm thêm ngoài gói
  const loi = s => sai.push(`bo-sung.json, sách ${k.id}: ${s}`); if (!k.id || co.has(k.id)) loi('thiếu hoặc trùng id'); co.add(k.id); if (!k.ten) loi('thiếu tên'); if (!bs.chieu[k.id]) loi('chưa có kiểu đánh'); if (!bs.loai[k.id]) loi('chưa ghi loại'); if (!Object.values(bs.phai).includes(k.phai) && !bs.tang?.[k.phai]) loi('không có phái ' + k.phai);
  if (!la(k.hoi, 0, 600) || !la(k.nhan, 0, 20) || !la(k.so, 1, 40) || !la(k.tieu, 0, 1000) || !la(k.them, 0, 1000)) loi('số liệu sai');
}
for (const id of [...Object.keys(bs.chieu), ...Object.values(bs.bo).flat().filter(Boolean)]) if (!co.has(id)) sai.push(`bo-sung.json: không có kỹ năng ${id}`);
for (const id of Object.values(bs.bo).flat().filter(Boolean)) if (!bs.chieu[id]) sai.push(`bo-sung.json: ${id} chưa có kiểu đánh`);
for (const [id, c] of Object.entries(bs.chieu)) if (c.ve && !bs.ve[c.ve]) sai.push(`bo-sung.json: ${id} gọi hình ${c.ve} chưa khai`);
for (const p of Object.keys(bs.phai)) if (!phai.some(x => x.id === p)) sai.push(`bo-sung.json: không có phái ${p}`);
if (sai.length) { console.error(`Sai ${sai.length} chỗ:\n- ` + sai.join('\n- ')); process.exit(1); }

// ---- vẽ hiệu ứng: mỗi tấm chia ba lớp sau, trước, sáng; ô vuông vức, xếp theo hàng
const hinhCu = fs.existsSync(path.join(RA, 'goi.json')) ? doc(path.join(RA, 'goi.json')).hinh : {}, hinh = process.argv[2] === 've' ? await ve() : hinhCu;
async function ve() {
  const FX = path.resolve(process.env.PIXELFX || path.join(KHO, '../patch-gg/pixelfx')); if (!fs.existsSync(FX + '/src/core/index.js')) { console.error('Chưa có thư viện pixelfx ở ' + FX); process.exit(1); }
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-')); fs.mkdirSync(tam + '/goi'); fs.cpSync(GOI + '/src', tam + '/goi/src', { recursive: true }); fs.symlinkSync(FX, tam + '/pixelfx');
  fs.writeFileSync(tam + '/goi/package.json', '{"type":"module"}');
  const C = await import(pathToFileURL(FX + '/src/core/index.js')), ra = {}, tep = [];
  const tach = f => { // màu và sáng thành hai ảnh RGBA riêng; sáng để cộng lên nền
    const n = f.w * f.h, a = new Uint8ClampedArray(n * 4), b = new Uint8ClampedArray(n * 4); for (let i = 0; i < n; i++) { const c = f.color[i], l = f.light[i]; for (let j = 0; j < 3; j++) { a[i * 4 + j] = c >>> j * 8 & 255; b[i * 4 + j] = l >>> j * 8 & 255; } a[i * 4 + 3] = c >>> 24; b[i * 4 + 3] = Math.max(b[i * 4], b[i * 4 + 1], b[i * 4 + 2]); const m = b[i * 4 + 3]; if (m) for (let j = 0; j < 3; j++) b[i * 4 + j] = b[i * 4 + j] * 255 / m; } return [a, b]; };
  const mau = id => bangCo[id].colors || bangCo[id].ramp || bangCo[id].palette || bangCo[id].hex;
  for (const [ten, v] of Object.entries(bs.ve)) {
    let s = fs.readFileSync(path.join(GOI, v.fx), 'utf8'); for (const [a, b] of v.doi || []) { if (s.split(a).length !== 2) throw Error(`${ten}: không thấy đúng một chỗ "${a}"`); s = s.replace(a, b); }
    const f0 = path.join(tam, 'goi', path.dirname(v.fx), ten + '.js'); fs.writeFileSync(f0, s); const M = await import(pathToFileURL(f0)), fx = C.createFx(M, { palette: mau(v.bang) }), [l, t, r, b] = v.khung, w = l + r, h = t + b, n = Math.ceil(M.meta.duration * v.hinh), lop = { sau: [], truoc: [], sang: [] };
    for (let i = 0; i < n; i++) { const f = C.createFrame(w, h, v.tam[0] - l, v.tam[1] - t); fx.draw(f, 'back'); const [a] = tach(f), g = f.light.slice(); f.color.fill(0); f.light.set(g); fx.draw(f, 'front'); const [c, d] = tach(f); lop.sau.push(a); lop.truoc.push(c); lop.sang.push(d); fx.update(1 / v.hinh); }
    const cot = Math.floor(2040 / w); ra[ten] = { w, h, x: l, y: t, n, cot, hinh: v.hinh }; for (const [k, o] of Object.entries(lop)) tep.push([`${ten}-${k}`, w, h, cot, o]);
  }
  // phi kiếm 32 hướng, ô 44
  { const L = await import(pathToFileURL(tam + '/goi/src/fx-xianxia/_xianxia-lib.js')), P = C.fit(mau('thanh_nguyen'), 7), o = [[], []]; for (let i = 0; i < 32; i++) { const f = C.createFrame(44, 44, -22, -22), p = C.painterFor(f); p.place?.(0, 0, false, 0); p.lightK = 1; p.fade = 1; p.layer = 'front'; const a = i / 32 * Math.PI * 2; L.drawFlyingSword(p, -Math.cos(a) * 4, -Math.sin(a) * 4, a, 26, P, { glowK: .7 }); const [x, y] = tach(f); o[0].push(x); o[1].push(y); } ra['phi-kiem'] = { w: 44, h: 44, x: 22, y: 22, n: 32, cot: 8 }; tep.push(['phi-kiem-truoc', 44, 44, 8, o[0]], ['phi-kiem-sang', 44, 44, 8, o[1]]); }
  const { chromium } = createRequire(import.meta.url)('playwright'), br = await chromium.launch(), pg = await br.newPage(); // mượn trình duyệt để nén webp
  for (const [ten, w, h, cot, o] of tep) {
    const W = w * Math.min(cot, o.length), H = h * Math.ceil(o.length / cot), B = Buffer.alloc(W * H * 4); o.forEach((a, i) => { for (let y = 0; y < h; y++) Buffer.from(a.buffer, y * w * 4, w * 4).copy(B, ((Math.floor(i / cot) * h + y) * W + i % cot * w) * 4); });
    const u = await pg.evaluate(async ([b, W, H, q]) => { const s = atob(b), a = new Uint8ClampedArray(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(a, W, H), 0, 0); return c.toDataURL('image/webp', q); }, [B.toString('base64'), W, H, ten.endsWith('-sang') ? .85 : 1]);
    const d = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(path.join(RA, ten + '.webp'), d); console.log(ten, W + 'x' + H, Math.round(d.length / 1024) + ' KB');
  }
  await br.close(); fs.rmSync(tam, { recursive: true }); return ra;
}

// ---- ghi: chỉ giữ phần trận đánh cần
const gon = kn.map(k => ({ id: k.id, ten: k.name, ta: k.desc, o: k.slot, he: k.element, phai: bs.phai[k.sect], hoi: k.cost.cooldown, qi: k.cost.qi || 0, them: k.cost.resourceGain || 0, tieu: k.cost.resourceConsume || 0, nhan: k.combat.dmgMult, so: k.combat.hits, vung: k.combat.aoeRadius, tt: k.combat.status || undefined }));
const tang = Object.fromEntries(phai.filter(p => bs.phai[p.id]).map(p => [bs.phai[p.id], { ten: p.resource.name, max: p.resource.max, thuong: kn.find(k => k.id === p.slotSkillIds.lmb)?.cost.resourceGain || 0, soThuong: kn.find(k => k.id === p.slotSkillIds.lmb)?.combat.hits || 1 }])); Object.assign(tang, bs.tang); // phái chưa có trong gói thì tài nguyên ghi ở bo-sung.json
fs.writeFileSync(path.join(RA, 'goi.json'), JSON.stringify({ quyDoi: bs.quyDoi, bo: bs.bo, chieu: bs.chieu, tang, hinh, loai: bs.loai, kyNang: [...gon, ...bs.sach] }));
const BAN = path.join(KHO, 'map/trung-chau/choi/chieu'); fs.cpSync(CHIEU, BAN, { recursive: true }); console.log(`Đủ ${gon.length} kỹ năng trong gói và ${bs.sach.length} sách làm thêm, dữ liệu đúng, đã chép sang map.`);
