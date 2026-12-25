"""Bộ máy dựng nhạc: đọc mẫu nhạc cụ thật, chơi theo nốt, trộn thành vòng lặp liền mạch.

Nguồn mẫu (xem assets/audio/LICENSES.md):
  VCSL  : git clone https://github.com/sgossner/VCSL        (CC0)     -> biến môi trường VCSL
  Fluid : gói Debian/Ubuntu fluid-soundfont-gm + fluidsynth (MIT)     -> biến môi trường FLUID
"""
import os, subprocess, tempfile, zlib
from functools import lru_cache
import numpy as np
from scipy import signal

SR = 44100
VCSL = os.environ.get('VCSL', '/home/user/sgossner/vcsl')
FLUID = os.environ.get('FLUID', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
CACHE = os.environ.get('AUDIO_CACHE', os.path.join(tempfile.gettempdir(), 'ttpvp-audio'))
os.makedirs(CACHE, exist_ok=True)
NAMES = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def midi(name):
    name = name.upper()
    return NAMES[name[:-1]] + 12 * (int(name[-1]) + 1)

@lru_cache(maxsize=400)
def load(path, mono=False):
    """Đọc wav về float32 (n, 2) ở 44,1 kHz, bỏ khoảng lặng đầu."""
    if not path.startswith('/'): path = os.path.join(VCSL, path)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    a = np.abs(x).max(1); pk = a.max()
    s = np.argmax(a > pk * .02); x = x[max(0, s - 60):]
    x[:40] *= np.linspace(0, 1, 40)[:, None]
    return x.mean(1, keepdims=True) if mono else x

def fluid(program, keys, dur=5., vel=100, bank=0):
    """Thu từng nốt của một nhạc cụ trong soundfont thành mẫu, để uốn nốt được như mẫu thật."""
    import mido
    out = {}
    for k in keys:
        p = os.path.join(CACHE, f'f{bank}_{program}_{k}_{vel}_{dur}.wav')
        if not os.path.exists(p):
            mf = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mf.tracks.append(tr)
            tr += [mido.Message('control_change', control=0, value=bank), mido.Message('program_change', program=program), mido.Message('note_on', note=k, velocity=vel, time=0), mido.Message('note_off', note=k, time=int(dur * 960)), mido.Message('note_on', note=0, velocity=1, time=960)]
            mf.save(p + '.mid')
            subprocess.run(['fluidsynth', '-ni', '-R', '0', '-C', '0', '-g', '0.8', '-r', str(SR), '-F', p, FLUID, p + '.mid'], check=True, capture_output=True)
        out[k] = p
    return out

@lru_cache(maxsize=400)
def offset(path, m):
    """Mẫu lệch bao nhiêu so với nốt m (đơn vị nửa cung), đo bằng tổng các hoạ âm. Mẫu thu thật hay lệch vài chục cent."""
    x = load(path).mean(1); a = int(.12 * SR); y = x[a:a + int(.7 * SR)]
    if len(y) < 4000: return 0.
    S = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 18)) ** .6; best = (0, 0.)
    for d in np.arange(-.9, .9, .01):
        f = hz(m + d); v = sum(S[int(round(f * h * (1 << 18) / SR))] / h ** .5 for h in range(1, 7) if f * h < 9000)
        best = max(best, (v, d))
    return float(best[1])

@lru_cache(maxsize=100)
def partial(path):
    """Cao độ (midi) của âm vang mạnh nhất trong tiếng cồng, chuông."""
    x = load(path).mean(1)[int(.3 * SR):int(3 * SR)]; S = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR)
    S[(f < 60) | (f > 2500)] = 0; return 69 + 12 * np.log2(f[np.argmax(S)] / 440)

