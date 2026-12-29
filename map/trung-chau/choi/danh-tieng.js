// Linh thạch và danh tiếng của người chơi, nhớ trong máy. Danh tiếng tính riêng từng khu có người qua đường (window.DAN).
//   DanhTieng.them(khu, linh thạch, danh tiếng) trả về tên mức mới nếu vừa lên mức, không thì ''.   DanhTieng.xem(khu) => { linhThach, diem, ten, ke }; ke: điểm cần tới mức sau, null là mức cuối
// Số điểm và tên mức là bản thử, chờ Khang duyệt. Số thứ ba là phần trăm bớt giá ở tiệm (Khang chốt có bớt giá 27/12, con số là bản thử).
window.DanhTieng = (() => {
  const NHO = 'danh-tieng', MUC = [[0, 'Khách lạ', 0], [15, 'Quen mặt', 3], [40, 'Được lòng người', 6], [80, 'Có tiếng', 10], [150, 'Danh vang', 15]];
  let d = { linhThach: 0, khu: {}, cong: {}, ngay: {} }; const nap = () => { try { const c = JSON.parse(localStorage.getItem(NHO)); if (c?.khu) d = { linhThach: +c.linhThach || 0, khu: c.khu, cong: c.cong || {}, ngay: c.ngay || {} }; } catch { /* chưa lưu gì */ } }; nap(); addEventListener('storage', e => { if (e.key === NHO) nap(); }); // mở hai thẻ: đọc lại trước mỗi lần đổi, không thì thẻ cũ ghi đè thẻ mới
  let ben = true; const luu = () => { try { localStorage.setItem(NHO, JSON.stringify(d)); ben = true; } catch { ben = false; /* máy chặn lưu thì chỉ nhớ lượt này */ } }, duoc = () => !window.Truyen?.dang || Truyen.giu(), homNay = () => { const n = new Date(); return `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`; };
  const muc = x => MUC.findLastIndex(m => x >= m[0]), diem = k => +d.khu[k] || 0;
  addEventListener('nhatdo', e => { if (e.detail === 'Linh thạch' && duoc()) { nap(); d.linhThach++; luu(); } }); // linh thạch quái rơi cũng vào ví này
  return {
    get ben() { return ben; }, // lần ghi ví vừa rồi có vào bộ nhớ không
    xoa() { if (!duoc()) return; d = { linhThach: 0, khu: {}, cong: {}, ngay: {} }; luu(); }, // chơi lại từ đầu thì ví, danh tiếng, cống hiến về 0 (Khang chốt 29/12/2026); Truyen.xoa gọi. Ghi số 0 chứ không gỡ khoá, để thẻ khác đọc theo
    tieu(x) { if (!duoc()) return false; nap(); if (d.linhThach < x) return false; d.linhThach -= x; luu(); return true; },
    cong: k => +d.cong[k] || 0, themCong(k, lt, ch) { if (!duoc()) return; nap(); d.linhThach += lt; d.cong[k] = (+d.cong[k] || 0) + ch; luu(); }, // cống hiến của từng tông môn
    daLam: (k, viec) => d.ngay[k]?.ngay === homNay() && d.ngay[k].xong.includes(viec), lamXong(k, viec) { if (!duoc()) return; nap(); if (d.ngay[k]?.ngay !== homNay()) d.ngay[k] = { ngay: homNay(), xong: [] }; d.ngay[k].xong.push(viec); luu(); }, soLam: k => d.ngay[k]?.ngay === homNay() ? d.ngay[k].xong.length : 0, // việc mỗi ngày một lần
    xem(k) { const x = diem(k), m = muc(x); return { linhThach: d.linhThach, diem: x, ten: MUC[m][1], giam: MUC[m][2], ke: MUC[m + 1]?.[0] ?? null }; },
    them(k, lt, dt) { if (!duoc()) return ''; nap(); const cu = muc(diem(k)); d.linhThach += lt; d.khu[k] = diem(k) + dt; luu(); const m = muc(d.khu[k]); return m > cu ? MUC[m][1] : ''; },
  };
})();
