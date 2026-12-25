// Dữ liệu tu hành: xuất thân, khí vận, thân pháp, tâm pháp, cải mệnh, cảnh giới, độ thuần thục và nhánh chiêu.
// Khuôn chung của các game tu tiên, tên và số liệu tự đặt. Không đụng tới hình ảnh hay trình duyệt.
//
// mod: chỉ số nhân hoặc cộng, xem MOD trong moves.js. Mọi thứ ở đây chỉ mở thêm lựa chọn;
// máy đấu với người chơi luôn được cho cùng cảnh giới nên trận đấu vẫn ngang sức.
import { MOD, MOVES } from './moves.js';

export const RARITY = [null, { name: 'Lục', col: '#7be07a' }, { name: 'Lam', col: '#62b8ff' }, { name: 'Tím', col: '#c48aff' }, { name: 'Cam', col: '#ffab4a' }];
export const CURSED = { name: 'Nghịch', col: '#ff6a5c' };

// ---------- Xuất thân: chọn một. Cho vũ khí quen tay và một chút sở trường ----------
export const BIRTHS = {
  nongGia: { name: 'Con nhà nông', desc: 'Lớn lên giữa ruộng và nợ thóc. Chưa ai trong nhà từng thấy linh thạch.', good: 'Thể lực hồi nhanh hơn 6%', weapons: ['thuong', 'quyen'], mod: { sta: 1.06 } },
  theGia: { name: 'Con cháu thế gia', desc: 'Có thầy dạy từ năm sáu tuổi, và cả một họ đang nhìn vào.', good: 'Chiêu mạnh hơn 1,5%', weapons: ['kiem', 'quat'], mod: { skill: 1.015 } },
  tapDich: { name: 'Đệ tử tạp dịch', desc: 'Quét sân mười năm ngoài sơn môn. Nhìn trộm được nhiều hơn người ta tưởng.', good: 'Thuần thục chiêu nhanh gấp rưỡi', weapons: ['quyen', 'kiem'], mod: {}, study: 1.5 },
  tanTu: { name: 'Tán tu', desc: 'Không môn phái, không ai che chở. Sống tới giờ là nhờ biết lúc nào nên chạy.', good: 'Né chuẩn dễ hơn một chút', weapons: ['dao', 'song'], mod: { perfect: 1 } },
  coNhi: { name: 'Cô nhi diệt môn', desc: 'Đêm đó cả nhà cháy, chỉ một người bò ra được.', good: 'Khi máu dưới 35% thì đánh mạnh hơn 5%', weapons: ['song', 'kiem'], mod: { lowPow: .05 } },
  duocDong: { name: 'Dược đồng', desc: 'Nếm trăm thứ cỏ thay cho lò đan của người khác.', good: 'Hồi máu tốt hơn 12%', weapons: ['quat', 'thuong'], mod: { heal: 1.12 } },
};

