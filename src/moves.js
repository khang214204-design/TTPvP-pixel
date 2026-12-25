// Bảng số liệu đòn đánh. Mọi mốc thời gian tính bằng khung hình (60 khung = 1 giây).
//
// kind của một đòn:
//   normal: đánh thường. Phá thế đỡ (thành đòn vật), nhưng thua chiêu có giáp.
//   blue:   chiêu xanh. Đỡ được, đỡ đúng lúc (parry) thì đối thủ choáng.
//   red:    chiêu đỏ. Không đỡ được, phải né.
//
// Một đòn có thể gồm:
//   hits:  vùng chém. shape: arc (r bán kính, half nửa góc) hoặc circle (r bán kính quanh mình)
//   zones: vùng báo trên đất, nổ sau delay khung. Có dur thì thành trận tồn tại lâu, cứ tick khung tác động một lần
//   shots: đạn bay. n viên toả đều trong góc spread, home là độ bẻ lái theo mục tiêu
//   waves: vòng sóng loang từ chỗ đứng ra tới bán kính r
//   self:  tác động lên chính mình (hồi máu, khiên, tăng sức, dịch chuyển)
// lunge: [khung bắt đầu, khung kết thúc, tốc độ px/khung]. Tốc độ âm là lùi.
// st: trạng thái gây ra khi trúng, tính bằng khung (slow, root, burn, bleed)

const deg = d => d * Math.PI / 180;
const arc = (r, half) => ({ arc: r, half: deg(half) }), circle = r => ({ circle: r });
const hit = (t, kind, dmg, stun, kb, shape, o) => ({ t, kind, dmg, stun, kb, shape, ...o });
const light = (total, chain, cancel, next, track, lunge, h, o) => ({ type: 'light', total, chain, cancel, next, track, lunge, hits: Array.isArray(h) ? h : h ? [h] : [], ...o });
const UP = { launch: true };

