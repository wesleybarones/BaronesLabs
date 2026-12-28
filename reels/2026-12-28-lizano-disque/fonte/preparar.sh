#!/bin/bash
# Renderiza o reel a partir de fonte/cenas. Requer ffmpeg, playwright, numpy e scipy. (cenas.py: como as cenas foram montadas a partir das fotos do cliente)
set -e; cd "$(dirname "$0")"; python3 music.py; node render.js
ffmpeg -v error -y -i silent.mp4 -i m.wav -af "aresample=192000,volume=0.8dB,alimiter=limit=0.78:level=0:attack=2:release=60,aresample=48000" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../reel-lizano-disque.mp4