// ---------- Tiên thiên khí vận: gieo chín quẻ, giữ ba. Quẻ quý tốn điểm, quẻ nghịch trả lại điểm ----------
export const FATE_PICK = 3, FATE_ROLL = 9, FATE_BUDGET = 6;
export const FATES = {
  ranChac: { name: 'Gân cốt rắn chắc', cost: 1, desc: 'Nhiều hơn 2% máu.', mod: { hp: 1.02 } },
  nheChan: { name: 'Bước chân nhẹ', cost: 1, desc: 'Đi nhanh hơn 3%.', mod: { speed: 1.03 } },
  daiSuc: { name: 'Hơi dài', cost: 1, desc: 'Thể lực hồi nhanh hơn 8%.', mod: { sta: 1.08 } },
  honHau: { name: 'Hồng phúc', cost: 1, desc: 'Vào trận có sẵn khiên 15 máu.', mod: { startShield: 15 } },
  chamChi: { name: 'Cần năng bù khéo', cost: 1, desc: 'Thuần thục chiêu nhanh gấp rưỡi.', mod: {}, study: 1.5 },
  daBang: { name: 'Mình đồng', cost: 1, desc: 'Bị chậm, giữ chân hay đốt cháy thì hết nhanh hơn 30%.', mod: { resist: .3 } },
  matTinh: { name: 'Mắt tinh', cost: 2, desc: 'Né chuẩn dễ hơn.', mod: { perfect: 3 } },
  vungTay: { name: 'Tay vững', cost: 2, desc: 'Parry dễ hơn.', mod: { parry: 2 } },
  linhMach: { name: 'Linh mạch thông suốt', cost: 2, desc: 'Hồi chiêu nhanh hơn 4%.', mod: { cd: .96 } },
  kiemThai: { name: 'Kiếm thai', cost: 2, desc: 'Vào trận có sẵn 30 kiếm ý.', mod: { startQi: 30 } },
  coTinh: { name: 'Thiên sát cô tinh', cost: 2, desc: 'Khi máu dưới 35% thì đánh mạnh hơn 12%.', mod: { lowPow: .12 } },
  caoTang: { name: 'Khí huyết tự sinh', cost: 3, desc: 'Bốn giây không trúng đòn thì máu hồi dần.', mod: { idleHeal: .06 } },
  linhThe: { name: 'Tiên thiên linh thể', cost: 3, desc: 'Chiêu mạnh hơn 4%.', mod: { skill: 1.04 } },
  kiemCot: { name: 'Kiếm cốt', cost: 3, desc: 'Cứ trúng tám đòn thì một thanh kiếm tự bay ra.', mod: { flySword: 1 } },
  songTam: { name: 'Nhất tâm nhị dụng', cost: 4, desc: 'Mang được hai tâm pháp ngay từ Luyện Khí.', mod: {}, twin: true },
  batTuyet: { name: 'Mệnh chưa nên tuyệt', cost: 4, desc: 'Mỗi trận một lần, đòn chí mạng để lại 1 máu.', mod: { undying: 1 } },
  thienDao: { name: 'Thiên đạo để mắt', cost: 4, desc: 'Mỗi lần đột phá được xem thêm hai lối cải mệnh, và vào trận có 20 kiếm ý.', mod: { startQi: 20 }, insight: 2 },
  benhTat: { name: 'Bệnh từ trong bụng mẹ', cost: -2, desc: 'Ít hơn 5% máu.', mod: { hp: .95 } },
  tamMa: { name: 'Tâm ma sớm nảy', cost: -2, desc: 'Hồi máu chỉ được 60%, nhận thêm 2% sát thương.', mod: { heal: .6, taken: 1.02 } },
  kinhMach: { name: 'Kinh mạch bế tắc', cost: -2, desc: 'Hồi chiêu chậm hơn 10%.', mod: { cd: 1.1 } },
  chanThot: { name: 'Chân có tật', cost: -2, desc: 'Đi chậm hơn 5%, thể lực hồi chậm hơn 6%.', mod: { speed: .95, sta: .94 } },
};
export const rarityOf = f => f.cost < 0 ? CURSED : RARITY[f.cost];
export const fateCost = ids => ids.reduce((n, id) => n + FATES[id].cost, 0);
export const fateOk = ids => ids.length <= FATE_PICK && new Set(ids).size === ids.length && ids.every(id => Object.hasOwn(FATES, id)) && fateCost(ids) <= FATE_BUDGET;
// Gieo quẻ: quẻ càng quý càng hiếm, luôn có ít nhất hai quẻ nghịch để cân điểm
export function rollFates(r = Math.random) {
  const out = [], take = list => { const w = list.map(id => ({ 1: 6, 2: 5, 3: 3, 4: 2 })[FATES[id].cost] || 4); let n = r() * w.reduce((a, b) => a + b, 0); const i = w.findIndex(v => (n -= v) < 0), id = list[Math.max(0, i)]; out.push(id); };
  const left = f => Object.keys(FATES).filter(id => !out.includes(id) && f(FATES[id].cost));
  for (let i = 0; i < 2; i++) take(left(c => c < 0)); while (out.length < FATE_ROLL) take(left(c => c > 0));
  return out.sort((a, b) => FATES[b].cost - FATES[a].cost);
}
export function randomFates(r = Math.random) { for (let i = 0; i < 40; i++) { const s = rollFates(r).sort(() => r() - .5).slice(0, FATE_PICK); if (fateOk(s) && fateCost(s) >= 3) return s; } return ['ranChac', 'matTinh', 'daiSuc']; }