export const MOVES = {
  // ---------- Kiếm ----------
  kiem1: light(24, 12, 11, 'kiem2', 6, [2, 8, 2.6], hit(7, 'normal', 34, 22, 1.6, arc(46, 65)), { name: 'Liên Kiếm', anim: 'l1', vfx: 'arcL' }),
  kiem2: light(24, 12, 11, 'kiem3', 6, [2, 8, 2.6], hit(7, 'normal', 34, 22, 1.6, arc(46, 65)), { name: 'Liên Kiếm', anim: 'l2', vfx: 'arcR' }),
  kiem3: light(28, 15, 13, 'kiem4', 8, [3, 10, 3.4], hit(9, 'normal', 38, 26, 2, arc(54, 35)), { name: 'Liên Kiếm', anim: 'l3', vfx: 'thrust' }),
  kiem4: light(40, 99, 18, null, 11, [5, 13, 3.2], hit(14, 'normal', 58, 30, 5, arc(52, 60), UP), { name: 'Liên Kiếm', anim: 'l4', vfx: 'smash' }),
  tramNguyet: { name: 'Trảm Nguyệt', short: 'Trảm Nguyệt', icon: 'arc', desc: 'Chém vòng trăng khuyết rộng trước mặt, có giáp lúc lấy đà.', type: 'skill', total: 46, cancel: 27, track: 17, cd: 300, armor: true, lunge: [12, 21, 4.2], anim: 's1', vfx: 'moon',
    hits: [hit(21, 'blue', 118, 38, 3.2, arc(78, 80))] },
  hoiPhong: { name: 'Hồi Phong Kiếm', short: 'Hồi Phong', icon: 'spin', desc: 'Xoay ba vòng, hút đối thủ vào rồi hất văng.', type: 'skill', total: 62, cancel: 46, track: 12, cd: 480, armor: true, lunge: [6, 40, .9], anim: 's2', vfx: 'whirl',
    hits: [hit(18, 'blue', 28, 26, 0, circle(66), { pull: 3 }), hit(27, 'blue', 28, 26, 0, circle(66), { pull: 3 }), hit(36, 'blue', 72, 30, 6, circle(72), UP)] },

  // ---------- Đao: chậm, nặng, quét rộng ----------
  dao1: light(30, 16, 15, 'dao2', 9, [3, 10, 3], hit(10, 'normal', 48, 28, 2.2, arc(52, 80)), { name: 'Trảm Đao', anim: 'slashR', vfx: 'arcL', heavy: true }),
  dao2: light(32, 17, 16, 'dao3', 9, [3, 11, 3], hit(11, 'normal', 50, 29, 2.2, arc(52, 80)), { name: 'Trảm Đao', anim: 'slashL', vfx: 'arcR', heavy: true }),
  dao3: light(48, 99, 26, null, 14, [8, 18, 3.4], hit(19, 'normal', 90, 34, 6, arc(56, 55), UP), { name: 'Trảm Đao', anim: 'smash', vfx: 'smash', heavy: true }),
  phaSon: { name: 'Phá Sơn Đao', short: 'Phá Sơn', icon: 'smash', desc: 'Nhảy bổ xuống, đất nứt thành vùng. Không đỡ được.', type: 'skill', total: 60, cancel: 44, track: 16, cd: 420, armor: true, lunge: [10, 28, 3.6], anim: 'leap',
    zones: [{ t: 6, delay: 24, r: 46, kind: 'red', dmg: 118, stun: 40, kb: 4, launch: true, at: 'target', reach: 78, fx: 'slam' }] },
  cuongPhong: { name: 'Cuồng Phong Trảm', short: 'Cuồng Phong', icon: 'spin', desc: 'Vừa xoay đao vừa tiến tới, trúng liên tiếp bốn lần.', type: 'skill', total: 72, cancel: 56, track: 40, cd: 540, armor: true, lunge: [10, 48, 1.9], anim: 'spin', vfx: 'whirl',
    hits: [18, 28, 38].map(t => hit(t, 'blue', 32, 26, .6, circle(58))).concat(hit(48, 'blue', 48, 30, 6, circle(62), UP)) },

  // ---------- Thương: tầm xa, góc hẹp ----------
  thuong1: light(26, 13, 12, 'thuong2', 7, [2, 8, 2.2], hit(8, 'normal', 23, 22, 1.8, arc(72, 20)), { name: 'Liên Thương', anim: 'thrust', vfx: 'thrust' }),
  thuong2: light(27, 14, 13, 'thuong3', 7, [2, 9, 2.2], hit(9, 'normal', 23, 23, 1.4, arc(66, 62)), { name: 'Liên Thương', anim: 'slashR', vfx: 'arcL' }),
  thuong3: light(28, 14, 13, 'thuong4', 7, [2, 9, 2.4], hit(9, 'normal', 28, 24, 1.4, arc(66, 62)), { name: 'Liên Thương', anim: 'slashL', vfx: 'arcR' }),
  thuong4: light(42, 99, 20, null, 11, [6, 14, 4], hit(15, 'normal', 54, 30, 6, arc(80, 22), UP), { name: 'Liên Thương', anim: 'thrust', vfx: 'thrust' }),
  xuyenVan: { name: 'Xuyên Vân Thương', short: 'Xuyên Vân', icon: 'thrust', desc: 'Lao đi một quãng dài, đâm xuyên và hất ngã.', type: 'skill', total: 52, cancel: 38, track: 15, cd: 330, armor: true, lunge: [17, 29, 8.2], rush: true, anim: 'thrust', vfx: 'pierce',
    hits: [hit(18, 'blue', 92, 36, 5, arc(56, 45), { until: 29, launch: true })] },
  hoiMa: { name: 'Hồi Mã Thương', short: 'Hồi Mã', icon: 'hook', desc: 'Lùi lại né đòn rồi quật vòng, kéo đối thủ về phía mình.', type: 'skill', total: 54, cancel: 38, track: 26, cd: 420, lunge: [2, 12, -4.6], dodge: 12, anim: 'slashR', vfx: 'moon',
    hits: [hit(27, 'blue', 84, 40, 0, arc(98, 65), { pull: 5.5 })] },

  // ---------- Song nhận: rất nhanh, tầm ngắn ----------
  song1: light(17, 8, 7, 'song2', 5, [1, 6, 3.4], hit(5, 'normal', 17, 19, 1.2, arc(40, 60)), { name: 'Song Ảnh', anim: 'dualR', vfx: 'arcL' }),
  song2: light(17, 8, 7, 'song3', 5, [1, 6, 3.4], hit(5, 'normal', 17, 19, 1.2, arc(40, 60)), { name: 'Song Ảnh', anim: 'dualL', vfx: 'arcR' }),
  song3: light(18, 9, 8, 'song4', 5, [1, 6, 3.4], hit(5, 'normal', 18, 20, 1.2, arc(40, 60)), { name: 'Song Ảnh', anim: 'dualR', vfx: 'arcL' }),
  song4: light(22, 11, 10, 'song5', 6, [1, 7, 3.4], [hit(5, 'normal', 12, 20, .8, arc(42, 70)), hit(10, 'normal', 12, 20, .8, arc(42, 70))], { name: 'Song Ảnh', anim: 'dualX', vfx: 'cross' }),
  song5: light(34, 99, 16, null, 8, [3, 10, 3.6], hit(11, 'normal', 40, 28, 5, arc(46, 70), UP), { name: 'Song Ảnh', anim: 'dualX', vfx: 'cross' }),
  anhSat: { name: 'Ảnh Sát', short: 'Ảnh Sát', icon: 'blink', desc: 'Tan vào bóng, hiện ra sau lưng đối thủ và đâm.', type: 'skill', total: 40, cancel: 27, track: 20, cd: 360, anim: 'dualX', vfx: 'cross', dodge: 14,
    self: [{ t: 11, blink: 165 }], hits: [hit(20, 'blue', 92, 36, 2, arc(50, 90))] },
  thapTu: { name: 'Thập Tự Phong', short: 'Thập Tự', icon: 'cross', desc: 'Chém chéo hai nhát, phóng ra hai lưỡi gió.', type: 'skill', total: 44, cancel: 28, track: 15, cd: 400, armor: true, lunge: [8, 16, 3], anim: 'dualX', vfx: 'cross',
    hits: [hit(16, 'blue', 40, 28, 1, arc(56, 70)), hit(22, 'blue', 46, 32, 4, arc(60, 70), UP)],
    shots: [{ t: 22, n: 2, spread: deg(16), speed: 5.2, r: 9, life: 34, kind: 'blue', dmg: 40, stun: 24, kb: 2, look: 'blade' }] },

  // ---------- Quyền: áp sát, phá thế ----------
  quyen1: light(18, 9, 8, 'quyen2', 5, [1, 6, 3.2], hit(5, 'normal', 17, 20, 1.2, arc(38, 50), { post: 4 }), { name: 'Bôn Quyền', anim: 'punchR', vfx: 'punch' }),
  quyen2: light(18, 9, 8, 'quyen3', 5, [1, 6, 3.2], hit(5, 'normal', 17, 20, 1.2, arc(38, 50), { post: 4 }), { name: 'Bôn Quyền', anim: 'punchL', vfx: 'punch' }),
  quyen3: light(25, 13, 12, 'quyen4', 7, [2, 8, 3.6], hit(8, 'normal', 24, 25, 1.6, arc(42, 60), { post: 5 }), { name: 'Bôn Quyền', anim: 'kick', vfx: 'arcL' }),
  quyen4: light(38, 99, 18, null, 9, [4, 11, 3.8], hit(12, 'normal', 46, 30, 7, arc(44, 50), { launch: true, post: 8 }), { name: 'Bôn Quyền', anim: 'punchR', vfx: 'punch' }),
  bangQuyen: { name: 'Băng Sơn Kình', short: 'Băng Sơn', icon: 'fist', desc: 'Dồn lực một quyền lao tới, đánh văng rất xa.', type: 'skill', total: 48, cancel: 32, track: 17, cd: 320, armor: true, lunge: [14, 23, 7], rush: true, anim: 'punchR', vfx: 'punch',
    hits: [hit(16, 'blue', 82, 38, 9, arc(46, 55), { until: 23, launch: true, post: 14 })] },
  lienHoan: { name: 'Liên Hoàn Quyền', short: 'Liên Hoàn', icon: 'multi', desc: 'Sáu quyền liên tiếp không cho đối thủ thở.', type: 'skill', total: 64, cancel: 48, track: 40, cd: 460, armor: true, lunge: [6, 42, 1.8], anim: 'flurry', vfx: 'punch',
    hits: [12, 18, 24, 30, 36].map(t => hit(t, 'blue', 15, 24, .4, arc(44, 55), { post: 3 })).concat(hit(44, 'blue', 40, 30, 6, arc(48, 60), { launch: true, post: 8 })) },

  // ---------- Quạt: đánh xa, cận chiến yếu ----------
  quat1: light(27, 14, 13, 'quat2', 9, null, null, { name: 'Phong Nhận', anim: 'slashR', vfx: 'arcL', shots: [{ t: 9, n: 1, speed: 5.8, r: 10, life: 26, kind: 'normal', dmg: 31, stun: 22, kb: 1.4, look: 'blade' }] }),
  quat2: light(27, 14, 13, 'quat3', 9, null, null, { name: 'Phong Nhận', anim: 'slashL', vfx: 'arcR', shots: [{ t: 9, n: 1, speed: 5.8, r: 10, life: 26, kind: 'normal', dmg: 31, stun: 22, kb: 1.4, look: 'blade' }] }),
  quat3: light(42, 99, 20, null, 13, null, null, { name: 'Phong Nhận', anim: 'spinS', vfx: 'whirl', shots: [{ t: 14, n: 3, spread: deg(44), speed: 5, r: 9, life: 28, kind: 'normal', dmg: 42, stun: 26, kb: 4, launch: true, look: 'blade' }] }),
  tanPhong: { name: 'Tản Phong Phiến', short: 'Tản Phong', icon: 'gust', desc: 'Quạt một luồng gió mạnh, thổi bay người đứng gần và lùi ra xa.', type: 'skill', total: 42, cancel: 26, track: 13, cd: 340, armor: true, lunge: [15, 27, -4.4], anim: 'slashR', vfx: 'moon',
    hits: [hit(14, 'blue', 84, 32, 9, arc(76, 65), UP)] },
  loanVu: { name: 'Loạn Vũ Cuồng Phong', short: 'Loạn Vũ', icon: 'cyclone', desc: 'Gọi một cơn lốc lên chỗ đối thủ, hút và cắt liên tục.', type: 'skill', total: 40, cancel: 28, track: 14, cd: 540, anim: 'cast',
    zones: [{ t: 12, delay: 30, dur: 110, tick: 18, r: 42, kind: 'blue', dmg: 17, at: 'target', reach: 200, fx: 'cyclone', suck: .9, st: { slow: 20 } }] },

  // ---------- Chưa nhập môn ----------
  docSuc: { name: 'Dốc Hết Sức', short: 'Dốc Sức', icon: 'ult', desc: 'Chưa học ai, chỉ biết dồn hết sức vào một nhát.', type: 'ult', total: 74, cancel: 99, track: 26, armor: true, superArmor: true, lunge: [28, 38, 10], rush: true, resume: 44, anim: 'ult', vfx: 'dashcut', cine: 'cut',
    hits: [hit(30, 'red', 240, 40, 0, arc(46, 100), { until: 38, ult: 'docSuc' })] },
  // ---------- Kiếm tu ----------
  kiemQuang: { name: 'Kiếm Quang', short: 'Kiếm Quang', icon: 'sword', desc: 'Đánh dấu một điểm, kiếm giáng từ trời. Không đỡ được.', type: 'skill', total: 34, cancel: 22, track: 14, cd: 600, anim: 's3',
    zones: [{ t: 14, delay: 40, r: 36, kind: 'red', dmg: 120, stun: 40, kb: 2, launch: true, at: 'target', reach: 190, fx: 'sword' }] },
  nguKiem: { name: 'Ngự Kiếm Thuật', short: 'Ngự Kiếm', icon: 'shots', desc: 'Ba thanh phi kiếm nối nhau bay theo đối thủ.', type: 'skill', total: 40, cancel: 28, track: 26, cd: 480, anim: 'cast',
    shots: [[10, -.5], [17, .5], [24, 0]].map(([t, off]) => ({ t, n: 1, off, speed: 4.4, r: 8, life: 70, home: .045, kind: 'blue', dmg: 40, stun: 24, kb: 1.5, look: 'sword' })) },
  kiemTam: { name: 'Kiếm Tâm Thông Minh', short: 'Kiếm Tâm', icon: 'buff', desc: 'Trong 6 giây, đòn mạnh hơn 18% và đi nhanh hơn.', type: 'skill', use: 'buff', total: 30, cancel: 20, cd: 900, anim: 'focus', self: [{ t: 14, power: 360, haste: 360 }] },
  doanVan: { name: 'Nhất Kiếm Đoạn Vân', short: 'Đoạn Vân', icon: 'ult', desc: 'Một kiếm lướt qua, bốn nhát chém nở sau lưng.', type: 'ult', total: 74, cancel: 99, track: 26, armor: true, superArmor: true, lunge: [28, 38, 11], rush: true, resume: 44, anim: 'ult', vfx: 'dashcut', cine: 'cut',
    hits: [hit(30, 'red', 280, 40, 0, arc(48, 100), { until: 38, ult: 'doanVan' })] },

  // ---------- Pháp tu ----------
  linhCau: { name: 'Đại Linh Cầu', short: 'Linh Cầu', icon: 'orb', desc: 'Cầu linh lực lớn bay chậm, bám theo đối thủ.', type: 'skill', total: 44, cancel: 32, track: 20, cd: 380, anim: 'push',
    shots: [{ t: 20, n: 1, speed: 3.3, r: 17, life: 100, home: .03, kind: 'blue', dmg: 106, stun: 36, kb: 5, launch: true, look: 'orb' }] },
  thienLoi: { name: 'Dẫn Thiên Lôi', short: 'Thiên Lôi', icon: 'bolt', desc: 'Ba tia sét lần lượt đánh vào chỗ đối thủ đứng.', type: 'skill', total: 46, cancel: 40, track: 20, cd: 560, anim: 'cast',
    zones: [10, 22, 34].map(t => ({ t, delay: 36, r: 29, kind: 'red', dmg: 52, stun: 30, kb: 1, at: 'target', reach: 230, fx: 'bolt' })) },
  linhThuan: { name: 'Hộ Thể Linh Thuẫn', short: 'Linh Thuẫn', icon: 'shield', desc: 'Khiên hút 130 sát thương trong 6 giây. Còn khiên thì không bị choáng.', type: 'skill', use: 'buff', total: 26, cancel: 18, cd: 840, anim: 'focus', self: [{ t: 10, shield: 130, shieldT: 360 }] },
  vanPhap: { name: 'Vạn Pháp Quy Nguyên', short: 'Vạn Pháp', icon: 'ult', desc: 'Khoá một vùng lớn rồi dội cả trời linh lực xuống.', type: 'ult', total: 70, cancel: 99, track: 20, armor: true, superArmor: true, resume: 50, anim: 'cast', cine: 'rain',
    zones: [{ t: 10, delay: 34, r: 58, kind: 'red', dmg: 270, stun: 40, kb: 0, at: 'target', reach: 200, fx: 'ring', ult: 'vanPhap' }] },

  // ---------- Thể tu ----------
  kimCang: { name: 'Kim Cang Bất Hoại', short: 'Kim Cang', icon: 'body', desc: 'Trong 4 giây không bị choáng và giảm 30% sát thương nhận vào.', type: 'skill', use: 'buff', total: 26, cancel: 18, cd: 840, anim: 'focus', self: [{ t: 10, armorT: 240 }] },
  chanDia: { name: 'Chấn Địa Cước', short: 'Chấn Địa', icon: 'stomp', desc: 'Giậm chân làm đất rung một vòng rộng quanh mình.', type: 'skill', total: 50, cancel: 36, track: 10, cd: 400, armor: true, anim: 'stomp',
    hits: [hit(20, 'blue', 96, 38, 6, circle(86), { launch: true, post: 12 })], vfx: 'quake' },
  batSon: { name: 'Bạt Sơn Trảo', short: 'Bạt Sơn', icon: 'claw', desc: 'Vươn tay bắt lấy đối thủ kéo sát vào. Không đỡ được.', type: 'skill', total: 48, cancel: 27, track: 18, cd: 460, armor: true, lunge: [16, 24, 5], anim: 'claw', vfx: 'claw',
    hits: [hit(22, 'red', 76, 48, 0, arc(74, 40), { pull: 7 })] },
  thienQuan: { name: 'Thiên Quân Nhất Kích', short: 'Thiên Quân', icon: 'ult', desc: 'Áp sát, nện liên hồi rồi kết bằng một quyền nặng ngàn cân.', type: 'ult', total: 72, cancel: 99, track: 26, armor: true, superArmor: true, lunge: [24, 38, 7.5], rush: true, resume: 48, anim: 'punchR', vfx: 'punch', cine: 'beat',
    hits: [hit(28, 'red', 285, 40, 0, arc(48, 80), { until: 38, ult: 'thienQuan' })] },

  // ---------- Trận tu ----------
  khonTran: { name: 'Khốn Tiên Trận', short: 'Khốn Trận', icon: 'trap', desc: 'Đặt trận dưới chân đối thủ, giữ chân ai còn đứng trong đó. Vẫn lướt ra được.', type: 'skill', total: 34, cancel: 22, track: 14, cd: 460, anim: 'cast',
    zones: [{ t: 10, delay: 32, dur: 130, tick: 26, r: 46, kind: 'blue', dmg: 14, at: 'target', reach: 210, fx: 'seal', st: { root: 28 } }] },
  batQuai: { name: 'Bát Quái Trận', short: 'Bát Quái', icon: 'bagua', desc: 'Trận 6 giây quanh mình: hồi thể lực và kiếm ý, đối thủ vào thì chậm lại.', type: 'skill', use: 'buff', total: 32, cancel: 20, cd: 840, anim: 'stomp',
    zones: [{ t: 12, delay: 12, dur: 360, tick: 30, r: 64, kind: 'blue', dmg: 8, at: 'self', fx: 'bagua', st: { slow: 40 }, aura: { sta: .24, qi: 1.6, heal: 5 } }] },
  satTran: { name: 'Ngũ Hành Sát Trận', short: 'Sát Trận', icon: 'star', desc: 'Năm trận nhãn nổ quanh đối thủ rồi nổ ở giữa. Không đỡ được.', type: 'skill', total: 42, cancel: 30, track: 14, cd: 580, anim: 'cast',
    zones: [0, 1, 2, 3, 4].map(i => ({ t: 10, delay: 32 + i * 5, r: 24, kind: 'red', dmg: 55, stun: 30, kb: 1, at: 'target', reach: 200, ring: [46, i / 5], fx: 'slam' })).concat({ t: 12, delay: 66, r: 32, kind: 'red', dmg: 92, stun: 36, kb: 3, launch: true, at: 'target', reach: 200, fx: 'sword' }) },
  chuThien: { name: 'Chu Thiên Tinh Trận', short: 'Chu Thiên', icon: 'ult', desc: 'Sao trời xếp thành trận, khoá đối thủ ở giữa.', type: 'ult', total: 70, cancel: 99, track: 20, armor: true, superArmor: true, resume: 50, anim: 'cast', cine: 'star',
    zones: [{ t: 8, delay: 36, r: 62, kind: 'red', dmg: 270, stun: 40, kb: 0, at: 'target', reach: 190, fx: 'seal', ult: 'chuThien' }] },

  // ---------- Âm tu ----------
  phaAm: { name: 'Phá Âm Khúc', short: 'Phá Âm', icon: 'wave', desc: 'Hai vòng sóng âm loang rộng dần. Lướt xuyên qua hoặc đỡ.', type: 'skill', total: 48, cancel: 38, track: 12, cd: 400, anim: 'flute',
    waves: [{ t: 14, speed: 3.6, r: 150, kind: 'blue', dmg: 44, stun: 26, kb: 2 }, { t: 30, speed: 3.6, r: 150, kind: 'blue', dmg: 54, stun: 30, kb: 5, launch: true }] },
  nhiepHon: { name: 'Nhiếp Hồn Khúc', short: 'Nhiếp Hồn', icon: 'notes', desc: 'Năm nốt nhạc trôi chậm bám theo, trúng thì chậm chân.', type: 'skill', total: 44, cancel: 32, track: 16, cd: 460, anim: 'flute',
    shots: [{ t: 16, n: 5, spread: deg(110), speed: 2.7, r: 8, life: 110, home: .035, kind: 'blue', dmg: 27, stun: 22, kb: .8, look: 'note', st: { slow: 80 } }] },
  thanhTam: { name: 'Thanh Tâm Chú', short: 'Thanh Tâm', icon: 'heal', desc: 'Hồi dần 110 máu trong 5 giây, xoá trạng thái xấu.', type: 'skill', use: 'heal', total: 40, cancel: 30, cd: 1080, anim: 'flute', self: [{ t: 20, regen: 300, regenAmt: 110 / 300, cleanse: true }] },
  cuuTieu: { name: 'Cửu Tiêu Huyền Âm', short: 'Cửu Tiêu', icon: 'ult', desc: 'Một tiếng ngân nhấn chìm cả sân. Lướt đúng lúc để thoát.', type: 'ult', total: 74, cancel: 99, track: 20, armor: true, superArmor: true, resume: 52, anim: 'flute', cine: 'wave',
    waves: [{ t: 30, speed: 5.6, r: 175, kind: 'red', dmg: 262, stun: 40, kb: 0, ult: 'cuuTieu' }] },

  // ---------- Ma tu ----------
  huyetTram: { name: 'Huyết Ảnh Trảm', short: 'Huyết Ảnh', icon: 'cross', desc: 'Mất 35 máu để chém một nhát cực rộng. Không đỡ được.', type: 'skill', total: 48, cancel: 32, track: 18, cd: 420, armor: true, lunge: [14, 23, 5], anim: 's1', vfx: 'blood', self: [{ t: 6, cost: 35 }],
    hits: [hit(23, 'red', 134, 40, 4, arc(82, 85), UP)] },
  pheHon: { name: 'Phệ Hồn Trảo', short: 'Phệ Hồn', icon: 'claw', desc: 'Lao tới cào xé, hút nửa sát thương thành máu.', type: 'skill', total: 42, cancel: 27, track: 15, cd: 420, armor: true, lunge: [11, 21, 6.2], rush: true, anim: 'claw', vfx: 'claw',
    hits: [hit(15, 'blue', 78, 34, 3, arc(48, 65), { until: 21, steal: .5 })] },
  cuongHuyet: { name: 'Cuồng Huyết', short: 'Cuồng Huyết', icon: 'rage', desc: 'Trong 5 giây mạnh hơn 18%, nhanh hơn, nhưng mất máu dần.', type: 'skill', use: 'buff', total: 26, cancel: 16, cd: 780, anim: 'roar', self: [{ t: 10, power: 300, haste: 300, drain: 300 }] },
  huyetHai: { name: 'Huyết Hải Vô Biên', short: 'Huyết Hải', icon: 'ult', desc: 'Hoá thành bóng máu xé qua đối thủ, hút lại một phần máu.', type: 'ult', total: 74, cancel: 99, track: 24, armor: true, superArmor: true, lunge: [26, 38, 9.5], rush: true, resume: 46, anim: 'claw', vfx: 'dashcut', cine: 'blood',
    hits: [hit(28, 'red', 265, 40, 0, arc(50, 100), { until: 38, ult: 'huyetHai', steal: .35 })] },

  // ---------- Khôi lỗi tu: rối gỗ đánh thay, bản thân yếu ----------
  thaKhoi: { name: 'Thả Khôi Lỗi', short: 'Khôi Lỗi', icon: 'doll', desc: 'Thả rối gỗ ra đuổi đánh đối thủ trong 9 giây. Có rối rồi thì gọi nó về bên mình.', type: 'skill', use: 'summon', total: 30, cancel: 20, track: 12, cd: 420, anim: 'cast', self: [{ t: 12, doll: 540 }] },
  khoiBao: { name: 'Khôi Lỗi Bạo', short: 'Khôi Bạo', icon: 'burst', desc: 'Cho rối nổ tung, chưa có rối thì ném lõi nổ. Không đỡ được.', type: 'skill', total: 36, cancel: 24, track: 14, cd: 420, anim: 'cast',
    zones: [{ t: 10, delay: 34, r: 50, kind: 'red', dmg: 124, stun: 38, kb: 5, launch: true, at: 'doll', reach: 150, fx: 'slam' }] },
  theThan: { name: 'Thế Thân', short: 'Thế Thân', icon: 'blink', desc: 'Đổi chỗ với rối, hoặc lùi xa để lại một con rối. Bất tử trong lúc đổi, và bẫy nổ ở chỗ cũ.', type: 'skill', total: 28, cancel: 18, track: 1, cd: 480, dodge: 20, anim: 'focus', self: [{ t: 6, switchDoll: 120 }],
    zones: [{ t: 4, delay: 30, r: 38, kind: 'blue', dmg: 76, stun: 32, kb: 4, launch: true, at: 'self', fx: 'ring' }] },
  vanKhoi: { name: 'Vạn Khôi Triều Bái', short: 'Vạn Khôi', icon: 'ult', desc: 'Cả bầy rối từ dưới đất trồi lên vây đánh một người.', type: 'ult', total: 70, cancel: 99, track: 20, armor: true, superArmor: true, resume: 50, anim: 'cast', cine: 'dolls',
    zones: [{ t: 10, delay: 34, r: 60, kind: 'red', dmg: 265, stun: 40, kb: 0, at: 'target', reach: 190, fx: 'seal', ult: 'vanKhoi' }] },

  // ---------- Chiêu nhập môn, ai cũng dùng được ----------
  linhDan: { name: 'Linh Đạn', short: 'Linh Đạn', icon: 'dot', desc: 'Bắn một viên linh lực nhanh. Hồi chiêu ngắn.', type: 'skill', total: 30, cancel: 20, track: 11, cd: 210, anim: 'push',
    shots: [{ t: 11, n: 1, speed: 6.2, r: 8, life: 40, home: .012, kind: 'blue', dmg: 52, stun: 26, kb: 2.5, look: 'orb' }] },
  dapVan: { name: 'Đạp Vân Bộ', short: 'Đạp Vân', icon: 'step', desc: 'Lướt xa một nhịp mà không tốn thể lực, bất tử lúc bay.', type: 'skill', use: 'move', total: 24, cancel: 15, cd: 420, lunge: [2, 14, 8.6], rush: true, steer: true, dodge: 16, anim: 'dashp' },
  hoiXuan: { name: 'Hồi Xuân Quyết', short: 'Hồi Xuân', icon: 'heal', desc: 'Vận công hồi 90 máu. Bị đánh trúng lúc vận công thì mất.', type: 'skill', use: 'heal', total: 58, cancel: 50, cd: 1200, anim: 'focus', self: [{ t: 44, heal: 90 }] },
  chanKhi: { name: 'Chấn Khí', short: 'Chấn Khí', icon: 'burst', desc: 'Bung khí ra nhanh, đẩy đối thủ khỏi người mình.', type: 'skill', total: 34, cancel: 22, track: 6, cd: 330, armor: true, anim: 'roar', vfx: 'quake',
    hits: [hit(11, 'blue', 50, 28, 9, circle(56), UP)] },

  // ---------- Boss ----------
  b1: { name: 'Hoành Tảo', type: 'boss', total: 96, track: 24, lunge: [26, 34, 3], anim: 'b1', vfx: 'bossArc',
    hits: [hit(34, 'blue', 65, 30, 3, arc(92, 85)), hit(62, 'blue', 75, 34, 6, arc(96, 85), { launch: true, lunge: 4, retrack: true })] },
  b2: { name: 'Khai Sơn', type: 'boss', total: 108, track: 26, anim: 'b2',
    zones: [{ t: 8, delay: 42, r: 50, kind: 'red', dmg: 115, stun: 40, kb: 5, launch: true, at: 'front', reach: 66, fx: 'slam' }] },
  b3: { name: 'Xung Trận', type: 'boss', total: 92, track: 34, lunge: [36, 58, 7], rush: true, anim: 'b3', vfx: 'bossRush',
    hits: [hit(38, 'blue', 90, 36, 7, arc(46, 80), { until: 58, launch: true })] },
  b4: { name: 'Huyết Sát Hoàn', type: 'boss', total: 100, track: 10, anim: 'b4',
    zones: [{ t: 4, delay: 48, r: 104, kind: 'red', dmg: 105, stun: 40, kb: 8, launch: true, at: 'self', fx: 'ring' }] },
  b5: { name: 'Huyết Lôi', type: 'boss', total: 130, track: 20, anim: 'b5',
    zones: [0, 1, 2, 3, 4].map(i => ({ t: 20 + i * 16, delay: 44, r: 30, kind: 'red', dmg: 65, stun: 34, kb: 2, launch: true, at: 'target', reach: 999, fx: 'bolt' })) },
  bLine: { name: 'Địa Liệt', type: 'boss', total: 110, track: 22, anim: 'b2',
    zones: [0, 1, 2, 3, 4].map(i => ({ t: 24, delay: 28 + i * 8, r: 27, kind: 'red', dmg: 80, stun: 34, kb: 3, launch: true, at: 'front', reach: 48 + i * 42, fx: 'spike' })) },
  bWave: { name: 'Chấn Hồn Chung', type: 'boss', total: 120, track: 20, anim: 'b4',
    waves: [36, 62, 88].map((t, i) => ({ t, speed: 3.2, r: 190, kind: 'blue', dmg: 55, stun: 28, kb: 4, launch: i === 2 })) },
  bRing: { name: 'Băng Vũ', type: 'boss', total: 112, track: 20, anim: 'b5',
    shots: [34, 58, 82].map((t, i) => ({ t, n: 12, spread: Math.PI * 2, turn: i * .13, speed: 2.7, r: 8, life: 90, kind: 'blue', dmg: 42, stun: 24, kb: 2, look: 'ice', st: { slow: 50 } })) },
  bLava: { name: 'Dung Nham Trào', type: 'boss', total: 116, track: 20, anim: 'b2',
    zones: [0, 1, 2].map(i => ({ t: 16 + i * 18, delay: 46, dur: 170, tick: 20, r: 40, kind: 'red', dmg: 20, at: 'target', reach: 999, fx: 'lava', st: { burn: 60 } })) },
  bAxe: { name: 'Phi Phủ', type: 'boss', total: 100, track: 34, anim: 'b1x',
    shots: [{ t: 36, n: 1, speed: 4.2, r: 20, life: 90, home: .02, kind: 'blue', dmg: 85, stun: 34, kb: 5, launch: true, look: 'axe' }] },
  bBolt: { name: 'Cơ Quan Nỏ', type: 'boss', total: 116, track: 80, anim: 'b3x',
    shots: [32, 54, 76].map(t => ({ t, n: 5, spread: deg(64), speed: 4.6, r: 7, life: 70, kind: 'blue', dmg: 40, stun: 24, kb: 2, look: 'dart' })) },
};
for (const id in MOVES) { const m = MOVES[id]; m.id = id; m.hits ??= []; m.track ??= 1; m.cancel ??= 99; }

