#!/usr/bin/env python3
"""Refaz o vídeo a partir de uma versão anterior, sem as gravações de tela.

- Cenas desenhadas: geradas de novo pelo reel_build.py (pegam qualquer mudança no código).
- Cenas com gravação de site: copiadas do vídeo anterior, trocando o rosa do
  cartão de texto pela cor de destaque (ACCENT), só dentro do cartão.

Uso: python3 scripts/refazer_sem_gravacoes.py VIDEO_ANTERIOR.mp4 SAIDA_SEM_AUDIO.mp4
"""
import colorsys
import itertools
import os
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reel_build as rb  # noqa: E402

W, H, FPS = rb.W, rb.H, rb.FPS
ACC_H = colorsys.rgb_to_hsv(*[c / 255 for c in rb.ACCENT])[0]


def card_box(spec):
    card = rb.C(*spec)
    w, h = card.width, card.height
    if w + rb.CARD_X > 870:
        s = (870 - rb.CARD_X) / w
        w, h = int(w * s), int(h * s)
    return rb.CARD_X, rb.CARD_Y, rb.CARD_X + w, rb.CARD_Y + h


def recolor(fr, box):
    """Rosa saturado (matiz 300-360°) vira a cor de destaque, mantendo o brilho."""
    x0, y0, x1, y1 = box
    a = fr[y0:y1, x0:x1].astype(np.float32) / 255
    mx, mn = a.max(2), a.min(2)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = mx - mn + 1e-6
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    sat = d / (mx + 1e-6)
    m = (hue > 0.83) & (sat > 0.3) & (mx > 0.15)
    if not m.any():
        return fr
    v, s = mx[m], np.minimum(1, sat[m] * 1.08)
    h6 = ACC_H * 6
    i = int(h6) % 6
    f = h6 - int(h6)
    p, q, t = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    rgb = [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)][i]
    out = a.copy()
    for c in range(3):
        out[..., c][m] = rgb[c]
    fr = fr.copy()
    fr[y0:y1, x0:x1] = (out * 255 + 0.5).astype(np.uint8)
    return fr


def main(src, dst):
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                           stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                            "-pix_fmt", "yuv420p", "-movflags", "+faststart", dst], stdin=subprocess.PIPE)
    hook_box = card_box(("hook", ["SEM SITE,", "NINGUÉM TE ACHA"], ("ACHA",)))
    for sc in rb.SCENES:
        name, dur, kind, arg = sc
        n = int(round(dur * FPS))
        old = [np.frombuffer(dec.stdout.read(W * H * 3), np.uint8).reshape(H, W, 3) for _ in range(n)]
        if kind == "draw":
            frames = (np.asarray(f.convert("RGB")) for f in rb.frames_of(sc, rb.START[name]))
        elif kind == "hook":
            nd = int(round(1.5 * FPS))
            new = list(itertools.islice(rb.frames_of(sc, rb.START[name]), nd))
            frames = [np.asarray(f.convert("RGB")) for f in new] + [recolor(o, hook_box) for o in old[nd:]]
        else:
            box = card_box(arg[3])
            frames = (recolor(o, box) for o in old)
        k = 0
        for fr in frames:
            enc.stdin.write(np.ascontiguousarray(fr).tobytes())
            k += 1
        assert k == n, (name, k, n)
        print("ok", name, flush=True)
    enc.stdin.close()
    enc.wait()
    dec.wait()


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
