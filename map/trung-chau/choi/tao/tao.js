// Người chơi tự tạo trên trang map: bảng chọn, ghép hình đi và hình đánh trong máy. Nạp sau ghep-day-du.js, ghep-di.js; trước chieu/choi-chieu.js.
// Trang gọi: Tao.hinhDi(áo) và Tao.hinhDanh(phái) lấy hình của người đang chơi mặc áo đó; Tao.mo(macAo) gắn bảng, đổi món nào thì gọi macAo(áo) để mặc lại.
window.Tao = (() => {
  const NHO = 'nhan-vat-tu-tao', $ = id => document.getElementById(id);
  const TOC_CHOI = ['nhan', 'ma'], BO = { ao: ['long', 'vu', 'cu', 'yeu', 'vu-toc', 'quy', 'ban-yeu'], trang_diem: ['vay-ma', 'xam-vu', 'van-da'] }; // giống giao-dien/tao-nhan-vat/trang/cau.js
  const duoc = (k, o) => k === 'toc_nguoi' ? TOC_CHOI.includes(o.v) : !BO[k]?.includes(o.v) && (!o.toc?.length || o.toc.some(t => TOC_CHOI.includes(t)));
  let G, D, n, the = 0, tam, khungXem = 0, mac = () => {};
  const san = (async () => {
    [G, D] = await Promise.all([taoGhep(KHO), taoDi(window.nguonDi)]);
    let cu; try { cu = JSON.parse(localStorage.getItem(NHO)); } catch { /* chưa lưu gì */ }
    n = G.sua({ ...G.MAC_DINH, ao: 'kiem-tong', ...cu }); if (!TOC_CHOI.includes(n.toc_nguoi)) n = { ...G.sua(G.doiToc(n, 'nhan')), ao: 'kiem-tong' };
  })();
  const nho = {}; // mỗi loại hình chỉ giữ bản mới nhất, vì một bộ đánh chiếm khoảng 58 MB
  async function hinh(loai, ham, ao) {
    await san; const m = G.sua({ ...n, ao }), khoa = JSON.stringify(m);
    if (nho[loai]?.khoa !== khoa) { const c = ham(m); nho[loai] = { khoa, c }; c.catch(() => { if (nho[loai]?.c === c) delete nho[loai]; }); }
    return nho[loai].c;
  }
  const hinhDanh = ao => hinh('danh', m => D.tamDanh(m), ao), hinhMuot = ao => hinh('muot', m => D.tamMuot(m), ao); // hinhMuot: ba nhát đánh thường mượt
  const hinhBay = async ao => { const c = await hinh('bay', m => D.tamBay(m), ao); return { c, cho: D.CHO_BAY }; }; // tư thế gọi vật bay và đứng bay
  async function hinhDi(ao) {
    const c = await hinh('di', m => D.tam(m), ao); tam = c; n = G.sua({ ...n, ao });
    try { localStorage.setItem(NHO, JSON.stringify(n)); } catch { /* máy chặn lưu thì thôi */ }
    const mat = document.querySelector('#goc-trai>img'); // ảnh nhỏ góc trái là mặt của người đang chơi
    if (mat) { const [v, q] = Chung.vai(48, 48); q.fillStyle = '#24344f'; q.fillRect(0, 0, 48, 48); q.drawImage(c, 80, Math.max(0, Math.round(D.yDau(n)) - 26), 48, 48, 0, 0, 48, 48); mat.src = v.toDataURL(); mat.style.imageRendering = 'pixelated'; }
    return c;
  }

  function doi(m) { n = G.sua(m); if (!$('bang').hidden) veBang(); return Promise.resolve(mac(n.ao)).catch(e => console.error(e)); }
  function veBang() {
    $('the').replaceChildren(...G.NHOM.map((g, i) => { const b = document.createElement('button'); b.textContent = g.ten === 'Mặc thử' ? 'Áo' : g.ten; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === the); b.onclick = () => { the = i; veBang(); }; return b; }));
    $('hang').replaceChildren(...G.NHOM[the].muc.flatMap(({ khoa, ten, kieu }) => {
      const chon = G.muc(khoa, n).filter(o => duoc(khoa, o)), ds = kieu === 'nhieu' ? [{ v: '', ten: 'Không' }, ...chon] : chon;
      if (chon.length < 2 && kieu !== 'nhieu') return [];
      const v = kieu === 'nhieu' ? n[khoa][0] || '' : n[khoa], i = Math.max(0, ds.findIndex(o => o.v === v)), h = document.createElement('div'), giua = document.createElement('span'), nut = d => {
        const b = document.createElement('button'); b.textContent = d < 0 ? '‹' : '›'; b.setAttribute('aria-label', `${ten}: ${d < 0 ? 'trước' : 'sau'}`);
        b.onclick = () => { const w = ds[(i + d + ds.length) % ds.length].v, vt = [...$('hang').querySelectorAll('button')].indexOf(b); doi(khoa === 'toc_nguoi' ? { ...G.doiToc(n, w), ao: n.ao } : { ...n, [khoa]: kieu === 'nhieu' ? w ? [w] : [] : w }); $('hang').querySelectorAll('button')[vt]?.focus({ preventScroll: true }); };
        return b;
      };
      h.className = 'muc'; giua.innerHTML = `<small>${ten}</small>${ds[i].ten}`; h.append(nut(-1), giua, nut(1)); return [h];
    }));
  }
  function moBang(m) { $('bang').hidden = $('xem').hidden = !m; $('khung').classList.toggle('dangtao', m); if (m) veBang(); }
  async function mo(macAo) {
    mac = macAo; await san;
    $('khung').insertAdjacentHTML('beforeend', '<canvas id="xem" width="128" height="150" hidden aria-label="Nhân vật phóng to"></canvas><aside id="bang" hidden aria-label="Tạo nhân vật"><div id="the" role="tablist"></div><div id="hang"></div><div id="chan-bang"><button id="ngau">Ngẫu nhiên</button><button id="xong">Xong</button></div></aside>');
    $('tao').onclick = () => { if (!$('nut').hidden) $('mo-thu')?.click(); moBang(true); }; $('xong').onclick = () => moBang(false);
    $('ngau').onclick = () => doi({ ...G.ngauNhien(TOC_CHOI[Math.random() * TOC_CHOI.length | 0]), ao: n.ao });
    setInterval(() => { // hình phóng to, lần lượt xoay mặt, ngang, lưng
      if ($('bang').hidden || !tam) return;
      const q = $('xem').getContext('2d'), k = khungXem++; q.clearRect(0, 0, 128, 150); q.drawImage(tam, (k % 8) * 208 + 40, (3 + Math.floor(k / 16) % 3) * 176, 128, 150, 0, 0, 128, 150);
    }, 110);
  }
  return { mo, doi, hinhDi, hinhDanh, hinhMuot, hinhBay, TOC_CHOI, lay: () => n, dat: m => san.then(() => { n = G.sua({ ...n, ...m }); }) };
})();
