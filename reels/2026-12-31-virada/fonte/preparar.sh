#!/bin/bash
# Gera os insumos a partir dos arquivos da raiz do repositório e renderiza o reel. Requer ffmpeg, playwright, numpy e scipy.
set -e; cd "$(dirname "$0")"; R=../../..; mkdir -p vf
ffmpeg -v error -y -i $R/Man*.mp4 -vf "crop=608:1080:590:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.4" -q:v 2 -start_number 0 vf/%d.jpg
ffmpeg -v error -y -i $R/hazh*.png -q:v 2 dark.jpg; ffmpeg -v error -y -i $R/8k.webp -q:v 2 teal.jpg
ffmpeg -v error -y -i $R/barones-labs-logo-transparente.png -vf "crop=1780:330:1660:510" barones.png
ffmpeg -v error -y -i $R/barones-labs-logo-transparente.png -vf "crop=770:190:1655:910" labs.png
python3 music.py; node render.js
ffmpeg -v error -y -i silent.mp4 -i m.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../reel-virada-2027.mp4
