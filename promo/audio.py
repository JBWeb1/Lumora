# Synthesised soundtrack and sound effects for the Lumora promo. No samples, no licences.
import json, numpy as np
from scipy.signal import butter, sosfilt
SR = 44100
cfg = json.load(open('scenes.json'))
TOTAL = cfg['total']
N = int(SR * TOTAL)
BPM = 120; BEAT = 60 / BPM; BAR = BEAT * 4
rng = np.random.default_rng(7)

def lp(x, f, order=2): return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, order=2): return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def env_ad(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += x

def saw(f, n):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 12):
        if f * k > 9000: break
        out += np.sin(2 * np.pi * f * k * t + k) / k
    return out

# chords: Am F C G  (midi)
PROG = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]
ROOTS = [45, 41, 48, 43]

pad = np.zeros(N); bass = np.zeros(N); arp = np.zeros(N); kick = np.zeros(N); snare = np.zeros(N); hats = np.zeros(N)
nbars = int(np.ceil(TOTAL / BAR))
for b in range(nbars):
    t0 = b * BAR
    ch = PROG[b % 4]
    n = int(BAR * SR * 1.1)
    tone = sum(saw(mtof(m), n) for m in ch) * 0.12
    e = np.minimum(1, np.arange(n) / (0.35 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.25 * SR))
    add(pad, lp(tone * e, 1400 + 600 * np.sin(b)), t0)
    if t0 >= 4 and t0 < 64:
        for s in range(8):  # bass eighths
            f = mtof(ROOTS[b % 4] - 12 + (12 if s in (3, 7) else 0))
            m = int(BEAT / 2 * SR)
            tt = np.arange(m) / SR
            x = np.tanh(2.2 * np.sin(2 * np.pi * f * tt)) * env_ad(m, 0.004, 0.16)
            add(bass, x * 0.5, t0 + s * BEAT / 2)
    if 8 <= t0 < 64:
        pattern = [0, 1, 2, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 3, 1, 2]
        for s, idx in enumerate(pattern):  # arp sixteenths
            note = ch[idx] + 12
            m = int(0.3 * SR); tt = np.arange(m) / SR
            f = mtof(note)
            x = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) + 0.1 * np.sin(6 * np.pi * f * tt)) * env_ad(m, 0.002, 0.09)
            vel = 0.22 if s % 4 == 0 else 0.15
            add(arp, x * vel, t0 + s * BEAT / 4)
    drums_on = 4 <= t0 < 64 and not (56 <= t0 < 60)
    for beat in range(4):
        tb = t0 + beat * BEAT
        if drums_on or (56 <= t0 < 60 and beat == 0):
            m = int(0.35 * SR); tt = np.arange(m) / SR
            f = 45 + 95 * np.exp(-tt / 0.03)
            add(kick, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.12) * 0.95, tb)
        if drums_on and beat in (1, 3):
            m = int(0.25 * SR); tt = np.arange(m) / SR
            nz = hp(rng.standard_normal(m), 1500) * np.exp(-tt / 0.06) * 0.35
            body = np.sin(2 * np.pi * 185 * tt) * np.exp(-tt / 0.05) * 0.35
            add(snare, nz + body, tb)
        if drums_on:
            for h in range(2):
                m = int(0.06 * SR); tt = np.arange(m) / SR
                x = hp(rng.standard_normal(m), 7000) * np.exp(-tt / (0.012 if h == 0 else 0.03)) * (0.12 if h == 0 else 0.16)
                add(hats, x, tb + h * BEAT / 2)

# sidechain pump on pad from kick
t = np.arange(N) / SR
pump = np.ones(N)
for b in np.arange(4, 64, BEAT):
    if 56 <= b < 60: continue
    i = int(b * SR); m = int(0.3 * SR)
    seg = 1 - 0.55 * np.exp(-np.arange(m) / SR / 0.09)
    pump[i:i + m] = np.minimum(pump[i:i + m], seg[: len(pump[i:i + m])])
pad *= pump

def reverb(x, wet=0.3):
    out = x.copy()
    for d, g in [(0.0297, 0.5), (0.0371, 0.48), (0.0411, 0.46), (0.0437, 0.44)]:
        k = int(d * SR); y = np.zeros(len(x) + k * 40)
        y[:len(x)] = x
        for r in range(1, 40):
            y[r * k: r * k + len(x)] += x * (g ** r)
        out += wet * 0.25 * y[:len(x)]
    return out

