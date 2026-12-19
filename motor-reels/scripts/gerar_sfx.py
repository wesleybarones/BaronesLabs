"""Gera os efeitos sonoros do motor de Reels (sem depender de internet)."""
import numpy as np, wave, os
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")

def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    st = np.stack([x, x], 1)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

def t(d): return np.arange(int(SR * d)) / SR
rng = np.random.default_rng(7)

def lowpass(x, a):  # filtro simples de 1 polo, a pode variar no tempo
    y = np.zeros_like(x); s = 0.0
    a = np.broadcast_to(a, x.shape)
    for i in range(len(x)):
        s += a[i] * (x[i] - s); y[i] = s
    return y

# whoosh: ruído com filtro que abre e fecha
d = 0.55; tt = t(d); n = rng.standard_normal(len(tt))
env = np.sin(np.pi * tt / d) ** 2
cut = 0.02 + 0.25 * np.sin(np.pi * tt / d) ** 3
w = lowpass(n, cut); w = w - lowpass(w, 0.01)
save("whoosh.wav", w * env)

# pop: tom com queda de pitch
d = 0.14; tt = t(d); f = 900 * np.exp(-tt * 25) + 180
save("pop.wav", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30))

# ding: sino curto
d = 1.0; tt = t(d)
ding = sum(a * np.sin(2 * np.pi * fr * tt) * np.exp(-tt * k) for fr, a, k in [(1568, 1, 5), (3136, .35, 8), (4704, .15, 12), (2350, .2, 7)])
save("ding.wav", ding * (1 - np.exp(-tt * 400)))

# impact: grave + estalo
d = 1.0; tt = t(d); f = 55 + 120 * np.exp(-tt * 18)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4)
click = lowpass(rng.standard_normal(len(tt)), 0.3) * np.exp(-tt * 60) * 0.6
save("impact.wav", boom + click)

# riser: ruído + tom subindo
d = 1.2; tt = t(d)
f = 200 + 1400 * (tt / d) ** 2
r = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + lowpass(rng.standard_normal(len(tt)), 0.05 + 0.4 * tt / d) * 0.8
save("riser.wav", r * (tt / d) ** 2.5)

# check: dois bips curtos
d = 0.22; tt = t(d)
b = np.where(tt < 0.08, np.sin(2 * np.pi * 1320 * tt), np.sin(2 * np.pi * 1980 * tt)) * np.exp(-((tt % 0.09) * 40))
save("check.wav", b * (tt < 0.2))
print("ok", sorted(os.listdir(OUT)))

# scrape: lâmina raspando madeira (ruído granulado curto)
d = 0.32; tt = t(d); n = rng.standard_normal(len(tt))
gr = (rng.random(len(tt)) < 0.08) * rng.standard_normal(len(tt)) * 3  # grãos
s = lowpass(n + gr, 0.35); s = s - lowpass(s, 0.05)
save("scrape.wav", s * np.sin(np.pi * tt / d) ** 0.6 * np.exp(-tt * 3))

# glint: brilho agudo
d = 0.8; tt = t(d)
g = sum(a * np.sin(2 * np.pi * fr * tt) for fr, a in [(2637, 1), (3951, .5), (5274, .3)]) * np.exp(-tt * 6) * (1 - np.exp(-tt * 200))
save("glint.wav", g)

# tick: corte seco para cartelas
d = 0.09; tt = t(d)
save("tick.wav", (np.sin(2 * np.pi * 180 * tt) + lowpass(rng.standard_normal(len(tt)), 0.5) * 0.5) * np.exp(-tt * 60))
print("extras ok")
