// Linh thạch và danh tiếng của người chơi, nhớ trong máy. Danh tiếng tính riêng từng khu có người qua đường (window.DAN).
//   DanhTieng.them(khu, linh thạch, danh tiếng) trả về tên mức mới nếu vừa lên mức, không thì ''.   DanhTieng.xem(khu) => { linhThach, diem, ten, ke }; ke: điểm cần tới mức sau, null là mức cuối
// Số điểm và tên mức là bản thử, chờ Khang duyệt. Giảm giá theo mức (Khang chốt 27/12) làm khi có cửa hàng.
window.DanhTieng = (() => {
  const NHO = 'danh-tieng', MUC = [[0, 'Khách lạ'], [15, 'Quen mặt'], [40, 'Được lòng người'], [80, 'Có tiếng'], [150, 'Danh vang']];
  let d = { linhThach: 0, khu: {} }; try { const c = JSON.parse(localStorage.getItem(NHO)); if (c?.khu) d = { linhThach: +c.linhThach || 0, khu: c.khu }; } catch { /* chưa lưu gì */ }
  const muc = x => MUC.findLastIndex(m => x >= m[0]), diem = k => +d.khu[k] || 0;
  return {
    xem(k) { const x = diem(k), m = muc(x); return { linhThach: d.linhThach, diem: x, ten: MUC[m][1], ke: MUC[m + 1]?.[0] ?? null }; },
    them(k, lt, dt) { const cu = muc(diem(k)); d.linhThach += lt; d.khu[k] = diem(k) + dt; try { localStorage.setItem(NHO, JSON.stringify(d)); } catch { /* máy chặn lưu thì thôi */ } const m = muc(d.khu[k]); return m > cu ? MUC[m][1] : ''; },
  };
})();