// ---------- Thân pháp: đổi cách nút Né hoạt động ----------
// len: độ dài, inv: số khung bất tử, go: khung bắt đầu huỷ được sang đòn khác. realm: cảnh giới mở
export const STEPS = {
  khinhThan: { name: 'Khinh Thân Thuật', short: 'Khinh Thân', realm: 0, desc: 'Lướt vừa phải, bất tử vừa phải. Không có điểm yếu.', len: 20, inv: 13, speed: 6.4, cost: 1, go: 11 },
  luuVan: { name: 'Lưu Vân Bộ', short: 'Lưu Vân', realm: 0, desc: 'Lướt rất xa, nhưng tốn thêm thể lực.', len: 25, inv: 13, speed: 7.2, cost: 1.2, go: 15 },
  dieuDiep: { name: 'Điệp Ảnh Bộ', short: 'Điệp Ảnh', realm: 1, desc: 'Bước ngắn và rẻ, lướt được hai lần liền. Bất tử ngắn nên phải canh kỹ.', len: 14, inv: 10, speed: 6.2, cost: .7, go: 8 },
  quyAnh: { name: 'Quỷ Ảnh Bộ', short: 'Quỷ Ảnh', realm: 1, desc: 'Đi không xa nhưng tan vào bóng rất lâu.', len: 21, inv: 18, speed: 4.2, cost: 1.1, go: 14 },
  banThach: { name: 'Bàn Thạch Bộ', short: 'Bàn Thạch', realm: 2, desc: 'Lướt ngắn, dừng lại thì nửa giây không bị choáng.', len: 18, inv: 9, speed: 5.2, cost: 1.1, go: 11, armor: 30 },
  loiDon: { name: 'Lôi Độn', short: 'Lôi Độn', realm: 3, desc: 'Hoá thành tia chớp, tới nơi gần như tức thì. Tốn nhiều thể lực.', len: 12, inv: 11, speed: 11.5, cost: 1.4, go: 9 },
};

// ---------- Tâm pháp: bị động, ba lối công, thủ, tốc ----------
export const TAM_KIND = { cong: { name: 'Công', col: '#ff8a6a' }, thu: { name: 'Thủ', col: '#ffd070' }, toc: { name: 'Tốc', col: '#7fe8d8' } };
export const TAMS = {
  phaTruc: { name: 'Phá Trúc Quyết', kind: 'cong', realm: 0, desc: 'Đánh thường mạnh hơn 7%.', mod: { light: 1.07 } },
  tuNguyen: { name: 'Tụ Nguyên Công', kind: 'cong', realm: 0, desc: 'Chiêu mạnh hơn 4%, thể lực hồi chậm hơn 5%.', mod: { skill: 1.04, sta: .95 } },
  lienDao: { name: 'Liên Đào Tâm Pháp', kind: 'cong', realm: 1, desc: 'Từ đòn thứ tư trong combo, mỗi đòn mạnh hơn 14%.', mod: { comboPow: .14 } },
  tuongThan: { name: 'Cận Thân Quyết', kind: 'cong', realm: 2, desc: 'Áp sát thì mạnh hơn 6%, đánh xa thì yếu hơn 4%.', mod: { nearPow: .06, farPow: -.04 } },
  batDong: { name: 'Bất Động Tâm Kinh', kind: 'thu', realm: 0, desc: 'Parry thành công thì hồi 24 máu.', mod: { parryHeal: 24 } },
  thietBo: { name: 'Thiết Bố Sam', kind: 'thu', realm: 0, desc: 'Nhận ít hơn 5% sát thương, đi chậm hơn 2%.', mod: { taken: .95, speed: .98 } },
  truongXuan: { name: 'Trường Xuân Công', kind: 'thu', realm: 1, desc: 'Bốn giây không trúng đòn thì máu hồi dần.', mod: { idleHeal: .07 } },
  phanChan: { name: 'Phản Chấn Công', kind: 'thu', realm: 2, desc: 'Đang giữ đỡ mà chặn được đòn thì dội lại 16 sát thương.', mod: { thorn: 16 } },
  duLong: { name: 'Du Long Quyết', kind: 'toc', realm: 0, desc: 'Đi nhanh hơn 5%.', mod: { speed: 1.05 } },
  danKhi: { name: 'Dẫn Khí Quyết', kind: 'toc', realm: 0, desc: 'Kiếm ý tích nhanh hơn 12%.', mod: { qi: 1.12 } },
  thinhPhong: { name: 'Thính Phong Quyết', kind: 'toc', realm: 1, desc: 'Né chuẩn xong thì mạnh hơn 18% trong 2 giây.', mod: { dodgePow: 120 } },
  luuThuy: { name: 'Lưu Thủy Quyết', kind: 'toc', realm: 2, desc: 'Đánh thường trúng thì các chiêu hồi nhanh thêm một nhịp.', mod: { lightCd: 7 } },
};

