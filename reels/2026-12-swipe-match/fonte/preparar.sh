# Gera os insumos e renderiza o reel. voz.wav e a narracao original enviada pelo Wesley.
set -e; cd "$(dirname "$0")"; R=../../..; mkdir -p vf
ffmpeg -v error -y -t 2 -i $R/Man*.mp4 -vf "crop=608:1080:668:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.4" -q:v 2 -start_number 0 vf/%d.jpg
cp $R/motion/brand/logo-neon-icone.png .; python3 music.py; node render.js
ffmpeg -v error -y -i silent.mp4 -i voz.wav -i m.wav -filter_complex "[1:a]aformat=channel_layouts=stereo,volume=8dB,asplit[v][k];[2:a]volume=-9dB[b];[b][k]sidechaincompress=threshold=0.05:ratio=4:attack=15:release=280[d];[v][d]amix=2:normalize=0,alimiter=limit=0.7:attack=3:release=80:level=false,aresample=48000[o]" -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../reel-swipe-match.mp4
