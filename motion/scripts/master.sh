#!/bin/sh
# Masterização BaronesLabs para iPhone/Instagram:
# 1080x1920, 30fps CFR, H.264 High@4.1, yuv420p, AAC-LC 48kHz, faststart.
# Se o vídeo de entrada não tiver áudio, adiciona uma faixa AAC silenciosa.
# Uso: sh master.sh entrada.mp4 saida.mp4
set -e
IN="$1"; OUT="$2"
[ -n "$IN" ] && [ -n "$OUT" ] || { echo "uso: sh master.sh entrada.mp4 saida.mp4"; exit 1; }
VF="scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0x0B0C11,fps=30,format=yuv420p"
V="-c:v libx264 -profile:v high -level:v 4.1 -preset slow -crf 18 -maxrate 20M -bufsize 40M -pix_fmt yuv420p -r 30 -g 60 -bf 2 -x264-params open-gop=0"
A="-c:a aac -profile:a aac_low -b:a 192k -ar 48000 -ac 2"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$IN" | grep -q .; then
  ffmpeg -y -v error -i "$IN" -vf "$VF" $V $A -movflags +faststart "$OUT"
else
  ffmpeg -y -v error -i "$IN" -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=48000 \
    -map 0:v:0 -map 1:a:0 -shortest -vf "$VF" $V $A -movflags +faststart "$OUT"
fi
echo "ok: $OUT"
