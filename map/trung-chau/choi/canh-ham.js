// Khu thử Hầm mỏ (Khang đồng ý 29/12/2026): cùng một căn hầm vẽ ở ba máy nhìn. Khang đã chốt góc c (29/12/2026) nên người chơi chỉ còn thấy góc c; a, b giữ để so và để bài thử chạy. a: chéo 2:1 như các khu khác; b: chéo, chúc xuống 40 độ; c: nhìn thẳng, chúc xuống 40 độ.
// Vào từ Cài đặt, thẻ Trò chơi. Không nối với map nào, gỡ thì xoá file này, chay.js, phep-thu.js, ve/ham-a, ham-b, ham-c và hai dòng trong cai-dat.js. Hình do ham-mo/ma-ve/ham.py vẽ.
window.Ham = (() => {
  const R2 = Math.SQRT2, { ng } = Chung, CX = 1120, GOC = { a: { ky: .5, cy: 676, h: 1192, doc: .82 }, b: { ky: .6428, cy: 779, h: 1416, doc: .96 }, c: { ky: .6428, cy: 1055, h: 1768, doc: .96, thang: true } }; // ky, cy phải khớp khu.json (thu_ham.js so)
  for (const g of Object.values(GOC)) { // P: điểm sàn (u, v) ra màn, uv: ngược lại
    g.P = g.thang ? (u, v) => [u * R2 + CX, v * R2 * g.ky + g.cy] : (u, v) => [u - v + CX, (u + v) * g.ky + g.cy];
    g.uv = g.thang ? (x, y) => [(x - CX) / R2, (y - g.cy) / g.ky / R2] : (x, y) => { const s = (y - g.cy) / g.ky, d = x - CX; return [(s + d) / 2, (s - d) / 2]; };
  }
  let tu = null, bang = null, lua = false; /* cháy và dập tắt sẵn: Khang bảo chưa cần làm vội (29/12/2026), bật ở Cài đặt để xem bản nháp */ const trong = () => !!window.Di?.canh?.()?.khuThu, goc = () => Di.canh().ma.at(-1);
  function tao(k) {
    const { ky, h, doc } = GOC[k], P = (u, v) => GOC[k].P(u, v).map(Math.round);
    const diem = [['ra-ham', 'Ra khỏi hầm', ...P(0, -760)], ['di-hai', 'Xem di hài', ...P(-50, 380)]].map(d => Object.assign(d, { vat: true })); diem[0].lam = () => ra(); diem[0].hinh = ''; diem[1].lam = () => NutMap.giam('Một thợ mỏ xấu số. Cuốn sổ bên cạnh đã mục, chưa đọc được.');
    return taoCanh({ ten: 'Hầm mỏ (khu thử)', khuThu: true, chay: false, camBay: true, ky, doc, duong: `ve/ham-${k}/`, gioi: [40, 60, 2200, h - 40], batDau: P(-120, 0), sang: 'lang', troi: { mau: [.62, .59, .66], nang: [0, 0, 0], bong: .8, den: 1, suong: 0 },
      cua: [], loiRa: [[...P(0, -800), 150, 'Lối ra']], noi: [['Hầm mỏ', ...P(0, 0), 420], ['Đầu hầm sập', ...P(0, 480), 190]], diem, hinhNom: [P(-150, 50), P(-60, 130)],
      buoc(dt) { window.PhepThu?.buoc(dt); window.Ghep?.buoc(dt); ghi(); } });
  }
  for (const k of 'abc') CANH['ham-' + k] = tao(k);

  // bảng nút nhỏ của khu thử
  const NUT = [['ghep', 'Ghép chiêu'], ['tung', 'Thi triển'], ['don', 'Chịu đòn'], ['hoa', 'Hỏa Đạn'], ['thuy', 'Ngưng Thủy'], ['lai', 'Dựng lại']]; let cu = '';
  function dung() {
    bang = document.createElement('div'); bang.id = 'bang-ham'; bang.setAttribute('role', 'group'); bang.setAttribute('aria-label', 'Khu thử Hầm mỏ');
    for (const [ma, ten] of NUT) { const b = document.createElement('button'); b.dataset.ma = ma; b.textContent = ten; b.onclick = () => ma === 'ghep' ? Ghep.mo() : ma === 'tung' ? Ghep.tung() : ma === 'don' ? Ghep.chiuDon() : ma === 'lai' ? Chay.dungLai() : PhepThu.tung(ma); bang.append(b); } document.getElementById('khung').append(bang);
    addEventListener('keydown', e => { if (!trong() || e.repeat || window.CaiDat?.dangMo || Ghep.dangMo) return; if (e.code === 'KeyC') Ghep.mo(); else if (e.code === 'KeyT') Ghep.tung(); else if (lua && e.code === 'KeyZ') PhepThu.tung('hoa'); else if (lua && e.code === 'KeyX') PhepThu.tung('thuy'); });
  }
  function ghi() {
    const s = '' + (Ghep.hoi > 0) + (PhepThu.hoi.hoa > 0) + (PhepThu.hoi.thuy > 0) + Ghep.ten(); if (s === cu || !bang) return; cu = s; const o = ma => bang.querySelector(`[data-ma=${ma}]`);
    o('tung').replaceChildren(Object.assign(document.createElement('span'), { textContent: Ghep.ten() })); o('tung').classList.toggle('cho', Ghep.hoi > 0); o('tung').dataset.he = Ghep.ct.he; for (const he of ['hoa', 'thuy']) o(he).classList.toggle('cho', PhepThu.hoi[he] > 0);
  }
  function batLua(b) { lua = b; for (const k of 'abc') CANH['ham-' + k].chay = b; hienNut(); if (trong()) { Chay.dungLai(); Chay.vaoCanh(Di.canh()); } }
  const hienNut = () => { if (bang) for (const b of bang.children) b.hidden = !['ghep', 'tung'].includes(b.dataset.ma) && (b.dataset.ma === 'don' ? Ghep.ct.hinh !== 'thuan' : !lua); }; addEventListener('ghepchieu', () => { hienNut(); cu = ''; });
  function vaoCanh(s) { window.Ghep?.dong(); if (s.khuThu && !bang) { dung(); hienNut(); } if (bang && !bang.hidden && !s.khuThu && window.Chieu) { Chieu.BC.xoa(); Object.assign(Chieu.n, { khien: null, dt: null, vien: null, khoa: false }); } /* ra khỏi hầm thì chiêu thử tan hết, khiên không theo ra ngoài */ if (bang) bang.hidden = !s.khuThu; document.getElementById('theo').hidden = !!s.khuThu; cu = ''; aoCu(s); }
  let ao = null; // nhân vật 3D mới có áo Kiếm tông: vào hầm thì mặc tạm, ra thì mặc lại áo cũ
  function aoCu(s) { const mac = m => Di.macAo(m).catch(console.error); if (s.khuThu && Nguoi3D.mo) { Nguoi3D.napHinh(); if (ng.ao !== 'kiem-tong') { ao ??= ng.ao; if (window.Di) mac('kiem-tong'); else setTimeout(() => window.Di && trong() && mac('kiem-tong'), 0); } } else { if (!s.khuThu) Nguoi3D.tha(); if (ao && window.Di) { mac(ao); ao = null; } } }
  const nguoi = v => { Chieu.BC.xoa(); Chieu.n.dt = null; Nguoi3D.bat(v); aoCu(Di.canh()); };

  let dangDoi = false;
  async function doi(k = { a: 'b', b: 'c', c: 'a' }[goc()]) { // đứng nguyên chỗ trên sàn, chỉ đổi máy nhìn
    if (dangDoi || !trong() || goc() === k) return; dangDoi = true; const A = GOC[goc()], B = GOC[k], [x, y] = B.P(...A.uv(ng.x, ng.y)), { h, lat } = ng, n = Chieu.n, g = n.goc, vet = Chay.goi(A);
    try { await Di.sangCanh('ham-' + k, null); Chay.trai(vet, B); const S = Di.canh(); ra: for (let r = 0; r < 160; r += 8) for (let i = 0; i < (r ? 16 : 1); i++) { const a = i / 16 * 6.283, p = x + Math.cos(a) * r, q = y + Math.sin(a) * r * B.ky; if (!S.chan(p, q)) { ng.x = p; ng.y = q; break ra; } } ng.h = h; ng.lat = lat; n.goc = g; Di.datToan(false); } finally { dangDoi = false; }
  }
  const KHO = 'ttpvp-mo-lai', VE = 'ham-ve-truyen', nho = d => { try { sessionStorage.setItem(KHO, JSON.stringify({ luc: Date.now(), h: Buoi.h, ao: ng.ao, nv: window.Tao?.lay(), ...d })); return true; } catch { return false; } }, taiLai = () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); location.reload(); };
  function vao() {
    if (trong()) return; if (ng.bay) return NutMap.bao('Đáp xuống rồi mới vào được'); if (window.Truyen?.dang) { if (!Truyen.luu() || !nho({ che: 'thu', ma: 'ham-c' })) return NutMap.bao('Máy chưa lưu được truyện nên chưa vào khu thử'); try { sessionStorage.setItem(VE, '1'); } catch { /* lúc ra sẽ về Vãn Hòa thôn */ } return taiLai(); }
    tu = { canh: Di.canh().ma, den: [ng.x, ng.y], huong: ng.h }; Di.qua({ canh: 'ham-c' });
  }
  function ra() {
    let truyen = false; try { truyen = !!sessionStorage.getItem(VE); sessionStorage.removeItem(VE); } catch { /* không có thì về làng */ }
    if (truyen && nho({ che: 'truyen' })) return taiLai(); Di.qua(tu || { canh: 'lang' }); tu = null;
  }
  return { vao, ra, doi, nguoi, batLua, vaoCanh, GOC, get lua() { return lua; }, get trong() { return trong(); }, get goc() { return goc(); } };
})();
