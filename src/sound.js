// Âm thanh của game: nhạc nền theo vùng, nhạc giao đấu, nhạc Boss, tiếng môi trường và tiếng động.
// Dùng thay cho audio.js, giữ nguyên các hàm cũ: unlock, setSound, setMood, pause, play. Thêm: setPlace, setBoss, setVolume.
// Tệp nhạc chỉ tải khi cần, nên vào game không phải chờ. Nguồn và giấy phép: assets/audio/LICENSES.md
const url = p => new URL('../assets/audio/' + p, import.meta.url);

export const LOOPS = { trung: 45.71429, bac: 48, dong: 50, tay: 50, nam: 50.52633, minh: 53.33333, dau: 50, dau2: 51.42857, dau3: 46.45161, boss: 51.2, nang: 53.33333 };
// Mỗi map: nhạc của vực, rồi các cặp tiếng môi trường và độ to
export const PLACE = {
  thon: ['trung', 'chim', .5], vanKiem: ['trung', 'gio', .55], dan: ['trung', 'gio', .4],
  trung: ['bac', 'la', .5], tuyet: ['bac', 'tuyet', .6],
  truc: ['dong', 'dem', .45], sen: ['dong', 'nuoc', .5], ho: ['dong', 'nuoc', .45, 'dem', .3],
  coc: ['tay', 'gio', .5], dothi: ['tay', 'gio', .35], xuong: ['tay', 'xuong', .5],
  ma: ['nam', 'lava', .6], nguyet: ['nam', 'la', .45], minh: ['minh', 'nuoc', .5, 'gio', .35],
};
export const BOSS = { boss: 'boss', traiChu: 'boss', dauTrau: 'boss', bangTuong: 'boss', khoiLoi: 'nang', nguc: 'nang', thach: 'nang' };
const FIGHT = new Set(['dau', 'dau2', 'dau3', 'boss', 'nang']), LOUD = { boss: .7, nang: .7 };   // LOUD: hạ bài dày tiếng để nghe rõ chiêu
const PRE = .12, FADE = .9, KEEP = 3, MUS = .62, SFX = .95, AMB = .5;   // PRE: đoạn đệm đầu tệp, giúp vòng lặp không hở dù trình duyệt giải mã lệch một chút

let A = null, out, sfxBus, musBus, ambBus, on = true, mood = 0, place = 'vanKiem', bossId = 'boss', duel = 'dau', vol = { music: 1, sfx: 1, amb: 1 };
let sfx = null, sfxAsked = false, shift = 0, cur = null, amb = [], want = '', ambWant = '';
const bufs = new Map(), last = {}, memo = {};

const decode = data => new Promise((ok, no) => { const p = A.decodeAudioData(data, ok, no); p?.then?.(ok, no); });
const song = n => `music/${n}.mp3`;
function load(path) {
  let p = bufs.get(path); if (p) { bufs.delete(path); bufs.set(path, p); return p; }
  p = fetch(url(path)).then(r => { if (!r.ok) throw Error(path + ' ' + r.status); return r.arrayBuffer(); }).then(decode);
  bufs.set(path, p); p.catch(() => bufs.delete(path));                                 // lỗi mạng thì lần sau tải lại
  const songs = [...bufs.keys()].filter(k => k.startsWith('music/')); for (const k of songs.slice(0, -KEEP)) if (k !== song(cur?.name)) bufs.delete(k);   // giữ vài bài cho nhẹ bộ nhớ điện thoại
  return p;
}
const gain = (v, dst) => { const g = A.createGain(); g.gain.value = v; g.connect(dst); return g; };
const ramp = (p, v, t) => { const n = A.currentTime, v0 = p.value; p.cancelScheduledValues(n); p.setValueAtTime(v0, n); p.linearRampToValueAtTime(v, n + t); };

function loadSfx() {
  if (sfxAsked) return; sfxAsked = true;
  Promise.all([load('sfx.mp3'), fetch(url('sfx.json')).then(r => r.json())]).then(([b, j]) => {
    const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * .25 | 0); let k = 0; for (let i = 1; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[k])) k = i;   // dò xung mốc: mỗi trình duyệt giải mã mp3 lệch một ít
    shift = k / b.sampleRate - j.mark; sfx = { b, s: j.s };
  }).catch(e => { sfxAsked = false; console.warn('Không tải được tiếng động', e); });
}
export function unlock() {
  if (!A) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    A = new AC(); const lim = A.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .16; lim.connect(A.destination);
    out = gain(on ? 1 : 0, lim); sfxBus = gain(SFX * vol.sfx, out); musBus = gain(MUS * vol.music, out); ambBus = gain(AMB * vol.amb, out);
  }
  if (A.state !== 'running') A.resume().catch(() => {});
  update();
}
export const setSound = v => { on = v; if (A) { out.gain.setTargetAtTime(v ? 1 : 0, A.currentTime, .03); update(); } };
export const setVolume = (music = 1, fx = 1, am = fx) => { vol = { music, sfx: fx, amb: am }; if (A) { ramp(musBus.gain, MUS * music, .1); ramp(sfxBus.gain, SFX * fx, .1); ramp(ambBus.gain, AMB * am, .1); } };
export const setMood = m => { mood = m; update(); };                          // 0 êm, 1 giao đấu, 2 Boss
export const setPlace = id => { if (PLACE[id]) { place = id; update(); } };     // mã map trong maps.js
export const setBoss = id => { bossId = BOSS[id] ? id : 'boss'; if (A && on) load(song(BOSS[bossId])).catch(() => {}); update(); };   // gọi sớm thì nhạc Boss tải sẵn
export const setDuel = n => { duel = n; update(); };                         // dau, dau2, dau3: ba hướng nhạc giao đấu đang chờ chọn
export const pause = p => { if (A) (p ? A.suspend() : A.resume()).catch(() => {}); };
export const playing = () => ({ state: A?.state || 'off', music: cur?.name || '', wait: want !== (cur?.name || ''), ambience: amb.map(a => a.name), sfx: !!sfx });

