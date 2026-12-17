# Estúdio de motion BaronesLabs

Identidade: fundo `#0B0C11`, ciano `#00F0FF`, **logo neon novo** (`motion/brand/logo-neon-icone.png`, sem redesenho;
veio de `reel-showreel/fonte/assets/icon2.png`), nome "BARONESLABS" em texto abaixo do símbolo,
CTA "Me chama no direct", sem preços. Entrega: 1080x1920, 30fps, H.264 High@4.1, yuv420p, AAC-LC, faststart.

## Skills instaladas (`.claude/skills/`)
| Skill | Origem | Licença | Uso aqui |
|---|---|---|---|
| `video-shotcraft` | github.com/Vincentwei1021/video-shotcraft | Apache-2.0 (render via Remotion: grátis até 3 funcionários) | 124 receitas de cena/câmera/transição |
| `manim-skill` | github.com/Yusuke710/manim-skill (motor: ManimCommunity/manim) | MIT | explicativos com geometria/dados |
| `lemo-opuscar` | github.com/lemomo-ai/lemo-opuscar | código MIT · textos CC BY-NC + permissão para filmes próprios/comerciais | só referência de estilo (STYLE.md) |

Não copiados/não executados: vídeos demo, instalador `setup.sh` da Lemo, scripts de TTS, publicação (Upload-Post), busca de SFX, exportação CapCut.

## Render
```sh
# Remotion (ShotCraft / Lemo)
cd motion/remotion && npm install
npx remotion render src/index.ts ShotcraftTest /tmp/sc.mp4 --browser-executable=<chrome-headless-shell>
# Manim (venv com manim 0.19 e pillow<12)
python3 -m venv .venv-manim && .venv-manim/bin/pip install "manim==0.19.*" "pillow<12"
cd motion/manim && ../../.venv-manim/bin/manim -qh --fps 30 -r 1080,1920 fluxo_automacao.py FluxoAutomacao
# Sempre masterizar antes de mandar pro iPhone
sh motion/scripts/master.sh entrada.mp4 saida.mp4
```

Logo ANTIGO (não usar em vídeos novos): `barones-labs-logo*.png` e `barones-labs-icone*.png` na raiz.
Os testes iniciais (ShotCraft/Manim/Lemo) ainda usam o antigo. Ele era usado com `mix-blend-mode: lighten` (Remotion) ou pré-composta em `#0B0C11`
(Manim, `motion/manim/assets/logo-on-bg.png`). A versão transparente perde o brilho do neon ao compor.
