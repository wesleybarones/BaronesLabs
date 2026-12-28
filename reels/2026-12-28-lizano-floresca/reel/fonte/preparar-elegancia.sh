#!/bin/bash
# Renderiza a versão "Elegância" (elegancia.html + elegancia.py). Mesmos requisitos do preparar.sh.
set -e; cd "$(dirname "$0")"; export OUT="${OUT:-$(mktemp -d)}" PG=elegancia.html N=690; python3 elegancia.py; node render.js
ffmpeg -v error -y -i $OUT/silent.mp4 -i $OUT/m2.wav -af "aresample=192000,alimiter=limit=0.78:level=0:attack=2:release=60,aresample=48000" -c:v libx264 -crf 20 -preset medium -profile:v high -level 4.1 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -t 23 -movflags +faststart ../reel-lizano-elegancia.mp4