// ---------- Nghịch thiên cải mệnh: mỗi lần đột phá chọn một ----------
export const MENHS = {
  phiKiem: { name: 'Phi kiếm hộ chủ', desc: 'Cứ trúng tám đòn thì một thanh kiếm tự bay ra.', icon: 'sword', mod: { flySword: 1 } },
  kimChung: { name: 'Chuông vàng ẩn thân', desc: 'Cứ trúng tám đòn của đối thủ thì tự có khiên 25 máu.', icon: 'shield', mod: { hitShield: 25 } },
  luuQuang: { name: 'Lưu quang trảm', desc: 'Lướt xong thì phóng một lưỡi gió về phía đối thủ, ba giây một lần.', icon: 'gust', mod: { dashBlade: 1 } },
  tuKhi: { name: 'Dư ý chưa tan', desc: 'Dùng thần thông xong còn lại 35 kiếm ý.', icon: 'ult', mod: { ultBack: 35 } },
  hoanVu: { name: 'Hoán vũ như thần', desc: 'Đổi vũ khí xong thì mạnh và nhanh hơn trong 1,5 giây, sáu giây một lần.', icon: 'swap', mod: { swapPow: 90 } },
  nguHanh: { name: 'Ngũ hành lưu chuyển', desc: 'Hiệu ứng linh căn kích hoạt thường xuyên gấp rưỡi.', icon: 'star', mod: { elFast: 20 } },
  thuanThe: { name: 'Thuận nước đẩy thuyền', desc: 'Parry thành công thì mạnh hơn 18% trong 2 giây.', icon: 'guard', mod: { parryPow: 120 } },
  hoiKhi: { name: 'Hơi thở của núi', desc: 'Chiêu trúng thì được trả lại nửa ô thể lực, hai giây một lần.', icon: 'body', mod: { skillSta: .5 } },
  camTu: { name: 'Cảm tử hồi sinh', desc: 'Mỗi trận một lần, đòn chí mạng để lại 1 máu.', icon: 'rage', mod: { undying: 1 } },
  huyetChien: { name: 'Càng thương càng hăng', desc: 'Khi máu dưới 35% thì đánh mạnh hơn 14%.', icon: 'claw', mod: { lowPow: .14 } },
  hapHon: { name: 'Hút linh nhập thể', desc: 'Hút 3% sát thương gây ra thành máu.', icon: 'heal', mod: { steal: .03 } },
  tieuDao: { name: 'Tiêu dao hành', desc: 'Đi nhanh hơn 4%, thể lực hồi nhanh hơn 8%.', icon: 'step', mod: { speed: 1.04, sta: 1.08 } },
};
export function menhChoices(c, clean = false, r = Math.random) {
  const n = 3 + (clean ? 1 : 0) + c.fate.reduce((s, id) => s + (FATES[id].insight || 0), 0), l = Object.keys(MENHS).filter(id => !c.menh.includes(id));
  for (let i = l.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, n);
}

// ---------- Cảnh giới ----------
export const REALMS = [
  { name: 'Luyện Khí', need: 100, opens: 'Hai thân pháp và sáu tâm pháp đầu.' },
  { name: 'Trúc Cơ', need: 160, opens: 'Điệp Ảnh Bộ, Quỷ Ảnh Bộ và ba tâm pháp.' },
  { name: 'Kim Đan', need: 240, opens: 'Ô tâm pháp thứ hai, Bàn Thạch Bộ và ba tâm pháp.' },
  { name: 'Nguyên Anh', need: 340, opens: 'Lôi Độn.' },
  { name: 'Hóa Thần', need: 0, opens: 'Lần cải mệnh cuối cùng.' },
];
export const TOP_REALM = REALMS.length - 1;
export const canBreak = c => c.realm < TOP_REALM && c.tv >= REALMS[c.realm].need;
export const tamSlots = c => c.realm >= 2 || c.fate.some(id => FATES[id].twin) ? 2 : 1;
export function gainTv(c, n) { if (c.realm >= TOP_REALM) return 0; const m = REALMS[c.realm].need, was = c.tv; c.tv = Math.min(m, c.tv + n); return c.tv - was; }

