"""Isola a narração do reels-link-da-bio-v6: remove sininhos tonais (máscara espectral
nas janelas onde tocam) e silencia os intervalos sem fala (whooshes, impacto, vinheta)."""
import sys
import numpy as np, soundfile as sf
from scipy.signal import stft, istft

src, dst = sys.argv[1], sys.argv[2]
x, sr = sf.read(src)  # estéreo float
NPER, HOP = 4096, 1024

# janelas (s) onde há sininhos sobre a voz
TONE_WINDOWS = [(6.3, 7.0), (7.4, 8.3), (9.1, 9.75), (12.8, 14.0), (18.4, 19.9), (21.1, 22.1)]
# trechos de fala a manter (s) — medidos por energia/espectrograma
SPEECH = [(0.24, 4.32), (5.34, 10.16), (11.20, 14.72), (15.66, 21.52), (22.02, 23.32)]
FADE = 0.03

def detone(ch):
    f, t, Z = stft(ch, sr, nperseg=NPER, noverlap=NPER - HOP)
    A = np.abs(Z)
    win = np.zeros_like(t, bool)
    for a, b in TONE_WINDOWS:
        win |= (t >= a) & (t <= b)
    k = np.arange(A.shape[0])
    for j in np.where(win)[0]:
        col = A[:, j]
        # nível "de voz" local: mediana dos vizinhos ±10 bins, ignorando ±2
        pad = np.pad(col, 12, mode='edge')
        neigh = np.stack([pad[12 + d: 12 + d + len(col)] for d in list(range(-10, -2)) + list(range(3, 11))])
        ref = np.median(neigh, axis=0)
        peak = (col > ref * 10 ** (9 / 20)) & (f > 300) & (col >= np.roll(col, 1)) & (col >= np.roll(col, -1))
        for i in k[peak]:
            lo, hi = max(0, i - 3), min(len(col), i + 4)
            g = np.minimum(1.0, ref[lo:hi] / (A[lo:hi, j] + 1e-12))
            Z[lo:hi, j] *= g
    _, y = istft(Z, sr, nperseg=NPER, noverlap=NPER - HOP)
    return y[: len(ch)]

y = np.stack([detone(x[:, c]) for c in range(x.shape[1])], 1)

gate = np.zeros(len(y))
ts = np.arange(len(y)) / sr
for a, b in SPEECH:
    g = np.clip(np.minimum((ts - a) / FADE + 1, (b - ts) / FADE + 1), 0, 1)
    gate = np.maximum(gate, np.where((ts > a - FADE) & (ts < b + FADE), g, 0))
y *= gate[:, None]
sf.write(dst, y.astype(np.float32), sr)
print('ok', dst, len(y) / sr)
