# Casa do Inverno — site e painel

Site de catálogo da Casa do Inverno (barraca em Alcântara, São Gonçalo), com carrinho que manda o pedido
pronto pelo WhatsApp e um painel para a loja cadastrar produtos pelo celular.

- **Site:** Next.js 15 (App Router) + Tailwind CSS v4, hospedado na Vercel (plano Hobby, gratuito).
- **Dados, login e fotos:** Supabase (plano Free): Postgres com RLS, Auth e Storage (bucket `product-images`).
- **Pedidos:** não ficam no banco. O carrinho monta a mensagem e abre `wa.me/<número da loja>`.

## Para a loja: como usar o painel

1. Abra `https://<endereço do site>/admin` no celular e entre com seu e-mail e senha.
2. **Produtos → Novo produto**
   - Preencha nome, categoria (Inverno, Verão ou Fantasias), público (Adulto ou Infantil) e preço (ex.: `79,90`).
   - Em Fantasias, escolha também o tema: Carnaval ou Halloween.
   - **Tamanhos:** toque nos que você tem. Quando um esgotar, desmarque "disponível" (ele aparece riscado no site).
     Sem nenhum tamanho, o produto é vendido como tamanho único.
   - **Fotos:** toque em "+ Adicionar fotos" para tirar na hora ou escolher da galeria (até 8).
     A primeira é a capa; use ↑ e ↓ para mudar a ordem. As fotos são reduzidas antes de enviar.
   - "Destaque na página inicial" coloca o produto na vitrine da home.
   - Toque em **Salvar produto**. O site atualiza em poucos segundos.
3. Na lista de produtos:
   - **Duplicar** cria uma cópia oculta, útil para o mesmo modelo em outra cor.
   - **Ocultar** tira o produto do site sem apagar.
   - **Excluir** apaga de vez, junto com as fotos.
4. **Banners:** as imagens que passam no topo da home. Use foto deitada e as setas para ordenar.
5. **Depoimentos:** avaliações do Google (só o primeiro nome).
6. **Loja:**
   - WhatsApp que recebe os pedidos, endereço, horário e texto do "Sobre".
   - **Aviso de horário especial** (ex.: dezembro) com data de fim: no dia seguinte ele some sozinho.

Para dar acesso a outra pessoa, crie o usuário em Supabase → Authentication → Users e inclua o `id` dele na
tabela `admins` (SQL: `insert into admins (user_id) values ('<id>');`).

## Pendências com a loja — `TODO(cliente)`

- [ ] História real da barraca (fundador, ano, lembranças): texto do "Sobre", em **Loja**.
- [ ] Foto boa da barraca (hoje é a capa de um vídeo do Instagram): `src/components/home/AboutStall.tsx`.
- [ ] Conferir preços e tamanhos dos produtos de exemplo, que vieram das fotos do Instagram:
  biquínis, sunga UV, Homem-Aranha, Moana, luva longa.
- [ ] Trocar os produtos de exemplo (bruxinha, gorro de lã, luva de lã infantil) pelos reais.
- [ ] Conferir o texto original dos 3 depoimentos do Google (vieram traduzidos do inglês).
- [ ] E-mail(s) de quem vai administrar o painel.
- [ ] Antes do lançamento, remover os usuários de teste `e2e-admin@…` e `e2e-cliente@…` e o produto `produto-oculto-teste`.

## Para quem desenvolve

```bash
cp .env.example .env.local   # preencha com a URL e a chave anon do Supabase
npm install
npm run dev                  # http://localhost:3000
```

| Comando | O que faz |
| --- | --- |
| `npm test` | testes unitários (Vitest) |
| `npm run test:integration` | testes de RLS contra o Supabase (precisa de `.env.local`) |
| `npm run e2e` | Playwright em viewport de celular; faz `next start` na porta 3100 (rode `npm run build` antes) |
| `npm run typecheck` | TypeScript |

Os testes do admin entram com `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`. Eles criam e apagam os próprios
registros e devolvem as configurações da loja ao valor original.

### Banco

As migrações estão em `supabase/migrations/` e os dados iniciais em `supabase/seed.sql`.

- O público só **lê** produtos visíveis, banners e depoimentos ativos, e as configurações.
- Toda escrita exige um usuário na tabela `admins`; a função `private.is_admin()` faz essa checagem.

### Deploy (Vercel)

Variáveis de ambiente do projeto:

- `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- `NEXT_PUBLIC_SITE_URL`: o endereço final, usado no sitemap, nas tags de compartilhamento e no link do produto na mensagem.
- `CRON_SECRET`: um segredo longo e aleatório.

O `vercel.json` agenda `GET /api/keepalive` uma vez por dia. Essa consulta evita que o Supabase Free pause o
projeto por inatividade. A Vercel envia `Authorization: Bearer $CRON_SECRET`; sem ele a rota responde 401.
