// Khung luôn nằm ngang. Cầm máy dọc thì cả khung xoay 90 độ, người chơi chỉ việc xoay ngang máy.
window.ngang = (() => {
  const k = document.getElementById('khung'), o = { w: 0, h: 0, xoay: false, khi: () => {} };
  const go = () => { const a = document.activeElement; return a?.tagName === 'INPUT' && a.type !== 'range'; }; // bàn phím đang mở thì giữ nguyên khung
  function tinh() {
    if (go() && o.w) return; const W = innerWidth, H = innerHeight; o.xoay = H > W; o.w = o.xoay ? H : W; o.h = o.xoay ? W : H;
    k.style.cssText = `width:${o.w}px;height:${o.h}px;transform:${o.xoay ? `translateX(${W}px) rotate(90deg)` : 'none'}`; o.khi();
  }
  o.diem = e => o.xoay ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
  addEventListener('resize', tinh); addEventListener('focusout', () => setTimeout(tinh, 250)); tinh();
  const g = document.getElementById('xoay'); if (g) { if (!o.xoay) g.remove(); else { g.hidden = false; g.onclick = () => g.remove(); setTimeout(() => g.remove(), 2800); } }
  return o;
})();
