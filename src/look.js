// Đổi lựa chọn ngoại hình thành bảng màu và đặc điểm để vẽ. Có cả ngoại hình của nhân vật trong truyện và Boss.
import { ELEMENTS, OPTS } from './chars.js';

export const hex = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export const ramp = s => s.split(' ').map(hex);   // tối, vừa, sáng, loé
// Bóng ngả tím, sáng ngả vàng, cho hợp ánh sáng của các map
export const rampMid = c => [mix(c, '#140a24', .52), c, mix(mix(c, '#ffe0b0', .22), '#ffffff', .12), mix(c, '#fff4dc', .58)].map(hex);
export const rampLight = c => [mix(c, '#5a1c3c', .48), mix(c, '#b04a4a', .2), c, mix(c, '#ffffff', .5)].map(hex);

const METAL = ramp('#5f7d94 #a9cbd6 #eafcff #ffffff'), PLATE = ramp('#36425a #5f7890 #94b0c4 #e0f4ff'), BONE = ramp('#6a5a58 #a8967e #e4d6b0 #fffbe6'), HORN = ramp('#1c1420 #3a2a38 #6a4c5c #a88494'), WOOD = ramp('#3a2030 #6a4038 #9c6a4a #d0a070');

// Viền tay áo, chọn theo màu đai cho hợp
const TRIM = ['#d8a040', '#5a2030', '#e8d8a0', '#c89038', '#d8b050', '#c83040', '#e8d090', '#f0d8b0'];

export function buildLook(c) {
  const l = c.look, el = ELEMENTS[c.el]?.col || '#7ff5e0', coat = OPTS.coat[l.coat], sash = OPTS.sash[l.sash], skin = OPTS.skin[l.skin], hair = OPTS.hairCol[l.hairCol];
  return {
    scale: [.94, 1, 1.06][l.tall], bulk: [.9, 1, 1.15][l.build], fem: l.body === 1, race: c.race, feat: l.feat, hairStyle: l.hair, outfit: l.outfit, acc: l.acc,
    skin: rampLight(skin), hair: rampMid(hair), coat: rampMid(coat), inner: ramp('#8d8796 #c9c1c2 #f3ead9 #ffffff'), pants: rampMid(mix(coat, '#231c34', .68)), sash: rampMid(sash), trim: rampMid(TRIM[l.sash]), boots: ramp('#120f1c #221c2e #3a3046 #5b4c66'),
    blade: METAL, metal: METAL, plate: PLATE, bone: BONE, horn: HORN, wood: WOOD, accent: rampMid(el), glowHex: el, line: hex('#0c0a18'),
    eye: hex(OPTS.eyeCol[l.eyeCol]), face: { ...l, skinHex: skin, hairHex: hair, eyeHex: OPTS.eyeCol[l.eyeCol], markHex: OPTS.markCol[l.markCol], elHex: el },
  };
}

// Nhân vật viết sẵn, dùng cùng bộ lựa chọn với người chơi
const npc = (race, look, o = {}) => ({ v: 1, name: '', race, path: 'kiemTu', el: 'kim', weapons: ['kiem', 'dao'], slots: null, stage: 0, ...o,
  look: { body: 0, build: 1, tall: 1, skin: 1, face: 0, eyes: 0, eyeCol: 0, brow: 0, mouth: 0, mark: 0, markCol: 0, beard: 0, hair: 0, hairCol: 0, outfit: 0, coat: 0, sash: 0, acc: 0, feat: 0, ...look } });
