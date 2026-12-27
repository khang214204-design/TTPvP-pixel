// Hai người đứng nói chuyện bên giếng. Thay cách vẽ người của khu Làng, phải nạp trước canh-lang.js.
{
const HAI = [['chu-thu-dien', 1320, false], ['nguoi-choi', 1454, true]], HINH = {}, { ng } = Chung;
ng.x = 1386; ng.y = 1012;
Chung.moNguoi = () => Promise.all(HAI.map(async ([ten]) => { HINH[ten] = await Chung.anh(ten + '.webp'); }));
Chung.anNguoi = false; // bật lên khi chụp cảnh nền không có người
Chung.veNguoi = q => { if (Chung.anNguoi) return; HAI.forEach(([ten, x, lat], k) => { const i = Math.floor(ng.t + k * 2.5) % 6; q.save(); q.translate(x, ng.y); if (lat) q.scale(-1, 1); q.drawImage(HINH[ten], i * 208, 0, 208, 176, -104, -144, 208, 176); q.restore(); }); };
Chung.bong = g => { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .5; g.fillStyle = '#3a3450'; for (const [, x] of HAI) { g.beginPath(); g.ellipse(x - 3, ng.y, 26, 8, 0, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
}
