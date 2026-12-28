# Renderiza o reel da virada (painel de embarque). Sem musica: o Wesley coloca a trilha no Edits.
set -e; cd "$(dirname "$0")"; cp ../../../motion/brand/logo-neon-icone.png .
node render.js; python3 som.py
ffmpeg -v error -y -i silent.mp4 -i s.wav -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../reel-virada-2027.mp4
