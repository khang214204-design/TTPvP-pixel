// Ghi choi/tang-sach.js (cuốn nào ở tầng hai) từ danh sách sách của màn Tông môn. Chạy: node xuat_tang_sach.js
const fs = require('fs'), window = {}; eval(fs.readFileSync(__dirname + '/../../../giao-dien/tong-mon/trang/goi-sach.js', 'utf8'));
fs.writeFileSync(__dirname + '/../choi/tang-sach.js', '// Do bo-ve/xuat_tang_sach.js làm ra, đừng sửa tay. Tên các cuốn tầng hai; tuyệt kỹ là tầng ba, còn lại là tầng một.\nwindow.TANG_HAI = ' + JSON.stringify(Object.fromEntries(Object.entries(window.GOI_SACH).map(([p, ds]) => [p, ds.filter(q => q[3] === 2).map(q => q[0])]))) + ';\n');
