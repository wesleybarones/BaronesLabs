#!/bin/bash
# Renderiza o reel. Requer ffmpeg, playwright, numpy, scipy e opencv. (recortes.py refaz a pasta p/ a partir de ../../quadros)
set -e; cd "$(dirname "$0")"; export OUT="${OUT:-$(mktemp -d)}"; python3 music.py & node render.js; wait
ffmpeg -v error -y -i $OUT/silent.mp4 -i $OUT/m.wav -af "aresample=192000,alimiter=limit=0.78:level=0:attack=2:release=60,aresample=48000" -c:v libx264 -crf 21 -preset medium -profile:v high -level 4.1 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -t 24 -movflags +faststart ../reel-lizano-floresca.mp4
