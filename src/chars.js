// Dữ liệu tạo nhân vật: tộc, kiểu tu, linh căn, ngoại hình, bộ chiêu mang theo.
// Không đụng tới hình ảnh hay trình duyệt, nên máy chủ sau này kiểm tra nhân vật bằng chính file này.
import { COMMON, MOVES, WEAPONS } from './moves.js';

// Mỗi tộc có một điểm mạnh và một điểm yếu, kèm nơi bắt đầu câu chuyện.
export const RACES = {
  nhan: { name: 'Nhân tộc', map: 'thon', feats: null, mod: { qi: 1.16, cd: .94, taken: 1.02 },
    good: 'Kiếm ý tích nhanh hơn 16%, hồi chiêu nhanh hơn 6%', bad: 'Nhận thêm 2% sát thương',
    desc: 'Sinh ra yếu ớt, nhưng công pháp trên đời phần lớn do họ nghĩ ra.', start: 'Vân Khê Thôn' },
  yeu: { name: 'Yêu tộc', map: 'truc', feats: ['Tai cáo', 'Tai mèo', 'Tai thỏ'], mod: { speed: 1.06, perfect: 3, hp: .95 },
    good: 'Đi nhanh hơn 6%, né chuẩn dễ hơn', bad: 'Ít hơn 5% máu',
    desc: 'Thú tu thành hình người. Yêu đan trong ngực là thứ ai cũng muốn cướp.', start: 'Trúc Lâm Vạn Ảnh' },
  ma: { name: 'Ma tộc', map: 'ma', feats: ['Sừng cong', 'Sừng nhọn', 'Sừng gãy'], mod: { light: 1.06, skill: 1.02, heal: .6 },
    good: 'Đánh thường mạnh hơn 6%, chiêu mạnh hơn 2%', bad: 'Hồi máu chỉ được 60%',
    desc: 'Lớn lên bên dòng dung nham, nơi kẻ yếu không có tên.', start: 'Xích Uyên Ma Vực' },
  linh: { name: 'Linh tộc', map: 'sen', feats: ['Tai dài', 'Mầm lá', 'Vầng sáng'], mod: { sta: 1.3, heal: 1.25, hp: .97 },
    good: 'Thể lực hồi nhanh hơn 30%, hồi máu tốt hơn 25%', bad: 'Ít hơn 3% máu',
    desc: 'Sinh từ cây, đá và nước. Linh mạch cạn thì họ cũng tàn.', start: 'Liên Hoa Linh Trì' },
  quy: { name: 'Quỷ tộc', map: 'minh', feats: ['Lửa hồn', 'Khăn tang', 'Xiềng tay'], mod: { undying: 1, hp: .93 },
    good: 'Mỗi trận một lần, đòn chí mạng để lại 1 máu', bad: 'Ít hơn 7% máu',
    desc: 'Đã chết một lần mà chưa chịu tan. Không nhớ mình từng là ai.', start: 'Bờ Vong Xuyên' },
  long: { name: 'Long tộc', map: 'tuyet', feats: ['Gạc rồng', 'Gạc non', 'Vây rồng'], mod: { taken: .95, sta: .86 },
    good: 'Nhận ít hơn 5% sát thương', bad: 'Thể lực hồi chậm hơn 14%',
    desc: 'Huyết mạch thượng cổ, ngủ dưới băng ngàn năm nay mới tỉnh.', start: 'Hàn Long Tuyết Nguyên' },
};

