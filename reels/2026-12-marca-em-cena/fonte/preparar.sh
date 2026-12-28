# Renderiza o reel. Requer ffmpeg, playwright, numpy e scipy.
set -e; cd "$(dirname "$0")"; cp ../../../motion/brand/logo-neon-icone.png .
python3 music.py; node render.js
ffmpeg -v error -y -i silent.mp4 -i m.wav -af "volume=3dB,alimiter=limit=0.74:attack=3:release=80:level=false,aresample=48000" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../reel-marca-em-cena.mp4
