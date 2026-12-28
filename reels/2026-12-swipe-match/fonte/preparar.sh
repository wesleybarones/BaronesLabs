# Gera os insumos e renderiza o reel. voz.wav e a narracao original enviada pelo Wesley.
set -e; cd "$(dirname "$0")"; R=../../..
cp $R/motion/brand/logo-neon-icone.png .; python3 music.py; python3 gancho.py; node render.js
# Sem musica: o Wesley coloca a trilha no Edits.
ffmpeg -v error -y -i silent.mp4 -i voz2.wav -map 0:v -map 1:a -af "aformat=channel_layouts=stereo,volume=8.5dB,alimiter=limit=0.7:attack=3:release=80:level=false,aresample=48000" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../reel-swipe-match.mp4