music = 0.55 * reverb(pad, 0.4) + 0.6 * bass + 0.5 * reverb(arp, 0.5) + 0.7 * kick + 0.45 * snare + 0.4 * hats

# ---------- sound effects ----------
sfx = np.zeros(N)
def whoosh(at, dur=0.6, up=True, vol=0.35):
    m = int(dur * SR); tt = np.linspace(0, 1, m)
    nz = rng.standard_normal(m)
    out = np.zeros(m); seg = 1024
    for i in range(0, m, seg):
        c = 400 + 3500 * (tt[i] if up else 1 - tt[i])
        out[i:i + seg] = bp(nz[max(0, i - 2048):i + seg], c * 0.6, c * 1.6)[-len(out[i:i + seg]):]
    e = np.sin(np.pi * tt) ** 2
    add(sfx, out * e * vol, at)
def pop(at, f0=900, f1=500, vol=0.25):
    m = int(0.12 * SR); tt = np.arange(m) / SR
    f = f1 + (f0 - f1) * np.exp(-tt / 0.02)
    add(sfx, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.035) * vol, at)
def ding(at, f=1568, vol=0.22):
    m = int(1.6 * SR); tt = np.arange(m) / SR
    x = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / d) for r, a, d in [(1, 1, 0.6), (2.76, 0.4, 0.25), (5.4, 0.2, 0.12), (0.5, 0.25, 0.8)])
    add(sfx, x * vol, at)
def click(at, vol=0.18):
    m = int(0.02 * SR); tt = np.arange(m) / SR
    add(sfx, hp(rng.standard_normal(m), 2500) * np.exp(-tt / 0.004) * vol, at)
def lock(at):
    click(at, 0.35); click(at + 0.07, 0.3); pop(at + 0.07, 300, 180, 0.3)
def riser(at, dur):
    m = int(dur * SR); tt = np.linspace(0, 1, m)
    nz = hp(rng.standard_normal(m), 800) * tt ** 2 * 0.18
    tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * tt ** 2) / SR) * tt ** 2 * 0.06
    add(sfx, nz + tone, at)
def impact(at):
    m = int(1.2 * SR); tt = np.arange(m) / SR
    boom = np.sin(2 * np.pi * np.cumsum(35 + 80 * np.exp(-tt / 0.08)) / SR) * np.exp(-tt / 0.4) * 0.6
    add(sfx, boom + lp(rng.standard_normal(m), 900) * np.exp(-tt / 0.15) * 0.25, at)

riser(1.6, 2.4); ding(0.6, 1318, 0.18); impact(4.0)
for sc in cfg['scenes'][1:]:
    s = sc['t']
    if sc['id'] != 'outro': whoosh(s - 0.3, 0.55, True, 0.28)
    pop(s + 0.35); pop(s + 0.6, 700, 420, 0.14)
    if 'typing' in sc.get('sfx', []):
        k = s + 0.7
        for i in range(22): click(k + i * 0.065 + rng.uniform(0, 0.02), 0.12 + rng.uniform(0, 0.08))
        pop(k + 1.6, 1200, 800, 0.18)
    if 'ding' in sc.get('sfx', []): ding(s + 1.2, 2093, 0.14)
    if 'lock' in sc.get('sfx', []): lock(s + 1.1)
    if sc['id'] == 'outro':
        whoosh(s - 0.4, 0.7, False, 0.3); impact(s); ding(s + 0.5, 1046, 0.22); ding(s + 0.5, 1568, 0.12)

# final chord tail
n = int(4 * SR)
tail = sum(saw(mtof(m), n) for m in [57, 60, 64, 69, 72]) * 0.12 * np.exp(-np.arange(n) / SR / 1.4)
add(music, reverb(lp(tail, 1800), 0.5) * 0.6, 64)

mix = music * 0.8 + sfx * 1.0
# fade out
f = int(2.5 * SR); mix[-f:] *= np.linspace(1, 0, f) ** 1.5
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) / 0.89
stereo = np.stack([mix, np.concatenate([[0] * 12, mix[:-12]])], 1)  # tiny width
import wave
with wave.open('soundtrack.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((stereo * 32767).astype('<i2').tobytes())
print('ok', TOTAL, 's')
