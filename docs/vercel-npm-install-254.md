# Falhas "npm install exited with 254" nos previews do Vercel (barones-labs)

**Data:** 10/12/2026

## Causa
O log do build mostra:

    npm error enoent Could not read package.json: ENOENT ... '/vercel/build/package.json'

O projeto `barones-labs` do Vercel faz build de **todo branch** do repositório, mas o site só existe
no branch `site-landing-page`. Os branches `claude/*` que falharam nasceram do `main`, que guarda
só imagens, vídeos e skills, **sem `package.json` na raiz**. O `npm install` não tem o que instalar
e sai com 254. Não é lockfile nem dependência:

- `site-landing-page`: `npm ci` + `vite build` passam (testado em 10/12).
- As skills (Real SFX, earshot, Openverse, Scrapling) ficam em `.claude/skills/` e não entram no
  build. O `package.json` do Real SFX fica em `.claude/skills/real-sfx/vendor/` e não é lido.
- `dra-laryssa-landing-page-0333w6`: o app fica em `dra-laryssa-vargas/`, não na raiz, então
  também não tem nada para o projeto `barones-labs` construir.

## Correção
Configuração do projeto `barones-labs` (Settings → Git → Ignored Build Step):

    if [ -f package.json ]; then exit 1; else echo '...'; exit 0; fi

Commit sem `package.json` na raiz → build **ignorado** (sem erro nem e-mail de falha).
Commit com `package.json` (o site) → build normal. O projeto `lane` não foi alterado.
