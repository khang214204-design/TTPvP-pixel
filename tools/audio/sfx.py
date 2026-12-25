"""Tiếng động của game. Chạy: python3 tools/audio/sfx.py -> assets/audio/sfx.mp3 + sfx.json, assets/audio/amb/*.mp3
Mỗi tiếng ghép từ mẫu thu thật (VCSL, CC0) và âm tự tổng hợp. Mỗi tiếng có vài bản để đánh liên tục không bị lặp y hệt."""
import json, os, subprocess, sys
import numpy as np
from engine import *
from compose import A, D, I, M, Z, ROOT, gm

R = np.random.default_rng(5); OUT = os.path.join(ROOT, 'assets/audio')
T = lambda d: np.arange(int(d * SR)) / SR
def fade(x, a=.002, r=.03):
    x = np.array(x, float); a, r = int(a * SR), min(int(r * SR), len(x)); 
    if a: x[:a] *= np.linspace(0, 1, a)
    x[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2; return x
def smp(p, g=1., rate=1., dur=None, at=0., lo=None, hi=None, start=0.):
    x = load(p).mean(1); x = x[int(start * SR):]
    if rate != 1: x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if dur: x = x[:int(dur * SR)]
    if lo: x = signal.sosfilt(sos('low', lo), x)
    if hi: x = signal.sosfilt(sos('high', hi), x)
    return np.concatenate([np.zeros(int(at * SR)), fade(x / np.abs(x).max() * g, .0005, min(.25, len(x) / SR * .6))])
def whoosh(d, f0, f1, g=1., q=1.2, peak_at=.45, at=0., air=.25, flutter=0.):
    """Tiếng xé gió: nhiễu lọc dải, tần số trượt, to dần rồi tắt."""
    t = T(d); n = len(t); w = R.standard_normal(n); f = f0 * (f1 / f0) ** (np.sin(np.clip(t / d, 0, 1) * np.pi / 2) ** 1.5); y = np.zeros(n); lo = bd = 0.
    k = 2 * np.sin(np.pi * np.minimum(f, SR / 7) / SR)
    for i in range(n): lo += k[i] * bd; hg = w[i] - lo - bd / q; bd += k[i] * hg; y[i] = bd
    e = np.where(t < d * peak_at, (t / (d * peak_at)) ** 2, np.exp(-(t - d * peak_at) / (d * .16))); y = y / np.abs(y).max() + air * signal.sosfilt(sos('high', 5000), w) * .3
    if flutter: y *= .55 + .45 * np.sin(2 * np.pi * flutter * t) ** 2
    return np.concatenate([np.zeros(int(at * SR)), fade(y * e, .004, d * .2) * g])
def boomf(d, f0, f1, g=1., at=0., drive=1.5):
    """Cú trầm: sin trượt xuống, thêm hoạ âm để loa điện thoại vẫn nghe được."""
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t / (d * .12)); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * .28)); y = np.tanh(y * drive * 2.6) / np.tanh(drive * 2.6); y = signal.sosfilt(peak(max(f1 * 2.2, 130), .8, 5), signal.sosfilt(sos('high', 60), y))
    return np.concatenate([np.zeros(int(at * SR)), fade(y, .001, .05) * g])
def burst(d, lo, hi, g=1., at=0.):
    y = signal.sosfilt(sos('band', [lo, hi]), R.standard_normal(len(T(d)))) * np.exp(-T(d) / (d * .22)); return np.concatenate([np.zeros(int(at * SR)), fade(y / np.abs(y).max(), .0005, .02) * g])
