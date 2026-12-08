# Reels da Barones Labs — contexto para continuar no Claude Code

Projeto do Wesley Barones (Barones Labs, @wesleybarones): um Reels de 28s para
vender landing pages a donos de empresa que não têm site, mas têm avaliações no
Google e Instagram movimentado. Responda sempre em português do Brasil.

## Regras do Wesley

- Nada de emoji em roteiro, legenda ou texto na tela.
- Nunca inventar números, clientes ou resultados.
- Não falar preço no vídeo. "No ar em 48 horas" pode.
- Perfil de voz em `voice.md` (copie para `~/.claude/instagram/voice.md`).
- As skills de Instagram em português (ig-reel, ig-human, ig-caption...) estão
  no pacote instagram-agent-skill-ptbr. Instale em `~/.claude/skills/`.

## Estado atual

- Versão mais recente: `videos/Reels Barones Labs - com voz e efeitos.mp4`
  (versão 5). A versão 4 é a mesma imagem, sem efeitos sonoros.
- Roteiro final em `roteiro.txt`. O gancho teve nota 87 FORTE no hookscore.py.
- Próximos passos sugeridos: legenda do post (/ig-caption), trocar a pesquisa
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
python3 scripts/sfx.py efeitos.wav                   # efeitos sonoros sintetizados
```

Depois junte `video.mp4` com `audio/voz_com_efeitos.m4a` (`-c:v copy`).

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

Fundo escuro com grade, rosa neon #FF2E88, ciano #19E6FF, amarelo #FFD400.
Títulos em Anton, textos em Fira Sans. O texto fica na zona segura do Reels
(y entre 230 e 1440 em 1080x1920, e 230px livres na direita).
