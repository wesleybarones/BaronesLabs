# Reels da Barones Labs — contexto para continuar no Claude Code

Projeto do Wesley Barones (Barones Labs, @wesleybarones): um Reels de 28s para
vender landing pages a donos de empresa que não têm site, mas têm avaliações no
Google e Instagram movimentado. Responda sempre em português do Brasil.

## Regras do Wesley

- Nada de emoji em roteiro, legenda ou texto na tela.
- Nunca inventar números, clientes ou resultados.
- Não falar preço no vídeo. "No ar em 48 horas" pode.
- Garantia de 7 dias: pode aparecer. Os termos (o que ela cobre) ainda não
  foram confirmados; até lá, só "garantia de 7 dias", sem detalhar.
- Perfil de voz em `voice.md` (copie para `~/.claude/instagram/voice.md`).
- As skills de Instagram em português (ig-reel, ig-human, ig-caption...) estão
  no pacote instagram-agent-skill-ptbr. Instale em `~/.claude/skills/`.

## Estado atual

- Versão mais recente: `videos/Reels Barones Labs - v7 ciano e garantia.mp4`
  (versão 7): destaques em ciano (a cor da Barones Labs) no lugar do rosa, botão
  SITE do concorrente em amarelo ao ser tocado e selo "GARANTIA DE 7 DIAS" na
  tela final. Áudio em `audio/voz_com_efeitos_v7.m4a`.
- Como as gravações de tela não estavam aqui, a v7 foi feita com
  `scripts/refazer_sem_gravacoes.py` a partir da v6: cenas desenhadas geradas de
  novo pelo código e, nas cenas com site, o rosa dos cartões trocado por ciano
  direto nos quadros. Com as gravações em mãos, o caminho normal (render) já
  sai igual.
- A versão 6 tem os efeitos gravados com o visual antigo (rosa).
- A versão 5 (`... com voz e efeitos.mp4`) tem os efeitos sintetizados antigos.
  A versão 4 é a mesma imagem, sem efeitos sonoros.
- Roteiro final em `roteiro.txt`. O gancho teve nota 87 FORTE no hookscore.py.
- Post pronto em `post/`: `capa.png` (gerada por `scripts/capa.py`, conteúdo
  dentro do recorte 3:4 do perfil) e `legenda.txt` (aprovada no caption.py).
- Próximos passos sugeridos: trocar a pesquisa
  desenhada (0 a 14s) por uma gravação real do Google Maps, 2s do rosto dele
  no final, e prova com número real, se houver.

## Como o vídeo é montado

`scripts/reel_build.py` desenha as cenas com Pillow e usa as gravações de tela
dos sites. Coloque as gravações em `gravacoes/` com estes nomes (os originais
estão no iPhone dele):

- `laryssa.mp4` = ScreenRecording_12-07-2026_22-26-06_1.mp4 (dra-laryssa-vargas.vercel.app)
- `lizano.mp4` = ScreenRecording_12-07-2026_22-27-44_1.mp4 (lizano.com.br)
- `papel.mp4` = ScreenRecording_12-07-2026_22-29-11_1.mp4 (papeldeparederj.com.br)

```bash
python3 scripts/reel_build.py frames saida/quadros   # quadros de teste
python3 scripts/reel_build.py render saida/cenas     # um MP4 por cena
cd saida/cenas && ls *.mp4 | sort | sed "s/^/file '/;s/$/'/" > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy video.mp4
python3 scripts/sfx.py efeitos.wav                   # efeitos sonoros (pasta sfx/)
```

Depois misture a voz com os efeitos (os efeitos abaixam um pouco quando ele fala)
e junte com o vídeo:

```bash
ffmpeg -i audio/voz_editada.m4a -i efeitos.wav -filter_complex "[0:a]aresample=48000,asplit=2[v][sc];[1:a]volume=-3dB[fx];[fx][sc]sidechaincompress=threshold=0.05:ratio=4:attack=15:release=250:makeup=1[fxd];[v][fxd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]" -map "[out]" -c:a aac -b:a 192k voz_com_efeitos.m4a
ffmpeg -i video.mp4 -i voz_com_efeitos.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart final.mp4
```

## Efeitos sonoros

São gravações do SFX Kit da Wyzowl (licença CC0: uso comercial livre, sem
crédito obrigatório), tiradas do pacote npm `@fastmotion/sfx`. Só os sons
usados estão em `sfx/`, com o nível (LUFS) e o ponto de sincronia de cada um
em `sfx/sons.json`. Para trocar um som, baixe o catálogo completo com
`npm pack @fastmotion/sfx` e veja `package/sounds.json` (320 sons). O volume
de cada efeito é o terceiro argumento de `add()` em `scripts/sfx.py`, em dB.

## A voz

- `gravacoes/Nova Gravacao.m4a`: só o gancho ("Sem site, ninguém te acha no Google.").
- `gravacoes/Nova Gravacao 2.m4a`: o resto. Ele repetiu duas falas. A frase
  "Aí a pessoa pesquisa o nome da sua empresa no Google" foi gravada três vezes
  e vale só a última (27,5s a 30,3s). O final ("Comenta SITE. Eu te mostro...")
  foi gravado duas vezes e vale só a última (50,3s a 54,2s).
- Os cortes usados estão em `audio/cortes_da_voz.txt` (filtro do ffmpeg). O
  tempo de cada cena no `SCENES` do reel_build.py e os tempos das legendas em
  `_subs()` seguem esses cortes. Se mudar a voz, ajuste os três juntos.
- Peça ao Wesley para gravar cada frase uma vez só, ou avisar o que repetiu.

## Visual

Fundo escuro com grade. A cor da marca é o ciano #19E6FF (`ACCENT` no
reel_build.py): palavras em destaque e "SITE" saem em ciano. O rosa #FF2E88 só
aparece como sombra deslocada/glitch, igual à logo. Amarelo #FFD400 (o ponto da
logo) para o selo da garantia e o botão tocado.
Títulos em Anton, textos em Fira Sans (se faltarem no ambiente, os .ttf estão nos
pacotes npm `@expo-google-fonts/anton` e `@expo-google-fonts/fira-sans`; o script
procura em /usr/share/fonts/truetype/google-fonts/ofl/). O texto fica na zona segura do Reels
(y entre 230 e 1440 em 1080x1920, e 230px livres na direita).