class Inst:
    """Nhạc cụ có cao độ: {midi: [đường dẫn các lớp lực]}."""
    def __init__(s, zones, gain=1., release=.25, pan=0., width=1., tune=0, eq=None, norm=True):
        s.z = {k: v if isinstance(v, list) else [v] for k, v in zones.items()}
        s.gain, s.release, s.pan, s.width, s.tune, s.eq, s.norm = gain, release, pan, width, tune, eq, norm; s.fix = {}

    def render(s, m, dur, vel, slide=0., slide_t=.09, vib=0., vib_hz=5.4, fall=0., rng=None):
        k = min(s.z, key=lambda q: (abs(q - m), q)); layers = s.z[k]
        x = load(layers[min(len(layers) - 1, int(vel * len(layers) * .999))])
        p = layers[min(len(layers) - 1, int(vel * len(layers) * .999))]
        if p not in s.fix: s.fix[p] = offset(p, k)
        if s.norm: x = x / (np.sqrt((x[:SR // 2] ** 2).mean()) + 1e-9) * .12
        n = int((dur + s.release) * SR); t = np.arange(n) / SR
        semi = np.full(n, float(m - k + s.tune - s.fix[p]))
        if slide: semi += slide * np.clip(1 - t / slide_t, 0, 1) ** 1.6      # trượt vào nốt
        if fall: semi += fall * np.clip((t - dur * .72) / (dur * .28 + 1e-6), 0, 1) ** 2
        if vib: semi += vib * np.clip((t - .22) / .35, 0, 1) * np.sin(2 * np.pi * vib_hz * t)
        pos = np.cumsum(2 ** (semi / 12)) - 1
        end = np.searchsorted(pos, len(x) - 2); pos = pos[:end]; n = len(pos)
        i = pos.astype(int); f = (pos - i)[:, None]
        y = x[i] * (1 - f) + x[i + 1] * f
        env = np.ones(n); r = min(int(s.release * SR), n); d = n - r
        if d >= 0: env[d:] = np.cos(np.linspace(0, np.pi / 2, r)) ** 2
        y = y * env[:, None] * vel ** 1.4 * s.gain
        if s.eq is not None: y = signal.sosfilt(s.eq, y, axis=0)
        return pan(y, s.pan, s.width)

def pan(y, p, width=1.):
    m = y.mean(1); sd = (y[:, 0] - y[:, 1]) / 2 * width if y.shape[1] == 2 else 0
    a = (p + 1) * np.pi / 4
    return np.stack([(m + sd) * np.cos(a), (m - sd) * np.sin(a)], 1) * 1.414

def sos(kind, f, order=2): return signal.butter(order, f, kind, fs=SR, output='sos')
def peak(f, q, db):
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / 2 / q; c = np.cos(w)
    b = np.array([1 + al * A, -2 * c, 1 - al * A]); a = np.array([1 + al / A, -2 * c, 1 - al / A])
    return np.concatenate([b / a[0], a / a[0]])[None]

@lru_cache(maxsize=8)
def ir(t60, bright, pre):
    """Tiếng vang tự tạo: nhiễu tắt dần, âm cao tắt nhanh hơn âm trầm."""
    r = np.random.default_rng(7); n = int(t60 * 1.2 * SR); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for lo, hi, k in [(120, 500, 1.), (500, 2000, .85), (2000, 5000, .55 * bright), (5000, 11000, .3 * bright)]:
        w = signal.sosfilt(sos('band', [lo, hi]), r.standard_normal((n, 2)), axis=0)
        out += w * np.exp(-6.9 * t / (t60 * max(.25, k)))[:, None] * k
    out[:int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR))[:, None]
    out = np.concatenate([np.zeros((int(pre * SR), 2)), out])
    return out / np.sqrt((out ** 2).sum(0))

class Track:
    """Một vòng lặp. Đuôi nốt và tiếng vang chảy vòng về đầu nên lặp lại không nghe vết nối."""
    def __init__(s, name, bpm, bars, beats=4, key=62, seed=1, reverb=(2.4, 1., .02)):
        s.name, s.bpm, s.bars, s.beats, s.key = name, bpm, bars, beats, key
        s.beat = 60 / bpm; s.n = int(round(bars * beats * s.beat * SR)); s.L = s.n / SR
        s.bus = {}; s.send = np.zeros((s.n, 2)); s.rng = np.random.default_rng(zlib.crc32(name.encode()) + seed); s.rev = reverb

    def add(s, y, t, bus='x', wet=.2, gain=1.):
        i = int(round(t * SR)) % s.n; b = s.bus.setdefault(bus, np.zeros((s.n, 2))); y = y * gain; p = 0
        while p < len(y):
            k = min(s.n - i, len(y) - p); b[i:i + k] += y[p:p + k]; s.send[i:i + k] += y[p:p + k] * wet; p += k; i = 0

    def note(s, inst, m, beat, beats, vel, bus='x', wet=.2, hum=.008, **kw):
        t = beat * s.beat + s.rng.normal(0, hum); s.add(inst.render(m, beats * s.beat, float(np.clip(vel + s.rng.normal(0, .035), .05, 1)), **kw), t, bus, wet)

    def hit(s, path, beat, vel=1., bus='drum', wet=.12, p=0., rate=1., dur=None, hum=.004, lp=None, to=None):
        x = load(path)
        if to is not None: d = (to - partial(path) - 12 * np.log2(rate) + 6) % 12 - 6; rate *= 2 ** (d / 12)   # kéo tiếng cồng về đúng âm chủ
        if rate != 1: x = signal.resample(x, int(len(x) / rate))
        if dur: n = min(len(x), int(dur * SR)); x = x[:n] * np.cos(np.linspace(0, np.pi / 2, n))[:, None] ** .7
        if lp: x = signal.sosfilt(sos('low', lp), x, axis=0)
        s.add(pan(x / np.abs(x).max() * vel, p, .7), beat * s.beat + s.rng.normal(0, hum), bus, wet)

    def mix(s, levels=None, lufs=-17., wet=1.):
        out = sum(b * (levels or {}).get(k, 1.) for k, b in s.bus.items())
        h = ir(*s.rev); H = np.zeros((s.n, 2)); 
        for i in range(0, len(h), s.n): c = h[i:i + s.n]; H[:len(c)] += c
        W = np.fft.irfft(np.fft.rfft(s.send, axis=0) * np.fft.rfft(H, axis=0), s.n, axis=0)
        out = out + W * wet
        three = np.concatenate([out[-SR:], out, out[:SR]])                       # lọc theo vòng
        three = signal.sosfilt(sos('high', 32), three, axis=0)
        mids = signal.sosfilt(sos('low', 140), (three[:, :1] - three[:, 1:]) / 2, axis=0); three[:, :1] -= mids; three[:, 1:] += mids   # âm trầm về giữa
        out = three[SR:-SR]
        return limit(out * 10 ** ((lufs - loud(out)) / 20))

def loud(x):
    """Độ to cảm nhận (LUFS, theo BS.1770, có cổng)."""
    k = np.concatenate([[[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585]], [[1, -2, 1, 1, -1.99004745483398, .99007225036621]]])
    y = signal.sosfilt(k, x, axis=0); w = int(.4 * SR); h = w // 4; c = np.concatenate([[0], np.cumsum((y ** 2).sum(1))])
    p = (c[w::h] - c[:-w:h][:len(c[w::h])]) / w; p = p[p > 10 ** -6.93]
    if not len(p): return -99.
    p = p[p > p.mean() * .1]; return -.691 + 10 * np.log10(p.mean())

def limit(x, ceil=.84, look=.004, rel=.12):
    """Chặn đỉnh theo vòng để không rè."""
    w = int(look * SR); pk = np.abs(x).max(1); g = np.minimum(1, ceil / np.maximum(pk, 1e-9))
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = minimum_filter1d(g, 2 * w + 1, mode='wrap'); r = int(rel * SR); g = np.minimum(g, minimum_filter1d(g, r, mode='wrap') * .5 + g * .5)
    g = uniform_filter1d(g, w, mode='wrap'); return x * g[:, None]

# Ký âm số (giản phổ): 1..7, ' lên quãng tám, , xuống quãng tám, # b, - kéo dài thêm một đơn vị, . một rưỡi, _ nửa đơn vị,
# / trượt lên vào nốt, \ trượt xuống vào nốt, ~ rung, ! nhấn, 0 nghỉ, | chỉ để dễ đọc
MAJ = [0, 2, 4, 5, 7, 9, 11]
def score(text, key, unit=.5):
    """-> [(phách, dài, midi | None, cờ)]"""
    t, out = 0., []
    for tok in text.replace('|', ' ').split():
        d = unit * (1 + tok.count('-')) * (1.5 if '.' in tok else 1) * .5 ** tok.count('_'); c = next(ch for ch in tok if ch.isdigit())
        if c != '0': out.append((t, d, key + MAJ[int(c) - 1] + 12 * (tok.count("'") - tok.count(',')) + tok.count('#') - tok.count('b'), tok))
        t += d
    return out, t

def play(tr, inst, text, vel=.7, at=0., unit=.5, key=None, bus='lead', wet=.3, legato=1.02, vib=.0, repeat_check=None, tr_oct=0, **kw):
    ns, total = score(text, (tr.key if key is None else key) + 12 * tr_oct, unit)
    if repeat_check is not None: assert abs(total - repeat_check) < 1e-6, f'{tr.name}/{bus}: {total} phách, cần {repeat_check}'
    for b, d, m, tok in ns:
        o = dict(kw)
        if '/' in tok: o['slide'] = -2.
        if '\\' in tok: o['slide'] = 1.5
        v = vib * (1.6 if '~' in tok else 1) if d >= .9 else 0
        tr.note(inst, m, at + b, d * legato, vel * (1.18 if '!' in tok else 1) * (1.04 if b % tr.beats == 0 else .97), bus, wet, vib=v, **o)
    return total
