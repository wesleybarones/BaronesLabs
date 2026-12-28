# Gera os insumos a partir dos arquivos do repositório e renderiza o reel. Requer ffmpeg, playwright, numpy e scipy.
set -e; cd "$(dirname "$0")"; R=../../..; mkdir -p vf
ffmpeg -v error -y -t 2 -i $R/Man*.mp4 -vf "crop=608:1080:668:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.4" -q:v 2 -start_number 0 vf/%d.jpg
cp $R/motion/brand/logo-neon-icone.png .
python3 music.py; node render.js
ffmpeg -v error -y -i silent.mp4 -i m.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../reel-agradecimento.mp4
