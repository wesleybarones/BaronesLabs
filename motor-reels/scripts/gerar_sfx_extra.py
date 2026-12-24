"""Efeitos extras do Reel 'Presença' (tecla, erro, swipe, estrela, shimmer, glitch)."""
import numpy as np, wave, os
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
rng = np.random.default_rng(11)
def t(d): return np.arange(int(SR * d)) / SR
def save(name, x, pico=0.9):
    x = x / (np.max(np.abs(x)) + 1e-9) * pico
    st = np.stack([x, x], 1)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())
def lp(x, a):
    y = np.zeros_like(x); s = 0.0; a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
# tecla: clique curto de teclado
d = 0.06; tt = t(d); n = rng.standard_normal(len(tt))
k = (n - lp(n, 0.3)) * np.exp(-tt * 140) + np.sin(2*np.pi*2200*tt) * np.exp(-tt*200) * .4
save("tecla.wav", k, .7)
# erro: dois tons graves descendo, abafados
d = 0.5; tt = t(d)
e = np.where(tt < .2, np.sin(2*np.pi*233*tt), np.sin(2*np.pi*185*tt)) * np.exp(-((tt % .2) * 9))
e = lp(e + .3*np.sign(np.sin(2*np.pi*(np.where(tt<.2,233,185))*tt)), .25)
save("erro.wav", e * (1 - np.exp(-tt*300)))
# swipe: ruído agudo rápido
d = 0.3; tt = t(d); n = rng.standard_normal(len(tt))
env = np.sin(np.pi*tt/d)**3; s = n - lp(n, .05 + .5*tt/d)
save("swipe.wav", s*env, .6)
# estrela: blip brilhante subindo
d = 0.35; tt = t(d); f = 1200 + 900*tt/d
st_ = (np.sin(2*np.pi*np.cumsum(f)/SR) + .4*np.sin(2*np.pi*np.cumsum(f*2)/SR)) * np.exp(-tt*9)
save("estrela.wav", st_ * (1-np.exp(-tt*500)))
# shimmer: brilho longo para a virada
d = 1.4; tt = t(d)
sh = sum(np.sin(2*np.pi*fr*tt + rng.uniform(0,6)) * (0.5+0.5*np.sin(2*np.pi*(3+i)*tt)) for i, fr in enumerate([1760, 2217, 2637, 3520, 4186]))
save("shimmer.wav", sh * np.minimum(tt/.15, 1) * np.exp(-tt*2.2), .6)
# glitch: estalos digitais
d = 0.35; tt = t(d); g = np.zeros_like(tt)
for i in range(7):
    a = int(rng.uniform(0, .3)*SR); b = a + int(rng.uniform(.01,.04)*SR)
    g[a:b] = np.sign(np.sin(2*np.pi*rng.uniform(300,1500)*tt[a:b])) * rng.uniform(.4,1)
save("glitch.wav", lp(g, .5), .55)
# pulso: batida suave para tap no botão
d = 0.25; tt = t(d); f = 140*np.exp(-tt*10)+60
save("tap.wav", np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*18))
print("ok")
