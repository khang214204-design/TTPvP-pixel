// Âm thanh tổng hợp bằng Web Audio, không dùng tệp ngoài.
let A = null, out, mus, nbuf, on = true, timer = 0, next = 0, step = 0, mood = 0;
const now = () => A.currentTime;
export function unlock() {
  if (!A) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    A = new AC(); const comp = A.createDynamicsCompressor(); comp.connect(A.destination);
    out = A.createGain(); out.gain.value = on ? .8 : 0; out.connect(comp); mus = A.createGain(); mus.gain.value = .5; mus.connect(out);
    nbuf = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const w = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), l = A.createOscillator(), lg = A.createGain(); w.buffer = nbuf; w.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .8; g.gain.value = .035; l.frequency.value = .13; lg.gain.value = 220; l.connect(lg).connect(f.frequency); w.connect(f).connect(g).connect(out); w.start(); l.start();
    next = now() + .1; timer = setInterval(sched, 60);
  }
  if (A.state === 'suspended') A.resume().catch(() => {});
}
export const setSound = v => { on = v; if (A) out.gain.setTargetAtTime(v ? .8 : 0, now(), .03); };
export const setMood = m => { mood = m; };       // 0 êm, 1 giao đấu, 2 Boss
export const pause = p => { if (A) p ? A.suspend() : A.resume(); };

function env(g, t, a, v, d) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
function noise(t, dur, v, f0, f1, q = 1, type = 'bandpass', dst = out) { const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = nbuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); env(g, t, .004, v, dur); s.connect(f).connect(g).connect(dst); s.start(t, Math.random() * .5, dur + .1); }
function tone(t, dur, v, f0, f1 = f0, type = 'sine', a = .003, dst = out) { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); env(g, t, a, v, dur); o.connect(g).connect(dst); o.start(t); o.stop(t + dur + a + .05); }
const vary = x => x * (.95 + Math.random() * .1);
function clang(t, v, base, dur) { for (const [r, k] of [[1, 1], [1.51, .7], [2.32, .6], [3.17, .45], [4.43, .3]]) tone(t, dur / Math.sqrt(r), v * k, base * r, base * r * .995, 'triangle', .001); noise(t, .05, v * 1.6, 6000, 3000, .6); }