// Tầm với của một đòn, để máy biết khi nào nên dùng
export function moveReach(id) {
  const m = MOVES[id]; let r = 0;
  const go = m.lunge && m.lunge[2] > 0 ? (m.lunge[1] - m.lunge[0]) * m.lunge[2] : 0;
  for (const h of m.hits) r = Math.max(r, (h.shape.arc || h.shape.circle) + go * .8 - 14);
  for (const z of m.zones || []) r = Math.max(r, z.at === 'target' || z.at === 'doll' ? Math.min(150, z.reach) : z.at === 'front' ? z.reach : z.r - 10);
  for (const s of m.shots || []) r = Math.max(r, Math.min(170, s.speed * s.life * .85));
  for (const v of m.waves || []) r = Math.max(r, v.r * .8);
  if (m.self?.some(s => s.blink)) r = Math.max(r, 150);
  return r;
}
// Dấu báo của đòn: khung chạm sớm nhất và màu chiêu
export const moveKind = m => (m.zones?.[0] || m.hits[0] || m.shots?.[0] || m.waves?.[0])?.kind || (m.type === 'light' ? 'normal' : 'buff');

export const WEAPONS = {
  kiem:   { name: 'Kiếm', short: 'Kiếm', combo: 'kiem1', skills: ['tramNguyet', 'hoiPhong'], desc: 'Cân bằng, đổi thế nhanh. Hợp với người mới.', stat: [3, 3, 3] },
  dao:    { name: 'Đại đao', short: 'Đao', combo: 'dao1', skills: ['phaSon', 'cuongPhong'], desc: 'Chậm mà nặng, quét rộng, ba nhát đã ngã người.', stat: [5, 1, 3] },
  thuong: { name: 'Trường thương', short: 'Thương', combo: 'thuong1', skills: ['xuyenVan', 'hoiMa'], desc: 'Đâm xa nhất trong các vũ khí cận chiến, nhưng góc hẹp.', stat: [3, 2, 4] },
  song:   { name: 'Song nhận', short: 'Song', combo: 'song1', skills: ['anhSat', 'thapTu'], desc: 'Hai lưỡi ngắn, nhanh nhất, phải áp sát.', stat: [2, 5, 1] },
  quyen:  { name: 'Quyền sáo', short: 'Quyền', combo: 'quyen1', skills: ['bangQuyen', 'lienHoan'], desc: 'Tay không bọc sắt, phá thế Boss rất nhanh.', stat: [3, 4, 1] },
  quat:   { name: 'Quạt sắt', short: 'Quạt', combo: 'quat1', skills: ['tanPhong', 'loanVu'], desc: 'Quạt ra lưỡi gió từ xa, bị áp sát thì vất vả.', stat: [2, 3, 5], want: 92 },
};
export const COMMON = ['linhDan', 'dapVan', 'hoiXuan', 'chanKhi'];
export const SLOTS = ['s1', 's2', 's3', 's4', 's5'];