def tone(d, f0, f1=None, g=1., at=0., harm=(1, .3, .12), a=.004, dec=.3):
    t = T(d); f = f0 * ((f1 or f0) / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(h * np.sin(ph * (i + 1)) for i, h in enumerate(harm)); return np.concatenate([np.zeros(int(at * SR)), fade(y * np.exp(-t / (d * dec)), a, .03) * g / sum(harm)])
def crackle(d, n, g=1., at=0.):
    y = np.zeros(int(d * SR))
    for p in R.uniform(0, 1, n) ** 1.6: i = int(p * (len(y) - 900)); k = int(R.integers(60, 700)); y[i:i + k] += R.standard_normal(k) * np.exp(-np.arange(k) / (k * .2)) * R.uniform(.2, 1)
    y = signal.sosfilt(sos('band', [700, 9000]), y); return np.concatenate([np.zeros(int(at * SR)), y / np.abs(y).max() * g])
def mixs(*xs, room=0., t60=.7, drive=0.):
    y = np.zeros(max(map(len, xs)) + int((t60 if room else 0) * SR))
    for x in xs: y[:len(x)] += x
    if room: h = ir(t60, 1., .008).mean(1); y += signal.fftconvolve(y, h)[:len(y)] * room * 1.4
    if drive: y = np.tanh(y * drive) / np.tanh(drive)
    y = signal.sosfilt(sos('high', 45), y); e = np.abs(y); k = np.nonzero(e > e.max() * .006)[0][-1]; return fade(y[:k + 1], 0, .04)

IN = lambda inst, m, d, v=.8, at=0., g=1., **k: (lambda y: np.concatenate([np.zeros(int(at * SR)), y / np.abs(y).max() * g]))(inst.render(m, d, v, **k).mean(1))
ANV = [I + f'Anvil/Anvil_Hit{a}_v3_rr1_Mid.wav' for a in (1, 2, 3)]; BRK = [I + f'Brake Drum/BrakeDrum{a}_v3_rr1_Mid.wav' for a in ('1_Hammer', '2_Hammer3')]
SLAP = [I + f'Slapstick/slapstick_rr{i}.wav' for i in (1, 2, 3)]; HD = [M + f'Frame Drum/HDrumL_HitMuted_v3_rr{i}_Sum.wav' for i in (1, 2)]

def build():
    from compose import zones
    tranh = Inst(zones(Z + 'Dan Tranh/Normal', r'^([A-Gab]#?\d)_'), 1., .6); harp = Inst(zones('Chordophones/Composite Chordophones/Folk Harp', r'_([A-G]#?\d)_'), 1., .8); xich = gm(77, 57, 87, release=.25); sao = gm(73, 66, 93, release=.12)
    GL = f'{VCSL}/{Z}Dan Tranh/Gliss/'; S = {}; v = lambda n, f: [f(i) for i in range(n)]
    # -- Vung vũ khí: mỗi loại một kiểu gió
    S['swing'] = v(3, lambda i: mixs(whoosh(.2, 1300 + 200 * i, 3800, .8)))
    S['swingH'] = v(2, lambda i: mixs(whoosh(.34, 500 + 80 * i, 2300, 1., peak_at=.5), whoosh(.3, 200, 700, .5, peak_at=.55)))
    S['swing_kiem'] = v(3, lambda i: mixs(whoosh(.19, 1900 + 250 * i, 5600, .8, q=2), tone(.22, 3100 + 170 * i, 3300, .05, .03, (1, .5, .4), .03)))
    S['swing_dao'] = v(3, lambda i: mixs(whoosh(.27, 650 + 90 * i, 2400, 1., q=1), whoosh(.2, 2400, 4200, .25, at=.05)))
    S['swing_thuong'] = v(3, lambda i: mixs(whoosh(.26, 850 + 100 * i, 3000, .85, q=2.6, peak_at=.35), smp(D['wood'], .12, .7, .08)))
    S['swing_song'] = v(3, lambda i: mixs(whoosh(.13, 1900 + 200 * i, 4600, .75, q=1.6), whoosh(.13, 2300 + 200 * i, 5200, .65, q=1.6, at=.085)))
    S['swing_quyen'] = v(3, lambda i: mixs(whoosh(.14, 420 + 70 * i, 1300, .9, q=.8, air=.1), burst(.05, 900, 3000, .16, .05)))
    S['swing_quat'] = v(3, lambda i: mixs(whoosh(.3, 800 + 120 * i, 2700, .85, q=.7, flutter=23, air=.5), smp(SLAP[i], .1, 1.4, .06)))
    # -- Trúng đòn, đỡ, phản đòn
    S['hit'] = v(3, lambda i: mixs(burst(.1, 700, 4800, .95), boomf(.15, 420 - 30 * i, 95, .5), smp(SLAP[i], .8, .8 + .07 * i, .12), whoosh(.12, 4200, 1500, .25, peak_at=.1), drive=1.2))
    S['punch'] = v(3, lambda i: mixs(boomf(.16, 380 - 25 * i, 85, .55), smp(HD[i % 2], .9, 1.25 + .1 * i, .14), burst(.07, 400, 2400, .8), drive=1.3))
    S['heavy'] = v(2, lambda i: mixs(boomf(.4, 300 - 20 * i, 52, .6), smp(D['big'], .5, 1.3, .5), burst(.24, 300, 4200, 1.), smp(SLAP[i], .8, .6, .2), smp(BRK[i], .1, .8, .3), room=.22, drive=1.4))
    S['block'] = v(3, lambda i: mixs(smp(ANV[i], .6, 1.15 + .06 * i, .28), burst(.04, 2500, 9000, .35), boomf(.12, 190, 90, .5), room=.1))
    S['parry'] = v(2, lambda i: mixs(smp(ANV[i], .9, 1.5 + .12 * i, 1.1), smp(BRK[i], .35, 1.9, .9, hi=900), smp(D['fing'], .2, 1.1, 1.2), burst(.05, 3000, 12000, .6), boomf(.3, 150, 45, .75), room=.4, t60=1.2))
    S['guard'] = [mixs(smp(ANV[0], .2, 1.9, .09), burst(.05, 1500, 5000, .2))]
    S['crack'] = [mixs(smp(ANV[2], .5, .7, .5), crackle(.4, 34, .6), burst(.22, 250, 2500, .7), boomf(.3, 140, 50, .7), room=.2)]
    S['cut'] = v(3, lambda i: mixs(whoosh(.16, 7000, 2200, .8, peak_at=.12), smp(ANV[i], .3, 2. + .15 * i, .3, hi=1500), burst(.06, 3000, 11000, .5), boomf(.14, 160, 60, .4), room=.15))
    # -- Di chuyển
    S['dash'] = v(2, lambda i: mixs(whoosh(.24, 1100 + 150 * i, 420, .8, q=.8, peak_at=.18), burst(.07, 180, 900, .4)))
    S['perfect'] = [mixs(smp(D['fing'], .4, 1.25, .9), IN(harp, 86, .4, at=.0, g=.5), IN(harp, 93, .5, at=.06, g=.5), whoosh(.45, 5200, 900, .4, peak_at=.08), room=.5, t60=1.1)]
    S['break'] = [mixs(whoosh(.4, 350, 3600, .8, peak_at=.6), boomf(.4, 260, 60, .8, .2), smp(D['choke'], .3, 1.1, .3, .2), room=.25)]
    S['blink'] = v(2, lambda i: mixs(whoosh(.2, 6200, 700, .7, q=2, peak_at=.1), tone(.2, 1500 + 200 * i, 330, .25), burst(.05, 200, 900, .35, .15)))
    S['step'] = v(4, lambda i: mixs(burst(.06, 150 + 40 * i, 900 + 150 * i, .5), crackle(.05, 4, .15)))
    # -- Báo chiêu: xanh đỡ được (chuông trong), đỏ phải né (trầm, gằn)
    S['tellBlue'] = [mixs(IN(tranh, 81, .25, at=0, g=.7), IN(tranh, 88, .4, at=.08, g=.7), smp(D['fing'], .16, 1.4, .4, .08), room=.25)]
    S['tellRed'] = [mixs(*[mixs(tone(.17, 196, 176, .6, 0, (1, .9, .8, .7, .55, .45, .3), .004, .5), smp(D['tom'], .5, .8, .16), drive=1.5) if k == 0 else np.concatenate([np.zeros(int(.15 * SR)), mixs(tone(.26, 208, 150, .7, 0, (1, .9, .8, .7, .55, .45, .3), .004, .5), smp(D['tom'], .5, .7, .2), drive=1.5)]) for k in (0, 1)])]
    # -- Chiêu
    S['cast'] = [mixs(whoosh(.4, 500, 3200, .6, peak_at=.65), IN(tranh, 74, .3, g=.4), IN(tranh, 81, .4, at=.07, g=.4), room=.3)]
    S['sword'] = [mixs(whoosh(.22, 5200, 900, .6, peak_at=.2), smp(ANV[1], .5, 1.1, .8, .1), boomf(.45, 260, 50, .55, .1), burst(.28, 300, 5000, .9, .1), room=.3, drive=1.2)]
    S['bolt'] = v(2, lambda i: mixs(crackle(.55, 60, .8), burst(.09, 1800, 12000, .9), boomf(.7, 120 - 15 * i, 34, .9, .02), burst(.6, 60, 700, .55, .03), room=.35, t60=1.4, drive=1.3))
    S['slam'] = [mixs(smp(D['boom'], .7, .95, 1.1), boomf(.8, 220, 42, .6), burst(.5, 120, 1800, 1.), crackle(.7, 45, .35, .05), room=.25, drive=1.4)]
    S['ring'] = [mixs(boomf(.8, 200, 45, .6), whoosh(.6, 260, 2300, .9, peak_at=.25), smp(D['gong2'], .3, .8, 1.2), room=.3)]
    S['ult'] = [mixs(whoosh(.95, 280, 6000, .7, peak_at=.88), smp(GL + 'Gliss_Up_Med_ff_1.wav', .55, 1.3, 1.1), smp(D['swell'], .45, 1.8, 1.1), smp(ANV[0], .5, 1.7, .9, .92), boomf(.6, 160, 38, .8, .92), room=.35, t60=1.3)]
    S['gong'] = [mixs(smp(D['gong'], 1., 1., 3.4), smp(D['big'], .45, .8, .6), room=.15)]
    S['ko'] = [mixs(smp(D['boom'], 1., .7, 1.6), smp(D['gong'], .6, .75, 3.2, .02), boomf(1.2, 90, 28, .8), smp(GL + 'Gliss_Dwn_Slw_ff_1.wav', .28, .8, 1.8, .25), room=.3, t60=1.6)]
    S['shot'] = v(2, lambda i: mixs(whoosh(.24, 3000 + 300 * i, 900, .7, q=2.2, peak_at=.12), IN(tranh, 69 + 2 * i, .12, g=.5), burst(.04, 900, 4000, .3)))
    S['flute'] = [mixs(IN(xich, 74, .22, g=.7, slide=-2), IN(xich, 81, .5, at=.2, g=.8, vib=.3, slide=-1.5), room=.6, t60=1.6)]
    S['heal'] = [mixs(*[IN(harp, m, .8, at=.085 * k, g=.55) for k, m in enumerate((74, 78, 81, 86, 90))], smp(D['chime'], .1, 1.2, 1.2), room=.55, t60=1.5)]
    S['shield'] = [mixs(smp(D['hb1'], .4, 1.3, 1.1), tone(.7, 392, 588, .4, 0, (1, .5, .3), .05), whoosh(.4, 700, 2400, .35), room=.4)]
    S['buff'] = [mixs(smp('Aerophones/Lip Aerophones/Didgeridoo/Didgeridoo1_Bark1_Main_rr3.wav', .5, 1.1, .6), whoosh(.6, 220, 1900, .6, peak_at=.6), boomf(.5, 110, 55, .8), smp(D['tom'], .4, .8, .4, .3), room=.25)]
    S['swap'] = [mixs(whoosh(.12, 2400, 5200, .5, peak_at=.5), smp(ANV[2], .4, 1.8, .22, .08), smp(D['wood'], .3, 1.1, .06), room=.1)]
    S['doll'] = v(2, lambda i: mixs(*[smp(D['woodf'] if k % 2 else D['clave'], .6, .8 + .13 * k + .05 * i, .08, .055 * k) for k in range(4)], smp(I + 'Ratchet/Ratchet1_Crank_rr1_Mid.wav', .35, 1.2, .3)))
    # -- Năm hành: play('cast', 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho')
    S['cast_kim'] = [mixs(whoosh(.3, 2400, 6500, .5, q=2.5, peak_at=.5), *[smp(ANV[k], .3, 1.7 + .3 * k, .5, .06 * k, hi=900) for k in range(3)], smp(D['fing'], .25, 1.5, .7, .15), room=.35)]
    S['cast_moc'] = [mixs(whoosh(.5, 500, 2100, .55, q=.7, peak_at=.45, flutter=13), crackle(.45, 22, .3), smp(D['slitH'], .5, 1.1, .3), smp(D['slitL'], .5, 1.2, .3, .12), IN(tranh, 71, .4, at=.12, g=.35), room=.25)]
    bub = [tone(.09, f, f * 1.9, .5, a, (1, .15), .006, .5) for a, f in zip(np.sort(R.uniform(0, .5, 11)), R.uniform(330, 1000, 11))]
    S['cast_thuy'] = [mixs(whoosh(.55, 420, 1500, .6, q=.8, peak_at=.35), *bub, burst(.4, 1200, 5000, .25, .08), room=.35)]
    S['cast_hoa'] = [mixs(whoosh(.55, 260, 1500, .9, q=.6, peak_at=.22, air=.5), crackle(.7, 55, .45), boomf(.4, 130, 50, .6), burst(.5, 90, 600, .5), room=.15)]
    S['cast_tho'] = [mixs(boomf(.5, 200, 48, .6), burst(.6, 70, 500, .7), crackle(.6, 30, .4, .05), smp(D['big'], .5, .9, .6), room=.2, drive=1.3)]
    # -- Giao diện và kết quả
    S['ui'] = [mixs(IN(tranh, 78, .1, .5, g=.5), smp(D['wood'], .3, 1.3, .05))]
    S['no'] = [mixs(smp(D['slitL'], .5, .9, .16), smp(D['slitL'], .4, .75, .18, .08))]
    S['talk'] = v(3, lambda i: mixs(smp(D['wood'], .3, 1.5 + .12 * i, .03), tone(.04, 520 + 45 * i, 440, .25)))
    S['win'] = [mixs(*[IN(tranh, m, 1.2, .9, at=t, g=.55) for t, m in ((0, 74), (.12, 78), (.24, 81), (.36, 86), (.75, 88), (.95, 90))], IN(sao, 86, .5, .8, at=.36, g=.5, vib=.2), IN(sao, 93, 1.1, .8, at=.95, g=.5, vib=.25, slide=-2), smp(D['big'], .6, 1., .8, .36), smp(D['gong2'], .35, 1.1, 2.2, .95), room=.4, t60=1.5)]
    S['lose'] = [mixs(IN(xich, 74, .7, at=.1, g=.6, vib=.25), IN(xich, 70, .6, at=.8, g=.55), IN(xich, 69, 1.4, at=1.4, g=.6, vib=.35, slide=1.5, fall=-2), smp(D['gongs'], .5, .8, 3., .0), IN(tranh, 57, 1.5, .8, at=1.4, g=.5), room=.6, t60=2.)]
    S['dotpha'] = [mixs(whoosh(1.1, 200, 5000, .6, peak_at=.92), smp(GL + 'Gliss_Up_Slw_ff_2.wav', .5, 1.1, 1.3), smp(D['gong'], .7, 1.2, 3., 1.05), smp(D['boom'], .8, 1., 1., 1.05), *[IN(harp, m, 1.2, at=1.05 + .07 * k, g=.4) for k, m in enumerate((74, 81, 86, 90, 93))], room=.45, t60=1.8)]
    return S

# Độ to mong muốn của từng tiếng (dB so với đòn trúng)
LEVEL = dict(swing=-8, swingH=-5, swing_kiem=-8, swing_dao=-6, swing_thuong=-7, swing_song=-8, swing_quyen=-8, swing_quat=-8, hit=0, punch=0, heavy=2.5, block=-1.5, parry=3, guard=-10, crack=1, cut=0, dash=-7, perfect=-1, blink=-6, step=-17, tellBlue=-3, tellRed=-1.5, cast=-5, sword=2, bolt=2.5, slam=3, ring=1, ult=2, gong=0, ko=3.5, shot=-5, flute=-5, heal=-5, shield=-5, buff=-3, swap=-7, doll=-6, cast_kim=-5, cast_moc=-5, cast_thuy=-5, cast_hoa=-3, cast_tho=-2, ui=-11, no=-10, talk=-19, win=-1, lose=-2, dotpha=1)
def level(y, db):
    k = signal.sosfilt(sos('high', 250), y); w = int(.05 * SR); e = np.convolve(k ** 2, np.ones(w) / w, 'same').max() ** .5
    y = y * (.2 * 10 ** (db / 20) / (e + 1e-9)); pk = np.abs(y).max(); return np.tanh(y / .8) * .8 if pk > .8 else y

def sprite():
    S = build(); gap = int(.09 * SR); mark = np.zeros(int(.2 * SR)); mark[int(.1 * SR):int(.1 * SR) + 24] = .9 * np.hanning(24)   # xung mốc để dò độ lệch của bộ giải mã
    parts, at, table = [mark, np.zeros(gap)], len(mark) + gap, {}
    for n, vs in S.items():
        for y in vs: y = level(y, LEVEL.get(n, -3)); table.setdefault(n, []).append([round(at / SR, 4), round(len(y) / SR, 4)]); parts += [y, np.zeros(gap)]; at += len(y) + gap
    write(np.concatenate(parts), os.path.join(OUT, 'sfx.mp3'), 72, 44100)
    json.dump({'mark': .1 + 12 / SR, 's': table}, open(os.path.join(OUT, 'sfx.json'), 'w'), separators=(',', ':')); print('sfx', round(at / SR, 1), 's', len(table), 'tiếng')

def write(x, p, kb, sr):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-ar', str(sr), p], input=x.astype(np.float32).tobytes(), check=True)

# ---------- Tiếng môi trường, vòng lặp 9 giây ----------
def ring_noise(n, shape, seed):
    """Nhiễu vòng tròn (đầu và cuối khớp nhau) theo phổ cho trước."""
    f = np.fft.rfftfreq(n, 1 / SR); r = np.random.default_rng(seed); y = np.fft.irfft(shape(np.maximum(f, 1)) * np.exp(2j * np.pi * r.uniform(size=len(f))), n); return y / y.std()
def swellv(n, ks, seed, depth): r = np.random.default_rng(seed); t = np.arange(n) / n; s = sum(np.sin(2 * np.pi * (k * t + r.uniform())) for k in ks) / len(ks); return np.clip(1 + depth * s * 1.6, .05, None)
def put(y, x, t): i = (int(t * SR) + np.arange(len(x))) % len(y); np.add.at(y, i, x)
def ambient():
    n = 9 * SR; bell = lambda c, w: lambda f: np.exp(-.5 * (np.log2(f / c) / w) ** 2) / f ** .3; N = {}
    wind = lambda c, w, s, dp, ks=(1, 2, 3): ring_noise(n, bell(c, w), s) * swellv(n, ks, s, dp); r = np.random.default_rng(3)
    N['gio'] = wind(320, .8, 1, .55) + .35 * wind(900, .4, 2, .8, (2, 3, 5))
    N['tuyet'] = wind(520, .55, 3, .7) + .6 * wind(1250, .22, 4, .9, (1, 2, 4)) + .25 * wind(3500, .7, 5, .5)
    N['la'] = .5 * wind(300, .8, 6, .5) + .6 * wind(4200, .6, 7, .9, (2, 3, 5, 7))
    w = .5 * wind(420, .9, 8, .5, (3, 4, 7)) + .22 * wind(2400, .8, 9, .6, (3, 5, 8))
    for k in range(46): f = r.uniform(380, 1300); put(w, tone(r.uniform(.05, .13), f, f * r.uniform(1.3, 2), r.uniform(.2, .8), 0, (1, .1), .008, .5), r.uniform(0, 9))
    N['nuoc'] = w
    c = .12 * wind(500, 1., 10, .4)
    for f, rate, g, ph in ((4300, 3, .5, 0), (3700, 4, .4, .4), (5100, 2, .35, .9)):
        for q in range(9 * rate // 3): 
            for j in range(4): put(c, tone(.035, f, f * .985, g * (.6 + .4 * r.uniform()), 0, (1, .1), .006, .7), ph + q * 3 / rate + j * .048)
    N['dem'] = c
    b = .3 * wind(3500, .7, 11, .7, (2, 3, 5)) + .25 * wind(300, .8, 12, .4)
    for t0 in (.6, 2.5, 3.1, 5.2, 7.4): 
        f = r.uniform(2300, 3600)
        for j in range(int(r.integers(2, 6))): put(b, tone(.1, f * r.uniform(.9, 1.1), f * r.uniform(1.05, 1.35), r.uniform(.6, 1.3), 0, (1, .08), .012, .6), t0 + j * r.uniform(.11, .16))
    N['chim'] = b
    l = 1.1 * wind(95, .8, 13, .4) + .35 * wind(600, .7, 14, .6)
    for k in range(26): put(l, tone(r.uniform(.1, .22), r.uniform(90, 190), r.uniform(200, 330), r.uniform(1, 2.6), 0, (1, .5, .2), .02, .4), r.uniform(0, 9))
    for k in range(40): put(l, burst(.02, 900, 6000, r.uniform(.3, 1.4)), r.uniform(0, 9))
    N['lava'] = l
    g = .35 * wind(140, .7, 15, .2)
    for k in range(18): put(g, smp(D['clave'] if k % 2 else D['wood'], 1.5 if k % 2 else 2., .55, .1), k * .5)
    for k in range(6): put(g, smp(D['rat'], 1.1, .8, .45), k * 1.5 + .25)
    for k in (1.75, 6.25): put(g, smp(ANV[1], 1.6, .9, .8), k)
    N['xuong'] = g
    for k, y in N.items():
        y = signal.sosfilt(sos('high', 60), np.tile(y, 2))[n:]; y *= .1 / y.std(); y = np.tanh(y / .7) * .7; a, z = int(.12 * SR), int(.25 * SR); write(np.concatenate([y[-a:], y, y[:z]]), os.path.join(OUT, 'amb', k + '.mp3'), 40, 32000)

if __name__ == '__main__': sprite(); ambient()
