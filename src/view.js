// Khung nhìn của game. Trên điện thoại, game luôn nằm ngang: máy đang cầm dọc (hoặc khoá xoay)
// thì xoay cả trang 90 độ, và toạ độ chạm được đổi theo.
export const view = { w: innerWidth, h: innerHeight, rot: false, port: false, land: true };
export function fit() {
  const W = innerWidth, H = innerHeight, b = document.body, c = b.classList, s = b.style;
  view.rot = view.land && c.contains('touch') && H > W; view.w = view.rot ? H : W; view.h = view.rot ? W : H; view.port = view.h > view.w;
  c.toggle('rot', view.rot); c.toggle('port', view.port); c.toggle('short', !view.port && view.h <= 460); c.toggle('slim', view.w < 1000);
  s.width = view.w + 'px'; s.height = view.h + 'px'; s.transform = view.rot ? `translateX(${W}px) rotate(90deg)` : '';
  s.setProperty('--ps', Math.min(1, view.h / 330).toFixed(3));   // màn thấp thì thu cụm nút lại
  s.setProperty('--vw', view.w / 100 + 'px'); s.setProperty('--vh', view.h / 100 + 'px'); s.setProperty('--vmin', Math.min(view.w, view.h) / 100 + 'px');
}
export const at = e => view.rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