export const PATHS = {
  kiemTu: { name: 'Kiếm tu', map: 'trung', skills: ['kiemQuang', 'nguKiem', 'kiemTam'], ult: 'doanVan', mod: { parry: 2, qi: 1.05 }, good: 'Parry dễ hơn, kiếm ý tích nhanh hơn 5%', desc: 'Một kiếm một đạo. Cầm vũ khí gì thì trong lòng vẫn là kiếm.', sect: 'Tùng Tuyết Kiếm Tông' },
  phapTu: { name: 'Pháp tu', map: 'dan', skills: ['linhCau', 'thienLoi', 'linhThuan'], ult: 'vanPhap', mod: { cd: .9, light: .94 }, good: 'Hồi chiêu nhanh hơn 10%, đánh thường yếu hơn 6%', desc: 'Mượn linh lực trời đất, đánh từ xa và có khiên giữ mình.', sect: 'Ngũ Hành Đạo Viện' },
  theTu: { name: 'Thể tu', map: 'coc', skills: ['kimCang', 'chanDia', 'batSon'], ult: 'thienQuan', mod: { hp: 1.08, speed: .97 }, good: 'Nhiều hơn 8% máu, đi chậm hơn 3%', desc: 'Thân xác là pháp bảo. Đứng yên chịu đòn rồi trả lại gấp đôi.', sect: 'Bàn Thạch Môn' },
  tranTu: { name: 'Trận tu', map: 'dothi', skills: ['khonTran', 'batQuai', 'satTran'], ult: 'chuThien', mod: { zone: 1.12, light: .97 }, good: 'Vùng trận rộng hơn 12%, đánh thường yếu hơn 3%', desc: 'Vẽ trận xuống đất rồi ép người ta bước vào.', sect: 'Bát Trận Đồ Các' },
  amTu: { name: 'Âm tu', map: 'ho', skills: ['phaAm', 'nhiepHon', 'thanhTam'], ult: 'cuuTieu', mod: { sta: 1.12, skill: .98 }, good: 'Thể lực hồi nhanh hơn 12%, chiêu yếu hơn 2%', desc: 'Tiếng sáo đi trước, người ngã theo sau.', sect: 'Trúc Âm Các' },
  khoiTu: { name: 'Khôi lỗi tu', map: 'xuong', skills: ['thaKhoi', 'khoiBao', 'theThan'], ult: 'vanKhoi', mod: { hp: .96, light: .96 }, good: 'Có rối gỗ đánh thay, nhưng ít hơn 4% máu và đánh thường yếu hơn 4%', desc: 'Mười sợi tơ, một con rối. Kẻ địch chưa kịp nhìn ra ai mới là người.', sect: 'Thiên Cơ Phường' },
  maTu: { name: 'Ma tu', map: 'nguyet', skills: ['huyetTram', 'pheHon', 'cuongHuyet'], ult: 'huyetHai', mod: { steal: .05, hp: .95 }, good: 'Hút 5% sát thương thành máu, ít hơn 5% máu', desc: 'Đi đường tắt, trả giá bằng máu của mình.', sect: 'Huyết Nguyệt Giáo' },
};

// Nhân vật mới tạo chưa theo đường tu nào: chỉ có vũ khí và chiêu nhập môn. Người chơi tự chọn kiểu tu trong game.
export const PHAM = { name: 'Chưa nhập môn', map: 'ngaBay', skills: [], ult: 'docSuc', mod: {}, sect: 'chưa vào môn phái nào' };
export const pathOf = c => PATHS[c.path] || PHAM;

export const ELEMENTS = {
  kim: { name: 'Kim', col: '#ffe08a', effect: 'Chiêu mạnh hơn 10% và phá thế Boss nhanh hơn' },
  moc: { name: 'Mộc', col: '#7be07a', effect: 'Chiêu trúng thì hồi máu bằng 20% sát thương' },
  thuy: { name: 'Thủy', col: '#62c8ff', effect: 'Chiêu trúng làm đối thủ đi chậm gần 2 giây' },
  hoa: { name: 'Hỏa', col: '#ff8a3c', effect: 'Chiêu trúng đốt cháy, mất thêm 24 máu' },
  tho: { name: 'Thổ', col: '#d9a860', effect: 'Chiêu trúng cho mình khiên 12 máu' },
};

