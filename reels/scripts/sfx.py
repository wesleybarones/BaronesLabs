#!/usr/bin/env python3
"""Gera a trilha de efeitos sonoros do Reels, sincronizada com as cenas (48 kHz, estéreo)."""
import sys
import wave

import numpy as np

SR = 48000
DUR = 28.2
rng = np.random.default_rng(7)
L = np.zeros(int(SR * DUR))
R = np.zeros(int(SR * DUR))


def add(t, sig, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0:
        sig, i = sig[-i:], 0
    n = min(len(sig), len(L) - i)
    if n <= 0:
        return
    L[i:i + n] += sig[:n] * gain * (1 - max(0, pan))
    R[i:i + n] += sig[:n] * gain * (1 + min(0, pan))


def tt(d):
    return np.arange(int(SR * d)) / SR


def click(strength=1.0):
    d = tt(0.012)
    n = np.diff(rng.standard_normal(len(d) + 1))
    s = n * np.exp(-d / 0.0015) * 0.35 + np.sin(2 * np.pi * 3200 * d) * np.exp(-d / 0.002) * 0.25
    return s * strength


def pop(f0=950, f1=480):
    d = tt(0.09)
    f = f0 + (f1 - f0) * (d / d[-1])
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-d / 0.035) * 0.5


def ding(f):
    d = tt(0.35)
    s = np.sin(2 * np.pi * f * d) + 0.35 * np.sin(2 * np.pi * 2 * f * d) + 0.12 * np.sin(2 * np.pi * 3 * f * d)
    a = np.minimum(1, d / 0.003) * np.exp(-d / 0.11)
    return s * a * 0.22


def whoosh(dur=0.42, peak=0.75, bright=1.0):
    """Ruído com filtro que abre e fecha; o pico cai em `peak` (fração da duração)."""
    d = tt(dur)
    n = rng.standard_normal(len(d))
    x = d / dur
    env = np.where(x < peak, (x / peak) ** 2.2, np.exp(-(x - peak) / (1 - peak) * 4))
    cut = 400 + 5000 * bright * env
    out = np.zeros_like(n)
    y = 0.0
    for i in range(len(n)):
        a = 1 - np.exp(-2 * np.pi * cut[i] / SR)
        y += a * (n[i] - y)
        out[i] = y
    out = out / (np.abs(out).max() + 1e-9)
    return out * env * 0.55


def impact():
    d = tt(0.7)
    f = 95 * np.exp(-d / 0.25) + 42
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-d / 0.22)
    hit = rng.standard_normal(len(d)) * np.exp(-d / 0.012) * 0.5
    return (body * 0.8 + hit) * 0.7


def glitch():
    d = tt(0.28)
    sq = np.sign(np.sin(2 * np.pi * 180 * d)) * 0.25
    gate = (np.floor(d * 45) % 2 == 0).astype(float)
    nz = rng.standard_normal(len(d)) * 0.25
    return (sq + nz) * gate * np.exp(-d / 0.12)


def shimmer():
    d = tt(0.8)
    s = sum(np.sin(2 * np.pi * f * d) for f in (1320, 1760, 2640)) / 3
    return s * np.minimum(1, d / 0.02) * np.exp(-d / 0.3) * 0.18


def typing(t0, chars, dur):
    for i in range(chars):
        x = (i + 1) / chars
        tx = 1 - (1 - x) ** (1 / 3)          # inverso do ease cúbico usado na animação
        add(t0 + tx * dur - 0.01, click(0.8 + 0.4 * rng.random()), 0.55, pan=rng.uniform(-0.3, 0.3))


# --- cenas (início no vídeo) ---------------------------------------------
S = dict(gancho=0.0, estrelas=2.48, insta=4.02, pesquisa=8.47, concorrente=11.45, isso=13.78,
         resolve=14.63, laryssa=16.33, lizano=20.24, papel=22.15, fim=24.06)

# whoosh em cada troca de cena (pico no corte)
for k in ("estrelas", "insta", "pesquisa", "concorrente", "resolve", "laryssa", "lizano", "papel"):
    w = whoosh()
    add(S[k] - 0.75 * 0.42, w, 0.55)
add(1.5 - 0.75 * 0.42, whoosh(bright=1.3), 0.6)            # gancho -> Lizano

# gancho: digitação e resultados
typing(0.0, len("barbearia em niterói"), 0.6)
for i in range(3):
    add(0.65 + i * 0.12, pop(), 0.35)

# estrelas
for i, f in enumerate((880, 988, 1109, 1175, 1319)):
    add(S["estrelas"] + i * 0.08, ding(f), 0.9)
add(S["estrelas"], pop(700, 420), 0.4)                       # cartão

# instagram: cartão + balões de comentário
add(S["insta"], pop(700, 420), 0.4)
for k in (0.15, 0.75, 1.35):
    add(S["insta"] + k, pop(1200, 700), 0.45, pan=-0.2)

# pesquisa: cartão, digitação, resultados
add(S["pesquisa"], pop(700, 420), 0.4)
typing(S["pesquisa"], len("Sua Empresa"), 1.0)
add(S["pesquisa"] + 1.2, pop(), 0.35)
add(S["pesquisa"] + 1.5, pop(), 0.35)

# concorrente: cartão, toque no botão SITE
add(S["concorrente"], pop(700, 420), 0.4)
add(S["concorrente"] + 0.55, click(1.6), 1.0)
add(S["concorrente"] + 0.58, pop(1400, 900), 0.5)

# "E é isso." — impacto com glitch
add(S["isso"], impact(), 0.9)
add(S["isso"], glitch(), 0.5)

# sites: cartões
for k in ("resolve", "laryssa", "lizano"):
    add(S[k] + 0.02, pop(700, 420), 0.35)

# final
add(S["fim"], impact(), 0.8)
add(S["fim"] + 0.05, shimmer(), 1.0)
add(S["fim"] + 1.8, pop(), 0.4)                              # @wesleybarones

mix = np.stack([L, R], 1)
mix = mix / max(1.0, np.abs(mix).max() / 0.9)
pcm = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("ok", sys.argv[1])
