# Reels "link da bio" — v7 (remontagem da v6)

Áudio: só a narração da v6. Removidos: whooshes (~4,5 s e ~15 s), impacto grave (~15,4 s),
sininhos tonais (~6,5 / 7,7 / 9,4 / 13 / 18,7 / 21,5 s) e a vinheta final (23,5–30 s).
Limpeza: `scripts/clean_voice.py` (máscara espectral nos tons + gate fora da fala), depois
`highpass 70 Hz, lowpass 11 kHz (x3), loudnorm -14 LUFS / TP -1,5`.

Trechos de fala (s): 0,28–4,28 · 5,38–10,12 · 11,24–14,70 · 15,66–21,48 · 22,06–23,32

Visual: `motion/remotion/src/reels-link-bio/ReelsLinkBio.tsx` (765 frames, 25,5 s). Final com o logo neon novo.
Saída: `motion/out/reels-link-da-bio-v7.mp4` (masterizada com `motion/scripts/master.sh`).