// ---------- Ngoại hình ----------
export const OPTS = {
  body: ['Nam', 'Nữ'],
  build: ['Mảnh', 'Vừa', 'Vạm vỡ'],
  tall: ['Thấp', 'Vừa', 'Cao'],
  skin: ['#ffe3cc', '#f6c79a', '#e0a67c', '#b97a52', '#8a5638', '#c9d2e6', '#c3b0d8', '#a9cdb8', '#d88a80', '#8f9ac0'],
  face: ['Trái xoan', 'Tròn', 'Góc cạnh', 'Cằm nhọn'],
  eyes: ['Hiền', 'Phượng', 'Tròn', 'Sắc', 'Buồn', 'Híp', 'Vô hồn', 'Dữ'],
  eyeCol: ['#4a3020', '#2f6fd0', '#2fa56a', '#d03a3a', '#e0a020', '#8a50d8', '#d0d8e8', '#e070a8', '#20c8c0', '#1a1a28'],
  brow: ['Mảnh', 'Kiếm mi', 'Rậm', 'Xếch', 'Rủ', 'Không'],
  mouth: ['Bình thản', 'Mỉm cười', 'Mím', 'Nhếch mép', 'Răng nanh', 'Hé môi'],
  mark: ['Không', 'Chu sa', 'Sẹo mắt', 'Sẹo má', 'Lệ chí', 'Đạo văn', 'Ma văn', 'Vân má', 'Tàn nhang', 'Má hồng'],
  markCol: ['#d8303c', '#8a50d8', '#2fa5c8', '#e8b030', '#2a2030', '#f0f0ff'],
  beard: ['Không', 'Ria mép', 'Râu cằm', 'Râu dài', 'Lún phún'],
  hair: ['Búi cao', 'Xoã dài', 'Đuôi ngựa', 'Ngắn rối', 'Hai búi', 'Bím dài', 'Nửa búi', 'Mái lệch', 'Vuốt ngược', 'Hai đuôi', 'Cạo trọc'],
  hairCol: ['#23203c', '#4a2c20', '#8a4a24', '#c89048', '#e8e4f0', '#8f98b0', '#b02a38', '#2f62b8', '#2c8a68', '#7a3ab0', '#e07ab0', '#f07830'],
  outfit: ['Đạo bào', 'Võ phục', 'Giáp nhẹ', 'Áo choàng', 'La y', 'Tăng y'],
  coat: ['#1b5363', '#b9a9b4', '#8a2036', '#2c3a7a', '#2f6a44', '#33303f', '#c07a28', '#6a3a90', '#e0d8d0', '#c8627a', '#4a7fb0', '#7a5a3c'],
  sash: ['#b32636', '#c08020', '#2f8a90', '#e8e0d0', '#5a3a98', '#2a2838', '#4a9a58', '#d86a98'],
  acc: ['Không', 'Nón lá', 'Băng trán', 'Trâm ngọc', 'Bịt mắt', 'Khăn che mặt', 'Nửa mặt nạ', 'Hoa cài', 'Hoa tai'],
};
export const LOOK_KEYS = Object.keys(OPTS).concat('feat');

const pick = (a, r) => a[Math.floor(r() * a.length)];
const HO = ['Lâm', 'Diệp', 'Tần', 'Cố', 'Mạc', 'Lục', 'Bạch', 'Thẩm', 'Tô', 'Hạ', 'Vân', 'Giang', 'Tống', 'Đường', 'Ninh', 'Quân'];
const TEN = [['Phong', 'Dạ', 'Trường Ca', 'Vô Trần', 'Cảnh', 'Thanh Sơn', 'Mặc', 'Tử Kỳ', 'Hạo', 'Trầm Uyên', 'Nhất Hành', 'Tịch'], ['Nguyệt', 'Thanh Loan', 'Tuyết', 'Như Sương', 'Yên', 'Linh Khê', 'Vãn', 'Tử Y', 'Dao', 'Ngưng Hương', 'Hoài An', 'Tịnh Thu']];
export const randomName = (body = 0, r = Math.random) => pick(HO, r) + ' ' + pick(TEN[body], r);

export function defaultChar() {
  return { v: 1, name: '', race: 'nhan', path: null, el: null, weapons: ['kiem', 'dao'], slots: null, stage: 0, karma: null,
    look: { body: 0, build: 1, tall: 1, skin: 1, face: 0, eyes: 0, eyeCol: 0, brow: 0, mouth: 0, mark: 0, markCol: 0, beard: 0, hair: 0, hairCol: 0, outfit: 0, coat: 0, sash: 0, acc: 0, feat: 0 } };
}
export function randomLook(race, r = Math.random) {
  const l = {}; for (const k in OPTS) l[k] = Math.floor(r() * OPTS[k].length);
  l.feat = Math.floor(r() * 3);
  l.skin = race === 'quy' ? pick([5, 9, 0], r) : race === 'ma' ? pick([6, 8, 1, 4], r) : race === 'linh' ? pick([0, 7, 1], r) : Math.floor(r() * 5);
  if (r() < .55) l.mark = 0; if (l.body || r() < .65) l.beard = 0; if (r() < .5) l.acc = 0; if (l.hair === 10 && r() < .7) l.hair = 1;
  return l;
}
export function randomChar(r = Math.random) {
  const race = pick(Object.keys(RACES), r), path = pick(Object.keys(PATHS), r), W = Object.keys(WEAPONS), a = pick(W, r), look = randomLook(race, r);
  return { v: 1, name: randomName(look.body, r), race, path, el: pick(Object.keys(ELEMENTS), r), weapons: [a, pick(W.filter(w => w !== a), r)], slots: null, stage: 0, karma: null, look };
}

// Chiêu mang theo: ba ô tự chọn trong bộ của kiểu tu và các chiêu nhập môn
export const skillPool = path => [...pathOf({ path }).skills, ...COMMON];
export const defaultSlots = path => PATHS[path] ? [PATHS[path].skills[0], PATHS[path].skills[1], 'linhDan'] : ['linhDan', 'hoiXuan', 'chanKhi'];
export const slotsOf = c => c.slots || defaultSlots(c.path);