export const NPC = {
  tichNhan: npc('nhan', { body: 1, skin: 0, eyes: 1, eyeCol: 3, brow: 0, mouth: 2, hair: 1, hairCol: 6, outfit: 0, coat: 1, sash: 1, mark: 1 }, { name: 'Tịch Nhan', el: 'hoa', weapons: ['kiem', 'song'] }),
  // Vân Khê Thôn
  truongThon: npc('nhan', { build: 0, tall: 0, skin: 2, face: 2, eyes: 5, brow: 4, beard: 3, hair: 0, hairCol: 4, coat: 11, sash: 3 }, { name: 'Trưởng thôn Lâm' }),
  aNiem: npc('nhan', { body: 1, build: 0, tall: 0, face: 1, eyes: 2, eyeCol: 0, mouth: 5, hair: 4, hairCol: 1, coat: 9, sash: 3, outfit: 1, mark: 9 }, { name: 'A Niệm' }),
  sonTac: npc('nhan', { build: 2, skin: 3, face: 2, eyes: 3, brow: 2, mouth: 3, mark: 2, beard: 4, hair: 3, hairCol: 1, outfit: 1, coat: 11, sash: 0 }, { name: 'Sơn tặc Hắc Phong', el: 'tho', path: 'theTu', weapons: ['dao', 'quyen'] }),
  // Ngã Bảy
  hangRong: npc('nhan', { tall: 0, skin: 2, face: 1, eyes: 5, brow: 2, mouth: 1, beard: 1, hair: 3, hairCol: 5, outfit: 0, coat: 6, sash: 2, acc: 1 }, { name: 'Người bán hàng rong' }),
  // Trúc lâm
  lao: npc('yeu', { tall: 0, skin: 1, face: 1, eyes: 5, brow: 2, beard: 1, hair: 8, hairCol: 5, coat: 4, outfit: 0, feat: 1 }, { name: 'Lão Miêu' }),
  tieuTho: npc('yeu', { body: 1, tall: 0, build: 0, skin: 0, face: 1, eyes: 2, eyeCol: 3, mouth: 5, hair: 9, hairCol: 4, coat: 8, sash: 7, outfit: 1, mark: 9, feat: 2 }, { name: 'Tiểu Thỏ' }),
  thoSan: npc('nhan', { skin: 2, eyes: 3, brow: 1, mouth: 2, face: 3, hair: 2, hairCol: 0, outfit: 2, coat: 5, sash: 1, acc: 1 }, { name: 'Thợ săn yêu đan', el: 'kim', path: 'tranTu', weapons: ['thuong', 'quat'] }),
  // Ma vực
  aCot: npc('ma', { body: 1, skin: 6, eyes: 1, eyeCol: 4, brow: 3, mouth: 4, hair: 7, hairCol: 4, coat: 5, sash: 0, outfit: 1, mark: 6, feat: 2 }, { name: 'A Cốt' }),
  giamNguc: npc('ma', { build: 2, tall: 2, skin: 8, face: 2, eyes: 7, eyeCol: 4, brow: 2, mouth: 4, hair: 10, outfit: 2, coat: 5, sash: 0, mark: 6 }, { name: 'Giám ngục Xích Nha', el: 'hoa', path: 'maTu', weapons: ['quyen', 'dao'] }),
  // Linh trì
  coLien: npc('linh', { body: 1, tall: 2, skin: 7, eyes: 4, eyeCol: 8, brow: 0, mouth: 1, hair: 6, hairCol: 8, outfit: 4, coat: 8, sash: 6, acc: 7, feat: 2 }, { name: 'Cô Liên' }),
  tieuThach: npc('linh', { tall: 0, build: 2, skin: 5, face: 1, eyes: 2, eyeCol: 1, mouth: 1, hair: 3, hairCol: 5, outfit: 1, coat: 10, sash: 2, feat: 1 }, { name: 'Tiểu Thạch' }),
  thamLam: npc('nhan', { skin: 1, face: 3, eyes: 5, brow: 3, mouth: 3, beard: 1, hair: 8, hairCol: 0, outfit: 4, coat: 6, sash: 4, acc: 3 }, { name: 'Tu sĩ họ Tiền', el: 'tho', path: 'phapTu', weapons: ['quat', 'kiem'] }),
  // Vong Xuyên
  baLai: npc('quy', { body: 1, tall: 0, build: 0, skin: 5, face: 1, eyes: 5, brow: 4, mouth: 1, hair: 0, hairCol: 4, outfit: 0, coat: 5, sash: 2, feat: 0 }, { name: 'Bà lão chèo đò' }),
  hon: npc('quy', { skin: 9, tall: 0, eyes: 6, eyeCol: 6, brow: 5, mouth: 5, hair: 3, hairCol: 5, outfit: 0, coat: 8, sash: 3, feat: 1 }, { name: 'Hồn nhỏ lạc đường' }),
  cauHon: npc('quy', { skin: 5, face: 3, eyes: 6, eyeCol: 3, brow: 1, mouth: 2, hair: 1, hairCol: 0, outfit: 3, coat: 5, sash: 3, acc: 1, feat: 2 }, { name: 'Câu hồn sứ', el: 'thuy', path: 'amTu', weapons: ['song', 'thuong'] }),
  // Tuyết nguyên
  baoBang: npc('long', { body: 1, tall: 2, skin: 5, eyes: 1, eyeCol: 8, brow: 0, mouth: 0, hair: 1, hairCol: 4, outfit: 3, coat: 10, sash: 3, feat: 0, mark: 7, markCol: 2 }, { name: 'Tàn hồn Bạch Lân' }),
  thoTuyet: npc('nhan', { skin: 2, build: 2, face: 1, eyes: 0, brow: 2, beard: 2, hair: 3, hairCol: 1, outfit: 3, coat: 11, sash: 1, acc: 2 }, { name: 'Lão thợ săn tuyết' }),
  daoMo: npc('nhan', { skin: 1, face: 3, eyes: 3, eyeCol: 5, brow: 3, mouth: 3, hair: 7, hairCol: 9, outfit: 2, coat: 3, sash: 5, acc: 5 }, { name: 'Kẻ trộm mộ', el: 'thuy', path: 'khoiTu', weapons: ['song', 'quat'] }),
  // Sư phụ và đồng môn của từng kiểu tu
  kiemSu: npc('nhan', { tall: 2, skin: 0, eyes: 1, brow: 1, mouth: 0, beard: 2, hair: 0, hairCol: 4, outfit: 0, coat: 8, sash: 2 }, { name: 'Hàn Tùng Tử', el: 'kim', path: 'kiemTu', weapons: ['kiem', 'song'] }),
  phapSu: npc('nhan', { body: 1, tall: 2, skin: 1, eyes: 0, eyeCol: 5, brow: 0, mouth: 1, hair: 6, hairCol: 9, outfit: 4, coat: 7, sash: 1, acc: 3, mark: 1 }, { name: 'Lưu Hà Chân Nhân', el: 'hoa', path: 'phapTu', weapons: ['quat', 'kiem'] }),
  theSu: npc('nhan', { build: 2, tall: 2, skin: 3, face: 2, eyes: 3, brow: 2, mouth: 1, beard: 3, hair: 10, outfit: 5, coat: 6, sash: 0 }, { name: 'Thạch Đại Sư', el: 'tho', path: 'theTu', weapons: ['quyen', 'dao'] }),
  tranSu: npc('nhan', { skin: 0, face: 3, eyes: 5, brow: 0, mouth: 1, hair: 1, hairCol: 0, outfit: 0, coat: 3, sash: 3, acc: 6 }, { name: 'Kỳ Bàn Tiên Sinh', el: 'moc', path: 'tranTu', weapons: ['thuong', 'quat'] }),
  amSu: npc('linh', { body: 1, skin: 0, eyes: 4, eyeCol: 2, brow: 0, mouth: 0, hair: 1, hairCol: 5, outfit: 4, coat: 4, sash: 3, acc: 5, feat: 0 }, { name: 'Trúc Âm Các Chủ', el: 'thuy', path: 'amTu', weapons: ['quat', 'song'] }),
  khoiSu: npc('nhan', { tall: 0, build: 0, skin: 2, face: 1, eyes: 2, eyeCol: 4, brow: 2, mouth: 3, hair: 3, hairCol: 11, outfit: 1, coat: 11, sash: 1, acc: 4, mark: 8 }, { name: 'Mộc Lão Quái', el: 'moc', path: 'khoiTu', weapons: ['song', 'quyen'] }),
  maSu: npc('ma', { body: 1, tall: 2, skin: 5, eyes: 1, eyeCol: 3, brow: 3, mouth: 3, hair: 2, hairCol: 6, outfit: 3, coat: 5, sash: 0, mark: 5, feat: 1 }, { name: 'Huyết Nguyệt Giáo Chủ', el: 'hoa', path: 'maTu', weapons: ['dao', 'song'] }),
};
for (const k in NPC) NPC[k].id = 'npc:' + k;

