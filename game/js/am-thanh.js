// Tiếng động tổng hợp ngay trong trình duyệt, không dùng file ghi âm nên không vướng bản quyền.
const Am = (() => {
  let ac = null, ra = null, nhieu = null, bat = true, nen = null;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function mo() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ac = new C();
      ra = ac.createGain();
      ra.gain.value = bat ? .8 : 0;
      const nen_ = ac.createDynamicsCompressor();
      ra.connect(nen_).connect(ac.destination);
      nhieu = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = nhieu.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      moiTruong();
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }

  function bao(t, v, len, attack = .004) {   // đường âm lượng: lên nhanh, tắt dần
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    g.connect(ra);
    return g;
  }
  function on(f0, f1, len, v, { t = 0, kieu = 'sine', attack } = {}) {
    const T = ac.currentTime + t, o = ac.createOscillator();
    o.type = kieu;
    o.frequency.setValueAtTime(f0, T);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + len);
    o.connect(bao(T, v, len, attack));
    o.start(T); o.stop(T + len + .05);
  }
  function xi(f0, f1, len, v, { t = 0, q = 1, loai = 'bandpass', attack } = {}) {
    const T = ac.currentTime + t, s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = nhieu; s.loop = true;
    f.type = loai; f.Q.value = q;
    f.frequency.setValueAtTime(f0, T);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), T + len);
    s.connect(f).connect(bao(T, v, len, attack));
    s.start(T, Math.random()); s.stop(T + len + .05);
  }
  function kimLoai(f, len, v, t = 0) {        // tiếng ngân: nhiều bội âm lệch
    for (const [k, a] of [[1, 1], [2.76, .6], [5.4, .4], [8.93, .22]]) on(f * k, f * k * .995, len / Math.sqrt(k), v * a, { t });
  }

  function moiTruong() {                      // gió đêm và lửa nổ lách tách
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
    s.buffer = nhieu; s.loop = true;
    f.type = 'bandpass'; f.frequency.value = 320; f.Q.value = .7;
    g.gain.value = .035; l.frequency.value = .13; lg.gain.value = .018;
    l.connect(lg).connect(g.gain);
    s.connect(f).connect(g).connect(ra);
    s.start(); l.start();
    nen = setInterval(() => {
      if (ac.state === 'running' && !document.hidden && Math.random() < .6) xi(rnd(1400, 3200), 900, .03, rnd(.02, .06), { q: 3 });
    }, 180);
  }

  const T = {
    vung: () => { const p = rnd(.9, 1.12); xi(700 * p, 2600 * p, .13, .22, { q: 1.4, attack: .03 }); },
    vungNang: () => { xi(300, 1500, .24, .34, { q: 1.2, attack: .07 }); },
    kiem: () => { xi(2200, 6500, .12, .15, { q: 2, attack: .02 }); kimLoai(rnd(1500, 1750), .22, .018, .03); },
    trung: () => { const p = rnd(.92, 1.08); on(190 * p, 55, .16, .7); xi(1500 * p, 300, .09, .5, { q: .8 }); },
    trungNang: () => { on(150, 38, .34, .95); xi(1100, 160, .2, .65, { q: .6 }); xi(4200, 1200, .06, .3); },
    do: () => { kimLoai(rnd(520, 600), .22, .09); xi(2400, 900, .07, .28, { q: 1.5 }); },
    parry: () => { kimLoai(1180, .9, .13); kimLoai(1770, .7, .07, .04); on(120, 45, .3, .6); xi(6000, 2500, .1, .25); },
    phaThu: () => { xi(900, 120, .4, .6, { q: .5 }); on(240, 40, .4, .7, { kieu: 'triangle' }); kimLoai(340, .4, .08, .02); },
    ne: () => xi(500, 1900, .18, .2, { q: .9, attack: .05 }),
    nhay: () => xi(380, 900, .12, .14, { q: 1 }),
    dap: () => { on(95, 45, .12, .35); xi(500, 160, .1, .2, { q: .6 }); },
    nga: () => { on(85, 34, .28, .75); xi(420, 90, .26, .4, { q: .5 }); },
    ngoc: () => { [523, 659, 784, 1046].forEach((f, i) => on(f, f * 1.01, .4, .07, { t: i * .035, kieu: 'triangle' })); xi(800, 2400, .22, .18); },
    lua: () => { xi(260, 1100, .4, .5, { q: .5, attack: .05 }); on(110, 60, .35, .3); },
    noLua: () => { on(120, 30, .5, .9); xi(900, 110, .55, .7, { q: .4 }); },
    noNgoc: () => { on(140, 42, .35, .7); [880, 1318].forEach((f, i) => on(f, f * .98, .35, .06, { t: i * .03, kieu: 'triangle' })); xi(1400, 300, .2, .35); },
    noKiem: () => { on(160, 46, .3, .7); xi(3800, 700, .2, .4, { q: .8 }); kimLoai(900, .35, .05); },
    dat: () => { on(70, 32, .55, .9); xi(260, 80, .55, .6, { q: .5 }); },
    huyet: () => { on(60, 160, .5, .5, { kieu: 'sawtooth', attack: .2 }); xi(300, 1600, .5, .3, { attack: .3 }); on(55, 40, .3, .8, { t: .45 }); },
    tuLuc: () => { on(90, 420, .7, .28, { kieu: 'sawtooth', attack: .4 }); xi(200, 3600, .7, .4, { q: .8, attack: .5 }); kimLoai(660, 1., .06, .1); },
    set: () => { xi(5000, 300, .14, .9, { q: .3 }); on(90, 28, 1.1, .9, { t: .03 }); xi(400, 60, 1.3, .7, { t: .05, q: .4 }); },
    chuong: () => { kimLoai(82, 3.4, .32); kimLoai(123, 2.6, .12, .01); xi(700, 200, .2, .2); },   // cồng khai trận
    trong: (t = 0) => { on(112, 48, .34, .95, { t }); xi(500, 140, .09, .3, { t, q: .6 }); },
    reo: (v = 1) => { for (const f of [520, 880, 1250]) xi(f, f * 1.15, .9 + v * .5, .07 * v, { q: 2.4, attack: .22 }); },
    bao: () => on(980, 760, .12, .09, { kieu: 'square' }),
    bam: () => on(620, 820, .06, .09, { kieu: 'triangle' }),
    ketGioi: () => { [330, 495, 742].forEach(f => on(f, f * .97, .5, .06, { kieu: 'triangle' })); on(90, 40, .3, .7); },
    khoaMau: () => { on(196, 98, 1.6, .22, { kieu: 'triangle' }); on(147, 73, 2, .22, { t: .3, kieu: 'triangle' }); },
    thang: () => [392, 440, 587, 784].forEach((f, i) => { on(f, f, .7, .13, { t: i * .16, kieu: 'triangle' }); on(f * 2, f * 2, .4, .04, { t: i * .16 }); }),
  };
  const phat = (ten, ...a) => { if (ac && bat && ac.state === 'running') try { T[ten](...a); } catch (e) { console.warn('am', ten, e); } };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {}); });
  return { mo, phat, get bat() { return bat; }, dat(v) { bat = v; if (ra) ra.gain.value = v ? .8 : 0; } };
})();
