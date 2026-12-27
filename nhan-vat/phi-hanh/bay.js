// Cưỡi vật bay trên trang map: nạp phi-hanh.js, tư thế bay của người tự tạo, nút gọi và thu, nút đổi kiểu. Nạp sau tao/tao.js, trước canh.js.
// Khu nào không cho bay (trong thành) thì ghi camBay: true ở khu đó.
window.Bay = (() => {
  const { ng } = Chung, TEN = { 'kiem-1': 'kiếm từ tay áo', 'kiem-2': 'kiếm rơi từ trời', 'kiem-3': 'vạn kiếm hợp nhất' }, $ = id => document.getElementById(id);
  let b, ao, ban = false, cam = false, nho = 'kiem-1';
  const ghi = () => { $('bay').textContent = b && b.pha !== 'dat' ? 'Đáp xuống' : 'Bay'; $('kieubay').textContent = 'Kiểu gọi: ' + TEN[nho]; $('bay').disabled = cam; const dang = b?.pha === 'bay'; for (const [id, het] of [['baylen', b?.muc >= b?.mucMax], ['bayxuong', !b?.muc]]) if ($(id)) { $(id).hidden = !dang; $(id).disabled = !!het; } };
  async function nap() { // chỉ tải khi bấm bay lần đầu, hoặc khi đã đổi người, đổi áo
    b ||= (await taoPhiHanh({ kiem: 'phi-hanh/phi-kiem/' })).moi();
    const h = await Tao.hinhBay(ng.ao); if (ao !== h.c) { ao = h.c; b.mac(h.c, h.cho); }
  }
  async function batTat() {
    if (ban) return; ban = true;
    try { if (b?.pha === 'bay') b.thu(ng.x, ng.y); else if (!cam && (!b || b.pha === 'dat') && !window.Chieu?.BC?.dangTung()) { await nap(); b.kieu = nho; if (b.goi(ng.x, ng.y, ng.h, ng.lat)) { ng.chay = false; window.Chieu?.tat(true); } } } catch (e) { console.error(e); }
    ban = false; ghi();
  }
  // hai nút lên, xuống chỉ hiện lúc đang bay; trang chưa có sẵn thì tự tạo trong cùng hàng với nút Bay. Phím R lên, F xuống
  function nutCao() {
    for (const [id, chu, d] of [['baylen', 'Lên cao', 1], ['bayxuong', 'Hạ thấp', -1]]) { let n = $(id); if (!n) { n = document.createElement('button'); n.id = id; n.textContent = chu; $('bay').after(n); } n.hidden = true; n.onclick = () => { b?.doiMuc(d); ghi(); }; }
    addEventListener('keydown', e => { if (!e.repeat && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { if (e.code === 'KeyR') $('baylen').click(); if (e.code === 'KeyF') $('bayxuong').click(); } });
  }
  function xong() { ng.bay = false; window.Chieu?.tat(!window.Chieu.BC.PHAI[ng.ao]); ghi(); }
  addEventListener('DOMContentLoaded', () => { nutCao(); $('bay').onclick = batTat; $('kieubay').onclick = () => { const K = Object.keys(TEN); nho = K[(K.indexOf(nho) + 1) % K.length]; ghi(); }; ghi(); });
  return {
    batTat, get pha() { return b?.pha || 'dat'; }, get khoa() { return !!b?.khoa; }, get toi() { return b?.toi || 0; }, get cao() { return b?.cao || 0; }, get muc() { return b?.muc || 0; }, get leo() { return b?.leo || 0; }, mucMax: m => { if (b) { b.mucMax = m; if (b.muc > m) b.muc = m; ghi(); } },
    nhanh: () => b?.pha === 'bay' ? 1.7 : 1, // bay nhanh hơn chạy bộ bao nhiêu lần
    rung: () => b?.rung() || [0, 0], vaoCanh: m => { cam = !!m.camBay; if (cam && b && b.pha !== 'dat') { b.boNgang(); xong(); } ghi(); },
    doiAo: async () => { if (b && b.pha !== 'dat') await nap(); },
    buoc(dt) { if (!b || b.pha === 'dat') return; const cu = b.pha; b.buoc(dt, ng.x, ng.y, ng.h, ng.lat, ng.chay); ng.bay = b.pha !== 'dat' && b.cao > 12; if (b.pha !== cu) { if (b.pha === 'dat') xong(); else { ghi(); window.Chieu?.tat(true); } } },
    veDat: g => b.veDat(g), veNguoi: (g, f) => b ? b.veNguoi(g, f) : f(), veSang: g => { if (b) b.veSang(g); },
  };
})();
