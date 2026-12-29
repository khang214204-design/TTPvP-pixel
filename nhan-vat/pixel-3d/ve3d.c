// Lõi vẽ nhân vật pixel 3D: dò tia vào các khối tròn, dẹt, bầu; trả về chất liệu, nhóm, độ sáng, độ sâu cho từng điểm con. nguoi.py gọi qua ctypes.
// Mỗi khối 26 số: a3 b3 r0 r1 w0 w1 n3 u3 loại nhóm hoà chất chất2 mốc_dọc mốc_mép khoét, còn lại để trống.
#include <math.h>
#include <string.h>
#define N 26
typedef struct { float x, y, z; } V;
static inline V v(float a, float b, float c) { V r = {a, b, c}; return r; }
static inline V cong(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V tru(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V nhan(V a, float k) { return v(a.x * k, a.y * k, a.z * k); }
static inline float cham(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float dai(V a) { return sqrtf(cham(a, a)); }
static inline float kep(float a, float l, float h) { return a < l ? l : a > h ? h : a; }

static float mot(const float *f, V p, float *T, float *M) { // khoảng cách tới một khối; T: dọc theo khối 0..1, M: cách mép dẹt bao nhiêu
  V a = v(f[0], f[1], f[2]), b = v(f[3], f[4], f[5]), n = v(f[10], f[11], f[12]);
  if (f[16] > .5f) { // bầu: a tâm, b ba bán kính, n trục ngang, u trục đứng
    V u = v(f[13], f[14], f[15]), q = tru(p, a), y = v(u.y * n.z - u.z * n.y, u.z * n.x - u.x * n.z, u.x * n.y - u.y * n.x);
    float X = cham(q, n), Y = cham(q, y), Z = cham(q, u), kx = X / b.x, ky = Y / b.y, kz = Z / b.z, k = sqrtf(kx * kx + ky * ky + kz * kz), g = sqrtf(kx * kx / b.x / b.x + ky * ky / b.y / b.y + kz * kz / b.z / b.z);
    *T = .5f + .5f * kz; *M = 99; return g < 1e-6f ? -fminf(b.x, fminf(b.y, b.z)) : k * (k - 1) / g;
  }
  V d = tru(b, a), q = tru(p, a); float L = cham(d, d), t = kep(cham(q, d) / (L > 1e-6f ? L : 1e-6f), 0, 1); q = tru(q, nhan(d, t)); float w = f[8] + (f[9] - f[8]) * t, r = f[6] + (f[7] - f[6]) * t; *T = t; *M = 99;
  if (w > .01f) { float e = cham(q, n), c = kep(e, -w, w); *M = w + r - fabsf(e); q = tru(q, nhan(n, c)); }
  return dai(q) - r;
}
typedef struct { const float *f; int n, g0[64], g1[64], so; float tam[64][4]; } CANH;
static float nhom(const CANH *C, int g, V p, int *ai, float *T, float *M) {
  float d = 1e9f, gan = 1e9f, khoet = -1e9f, t, m;
  for (int i = C->g0[g]; i < C->g1[g]; i++) { const float *f = C->f + i * N; float e = mot(f, p, &t, &m);
    if (f[23] > .5f) { if (-e > khoet) khoet = -e; continue; }
    if (e < gan) { gan = e; *ai = i; *T = t; *M = m; }
    float k = f[18]; if (k > .01f && d < 1e8f) { float h = kep(.5f + .5f * (d - e) / k, 0, 1); d = d + (e - d) * h - k * h * (1 - h); } else if (e < d) d = e; }
  return d > khoet ? d : khoet;
}
static float canh(const CANH *C, V p, int *G, int *ai, float *T, float *M) {
  float d = 1e9f, t, m; int a = 0;
  for (int g = 0; g < C->so; g++) { const float *s = C->tam[g]; float x = p.x - s[0], y = p.y - s[1], z = p.z - s[2], q = d + s[3]; if (x * x + y * y + z * z > q * q && d < 1e8f) continue; float e = nhom(C, g, p, &a, &t, &m); if (e < d) { d = e; *G = g; *ai = a; *T = t; *M = m; } }
  return d;
}
// khung: W H SS, chân ở (CX, CY), phóng TO. goc: hướng quay mặt (độ, 0 nhìn xuống màn), chuc: máy chúc xuống. ra: [H*SS][W*SS][5] = nhóm, chất, sáng, sâu, khối
void ve(const float *f, int n, int W, int H, int SS, float CX, float CY, float TO, float goc, float chuc, const float *hop, float *ra) {
  CANH C; C.f = f; C.n = n; C.so = 0;
  for (int i = 0; i < n; i++) if (!i || f[i * N + 17] != f[(i - 1) * N + 17]) { if (C.so) C.g1[C.so - 1] = i; C.g0[C.so++] = i; } C.g1[C.so - 1] = n;
  for (int g = 0; g < C.so; g++) { float *s = C.tam[g], k = 0; V c = v(0, 0, 0); for (int i = C.g0[g]; i < C.g1[g]; i++) { const float *q = f + i * N; if (q[23] > .5f) continue; V a = v(q[0], q[1], q[2]); c = cong(c, q[16] > .5f ? nhan(a, 2) : cong(a, v(q[3], q[4], q[5]))); k += 2; } c = nhan(c, 1 / k); float R = 0;
    for (int i = C.g0[g]; i < C.g1[g]; i++) { const float *q = f + i * N; if (q[23] > .5f) continue; V a = v(q[0], q[1], q[2]), b = v(q[3], q[4], q[5]); float r = q[16] > .5f ? dai(tru(a, c)) + fmaxf(b.x, fmaxf(b.y, b.z)) : fmaxf(dai(tru(a, c)) + q[6] + q[8], dai(tru(b, c)) + q[7] + q[9]); if (r > R) R = r; } s[0] = c.x; s[1] = c.y; s[2] = c.z; s[3] = R + 2; }
  float g = goc * .01745329f, cg = cosf(g), sg = sinf(g), P = chuc * .01745329f, sp = sinf(P), cp = cosf(P);
  #define VAO(A) v(-(A).x * cg + (A).y * sg, (A).x * sg + (A).y * cg, (A).z)
  V nhin = VAO(v(0, cp, sp)), L0 = v(.52f, .50f, .70f); L0 = nhan(L0, 1 / dai(L0)); V L = VAO(L0);
  static float tho[512 * 512]; int O4 = 4, BW = (W + O4 - 1) / O4; float RO = O4 * .7072f / TO + .3f; // dò thô: mỗi ô 4 x 4 điểm một tia mập, trượt hết thì bỏ cả ô, chạm thì tia con bắt đầu từ đó
  for (int by = 0; by * O4 < H; by++) for (int bx = 0; bx < BW; bx++) { float x = (bx * O4 + O4 * .5f - CX) / TO, y = (by * O4 + O4 * .5f - CY) / TO, t = 0, T, M; int G, a, k = 0; tho[by * BW + bx] = -1; if (x < hop[0] - 4 || x > hop[1] + 4 || y < hop[2] - 4 || y > hop[3] + 4) continue; V O = VAO(v(x, y * sp + cp * 120, -y * cp + sp * 120));
    for (; k < 90 && t < 240; k++) { float d = canh(&C, tru(O, nhan(nhin, t)), &G, &a, &T, &M); if (d < RO) { tho[by * BW + bx] = fmaxf(0, t - RO); break; } t += fmaxf(.3f, d - RO * .9f); } }
  for (int py = 0; py < H * SS; py++) for (int px = 0; px < W * SS; px++) {
    float *o = ra + (py * W * SS + px) * 5; o[0] = -1; o[3] = 1e4f; float t = tho[(py / SS / O4) * BW + px / SS / O4]; if (t < 0) continue; float x = ((px + .5f) / SS - CX) / TO, y = ((py + .5f) / SS - CY) / TO; if (x < hop[0] || x > hop[1] || y < hop[2] || y > hop[3]) continue;
    V O = VAO(v(x, y * sp + cp * 120, -y * cp + sp * 120)); float T, M; int G = 0, a = 0, k = 0, tr = 0;
    for (; k < 70 && t < 260; k++) { float d = canh(&C, tru(O, nhan(nhin, t)), &G, &a, &T, &M); if (d < .06f) { tr = 1; break; } t += d * .9f; } if (!tr) continue;
    float b = f[a * N + 21], e = f[a * N + 22]; o[0] = G; o[1] = (b > 0 && T > b) || (b < 0 && T < -b) || (e > 0 && M < e) ? f[a * N + 20] : f[a * N + 19]; o[2] = -1; o[3] = t; o[4] = a; if ((px % SS) != (py % SS)) continue; // sáng tối chỉ tính ở đường chéo của mỗi điểm
    V p = tru(O, nhan(nhin, t)); float E = .3f, tt, mm; int aa;
    V nn = v(nhom(&C, G, cong(p, v(E, 0, 0)), &aa, &tt, &mm) - nhom(&C, G, cong(p, v(-E, 0, 0)), &aa, &tt, &mm), nhom(&C, G, cong(p, v(0, E, 0)), &aa, &tt, &mm) - nhom(&C, G, cong(p, v(0, -E, 0)), &aa, &tt, &mm), nhom(&C, G, cong(p, v(0, 0, E)), &aa, &tt, &mm) - nhom(&C, G, cong(p, v(0, 0, -E)), &aa, &tt, &mm)); nn = nhan(nn, 1 / (dai(nn) + 1e-9f));
    float s = 1, q = 1.6f; int g2, a2; V p1 = cong(p, nhan(nn, .8f)); for (int i = 0; i < 14 && q < 46 && s > .02f; i++) { float d = canh(&C, cong(p1, nhan(L, q)), &g2, &a2, &tt, &mm); s = fminf(s, kep(d * 5 / q + .1f, 0, 1)); q += fmaxf(d, 1.2f); }
    float ao = kep(canh(&C, cong(p, nhan(nn, 4)), &g2, &a2, &tt, &mm) / 4, 0, 1), df = kep(cham(nn, L), 0, 1); V hh = cong(L, nhin); hh = nhan(hh, 1 / dai(hh)); float bg = powf(kep(cham(nn, hh), 0, 1), 26);
    o[2] = .20f + .52f * df * (.25f + .75f * s) + .16f * ao + .12f * nn.z + .06f * cham(nn, nhin) + 10 * floorf(bg * 9.99f);
  }
}
