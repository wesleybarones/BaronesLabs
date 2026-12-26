# Preferências do Wesley

- Toda prévia do site deve ser entregue como link HTML (Artifact). Gerar um HTML único: rodar `INLINE=1 npx vite build`, embutir CSS e JS (as fontes já vão embutidas) e republicar sempre no mesmo link: https://claude.ai/artifact/L2mAQ9VZfiBVaUE9LQAgnr
- Domínio definitivo: https://baroneslabs.com.br (canonical, sitemap, Open Graph). Detalhes de SEO no README.
- Usar a foto `src/assets/wesley.webp` como referência para qualquer imagem do Wesley no site.
- Logos oficiais: versões otimizadas em `src/assets/brand/` (symbol.webp e logo.webp), geradas a partir dos PNGs na raiz.
- A logo da BaronesLabs SEMPRE leva o pontilhado: o hexágono interno tracejado (85% do tamanho, girando devagar) e a luz que corre pela borda, como em `HexShine` (`src/components/Logo.jsx`). Nunca usar a logo sem o pontilhado (o PNG puro), nem em site, vídeo ou imagem.
- Bibliotecas salvas para projetos futuros ficam em `docs/bibliotecas/`. Consultar antes de escolher componentes de UI. Hoje: Liquid Glass UI (`docs/bibliotecas/liquid-glass.md`), botões, menus e cards de vidro líquido em WebGL para React 19 + Tailwind v4.
