// Nơi lấy hình của người tự tạo. Trong repo mỗi hình một file ở tao/di/. Bản đưa lên trang (bo-ve/dong_goi.py) thay dòng GOI để đọc từ các gói ở tao/goi/, cho ít file hơn.
window.nguonDi = (() => {
  const GOI = null, nho = {}; // GOI: { tên hình: tên gói }
  const doc = d => fetch(d).then(r => { if (!r.ok) throw new Error('Thiếu file ' + d); return r.json(); });
  return ten => { const g = GOI?.[ten]; if (!g) return doc(`tao/di/${ten}.json`); nho[g] ||= doc(`tao/goi/${g}.json`).catch(e => { delete nho[g]; throw e; }); return nho[g].then(j => j[ten]); };
})();