function loop(b, len, from, dst) {
  const s = A.createBufferSource(), g = gain(0, dst), t = A.currentTime + .02; s.buffer = b; s.loop = true; s.loopStart = PRE; s.loopEnd = PRE + len; s.connect(g); s.start(t, PRE + from % len); return { s, g, len, t0: t - from };
}
function stop(x, t) { ramp(x.g.gain, 0, t); x.s.onended = () => x.g.disconnect(); x.s.stop(A.currentTime + t + .05); }
function update() {
  if (!A || !on) return;
  loadSfx(); const name = mood === 2 ? BOSS[bossId] : mood === 1 ? duel : PLACE[place][0];
  if (name !== want) {
    want = name;
    load(song(name)).then(b => {
      if (want !== name || cur?.name === name) return; const fight = FIGHT.has(name);
      if (cur) { if (!FIGHT.has(cur.name)) memo[cur.name] = (A.currentTime - cur.t0) % cur.len; stop(cur, fight ? .5 : FADE); }   // quay lại vùng cũ thì nhạc chơi tiếp, không về đầu
      cur = { ...loop(b, LOOPS[name], fight ? 0 : memo[name] || 0, musBus), name }; ramp(cur.g.gain, LOUD[name] || 1, fight ? .12 : FADE * 1.6);
      if (!fight) setTimeout(() => on && load(song(duel)).catch(() => {}), 2500);                // tải sẵn nhạc giao đấu
    }).catch(e => { if (want === name) want = ''; console.warn('Không tải được nhạc', e); });
  }
  if (ambWant === place) return level();
  const id = ambWant = place, list = []; for (let a = PLACE[id], i = 1; i < a.length; i += 2) list.push([a[i], a[i + 1]]);
  Promise.all(list.map(([n]) => load(`amb/${n}.mp3`))).then(bs => {
    if (ambWant !== id) return; amb.forEach(x => stop(x, FADE)); amb = bs.map((b, i) => ({ ...loop(b, 9, Math.random() * 9, ambBus), name: list[i][0], v: list[i][1] })); level();
  }).catch(() => { if (ambWant === id) ambWant = ''; });
}
function level() { for (const x of amb) ramp(x.g.gain, x.v * [1, .55, .3][mood], FADE); }          // đang đánh thì tiếng môi trường lùi lại

// play(tên, tham số, vũ khí). Ví dụ: play('hit'), play('swing', true), play('swing', false, 'dao'), play('cast', 'hoa')
const DUCK = { parry: [.45, .5], ko: [.2, 2.2], ult: [.4, 1.1], perfect: [.6, .5], win: [.12, 3.2], lose: [.12, 4], dotpha: [.25, 3.4] };   // nhạc nhỏ lại còn bao nhiêu, trong bao lâu
const TUNED = new Set(['flute', 'heal', 'win', 'lose', 'dotpha', 'gong', 'ko', 'tellBlue', 'tellRed', 'ui', 'cast', 'perfect']);   // tiếng có cao độ thì không đổi tốc độ
export function play(n, a, weapon) {
  if (!A || !on || !sfx || A.state !== 'running') return;
  const k = n === 'swing' ? (a ? 'swingH' : sfx.s['swing_' + weapon] ? 'swing_' + weapon : n) : typeof a === 'string' && sfx.s[n + '_' + a] ? n + '_' + a : n;
  const v = sfx.s[k], t = A.currentTime; if (!v || t - (last[k]?.t ?? -1) < .028) return;           // hai tiếng giống hệt cùng lúc chỉ làm rè
  let i = Math.random() * v.length | 0; if (v.length > 1 && i === last[k]?.i) i = (i + 1) % v.length; last[k] = { t, i };
  const s = A.createBufferSource(); s.buffer = sfx.b; s.playbackRate.value = TUNED.has(n) ? 1 : .96 + Math.random() * .08; s.connect(sfxBus); s.start(t, Math.max(0, v[i][0] + shift), v[i][1] + .03); s.onended = () => s.disconnect();
  if (DUCK[n]) { const [d, w] = DUCK[n], p = musBus.gain, base = MUS * vol.music; p.cancelScheduledValues(t); p.setTargetAtTime(base * d, t, .02); p.setTargetAtTime(base, t + w * .5, w * .3); }
}
// Độ to đang phát theo dải tần (0..255), cho trang nghe thử vẽ sóng nhạc
let tap = null;
export function meter() { if (!A) return null; if (!tap) { const n = A.createAnalyser(); n.fftSize = 256; n.smoothingTimeConstant = .8; out.connect(n); tap = { n, d: new Uint8Array(n.frequencyBinCount) }; } tap.n.getByteFrequencyData(tap.d); return tap.d; }
