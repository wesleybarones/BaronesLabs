# Dra. Laryssa Vargas · Landing page

Página única, em português do Brasil, para gerar contatos no WhatsApp.
React + Vite + TypeScript + Tailwind CSS 4 + componentes no padrão shadcn/ui (Radix) + framer-motion.
Só front-end: sem backend, login ou banco de dados.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera /dist para publicar (Vercel, Netlify etc.)
npm run preview  # testa o build
```

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Nome, CRO, endereço, WhatsApp, Instagram, aviso ético, caminhos das fotos | `src/data/site.ts` |
| Casos de antes e depois (array vazio esconde a seção) | `src/data/antesDepois.ts` |
| Cores e fontes (tokens) | `src/index.css` (`@theme`) |
| Textos de cada bloco | `src/sections/*.tsx` |
| SEO, Open Graph e JSON-LD | `index.html` |
| Domínio público (OG, canonical, JSON-LD) | `.env` → `VITE_SITE_URL` |

## Imagens

- `public/logo/`: extraídos do guia de identidade visual (PDF).
- `public/fotos/dra-01-retrato.jpg`: extraída do guia. **As fotos 02 a 11 ainda não foram enviadas.**
  Os nomes esperados estão em `src/data/site.ts` (`fotos`). Basta colocar os arquivos em `public/fotos/`
  com esses nomes, ou ajustar os nomes ali.
  - Cards de procedimentos e a foto do "Como é o atendimento" mostram um placeholder neutro com o monograma enquanto o arquivo não existir.
  - A galeria (fotos 07 a 10, na seção Diferenciais) só exibe os arquivos que existem; sem nenhum, ela some.
- `public/antes-depois/`: placeholders "Foto em breve". Substitua por fotos reais **com autorização assinada**,
  mesmo ângulo, luz e enquadramento. Confira as normas de publicidade do CRO antes de publicar.
