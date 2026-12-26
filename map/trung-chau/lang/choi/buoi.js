// Đồng hồ trong game và màu trời. Một ngày trong game dài 24 phút thật: 1 giờ game = 1 phút, 1 canh giờ = 2 phút.
window.Buoi = (() => {
  const PHUT_MOI_NGAY = 24;
  const TEN = [ // từ giờ nào, tên, giờ nhảy tới khi bấm nút
    { ma: 'sang', ten: 'Sáng sớm', tu: 4, toi: 6 }, { ma: 'ngay', ten: 'Ban ngày', tu: 7, toi: 11 },
    { ma: 'chieu', ten: 'Chiều', tu: 16, toi: 17.6 }, { ma: 'dem', ten: 'Đêm', tu: 20, toi: 22 },
  ];
  const CANH = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  // giờ, màu nhân lên cảnh, nắng cộng thêm, độ đậm bóng, đèn, sương
  const MOC = [
    [0, [.40, .46, .74], [0, 0, 0], .35, 1, 0],
    [4, [.42, .48, .74], [0, 0, 0], .35, 1, .15],
    [5.4, [.74, .66, .84], [10, 4, 10], .45, .55, .9],
    [6.6, [.98, .88, .84], [16, 8, 0], .75, .06, .6],
    [8.4, [1, 1, 1], [0, 0, 0], 1, 0, 0],
    [15.4, [1, 1, 1], [0, 0, 0], 1, 0, 0],
    [17.4, [1, .82, .62], [36, 14, 0], 1, .1, 0],
    [18.6, [.88, .60, .56], [26, 6, 4], .8, .6, 0],
    [19.6, [.56, .50, .70], [6, 0, 4], .5, .95, 0],
    [20.6, [.40, .46, .74], [0, 0, 0], .35, 1, 0],
    [24, [.40, .46, .74], [0, 0, 0], .35, 1, 0],
  ];
  // trộn ba ảnh ngày, chiều, đêm theo giờ
  const ANH = [[0, 0, 0, 1], [4, 0, 0, 1], [5.6, .55, 0, .45], [7, 1, 0, 0], [15.4, 1, 0, 0], [17.2, 0, 1, 0], [18.4, 0, 1, 0], [20, 0, 0, 1], [24, 0, 0, 1]];
  function anh(h) { let i = 0; while (ANH[i + 1][0] <= h && i < ANH.length - 2) i++; const a = ANH[i], c = ANH[i + 1], t = (h - a[0]) / (c[0] - a[0]); return { ngay: a[1] + (c[1] - a[1]) * t, chieu: a[2] + (c[2] - a[2]) * t, dem: a[3] + (c[3] - a[3]) * t }; }
  const tron = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
  function troi(h) {
    let i = 0; while (MOC[i + 1][0] <= h && i < MOC.length - 2) i++;
    const [a, b] = [MOC[i], MOC[i + 1]]; let t = (h - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t);
    const [, mau, nang, bong, den, suong] = a.map((v, k) => tron(v, b[k], t));
    return { mau, nang, bong, den, suong };
  }
  const o = { h: 10, nhanh: false, dich: null, TEN, troi, anh };
  o.buoi = () => TEN.findLast(b => o.h >= b.tu) || TEN[3];
  o.canh = () => 'giờ ' + CANH[Math.floor(((o.h + 1) % 24) / 2)];
  o.sang = ma => { const t = TEN.find(b => b.ma === ma).toi; o.dich = o.h + ((t - o.h) % 24 + 24) % 24; o.buocDich = (o.dich - o.h) / 3; }; // tới buổi đó trong 3 giây, luôn đi tới
  o.buoc = dt => {
    if (o.dich !== null) { o.h += o.buocDich * dt; if (o.h >= o.dich) { o.h = o.dich; o.dich = null; } if (o.h >= 24) { o.h -= 24; if (o.dich !== null) o.dich -= 24; } return; }
    o.h = (o.h + dt * 24 / (PHUT_MOI_NGAY * 60) * (o.nhanh ? 24 : 1)) % 24;
  };
  return o;
})();
