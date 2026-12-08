#!/usr/bin/env python3
"""Gera a trilha de efeitos sonoros do Reels a partir de efeitos gravados (48 kHz, estéreo).

Os sons vêm do SFX Kit da Wyzowl (CC0, uso livre), distribuído no pacote npm
@fastmotion/sfx. Os usados aqui ficam em sfx/ (só os .flac necessários).
Para trocar um som, veja o catálogo completo:
    npm pack @fastmotion/sfx && tar xzf fastmotion-sfx-*.tgz   # package/sounds.json

Cada som tem um ponto de sincronia (`at`, em segundos): é o instante que deve
cair no corte ou no movimento. `add()` já alinha por ele.

Uso: python3 scripts/sfx.py efeitos.wav
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np

SR = 48000
DUR = 28.2
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get("SFX_LIB", os.path.join(HERE, "..", "sfx"))
META = json.load(open(os.path.join(LIB, "sons.json")))

L = np.zeros(int(SR * DUR))
R = np.zeros(int(SR * DUR))
_cache = {}


def load(name, rate=1.0):
    """Lê o .flac via ffmpeg; `rate` muda a velocidade e o tom juntos (1.1 = mais agudo)."""
    key = (name, rate)
    if key not in _cache:
        path = os.path.join(LIB, name + ".flac")
        af = f"asetrate={int(SR * rate)},aresample={SR}" if rate != 1.0 else "anull"
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", af, "-ac", "2", "-ar", str(SR),
                              "-f", "f32le", "-"], capture_output=True, check=True).stdout
        _cache[key] = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    return _cache[key]


def add(t, name, db=0.0, pan=0.0, rate=1.0):
    """Põe o som `name` com o ponto de sincronia em `t` segundos.

    `db` é relativo ao nível de referência: todos os sons são igualados a -20 LUFS
    pela tabela do catálogo, e depois somados `db`.
    """
    m = META[name]
    sig = load(name, rate)
    g = 10 ** ((-20 - m["lufs"] + db) / 20)
    i = int((t - m["at"] / rate) * SR)
    if i < 0:
        sig, i = sig[-i:], 0
    n = min(len(sig), len(L) - i)
    if n <= 0:
        return
    L[i:i + n] += sig[:n, 0] * g * (1 - max(0, pan))
    R[i:i + n] += sig[:n, 1] * g * (1 + min(0, pan))


# --- cenas (início no vídeo) ---------------------------------------------
S = dict(gancho=0.0, estrelas=2.48, insta=4.02, pesquisa=8.47, concorrente=11.45, isso=13.78,
         resolve=14.63, laryssa=16.33, lizano=20.24, papel=22.15, fim=24.06)

# trocas de cena: whooshes curtos, alternando para não soar repetido
cortes = [("estrelas", "whoosh-fast-medium", -4), ("insta", "swish-medium", -3),
          ("pesquisa", "whoosh-fast-soft", -3), ("concorrente", "whoosh-fast-medium", -4),
          ("laryssa", "whoosh-fast-soft", -4), ("lizano", "swish-medium", -4),
          ("papel", "swish-soft", -4)]
for k, som, db in cortes:
    add(S[k], som, db)

# gancho: grave curto para segurar a atenção, digitação e resultados
add(0.0, "bass-808-short", -9)
add(0.02, "keyboard-typing-quick-short", -6)
for i in range(3):
    add(0.65 + i * 0.12, "pop-small-in", -6, pan=(-0.2, 0, 0.2)[i], rate=1 + 0.06 * i)
add(1.5, "whoosh-medium-medium", -3)                          # gancho -> Lizano

# estrelas: um pop por estrela subindo o tom, e um brilho no fim
add(S["estrelas"] + 0.02, "pop-medium-in", -5)               # cartão
for i in range(5):
    add(S["estrelas"] + 0.08 + i * 0.08, "pop-small-in", -5, rate=0.92 + 0.07 * i)
add(S["estrelas"] + 0.45, "shimmer-short-soft", -8)

# instagram: cartão + balões de comentário chegando
add(S["insta"] + 0.02, "pop-medium-in", -5)
for k, p in ((0.15, -0.25), (0.75, 0.0), (1.35, 0.25)):
    add(S["insta"] + k, "notification-message-in-soft", -7, pan=p)

# pesquisa: cartão, digitação de "Sua Empresa", resultados
add(S["pesquisa"] + 0.02, "pop-medium-in", -5)
add(S["pesquisa"] + 0.05, "keyboard-typing-steady-short", -6)
add(S["pesquisa"] + 1.2, "pop-small-in", -6)
add(S["pesquisa"] + 1.5, "pop-small-in", -6, rate=1.06)

# concorrente: cartão e o toque no botão SITE
add(S["concorrente"] + 0.02, "pop-medium-in", -5)
add(S["concorrente"] + 0.55, "click-tap-firm", -2)
add(S["concorrente"] + 0.58, "click-mouse-firm", -6)

# "E é isso." — o baque
add(S["isso"], "impact-deep-hard", 2)
add(S["isso"], "bass-sub-drop-short", -6)
add(S["isso"], "digital-glitch-clear", -10)

# "Uma página resolve." — virada: ar puxado até o corte e um brilho
add(S["resolve"], "reverse-whoosh-short-soft", -2)
add(S["resolve"] + 0.03, "pop-medium-in", -6)
add(S["resolve"] + 0.05, "shimmer-short-bright", -10)

# sites: cartões entrando
for k in ("laryssa", "lizano"):
    add(S[k] + 0.03, "pop-medium-in", -6)

# final: "Comenta SITE"
add(S["fim"] - 0.0, "reverse-whoosh-medium-soft", -4)
add(S["fim"], "impact-heavy-hard", 0)
add(S["fim"], "boom-hit-soft", -3)
add(S["fim"] + 0.05, "shimmer-medium-soft", -9)
add(S["fim"] + 1.42, "pop-medium-in", -4, rate=1.08)          # selo "garantia de 7 dias"
add(S["fim"] + 1.45, "shimmer-short-soft", -11)
add(S["fim"] + 1.8, "pop-medium-bubble", -6)                  # @wesleybarones

mix = np.stack([L, R], 1)
peak = np.abs(mix).max()
mix = mix / max(1.0, peak / 0.89)
pcm = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("ok", sys.argv[1], f"pico {20 * np.log10(peak + 1e-9):.1f} dBFS")
