# Gera os insumos e renderiza o reel. voz.wav e a narracao original enviada pelo Wesley.
set -e; cd "$(dirname "$0")"; R=../../..
cp $R/motion/brand/logo-neon-icone.png .; python3 music.py; python3 gancho.py; node render.js
ffmpeg -v error -y -i silent.mp4 -i voz2.wav -i m2.wav -filter_complex "[1:a]aformat=channel_layouts=stereo,volume=8dB,asplit[v][k];[2:a]volume=-9dB[b];[b][k]sidechaincompress=threshold=0.05:ratio=4:attack=15:release=280[d];[v][d]amix=2:normalize=0,alimiter=limit=0.7:attack=3:release=80:level=false,volume=-1.2dB,aresample=48000[o]" -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../reel-swipe-match.mp4