// ---------- Độ thuần thục: mỗi lần tung chiêu là một lần luyện ----------
export const TIERS = [['Sơ khuy môn kính', 0], ['Đăng đường nhập thất', 12], ['Lô hỏa thuần thanh', 36], ['Xuất thần nhập hóa', 90], ['Đăng phong tạo cực', 180], ['Phản phác quy chân', 360]];   // bậc cuối ẩn, chỉ hiện khi đã tới
export const XP_MAX = 999;
export const tierOf = n => { let i = 0; while (i + 1 < TIERS.length && n >= TIERS[i + 1][1]) i++; return i; };
export const study = c => Math.max(BIRTHS[c.birth]?.study || 1, ...c.fate.map(id => FATES[id].study || 1));

// ---------- Nhánh chiêu ----------
// Mỗi chiêu có hai nhánh, mang một. Nhánh a mở ở Đăng đường nhập thất, nhánh b ở Lô hỏa thuần thanh.
const each = (m, f) => { for (const k of ['hits', 'zones', 'shots', 'waves']) m[k]?.forEach(f); }, dmg = (m, k) => each(m, q => { q.dmg = Math.round(q.dmg * k); }), cd = (m, k) => { m.cd = Math.round(m.cd * k); };
const status = (m, st) => each(m, q => { q.st = { ...q.st, ...st }; }), own = (m, s) => { m.self = [...(m.self || []), s]; };
export const AFFIX = {
  rong: ['Khai Triển', 'Vùng đánh rộng hơn 18%, sát thương giảm 6%.', m => { dmg(m, .94); each(m, q => { if (q.shape) for (const k of ['arc', 'circle']) if (q.shape[k]) q.shape[k] = Math.round(q.shape[k] * 1.18); if (m.zones?.includes(q)) q.r = Math.round(q.r * 1.18); }); }],
  nang: ['Trầm Trọng', 'Mạnh hơn 15%, hồi chiêu lâu hơn 12%.', m => { dmg(m, 1.15); cd(m, 1.12); }],
  nhanh: ['Tật Phong', 'Hồi chiêu nhanh hơn 22%, tác dụng giảm 10%.', m => { dmg(m, .9); cd(m, .78); m.self?.forEach(s => { if (s.heal) s.heal = Math.round(s.heal * .9); if (s.regenAmt) s.regenAmt *= .9; if (s.doll) s.doll = Math.round(s.doll * .9); }); }],
  khi: ['Ly Thể', 'Vung xong thì phóng thêm một lưỡi khí bay xa.', m => { m.shots = [...(m.shots || []), { t: m.hits.at(-1).t + 2, n: 1, speed: 5.6, r: 10, life: 32, kind: 'blue', dmg: 30, stun: 20, kb: 1.5, look: 'blade' }]; }],
  hut: ['Hấp Nguyên', 'Hút 22% sát thương thành máu, sát thương giảm 5%.', m => { dmg(m, .95); each(m, q => { q.steal = (q.steal || 0) + .22; }); }],
  han: ['Hàn Ý', 'Trúng thì đối thủ đi chậm gần 2 giây.', m => status(m, { slow: 110 })],
  xe: ['Xé Vết', 'Trúng thì đối thủ chảy máu, mất thêm 24 máu.', m => status(m, { bleed: 97 })],
  dinh: ['Định Thân', 'Trúng thì đối thủ bị giữ chân nửa giây, vẫn lướt được.', m => status(m, { root: 40 })],
  giap: ['Hộ Thể', 'Ra chiêu thì được khiên 40 máu trong 3 giây.', m => own(m, { t: 3, shield: 40, shieldT: 180 })],
  tu: ['Tụ Ý', 'Ra chiêu xong được thêm 12 kiếm ý.', m => own(m, { t: 12, qi: 12 })],
  xa: ['Thần Hành', 'Đi xa hơn, với tới xa hơn 25%.', m => { if (m.lunge) m.lunge[2] *= 1.25; m.zones?.forEach(z => { if (z.reach) z.reach = Math.round(z.reach * 1.25); }); m.waves?.forEach(v => { v.r = Math.round(v.r * 1.25); }); m.hits.forEach(h => { if (h.shape.arc && !m.rush) h.shape.arc = Math.round(h.shape.arc * 1.12); }); }],
  day: ['Phân Quang', 'Thêm đạn, mỗi viên yếu hơn.', m => { m.shots.forEach(s => { s.dmg = Math.round(s.dmg * (s.n > 2 ? .84 : .62)); s.n++; if (s.n < 3) { s.spread = Math.max(s.spread || 0, .26); s.off = s.off || 0; } }); }],
  truy: ['Truy Hồn', 'Đạn bám gắt hơn và bay lâu hơn.', m => m.shots.forEach(s => { s.home = Math.max(.03, (s.home || 0) * 1.7); s.life = Math.round(s.life * 1.25); })],
  ben: ['Trường Tồn', 'Kéo dài hơn 25%.', m => { m.zones?.forEach(z => { if (z.dur) z.dur = Math.round(z.dur * 1.25); }); m.self?.forEach(s => { for (const k of ['power', 'haste', 'armorT', 'shieldT', 'drain', 'doll']) if (s[k]) s[k] = Math.round(s[k] * 1.25); if (s.shield) s.shield = Math.round(s.shield * 1.1); }); }],
  gap: ['Súc Địa', 'Giáng xuống nhanh hơn 18%, sát thương giảm 8%.', m => { dmg(m, .92); m.zones.forEach(z => { z.delay = Math.round(z.delay * .82); }); }],
  chan: ['Dư Chấn', 'Đất rung thêm một nhịp ngay sau đó, đỡ được.', m => { const t = m.hits.at(-1)?.t ?? m.zones.at(-1).t + m.zones.at(-1).delay - 24; m.zones = [...(m.zones || []), { t: t + 2, delay: 30, r: 40, kind: 'blue', dmg: 34, stun: 22, kb: 2, at: 'target', reach: 100, fx: 'slam' }]; }],
  pha: ['Phá Thế', 'Thành chiêu đỏ, không đỡ được. Sát thương giảm 26%.', m => { dmg(m, .74); m.hits.forEach(h => { h.kind = 'red'; }); }],
};
export const BRANCH = {
  tramNguyet: ['khi', 'nang'], hoiPhong: ['hut', 'rong'], phaSon: ['gap', 'chan'], cuongPhong: ['xe', 'nhanh'], xuyenVan: ['xa', 'pha'], hoiMa: ['han', 'rong'], anhSat: ['xe', 'nhanh'], thapTu: ['hut', 'day'], bangQuyen: ['chan', 'pha'], lienHoan: ['giap', 'nang'], tanPhong: ['han', 'nhanh'], loanVu: ['rong', 'ben'],
  kiemQuang: ['gap', 'rong'], nguKiem: ['truy', 'day'], kiemTam: ['ben', 'tu'], linhCau: ['truy', 'nang'], thienLoi: ['gap', 'dinh'], linhThuan: ['ben', 'tu'], kimCang: ['ben', 'tu'], chanDia: ['rong', 'chan'], batSon: ['xa', 'hut'],
  khonTran: ['rong', 'ben'], batQuai: ['rong', 'ben'], satTran: ['xe', 'gap'], phaAm: ['han', 'xa'], nhiepHon: ['truy', 'day'], thanhTam: ['giap', 'nhanh'], huyetTram: ['khi', 'hut'], pheHon: ['xe', 'xa'], cuongHuyet: ['tu', 'ben'], thaKhoi: ['ben', 'nhanh'], khoiBao: ['dinh', 'rong'], theThan: ['nhanh', 'nang'],
  linhDan: ['han', 'day'], dapVan: ['giap', 'xa'], hoiXuan: ['giap', 'nhanh'], chanKhi: ['nhanh', 'rong'],
};
for (const id in BRANCH) BRANCH[id].forEach((k, i) => { const m = structuredClone(MOVES[id]), v = id + '~' + 'ab'[i]; AFFIX[k][2](m); MOVES[v] = { ...m, id: v, base: id, branch: AFFIX[k][0] }; });
export const baseOf = id => MOVES[id]?.base || id;
export const branchOpen = (c, id, k) => tierOf(c.xp[id] || 0) >= (k === 'a' ? 1 : 2);
// Mã chiêu thật sự dùng trong trận. free: trong Tập chiêu thì nhánh nào cũng thử được
export const withBranch = (c, id, free) => { const k = c.nhanh?.[id]; return k && (free || branchOpen(c, id, k)) ? id + '~' + k : id; };

export const isAdd = k => MOD[k] === 0;
export function mergeMods(list) { const m = {}; for (const src of list) for (const k in src) m[k] = isAdd(k) ? (m[k] || 0) + src[k] : (m[k] ?? 1) * src[k]; return m; }
for (const [n, o] of Object.entries({ BIRTHS, FATES, TAMS, MENHS })) for (const id in o) for (const k in o[id].mod) if (!(k in MOD)) throw new Error(`${n}.${id}: không có chỉ số ${k}`);