const S = {
  swing: (t, h = 0) => noise(t, h ? .24 : .15, h ? .5 : .32, vary(h ? 700 : 1500), vary(h ? 2600 : 3800), 1.4),
  hit: t => { noise(t, .09, .7, vary(2400), 500, .8); tone(t, .12, .5, vary(190), 60); },
  heavy: t => { noise(t, .2, .9, 1500, 200, .7); tone(t, .28, .9, vary(130), 36); clang(t, .06, vary(500), .25); },
  block: t => { clang(t, .16, vary(620), .25); tone(t, .08, .3, 160, 80); },
  parry: t => { clang(t, .3, vary(1180), 1.1); tone(t, .5, .16, 2360, 2360); tone(t, .2, .6, 120, 40); },
  dash: t => noise(t, .2, .35, vary(900), 300, .9),
  perfect: t => { tone(t, .7, .16, 880, 1320); tone(t + .05, .7, .12, 1320, 1760); noise(t, .4, .2, 5000, 1000, 1); },
  break: t => { noise(t, .35, .6, 400, 3000, .8); tone(t, .3, .4, 200, 600, 'triangle'); },
  guard: t => { noise(t, .05, .2, 3000, 2000, 2); },
  crack: t => { clang(t, .2, 420, .4); noise(t, .3, .8, 900, 200, .7); },
  tellBlue: t => { tone(t, .28, .14, 1046, 1568, 'triangle'); },
  tellRed: t => { tone(t, .16, .16, 330, 300, 'square'); tone(t + .12, .2, .16, 330, 280, 'square'); },
  slam: t => { tone(t, .6, 1, 95, 28); noise(t, .5, .9, 700, 90, .6, 'lowpass'); },
  sword: t => { clang(t, .2, 760, .7); tone(t, .4, .7, 140, 40); noise(t, .3, .5, 3000, 400, .7); },
  bolt: t => { noise(t, .4, .9, 5000, 200, .5); tone(t, .3, .5, 90, 30, 'sawtooth'); },
  ring: t => { tone(t, .7, .9, 70, 30); noise(t, .5, .7, 300, 2000, .8); },
  ult: t => { tone(t, .9, .35, 110, 440, 'triangle'); noise(t, .9, .3, 300, 6000, 1); clang(t + .02, .16, 1480, .8); },
  cut: t => { noise(t, .18, .7, 7000, 1500, .9); clang(t, .1, vary(1500), .4); },
  ko: t => { tone(t, 1.6, 1, 80, 26); clang(t, .24, 300, 1.8); noise(t, .8, .7, 800, 80, .6, 'lowpass'); },
  gong: t => { for (const r of [1, 1.48, 2.1, 2.7, 3.6]) tone(t, 2.4 / r, .2, 98 * r, 96 * r, 'sine', .006); noise(t, .1, .25, 900, 300, 1); },
  punch: t => { tone(t, .1, .5, vary(150), 50); noise(t, .06, .4, 900, 300, .8); },
  shot: t => { noise(t, .16, .35, vary(1800), 700, 1.2); tone(t, .14, .16, vary(620), 300, 'triangle'); },
  flute: t => { tone(t, .5, .16, 587, 659, 'sine', .04); tone(t + .12, .6, .12, 880, 784, 'sine', .05); noise(t, .4, .05, 2400, 2000, 4); },
  cast: t => { tone(t, .35, .13, 294, 587, 'triangle'); noise(t, .3, .16, 600, 2600, 1.4); },
  heal: t => { tone(t, .5, .12, 523, 523); tone(t + .1, .5, .12, 659, 659); tone(t + .2, .7, .12, 784, 784); },
  shield: t => { tone(t, .5, .18, 392, 784, 'triangle'); clang(t, .05, 880, .5); },
  buff: t => { tone(t, .5, .22, 147, 294, 'sawtooth'); noise(t, .4, .2, 300, 1800, 1); },
  swap: t => { clang(t, .07, vary(980), .18); noise(t, .1, .22, 2600, 4200, 1.4); },
  blink: t => { noise(t, .22, .4, 5000, 600, 1.2); tone(t, .2, .14, 1200, 300); },
  step: t => noise(t, .05, .05, vary(500), 260, 1),
  doll: t => { for (let i = 0; i < 3; i++) tone(t + i * .05, .05, .22, vary(420 + i * 90), 260, 'square'); },
  no: t => tone(t, .09, .1, 180, 150, 'square'),
  ui: t => { tone(t, .1, .14, 660, 880, 'triangle'); },
  talk: t => tone(t, .035, .045, vary(420), 380, 'triangle'),
};
export function play(n, a) { if (!A || !on || A.state !== 'running') return; S[n]?.(now(), a); }

// Nhạc: đàn gảy trên thang ngũ cung, thêm trống khi giao đấu
const SC = [146.8, 174.6, 196, 220, 261.6, 293.7, 349.2, 392, 440, 523.3];
const MEL = [5, -1, 7, 8, -1, 7, 5, 4, 3, -1, 4, 5, -1, 3, 2, -1, 0, -1, 3, 4, -1, 5, 7, -1, 8, 9, 8, -1, 7, 5, -1, -1];
function pluck(t, f, v) { tone(t, .9, v, f, f, 'triangle', .002, mus); tone(t, .35, v * .5, f * 2, f * 2, 'sine', .002, mus); tone(t, .15, v * .25, f * 3.01, f * 3, 'sine', .001, mus); }
function drum(t, v, f = 92) { tone(t, .26, v, f, 42, 'sine', .002, mus); noise(t, .06, v * .3, 500, 200, 1, 'bandpass', mus); }
function sched() {
  if (!on || A.state !== 'running') { next = Math.max(next, now() + .1); return; }
  while (next < now() + .2) {
    const b = [.34, .215, .185][mood], i = step % 32, bar = step / 32 | 0, m = MEL[(i + (bar % 3 === 2 ? 8 : 0)) % 32];
    if (m >= 0 && (mood || i % 2 === 0) && !(mood && bar % 4 === 3 && i % 4)) pluck(next, SC[m] * (mood === 2 ? .75 : 1), mood ? .13 : .16);
    if (i % 8 === 0) tone(next, b * 7, .1, SC[[0, 2, 1, 3][bar % 4]] / 2, undefined, 'triangle', .05, mus);
    if (mood) { if (i % 8 === 0 || i % 16 === 6 || i % 16 === 11) drum(next, i % 8 ? .4 : .65); if (i % 4 === 2) noise(next, .04, .08, 6000, 5000, 2, 'bandpass', mus); }
    if (mood === 2 && i % 2 === 0) drum(next, .2, 140);
    next += b; step++;
  }
}