// Chỉ số nhân. Tộc và kiểu tu chỉnh các số này, mọi thứ khác giữ nguyên.
export const MOD = { hp: 1, speed: 1, light: 1, skill: 1, taken: 1, sta: 1, qi: 1, cd: 1, heal: 1, steal: 0, parry: 0, perfect: 0, zone: 1, undying: 0,
  // Bị động cộng dồn: khí vận, tâm pháp, cải mệnh
  startShield: 0, startQi: 0, resist: 0,          // có sẵn khi vào trận, và rút ngắn trạng thái xấu
  lowPow: 0, comboPow: 0, nearPow: 0, farPow: 0,  // mạnh hơn khi máu thấp, từ đòn thứ tư, khi áp sát, khi ở xa
  parryHeal: 0, parryPow: 0, dodgePow: 0, thorn: 0, idleHeal: 0,
  flySword: 0, hitShield: 0, dashBlade: 0, ultBack: 0, swapPow: 0, elFast: 0, skillSta: 0, lightCd: 0 };

const KIT = { weapons: ['kiem', 'dao'], s3: 'kiemQuang', s4: 'nguKiem', s5: 'linhDan', ult: 'doanVan' };
export const FIGHTERS = {
  hero:  { id: 'hero',  name: 'Hàn Châu',  hp: 1000, r: 11, speed: 1.9, kit: KIT, el: 'thuy' },
  rival: { id: 'rival', name: 'Tịch Nhan', hp: 1000, r: 11, speed: 1.9, kit: KIT, el: 'hoa' },
  boss:  { id: 'boss',  name: 'Huyết Giáp Khôi', hp: 2300, r: 22, speed: 1.15, heavy: true, moves: ['b1', 'b2', 'b3', 'b4', 'b5'] },
};

export const RULES = {
  arena: 222,
  staMax: 5, staRegen: 0.011, staDelay: 34,
  parry: 11,           // số khung đầu của thế đỡ được tính là parry
  parryRest: 20,       // phải thả nút lâu hơn mức này thì parry mới đủ dài lại
  parryMash: 4,        // cửa sổ parry khi bấm liên tục
  guardMin: 12,
  step: { len: 20, inv: 13, speed: 6.4, cost: 1, go: 11 },   // bước lướt gốc, thân pháp thay bộ số này
  lowHp: .35, near: 34, far: 110, idleHeal: 240, swordHits: 8, shieldHits: 8,
  perfect: 11,         // né chuẩn: đòn chạm trong số khung này
  breakCost: 2, breakCd: 540,
  maxCombo: 11,
  bufferFrames: 11,
  swapCd: 50,
  power: 1.18, haste: 1.16, slow: .6,
};
