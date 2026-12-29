// Nhạc nền và tiếng động trên map. Tệp ở am-thanh/ (bản gốc: am-thanh/ ở gốc kho, sửa ở đó rồi chép đè).
// Am.phat(tên, { to, cao }) phát một tiếng; nhạc tự chọn theo khu, có quái đuổi thì sang nhạc chiến, trùm thì nhạc trùm.
// Trình duyệt chỉ cho phát sau lần chạm đầu tiên, nên tới lúc đó mới tải âm thanh.
window.Am = (() => {
  // dB: bù cho các bài to nhỏ chênh nhau (đo LUFS, đưa về khoảng -26, nhạc chiến và trùm -24)
  const NHAC = { 'nhac-man-chinh': ['Màn chính', 6], 'nhac-lang': ['Làng', 5.7], 'nhac-thanh': ['Thành lớn', -.4], 'nhac-da-ngoai': ['Ruộng, đường núi', .1], 'nhac-hang': ['Hang', 4.5], 'nhac-son-mon': ['Sơn môn', -1.1], 'nhac-chien': ['Đánh quái', .1], 'nhac-trum': ['Đánh trùm', -1.1] };
  const TIENG = { 'trung-nhe': ['Trúng nhẹ', 3], 'trung-manh': ['Trúng mạnh'], 'phan-don': ['Phản đòn'], 'lua-phut': ['Lửa phụt'], bam: ['Bấm nút'] };
  const KHU = { lang: 'nhac-lang', ruong: 'nhac-da-ngoai', thanh: 'nhac-thanh', hang: 'nhac-hang', kiem: 'nhac-son-mon' }, YEN = ['loang', 'dap', 'da', 've', 'nga', 'vang', 'ngu', 'guc', 'nam'];
  const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) !== '0'; localStorage.setItem(k, v ? '1' : '0'); } catch { /* không nhớ được thì thôi */ } return true; };
  function docMuc(k) { let v = null; try { v = localStorage.getItem(k); } catch { /* không nhớ được thì để mức đầy */ } return v === null || !(+v >= 0) ? 100 : Math.min(100, +v); } // 0 đến 100, kéo trong Cài đặt
  let ac = null, busNhac, busTieng, neNhac, coNhac = nho('am-nhac'), coTieng = nho('am-tieng'), mucNhac = docMuc('am-nhac-muc'), mucTieng = docMuc('am-tieng-muc'), dang = null, nghe = null, chienDen = 0, trumDen = 0; const tieng = {}, bai = {}, cho = {}, luc = {}, dem = {};
  const toNhac = () => .7 * ((mucNhac || 100) / 100) ** 1.6, toTieng = () => .8 * ((mucTieng || 100) / 100) ** 1.6; // kéo về 0 rồi bật lại thì to đủ mức
  // nhường tiếng: đang đánh thì nhạc lùi 5 dB, mỗi tiếng đòn lùi thêm tới 11 dB trong chốc lát rồi trở lại. Mức kéo trong Cài đặt không đổi (Khang 29/12/2026: nhạc đè tiếng đánh)
  const LUI = .56, NEN = .28, mucNen = () => !nghe && (dang?.k === 'nhac-chien' || dang?.k === 'nhac-trum') ? LUI : 1; let henNe = 0;
  function nhuong() { const t = ac.currentTime, g = neNhac.gain; g.cancelScheduledValues(t); g.setTargetAtTime(NEN, t, .02); henNe = t + .28; g.setTargetAtTime(mucNen(), henNe, .22); }
  const muc = db => 10 ** (db / 20), doi = (b, co, v) => b?.gain.setTargetAtTime(co ? v : 0, ac.currentTime, .08);
  const doc = async f => { const r = await fetch('am-thanh/' + f); if (!r.ok) throw Error(f + ' ' + r.status); return ac.decodeAudioData(await r.arrayBuffer()); };
  function mo() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); const nen = ac.createDynamicsCompressor(); nen.threshold.value = -10; nen.ratio.value = 6; const chot = ac.createDynamicsCompressor(); chot.threshold.value = -3; chot.knee.value = 0; chot.ratio.value = 20; chot.attack.value = .002; chot.release.value = .1; chot.connect(ac.destination); nen.connect(chot); // nhiều tiếng cùng lúc thì không rè; chỉ nén tiếng động, nhạc đi đường riêng để không ép tiếng nhỏ lại
      busNhac = ac.createGain(); busTieng = ac.createGain(); neNhac = ac.createGain(); busNhac.connect(neNhac).connect(chot); busTieng.connect(nen); busNhac.gain.value = coNhac ? toNhac() : 0; busTieng.gain.value = coTieng ? toTieng() : 0;
      for (const [k, [, so]] of Object.entries(TIENG)) for (let i = 1; i <= (so || 1); i++) doc(k + (so ? '-' + i : '') + '.wav').then(b => (tieng[k] ||= []).push(b)).catch(console.warn);
      setInterval(xet, 250);
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume().then(xet).catch(() => {});
  }
  function phat(k, { to = 1, cao = 1 } = {}) {
    const ds = tieng[k]; if (!ds || !coTieng || ac.state !== 'running' || ac.currentTime - (luc[k] ?? -9) < .05) return; luc[k] = ac.currentTime; dem[k] = (dem[k] || 0) + 1; // chiêu trúng cả đám thì chỉ kêu một tiếng
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = ds[Math.floor(Math.random() * ds.length)]; s.playbackRate.value = cao * (.96 + Math.random() * .08); g.gain.value = to; s.connect(g).connect(busTieng); s.start(); if (k !== 'bam') nhuong();
  }
  const docNhac = async f => { const r = await fetch('am-thanh/' + f); if (!r.ok) throw Error(f + ' ' + r.status); return new OfflineAudioContext(2, 1, 24000).decodeAudioData(await r.arrayBuffer()); }; // nhạc mở ra ở 24 kHz: nhẹ bộ nhớ bằng nửa, loa điện thoại nghe không khác
  function nap(k) { return cho[k] ||= docNhac(k + '.ogg').then(b => { bai[k] = b; xet(); }).catch(e => console.warn('Không mở được nhạc', e)); } // hỏng thì im, không tải lại mãi
  function tatBai(lau) { const { s, g, k, t0, tu } = dang; g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, lau / 3); s.stop(ac.currentTime + lau * 2); luc[k] = (tu + ac.currentTime - t0) % s.buffer.duration; dang = null; }
  function chon() { // bài đang cần và các bài nên giữ sẵn
    const ma = window.Di?.canh()?.ma, t = ac.currentTime, ds = window.Chieu?.nom || [];
    for (const d of ds) if (d.rieng && d.hien && d.tt && !YEN.includes(d.tt)) { if (d.trum) trumDen = t + 2; else chienDen = t + 5; } // hết đuổi rồi nhạc chiến còn ngân 5 giây, khỏi đổi qua đổi lại
    if (chon.ma !== ma) { chon.ma = ma; chienDen = trumDen = 0; }
    const giu = [KHU[ma]]; if (ds.some(d => d.rieng && !d.trum)) giu.push('nhac-chien'); if (ds.some(d => d.trum)) giu.push('nhac-trum'); return [nghe || (trumDen > t ? 'nhac-trum' : chienDen > t ? 'nhac-chien' : KHU[ma]), giu];
  }
  function xet() {
    if (!ac || ac.state !== 'running') return; if (ac.currentTime > henNe) neNhac.gain.setTargetAtTime(mucNen(), ac.currentTime, .3); if (!coNhac && !nghe) { if (dang) tatBai(.4); return; } const [k, giu] = chon(); if (!k) return;
    for (const x of Object.keys(cho)) if (bai[x] && x !== k && x !== dang?.k && !giu.includes(x)) { delete bai[x]; delete cho[x]; } // mỗi bài mở ra khoảng 13 MB nên chỉ giữ bài của khu này
    if (dang?.k === k) return; if (!bai[k]) { nap(k); return; } const gap = k === 'nhac-chien' || k === 'nhac-trum' || nghe; if (dang) tatBai(gap ? .5 : 1.4);
    const s = ac.createBufferSource(), g = ac.createGain(), tu = nghe ? 0 : KHU[chon.ma] === k ? luc[k] || 0 : 0; s.buffer = bai[k]; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(muc(NHAC[k][1]), ac.currentTime, gap ? .15 : .5); s.connect(g).connect(busNhac); s.start(0, tu); dang = { s, g, k, t0: ac.currentTime, tu }; nut();
    for (const x of giu) if (!bai[x]) nap(x);
  }
  for (const e of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(e, mo, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume().catch(() => {}); }); // chuyển ứng dụng hoặc tắt màn thì im
  document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !b.closest('#chieu') && !b.dataset.nghe) phat('bam'); }, true);

  // bảng Thử: tắt mở nhạc, tiếng, và nghe từng bài
  const thu = document.getElementById('nut'), tao = (t, cha, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; cha.append(b); return b; }, h = document.createElement('div'), ds = document.createElement('div'); h.id = 'am-nut'; ds.id = 'am-nghe'; h.className = ds.className = 'hang'; ds.hidden = true;
  const bNhac = tao('', h, () => { coNhac = !coNhac; nho('am-nhac', coNhac); if (!coNhac) nghe = null; doi(busNhac, coNhac, toNhac()); xet(); nut(); }), bTieng = tao('', h, () => { coTieng = !coTieng; nho('am-tieng', coTieng); doi(busTieng, coTieng, toTieng()); nut(); }), bNghe = tao('Nghe từng bài', h, () => { ds.hidden = !ds.hidden; if (ds.hidden) { nghe = null; xet(); } nut(); });
  for (const [k, [t]] of Object.entries(NHAC)) { const b = tao('♪ ' + t, ds, () => { nghe = nghe === k ? null : k; if (nghe && !coNhac) { coNhac = true; nho('am-nhac', true); doi(busNhac, true, toNhac()); } xet(); nut(); }); b.dataset.nghe = k; }
  for (const [k, [t]] of Object.entries(TIENG)) { const b = tao(t, ds, () => { if (!coTieng) bTieng.onclick(); phat(k); }); b.dataset.nghe = k; }
  function nut() { bNhac.textContent = 'Nhạc: ' + (coNhac ? 'bật' : 'tắt'); bTieng.textContent = 'Tiếng: ' + (coTieng ? 'bật' : 'tắt'); bNghe.setAttribute('aria-pressed', !ds.hidden); for (const b of ds.children) if (NHAC[b.dataset.nghe]) b.setAttribute('aria-pressed', nghe === b.dataset.nghe); }
  thu.querySelector('.hang').after(h, ds); nut();
  function dat(k, v) { if (k === 'nhac') { coNhac = v; nho('am-nhac', v); if (ac) { doi(busNhac, v, toNhac()); xet(); } } else { coTieng = v; nho('am-tieng', v); if (ac) doi(busTieng, v, toTieng()); } nut(); } // sảnh bật tắt giúp
  function datMuc(k, v) { try { localStorage.setItem(`am-${k}-muc`, v); } catch { /* không nhớ được thì thôi */ } if (k === 'nhac') mucNhac = v; else mucTieng = v; dat(k, v > 0); }
  return { phat, xet, dat, datMuc, get muc() { return { nhac: coNhac ? mucNhac : 0, tieng: coTieng ? mucTieng : 0 }; }, get co() { return { nhac: coNhac, tieng: coTieng }; }, get bai() { return dang?.k || null; }, get dem() { return dem; }, get giu() { return Object.keys(bai); }, get ac() { return ac; }, get bus() { return [busNhac, busTieng]; }, get lui() { return neNhac?.gain.value ?? 1; } };
})();
