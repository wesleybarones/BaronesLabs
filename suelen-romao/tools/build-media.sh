#!/usr/bin/env bash
# Gera a mídia otimizada do site a partir dos downloads do Instagram e do PDF.
# Uso: SRC=/pasta/dos/downloads PDF=/caminho/menu.pdf bash tools/build-media.sh
set -euo pipefail
cd "$(dirname "$0")/.."
: "${SRC:?defina SRC}" "${PDF:?defina PDF}"
IMG=assets/img; VID=assets/video
mkdir -p "$IMG" "$VID"

photo() { # origem destino [crop x,y,w,h]
  python3 -I - "$1" "$2" "${3:-}" <<'PY'
import sys
from PIL import Image
src,dst,crop=sys.argv[1:4]
im=Image.open(src).convert('RGB')
if crop:
    x,y,w,h=map(int,crop.split(',')); im=im.crop((x,y,x+w,y+h))
im.thumbnail((1400,1400)); im.save(dst,'WEBP',quality=80)
PY
}
poster() { ffmpeg -v error -y -ss "${3:-0.3}" -i "$1" -frames:v 1 -vf scale=720:-2 -f image2pipe -vcodec png - \
  | python3 -I -c "import sys,io;from PIL import Image;Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB').save(sys.argv[1],'WEBP',quality=78)" "$2"; }
bg()   { ffmpeg -v error -y -i "$1" -an -c:v libx264 -preset slow -crf 30 -vf scale=540:-2 -pix_fmt yuv420p -movflags +faststart "$2"; }
clip() { ffmpeg -v error -y -i "$1" -c:v libx264 -preset slow -crf 28 -maxrate 900k -bufsize 1800k -vf scale=720:-2 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$2"; }

# Topo (fundo, sem som)
bg "$SRC/DgyEGR0JRTv_7.mp4" "$VID/hero-1.mp4"; poster "$VID/hero-1.mp4" "$VID/hero-1-poster.webp" 0
bg "$SRC/DgyEGR0JRTv_9.mp4" "$VID/hero-2.mp4"; poster "$VID/hero-2.mp4" "$VID/hero-2-poster.webp" 0

# Vídeos com som
for pair in historia:DNoVfyvyCRU_0 reacao:Dgp7NJWucCZ_0 gestante:DgupTxIRKoQ_0 renovada:DgvY7UdzlTT_0 \
            luz:Dfs1Oi8TbQ__0 como-chegar:DQEeh2ujILu_0 caminho:Dg8qpzfC4WF_0; do
  name=${pair%%:*}; src=${pair#*:}
  clip "$SRC/$src.mp4" "$VID/$name.mp4"
done
poster "$VID/historia.mp4"    "$VID/historia-poster.webp" 8
poster "$VID/reacao.mp4"      "$VID/reacao-poster.webp" 12
poster "$VID/gestante.mp4"    "$VID/gestante-poster.webp" 50
poster "$VID/renovada.mp4"    "$VID/renovada-poster.webp" 20
poster "$VID/luz.mp4"         "$VID/luz-poster.webp" 6
poster "$VID/como-chegar.mp4" "$VID/como-chegar-poster.webp" 4
poster "$VID/caminho.mp4"     "$VID/caminho-poster.webp" 20

# Loops curtos e mudos para a faixa de Resultados (o arquivo completo só abre no player)
loop() { ffmpeg -v error -y -ss "$2" -t 6 -i "$1" -an -c:v libx264 -preset slow -crf 30 -vf scale=480:-2 -pix_fmt yuv420p -movflags +faststart "$3"; }
loop "$VID/reacao.mp4"   10 "$VID/reacao-loop.mp4"
loop "$VID/luz.mp4"       2 "$VID/luz-loop.mp4"
loop "$VID/renovada.mp4" 18 "$VID/renovada-loop.mp4"
loop "$VID/gestante.mp4" 48 "$VID/gestante-loop.mp4"

# Fotos
# Retrato: quadro da entrevista (8s), recortado acima da legenda gravada
ffmpeg -v error -y -ss 8 -i "$SRC/DNoVfyvyCRU_0.mp4" -frames:v 1 /tmp/sr-retrato.png
photo /tmp/sr-retrato.png "$IMG/suelen-retrato.webp" 40,200,640,640
i=1
for f in Dg56FpETsrg_0 Dg7_zcuvvLj_0 DgpY1vjmJ7h_0 DgpY1vjmJ7h_1 DgyEGR0JRTv_0 DgyEGR0JRTv_2 DgyEGR0JRTv_6 Dg8qpzfC4WF_0; do
  photo "$SRC/$f.jpg" "$IMG/resultado-$i.webp"; i=$((i+1))
done
photo "$SRC/DQEeh2ujILu_0.jpg" "$IMG/espaco-lavatorio.webp"

# Foto do salão (pág. 1 do PDF), sem o texto "Beauty Menu" de baixo
python3 -I - "$PDF" "$IMG/espaco-salao.webp" "$IMG/og.jpg" <<'PY'
import sys,io
import pypdf
from PIL import Image
r=pypdf.PdfReader(sys.argv[1])
big=max(r.pages[0].images,key=lambda i:len(i.data))
im=Image.open(io.BytesIO(big.data)).convert('RGB')
w,h=im.size; im=im.crop((0,0,w,int(h*0.70)))
s=im.copy(); s.thumbnail((1400,1400)); s.save(sys.argv[2],'WEBP',quality=80)
# og 1200x630: recorte central
tw,th=1200,630; sc=max(tw/im.width,th/im.height)
o=im.resize((int(im.width*sc)+1,int(im.height*sc)+1))
x=(o.width-tw)//2; y=(o.height-th)//2
o.crop((x,y,x+tw,y+th)).save(sys.argv[3],'JPEG',quality=82)
PY
echo ok