// Sửa dữ liệu hỏng hoặc bị chỉnh tay về giá trị hợp lệ. Trả về null khi không cứu được.
export function cleanChar(c) {
  if (!c || typeof c !== 'object') return null;
  const d = defaultChar(), has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), o = { ...d, look: { ...d.look } };
  const none = c.path === null || c.path === undefined; if (!has(RACES, c.race) || !none && !has(PATHS, c.path)) return null;
  o.race = c.race; o.path = none ? null : c.path; o.el = has(ELEMENTS, c.el) ? c.el : none ? null : 'thuy';
  o.name = String(c.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 18) || 'Vô Danh';
  if (Array.isArray(c.weapons) && has(WEAPONS, c.weapons[0]) && has(WEAPONS, c.weapons[1]) && c.weapons[0] !== c.weapons[1]) o.weapons = [c.weapons[0], c.weapons[1]];
  const pool = skillPool(o.path); if (Array.isArray(c.slots) && c.slots.length === 3 && c.slots.every(s => pool.includes(s)) && new Set(c.slots).size === 3) o.slots = [...c.slots];
  for (const k of LOOK_KEYS) { const n = c.look?.[k], max = k === 'feat' ? 3 : OPTS[k].length; if (Number.isInteger(n) && n >= 0 && n < max) o.look[k] = n; }
  if (Number.isInteger(c.stage)) o.stage = Math.max(0, Math.min(none ? 1 : 3, c.stage)); if (c.karma === 0 || c.karma === 1) o.karma = c.karma;
  if (typeof c.at === 'string') o.at = c.at.slice(0, 12);
  if (typeof c.id === 'string') o.id = c.id.slice(0, 24);
  return o;
}

// Mã nhân vật: chuỗi ngắn để chép sang máy khác
export function encodeChar(c) {
  const R = Object.keys(RACES), P = Object.keys(PATHS), E = Object.keys(ELEMENTS), W = Object.keys(WEAPONS), pool = skillPool(c.path);
  const at = (a, k) => k ? a.indexOf(k) : 35, n = [1, R.indexOf(c.race), at(P, c.path), at(E, c.el), W.indexOf(c.weapons[0]), W.indexOf(c.weapons[1]), ...slotsOf(c).map(s => pool.indexOf(s)), c.stage | 0, c.karma ?? 2, ...LOOK_KEYS.map(k => c.look[k])];
  return 'TT' + n.map(x => x.toString(36)).join('') + '.' + [...new TextEncoder().encode(c.name)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export function decodeChar(s) {
  const m = /^TT([0-9a-z]+)\.((?:[0-9a-f]{2})*)$/.exec(String(s).trim()); if (!m || m[1].length !== 11 + LOOK_KEYS.length) return null;
  const n = [...m[1]].map(x => parseInt(x, 36)); if (n[0] !== 1) return null;
  const R = Object.keys(RACES), P = Object.keys(PATHS), E = Object.keys(ELEMENTS), W = Object.keys(WEAPONS), path = n[2] === 35 ? null : P[n[2]]; if (path === undefined) return null;
  const pool = skillPool(path), look = {}; LOOK_KEYS.forEach((k, i) => { look[k] = n[11 + i]; });
  return cleanChar({ race: R[n[1]], path, el: E[n[3]], weapons: [W[n[4]], W[n[5]]], slots: [pool[n[6]], pool[n[7]], pool[n[8]]], stage: n[9], karma: n[10], look, name: new TextDecoder().decode(Uint8Array.from((m[2].match(/../g) || []).map(h => parseInt(h, 16)))) });
}

// Biến nhân vật thành đấu sĩ cho luật trận đấu
export function fighterDef(c, over = {}) {
  const mod = {};
  for (const src of [RACES[c.race].mod, pathOf(c).mod]) for (const k in src) mod[k] = ['steal', 'parry', 'perfect', 'undying'].includes(k) ? (mod[k] || 0) + src[k] : (mod[k] ?? 1) * src[k];
  const [s3, s4, s5] = slotsOf(c);
  return { id: 'char', name: c.name, char: c, hp: Math.round(1000 * (mod.hp ?? 1)), r: 11, speed: 1.9, el: c.el, mod, kit: { weapons: [...c.weapons], s3, s4, s5, ult: pathOf(c).ult }, ...over };
}
for (const p of [...Object.values(PATHS), PHAM]) for (const s of [...p.skills, p.ult]) if (!MOVES[s]) throw new Error('Thiếu chiêu ' + s);
