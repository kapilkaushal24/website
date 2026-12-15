"""Score + sound design for the 32 s showreel, synced to the scene times in index.html.
Built on Lemo-Opuscar's core/audio/sfx.py (procedural foley + mix helpers). 120 BPM, A minor.
Run: .venv/Scripts/python score.py  ->  audio/mix.wav"""
import sys, os
import numpy as np
import soundfile as sf
sys.path.insert(0, r'D:/Kapil/Instagram/AI Video Editor/Tools/lemo-opuscar/core/audio')
import sfx
from sfx import SR, t_, env_exp, lp, hp, bp, noise, norm, add, whoosh, thump, pop, ding, click, limit

DUR = 32.0
BEAT = .5
rng = np.random.default_rng(3)
mus = np.zeros((int(DUR * SR) + SR, 2))     # music bus
drm = np.zeros_like(mus)                      # drum bus (filtered in the grade section)
fx = np.zeros_like(mus)                       # sound design bus

def kick(v=1.0):
    d = .4; tt = t_(d); f = 48 + 110 * np.exp(-tt / .03)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12) + hp(noise(d), 3000) * env_exp(d, .003) * .3) * v
def snare(v=1.0):
    d = .25; tt = t_(d)
    return norm(bp(noise(d), 1200, 7000) * env_exp(d, .06) + np.sin(2 * np.pi * 185 * tt) * env_exp(d, .04) * .7) * v
def hat(v=1.0, open_=False):
    d = .25 if open_ else .05
    return norm(hp(noise(d), 7500, 3) * env_exp(d, .07 if open_ else .012)) * v
def saw(f, d, det=0.0):
    tt = t_(d); return 2 * ((tt * f * (1 + det)) % 1) - 1
def bass(f, d=.24, v=1.0):
    x = lp(saw(f, d) + .5 * saw(f, d, .006), 420) * np.minimum(1, t_(d) / .004) * env_exp(d, .18)
    return norm(np.tanh(x * 2.2)) * v
def stab(freqs, d=.32, v=1.0):
    x = sum(np.sign(np.sin(2 * np.pi * f * t_(d))) * .5 + saw(f, d, .004) for f in freqs)
    return norm(lp(x, 2600) * env_exp(d, .09)) * v
def pad(freqs, d, v=1.0):
    tt = t_(d); x = sum(saw(f, d, det) for f in freqs for det in (-.004, 0, .005))
    e = np.minimum(1, tt / .6) * np.minimum(1, (d - tt) / .8)
    return norm(lp(x, 1400)) * e * v
def beep(f=1000, d=.11, v=1.0):
    x = np.sin(2 * np.pi * f * t_(d)); x[:200] *= np.linspace(0, 1, 200); x[-200:] *= np.linspace(1, 0, 200); return x * v
def riser(d, v=1.0):
    tt = t_(d); n = noise(d); out = np.zeros_like(n)
    for i in range(0, len(n), 960):
        hi = min(len(n), i + 960); f = 300 + 6000 * (i / len(n)) ** 2
        out[i:hi] = bp(n[max(0, i - 3000):hi], f * .8, min(f * 1.25, 20000))[-(hi - i):]
    tone = np.sin(2 * np.pi * np.cumsum(200 + 1400 * (tt / d) ** 2) / SR) * .25
    return norm(out + tone) * (tt / d) ** 2 * v
def impact(v=1.0):
    d = 2.5; tt = t_(d)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-tt / .08)) / SR) * env_exp(d, .5)
    body = lp(noise(d), 900) * env_exp(d, .25) * .6
    air = hp(noise(d), 4000) * env_exp(d, .6) * .25
    return norm(sub + body + air) * v

N = {'A1': 55.0, 'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F1': 43.65, 'G1': 49.0, 'A2': 110.0}
CH = {'Am': [220, 261.63, 329.63], 'F': [174.61, 220, 261.63], 'C': [196, 261.63, 329.63], 'G': [196, 246.94, 293.66]}
PROG = ['Am', 'F', 'C', 'G']
ROOT = {'Am': 'A1', 'F': 'F1', 'C': 'C2', 'G': 'G1'}

# ---------- 0–3 s · film leader ----------
whirr = bp(noise(3.0), 200, 3000) * (.6 + .4 * np.sin(2 * np.pi * 24 * t_(3.0)) ** 2) * .12
add(fx, whirr, 0, .9)
for s in (0, 1, 2): add(fx, beep(1000), s, .5)
add(fx, riser(1.0), 2.0, .5)
add(fx, impact(), 3.0, 1.0); add(fx, sfx.crash(.6), 3.0, .35)