const boss = o => ({ scale: 1.9, bulk: 1, armor: true, hairStyle: 8, outfit: 0, race: '', acc: 0, inner: ramp('#3a0c14 #6e1620 #b02828 #ff6a3a'), pants: ramp('#120e1a #211b2c #362e44 #564b66'), boots: ramp('#0e0a14 #1c1624 #322a3e #554a62'), skin: ramp('#1a0c14 #2c141c #48202a #7a3036'), line: hex('#07040c'), metal: METAL, plate: PLATE, bone: BONE, horn: HORN, wood: WOOD, accent: ramp('#5a1018 #a02020 #f05030 #ffb070'), eye: hex('#ff7030'), glowHex: '#ff6020', ...o });
export const BOSS_LOOKS = {
  boss: boss({ hair: ramp('#2a0a10 #5a1018 #a02020 #f05030'), coat: ramp('#17131f #2c2636 #4a4256 #857a90'), sash: ramp('#5a2a08 #a05010 #e08a20 #ffd060'), blade: ramp('#3a2a3a #77606e #c4a8a8 #ffe0c8') }),
  traiChu: boss({ head: 'beard', arms: 'axe', scale: 1.7, skin: rampLight('#c98a5c'), hair: rampMid('#33222c'), coat: rampMid('#5a3a2c'), sash: rampMid('#8a5a34'), inner: rampLight('#c98a5c'), blade: ramp('#4a4a58 #8a8a98 #d0d4dc #ffffff'), eye: hex('#fff0c0'), glowHex: '#ffb050' }),
  khoiLoi: boss({ head: 'puppet', arms: 'bow', scale: 1.75, skin: rampMid('#8a6a48'), hair: rampMid('#a03028'), coat: ramp('#4a3020 #7c5434 #b0824e #e6c088'), sash: ramp('#5a4a10 #9a8020 #d8b840 #fff0a0'), inner: ramp('#1c3a34 #2c6a5a #48b090 #a0ffe0'), blade: ramp('#5a4a10 #9a8020 #d8b840 #fff0a0'), eye: hex('#60ffd0'), glowHex: '#60ffd0' }),
  nguc: boss({ head: 'horn', arms: 'fist', scale: 2, skin: ramp('#3a0c10 #8a1c14 #e04818 #ffc040'), hair: ramp('#5a1008 #c03010 #ff8020 #ffe070'), coat: ramp('#120a10 #2a161c #4a262a #7a4040'), sash: ramp('#5a1008 #c03010 #ff8020 #ffe070'), blade: ramp('#5a1008 #c03010 #ff8020 #ffe070'), eye: hex('#ffe070'), glowHex: '#ff7020' }),
  thach: boss({ head: 'crystal', arms: 'fist', scale: 2, skin: ramp('#1a3a4a #2c6a7c #58b8c0 #c8fff4'), hair: ramp('#1c5a78 #30a0c0 #80f0f0 #ffffff'), coat: ramp('#2a3440 #48586a #7488988 #b0c4cc'.replace('#7488988', '#748898')), sash: ramp('#1c5a78 #30a0c0 #80f0f0 #ffffff'), inner: ramp('#1c5a78 #30a0c0 #80f0f0 #ffffff'), blade: ramp('#1c5a78 #30a0c0 #80f0f0 #ffffff'), eye: hex('#ffffff'), glowHex: '#60e8f0' }),
  dauTrau: boss({ head: 'ox', arms: 'mace', scale: 1.95, skin: ramp('#201820 #3c2c34 #5e4850 #8a7078'), hair: ramp('#14101a #262030 #3e3450 #60547a'), coat: ramp('#141a2a #243048 #3c4e70 #6a80a4'), sash: ramp('#184a5a #2890a0 #60e0e0 #d0ffff'), inner: ramp('#201820 #3c2c34 #5e4850 #8a7078'), blade: ramp('#2a2a34 #50505e #888898 #c8c8d8'), eye: hex('#60f0ff'), glowHex: '#50c8ff' }),
  bangTuong: boss({ head: 'helm', arms: 'spear', scale: 1.85, skin: ramp('#28405a #4a7090 #88b8d0 #d8f4ff'), hair: ramp('#6a7a94 #a0b4cc #dcecf8 #ffffff'), coat: ramp('#1c2c48 #30507a #5a86b0 #a8d4ec'), sash: ramp('#5a6a84 #90a8c4 #d0e4f4 #ffffff'), inner: ramp('#28405a #4a7090 #88b8d0 #d8f4ff'), blade: ramp('#4a90b8 #80d0ec #d0f8ff #ffffff'), eye: hex('#ffffff'), glowHex: '#90e0ff' }),
};
export const DOLL_LOOK = { ...buildLook(npc('nhan', { build: 0, tall: 0, outfit: 1, coat: 11, sash: 1, hair: 10 })), scale: .8, skin: WOOD, inner: WOOD, doll: true };