# ---------- 3–28.5 s · the groove ----------
for b in range(int(3 / BEAT), int(28.5 / BEAT)):
    t = b * BEAT; bar = int((t - 3) // 2); chord = PROG[bar % 4]; inbar = int(round((t - 3) / BEAT)) % 4
    half = 25 <= t < 28.5
    if not half or inbar in (0,):
        add(drm, kick(), t, 1.0)
    if t >= 7 and inbar in (1, 3) and not half: add(drm, snare(), t, .55)
    if t >= 3 and not half:
        add(drm, hat(.5), t + .25, .35, .3)
        if t >= 11: add(drm, hat(.3), t + .125, .2, -.3); add(drm, hat(.3), t + .375, .2, -.3)
    # bass: driving eighths
    if not half:
        r = N[ROOT[chord]]
        for k, mult in enumerate((1, 1) if t < 11 else (1, 2)):
            add(mus, bass(r * mult), t + k * .25, .55)
    # flash section: a stab on every word
    if 3 <= t < 7: add(mus, stab([f * 2 for f in CH[chord]]), t, .32, (-.4, .4)[b % 2])
# pads
for i, s in enumerate(np.arange(7, 25, 2.0)):
    add(mus, pad(CH[PROG[int((s - 3) // 2) % 4]], 2.2), s - .1, .16)

# ---------- name title ----------
for g in (8.5, 9.5, 10.0): add(fx, hp(noise(.09), 1500) * np.sign(np.sin(2 * np.pi * 60 * t_(.09))), g, .25)
add(fx, riser(1.0), 10.0, .45); add(fx, whoosh(.45), 10.75, .5)

# ---------- 11–16.5 · timeline: clip drops and cuts ----------
for k in range(6): add(fx, click(.8 + k * .05), 11 + .4 + k * .16, .35, -.5 + k * .2)
for b in (1.1, 2.0, 3.2, 4.0, 5.1): add(fx, click(1.4), 11 + .35 + b / 6 * 5.0, .22)

# ---------- 16.5–21 · grade: drums open up as the wipe moves ----------
s0, s1 = int(16.5 * SR), int(21 * SR)
dl = np.stack([lp(drm[s0:s1, c], 500) for c in (0, 1)], 1)
w = np.clip((np.arange(s1 - s0) / SR - .35) / 3.45, 0, 1)[:, None]
drm[s0:s1] = dl * (1 - w) + drm[s0:s1] * w
add(fx, whoosh(.5), 16.35, .45)

# ---------- 21–25 · tracking ----------
for i in range(26): add(fx, beep(2400 + 60 * (i % 5), .03), 21 + .15 + i * .035, .08, (i % 7) / 3.5 - 1)
add(fx, whoosh(.4), 22.25, .35); add(fx, pop(), 23.0, .35)

# ---------- 25–28.5 · numbers ----------
for t, ch in ((25.0, 'Am'), (25.5, 'F'), (26.0, 'C')):
    add(fx, thump(1, 60), t, .8); add(mus, stab([f * 2 for f in CH[ch]], .5), t, .45)
add(fx, sfx.crash(.7), 27.0, .4)
add(fx, riser(1.5), 27.0, .55)

# ---------- 28.5–32 · end card ----------
add(fx, impact(), 28.5, 1.0); add(mus, pad(CH['Am'] + [440], 3.4), 28.5, .3)
add(mus, bass(55, 2.5), 28.5, .5)
add(fx, ding(.6), 29.6, .18)
add(fx, hp(noise(1.0), 3000) * (rng.random(SR) > .985) * 2, 31.0, .12)

mix = mus * .8 + drm * .75 + fx * .9
mix = mix[:int(DUR * SR)]
fade = np.ones(len(mix)); n = int(.6 * SR); fade[-n:] = np.linspace(1, 0, n) ** 2
mix *= fade[:, None]
mix = np.stack([limit(mix[:, c] / max(1e-9, np.abs(mix).max()) * .95, .9) for c in (0, 1)], 1)
os.makedirs('audio', exist_ok=True)
sf.write('audio/mix.wav', mix.astype(np.float32), SR)
print('audio/mix.wav', len(mix) / SR, 's')
