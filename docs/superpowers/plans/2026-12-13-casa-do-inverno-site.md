# Casa do Inverno: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** um site de catálogo com carrinho que envia o pedido pelo WhatsApp, mais um painel admin
mobile para a Casa do Inverno, rodando de graça na Vercel com Supabase.

**Architecture:** um app Next.js (App Router).
- As páginas públicas são renderizadas no servidor com ISR e leem do Supabase pela chave anon,
  protegida por RLS.
- O carrinho vive no cliente (Context + reducer + localStorage) e termina num link `wa.me`.
- O admin fica em `/admin`, protegido por Supabase Auth via middleware. As escritas passam por
  Server Actions com a sessão do usuário (RLS exige `admins`) e chamam `revalidatePath`.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS v4, `@supabase/supabase-js` + `@supabase/ssr`,
`embla-carousel-react`, `browser-image-compression`, Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-13-casa-do-inverno-site-design.md` (leia antes de cada tarefa).

## Global Constraints
- Repositório novo e privado `casa-do-inverno`, na conta do usuário. Nada deste plano vai para o BaronesLabs, exceto este doc.
- Custo zero: Vercel Hobby + Supabase Free. Nenhuma dependência paga e nenhuma API com chave paga (mapa por embed sem chave).
- Toda a interface em pt-BR. Moeda em BRL, formato `R$ 59,90`. Fuso `America/Sao_Paulo`.
- Cores base: creme `#F2EEE7`, grafite `#2B2826`. Destaques por página: inverno azul-gelo, verão coral/turquesa, fantasias roxo+dourado, Halloween laranja-abóbora. Todo texto e botão passa em contraste AA.
- Títulos em serifa clássica (Cormorant Garamond), corpo em Inter, via `next/font`.
- WhatsApp `5521978603899`. Instagram `https://www.instagram.com/casadoinvernoalcantara`. Maps `https://maps.app.goo.gl/RpJtyqahYvySQNmS7`.
- Endereço: `R. Antônio Alves, Alcântara, São Gonçalo - RJ, 24710-390`. Referência: "primeira barraca da rua, ao lado da lanchonete do Chinês".
- Horário padrão: seg. a sáb., 9h às 19h. Aviso de dezembro: 8h às 20h.
- Mobile-first: toda tela é testada em 390×844 antes de desktop.
- Textos provisórios (história, fotos) marcados com `TODO(cliente)` no código ou no seed.

## Review Focus
1. **Mesmo produto, tamanhos ou cores diferentes:** devem virar linhas separadas no carrinho. O mesmo produto com mesmo tamanho e cor soma a quantidade (Task 4).
2. **Carrinho antigo no localStorage:** produto excluído, oculto, com preço alterado ou tamanho esgotado. Ao abrir o carrinho, os itens são reconciliados com os dados atuais: removidos com aviso, preço atualizado, tamanho esgotado sinalizado (Task 7).
3. **Caracteres especiais na mensagem do WhatsApp:** `&`, `#`, emoji, quebras de linha e acentos em nome, endereço ou observação precisam chegar intactos (`encodeURIComponent`) (Task 4).
4. **Produto sem tamanhos (ou só "Único"):** pode ser adicionado sem escolher tamanho, e a mensagem não mostra "Tam." (Tasks 4 e 6).
5. **Aviso de horário especial com data de fim passada:** some sozinho, comparando datas no fuso de São Paulo, e não em UTC (Task 3).

---

### Task 1: Repositório, base visual e layout

**Files:**
- Create: o projeto Next (`create-next-app`, TS, Tailwind, App Router, `src/`), `src/app/globals.css` (tokens), `src/app/layout.tsx`, `src/components/brand/Logo.tsx`, `src/components/layout/{Header,Footer,WhatsAppFab,MobileMenu}.tsx`, `src/lib/site.ts`, `vitest.config.ts`, `playwright.config.ts`, `e2e/smoke.spec.ts`
- Test: `src/components/layout/Header.test.tsx`

**Interfaces:**
- Produces:
  - `SITE` em `src/lib/site.ts`: constantes padrão (whatsapp, instagram, mapsUrl, address, reference), usadas como fallback quando `store_settings` falhar.
  - `NAV = [{href:'/',label:'Início'},{href:'/inverno',label:'Inverno'},{href:'/verao',label:'Verão'},{href:'/fantasias',label:'Fantasias'}]`.
  - Tokens CSS `--cream`, `--ink`, `--accent`. Cada página define `--accent` via `data-theme="home|inverno|verao|fantasias|halloween"` no `<main>`.
  - `<Logo variant="ink"|"white" />`.

- [ ] **Step 1:** criar o repositório (`gh api user/repos -f name=casa-do-inverno -F private=true`), anexá-lo à sessão com `add_repo`, clonar e rodar o `create-next-app`. Copiar o spec e este plano para `docs/`.
- [ ] **Step 2: teste que falha.** `Header.test.tsx`: renderiza `<Header cartCount={3} />`. Espera links com os 4 rótulos de `NAV` e o badge do carrinho com texto `3` e `aria-label="Carrinho, 3 itens"`.
- [ ] **Step 3:** `npx vitest run` → FAIL.
- [ ] **Step 4:** implementar os tokens, a `Logo` (SVG redesenhado do arquivo do cliente: floco sobre telhado, "casa do" / "INVERNO", filetes, losango), o `Header` (sticky, hambúrguer abaixo de `md`), o `Footer` (horário, redes, "Feito por Barones Labs") e o `WhatsAppFab`.
- [ ] **Step 5:** `npx vitest run` → PASS. `e2e/smoke.spec.ts`: `/` responde 200 e mostra o logo. `npx playwright test --trace off` → PASS.
- [ ] **Step 6:** commit `feat: scaffold, design tokens, layout`.

### Task 2: Supabase (schema, RLS, storage e seed)

**Files:**
- Create: `supabase/migrations/0001_schema.sql`, `supabase/migrations/0002_rls.sql`, `supabase/seed.sql`, `src/lib/supabase/{server,browser}.ts`, `src/lib/types.ts`, `.env.example`
- Test: `tests/integration/rls.test.ts`

**Interfaces:**
- Produces:
  - Tabelas exatamente como na seção 7 do spec: `products`, `banners`, `testimonials`, `store_settings` (linha única com `id = 1`) e `admins`.
  - Enums em check constraints: `category in ('inverno','verao','fantasias')`, `theme in ('carnaval','halloween')` ou null, `audience in ('infantil','adulto')`.
  - Bucket `product-images`, com leitura pública.
  - Função SQL `is_admin() returns boolean` (`auth.uid()` existe em `admins`).
  - Tipos TS: `Product`, `SizeOption = {label:string; available:boolean}`, `Banner`, `Testimonial`, `StoreSettings`, `Category`, `Theme`, `Audience`.
  - `createServerClient()` (cookies) e `createBrowserClient()`.

- [ ] **Step 1:** criar o projeto Supabase (Free, região `sa-east-1`) pelo MCP `create_project`. Antes, confirmar o custo com o usuário (deve ser $0). Gravar `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` em `.env.local`.
- [ ] **Step 2: teste que falha.** `rls.test.ts`, com o cliente anon:
  - `select` em products retorna só `visible = true` (o seed tem 1 produto oculto);
  - `insert` em products, banners, testimonials e store_settings → erro;
  - `select` em `admins` → 0 linhas;
  - upload no bucket → erro.
- [ ] **Step 3:** rodar → FAIL (as tabelas não existem).
- [ ] **Step 4:** aplicar as migrations (`apply_migration`). As políticas são: leitura pública de `visible`/`active`, e escrita `using (is_admin()) with check (is_admin())`. Aplicar o seed com:
  - os 9 produtos do Instagram listados na seção 7 do spec, com as fotos reais dos posts que já
    estão em `assets/casa-do-inverno/instagram/` (copiar para o repositório novo e subir no bucket).
    Preços vistos nos posts: sunga infantil R$ 29,99; maiô com zíper infantil R$ 60,00 (tam. 2 a 12).
    Os demais preços ficam provisórios, marcados com `TODO(cliente)`. A foto da barraca
    (`fantasias-carnaval_*`, 360×640) vai provisoriamente na seção "Nossa história";
  - 2 produtos de inverno (gorro e luva);
  - 1 produto oculto;
  - 1 produto sem tamanhos;
  - 2 banners;
  - os 3 depoimentos;
  - os settings com os valores dos Global Constraints.
- [ ] **Step 5:** rodar → PASS. Rodar `get_advisors` (security) e corrigir o que aparecer.
- [ ] **Step 6:** commit `feat: supabase schema, rls, seed`.

### Task 3: Utilitários puros

**Files:**
- Create: `src/lib/format.ts`, `src/lib/hours.ts`, `src/lib/catalog.ts`
- Test: `src/lib/{format,hours,catalog}.test.ts`

**Interfaces:**
- Produces:
  - `formatBRL(n: number): string`
  - `slugify(s: string): string`
  - `isSpecialHoursActive(until: string | null, now: Date): boolean`
  - `effectivePrice(p: Product): number`
  - `applyCatalogFilters(products: Product[], f: CatalogFilters): Product[]`, com `CatalogFilters = {audience?: Audience; size?: string; theme?: Theme; sort?: 'novidades'|'menor-preco'|'maior-preco'}`
  - `parseCatalogFilters(searchParams: Record<string,string|string[]|undefined>): CatalogFilters`

- [ ] **Step 1: testes que falham.**
  - `formatBRL(59.9) === 'R$ 59,90'` (normalizar o NBSP no assert).
  - `slugify('Biquíni Tomara que Caia c/ Cortininha!') === 'biquini-tomara-que-caia-c-cortininha'`.
  - `isSpecialHoursActive('2026-12-31', new Date('2027-01-01T01:00:00Z'))` → `true`, porque ainda é 31/12 em São Paulo.
  - `isSpecialHoursActive('2026-12-31', new Date('2027-01-01T04:00:00Z'))` → `false`.
  - `isSpecialHoursActive(null, …)` → `true`. Sem data de fim, o aviso vale enquanto houver texto.
  - `effectivePrice` usa `promo_price` quando ele não é nulo e é menor que `price`.
  - `applyCatalogFilters`:
    - o filtro de `size` mantém só produtos com aquele tamanho `available`;
    - `menor-preco` ordena por `effectivePrice`;
    - `novidades` ordena por `created_at` desc;
    - esgotados (nenhum tamanho disponível) vão para o fim em qualquer ordenação.
  - `parseCatalogFilters({audience:'xyz'})` → `{}`. Valores inválidos são ignorados.
- [ ] **Step 2:** rodar → FAIL. **Step 3:** implementar. **Step 4:** rodar → PASS.
- [ ] **Step 5:** commit `feat: catalog and formatting utils`.

### Task 4: Carrinho (estado e mensagem do WhatsApp)

**Files:**
- Create: `src/lib/cart/{reducer,whatsapp}.ts`, `src/components/cart/CartProvider.tsx`
- Test: `src/lib/cart/{reducer,whatsapp}.test.ts`

**Interfaces:**
- Consumes: `formatBRL`, `Product`.
- Produces:
  - `CartItem = {productId:string; slug:string; name:string; image:string; unitPrice:number; size:string|null; color:string|null; qty:number}`
  - `cartKey(i): string` = `${productId}|${size??''}|${color??''}`
  - `cartReducer(state: CartItem[], action)`, com as actions `add | setQty | remove | clear | replaceAll`
  - `cartTotal(items): number`
  - `Checkout = {name:string; delivery:'retirada'|'moto'; address?:string; notes?:string}`
  - `buildWhatsAppMessage(items, checkout): string`
  - `buildWhatsAppUrl(phone:string, text:string): string`
  - `useCart()`: `{items, add, setQty, remove, clear, replaceAll, count, total, isOpen, open, close}`, persistido em `localStorage['cdi-cart-v1']`

- [ ] **Step 1: testes que falham.**
  - `add` duas vezes com o mesmo `cartKey` → 1 linha com `qty` somado.
  - Mesmo produto com size `'M'` e `'G'` → 2 linhas.
  - `setQty(key, 0)` remove a linha.
  - `buildWhatsAppMessage` com o exemplo da seção 6.4 do spec produz exatamente o texto do spec.
  - Item com `size: null` → a linha não contém `Tam.`.
  - `delivery: 'retirada'` → a linha diz `Receber: Retirar na barraca` e não tem a linha `Endereço:`.
  - `buildWhatsAppUrl('5521978603899', 'A & B #1 👙\nOi')` começa com `https://wa.me/5521978603899?text=`, e `decodeURIComponent` da query devolve a string original.
- [ ] **Step 2:** FAIL. **Step 3:** implementar. O provider hidrata do localStorage depois do mount e ignora JSON inválido. **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: cart state and whatsapp order message`.

### Task 5: Página inicial

**Files:**
- Create: `src/lib/queries.ts`, `src/app/page.tsx`, `src/components/home/{HeroCarousel,AboutStall,FeaturedProducts,Testimonials,VisitUs}.tsx`, `src/components/product/ProductCard.tsx`
- Test: `e2e/home.spec.ts`, `src/components/product/ProductCard.test.tsx`

**Interfaces:**
- Consumes: os tipos da Task 2, `formatBRL` e `effectivePrice`.
- Produces:
  - `getSettings(): Promise<StoreSettings>` (fallback para `SITE`)
  - `getBanners()`
  - `getTestimonials()`
  - `getProducts(opts?: {category?: Category; featured?: boolean}): Promise<Product[]>`
  - `getProductBySlug(slug): Promise<Product|null>`
  - `<ProductCard product={Product} />`
  - `export const revalidate = 300` nas páginas públicas

- [ ] **Step 1: testes que falham.**
  - `ProductCard`: com promo, mostra o preço antigo em `<s>` e o novo em destaque. Sem nenhum tamanho disponível, mostra o selo `Esgotado`.
  - `home.spec.ts`:
    - o carrossel tem `aria-roledescription="carousel"`, avança com o botão "Próximo" e pausa ao focar;
    - existem as seções "Nossa história", "Destaques", "Depoimentos" e "Onde estamos";
    - o `iframe` do mapa tem um `src` contendo `24710-390`;
    - o link "Como chegar" aponta para o Maps do cliente;
    - o selo "5,0 no Google" aparece em "Depoimentos" e linka para o Maps.
- [ ] **Step 2:** FAIL. **Step 3:** implementar.
  - Hero com Embla: autoplay de 5 s, pausa em hover, foco e toque, e respeita `prefers-reduced-motion`.
  - Mapa: `https://www.google.com/maps?q=<endereço encoded>&output=embed`, com `loading="lazy"`.
  - Horário especial exibido só quando `isSpecialHoursActive` é verdadeiro.
  - Texto da história marcado com `TODO(cliente)`.
- [ ] **Step 4:** PASS e conferir no Playwright em 390×844.
- [ ] **Step 5:** commit `feat: home page`.

### Task 6: Páginas de categoria e de produto

**Files:**
- Create: `src/app/(shop)/[category]/page.tsx` (com `generateStaticParams` para `inverno`, `verao` e `fantasias`; outros slugs dão 404), `src/components/catalog/{CategoryHero,Filters}.tsx`, `src/app/produto/[slug]/page.tsx`, `src/components/product/{Gallery,AddToCart}.tsx`
- Test: `src/components/product/AddToCart.test.tsx`, `e2e/catalog.spec.ts`

**Interfaces:**
- Consumes: `getProducts`, `getProductBySlug`, `applyCatalogFilters`, `parseCatalogFilters` e `useCart().add`.
- Produces: os filtros ficam na URL (`?publico=infantil&tamanho=6&tema=halloween&ordem=menor-preco`). O mapeamento para `CatalogFilters` é feito por `parseCatalogFilters`.

- [ ] **Step 1: testes que falham.**
  - `AddToCart`:
    - com tamanhos, o botão fica desabilitado até escolher um tamanho;
    - tamanho com `available:false` é renderizado como `disabled`;
    - produto sem tamanhos permite adicionar direto, com `size: null`;
    - produto sem nenhum tamanho disponível mostra "Esgotado" e não tem botão de adicionar.
  - `catalog.spec.ts`:
    - `/verao?publico=infantil` mostra só produtos infantis do seed;
    - em `/fantasias`, clicar em "Halloween" muda `data-theme` para `halloween`;
    - `/xyz` → 404;
    - produto oculto → 404 em `/produto/<slug>`.
- [ ] **Step 2:** FAIL. **Step 3:** implementar.
  - O botão "Dúvida? Chama no WhatsApp" usa `buildWhatsAppUrl` com `Olá! Tenho uma dúvida sobre: <nome> (<url>)`.
  - "Você também pode gostar" mostra 4 produtos da mesma categoria.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: category and product pages`.

### Task 7: Gaveta do carrinho e checkout

**Files:**
- Create: `src/components/cart/{CartDrawer,CheckoutForm}.tsx`, `src/app/carrinho/page.tsx`, `src/app/api/cart/reconcile/route.ts`, `src/lib/cart/reconcile.ts`
- Test: `src/lib/cart/reconcile.test.ts`, `e2e/checkout.spec.ts`

**Interfaces:**
- Consumes: `useCart` e `buildWhatsAppMessage`/`buildWhatsAppUrl`.
- Produces:
  - `reconcileCart(items: CartItem[], current: Product[]): {items: CartItem[]; notices: string[]}`
  - `POST /api/cart/reconcile` com `{ids:string[]}` → `Product[]` (só os visíveis)

- [ ] **Step 1: testes que falham.**
  - `reconcileCart`:
    - produto ausente em `current` → removido, com o aviso `"<nome> não está mais disponível"`;
    - preço mudou → `unitPrice` atualizado, com o aviso;
    - tamanho agora indisponível → removido, com o aviso.
  - `checkout.spec.ts`:
    - adicionar 2 produtos (um com tamanho), abrir a gaveta, preencher o nome e escolher "Entrega por moto";
    - sem endereço, mostra o erro "Informe o endereço para entrega";
    - com endereço, o link do botão começa com `https://wa.me/5521978603899?text=` e o texto decodificado contém os itens e `frete a combinar`;
    - depois do clique aparece "Pedido enviado? Limpar carrinho", e confirmar zera o contador.
- [ ] **Step 2:** FAIL. **Step 3:** implementar.
  - Reconciliar ao abrir a gaveta ou a página `/carrinho`.
  - Gaveta acessível: foco preso, `Esc` fecha, `aria-modal`.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: cart drawer and whatsapp checkout`.

### Task 8: Autenticação do admin

**Files:**
- Create: `src/middleware.ts`, `src/app/admin/login/page.tsx`, `src/app/admin/(panel)/layout.tsx`, `src/app/admin/actions/auth.ts`
- Test: `e2e/admin-auth.spec.ts`

**Interfaces:**
- Produces:
  - `requireAdmin(): Promise<{userId:string}>`, para Server Actions. Lança erro se não houver sessão ou se o usuário não estiver em `admins`.
  - O layout do painel tem abas: Produtos, Banners, Depoimentos, Loja e Sair.

- [ ] **Step 1: teste que falha.**
  - `/admin/produtos` sem sessão redireciona para `/admin/login`;
  - senha errada mostra "E-mail ou senha incorretos";
  - um usuário autenticado que não está em `admins` vê "Acesso não autorizado".
- [ ] **Step 2:** FAIL. **Step 3:** implementar.
  - O middleware só faz refresh de sessão em `/admin/:path*`.
  - Criar no Supabase um usuário de teste admin (`E2E_ADMIN_EMAIL`/`E2E_ADMIN_PASSWORD` no `.env.local`, nunca commitados).
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: admin auth`.

### Task 9: Admin de produtos

**Files:**
- Create: `src/app/admin/(panel)/produtos/{page,novo/page,[id]/page}.tsx`, `src/components/admin/{ProductForm,SizeChips,ImageUploader}.tsx`, `src/app/admin/actions/products.ts`, `src/lib/images.ts`
- Test: `src/lib/images.test.ts`, `e2e/admin-products.spec.ts`

**Interfaces:**
- Consumes: `requireAdmin`, `slugify`, os tipos.
- Produces:
  - `saveProduct(input: ProductInput): Promise<{id:string; slug:string}>` (insere ou atualiza; slug único com sufixo `-2`, `-3`…)
  - `duplicateProduct(id)`, `setVisibility(id, visible)`, `deleteProduct(id)` (também apaga as imagens do bucket)
  - Toda escrita chama `revalidatePath('/')`, a página da categoria e a página do produto.
  - `compressImage(file: File): Promise<File>` (WebP, lado maior ≤ 1600, ~0,2 MB)
  - `SIZE_PRESETS = ['2','4','6','8','10','12','14','PP','P','M','G','GG','Único']`

- [ ] **Step 1: testes que falham.**
  - `images.test.ts`: `compressImage` de um PNG de 3000×2000 devolve `type 'image/webp'` com o lado maior ≤ 1600. Um arquivo que não é imagem lança `"Formato de imagem não suportado"`.
  - `admin-products.spec.ts`, em viewport mobile:
    - criar "Teste Maiô" em Verão / Adulto, com tamanhos P e M (M esgotado), preço 79,90 e 1 foto;
    - ele aparece em `/verao`, com M desabilitado na página do produto;
    - duplicar cria `teste-maio-2`;
    - ocultar faz sumir de `/verao`;
    - excluir.
  - Campo tema: só aparece quando a categoria é Fantasias e é obrigatório nela.
- [ ] **Step 2:** FAIL. **Step 3:** implementar.
  - `<input type="file" accept="image/*" capture="environment" multiple>`.
  - Cada foto tem um campo opcional de texto alternativo; quando vazio, usa o nome do produto.
  - Reordenar com botões ↑/↓ (sem drag, que é ruim no celular). A primeira foto é a capa.
  - Fotos do iPhone em HEIC que o navegador não decodifica: mostrar a mensagem `"Não consegui ler essa foto. Tente tirar de novo ou enviar em JPG."`.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: admin products`.

### Task 10: Admin de banners, depoimentos e loja

**Files:**
- Create: `src/app/admin/(panel)/{banners,depoimentos,loja}/page.tsx`, `src/app/admin/actions/{banners,testimonials,settings}.ts`, `src/components/admin/SortableList.tsx`
- Test: `e2e/admin-content.spec.ts`

**Interfaces:**
- Consumes: `requireAdmin`, `compressImage`, `ImageUploader`.
- Produces:
  - `saveBanner`, `moveBanner(id, dir:'up'|'down')`, `toggleBanner`, `deleteBanner`
  - Funções equivalentes para depoimentos
  - `saveSettings(input: StoreSettings)`, que revalida todo o layout com `revalidatePath('/', 'layout')`

- [ ] **Step 1: teste que falha.**
  - Criar um banner e movê-lo para o primeiro lugar: ele aparece primeiro na home.
  - Salvar o aviso especial com uma data de fim futura: o aviso aparece no rodapé e em "Onde estamos". Mudar para ontem: ele some.
  - Ocultar um depoimento: ele some da home.
- [ ] **Step 2:** FAIL. **Step 3:** implementar. **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: admin banners, testimonials, settings`.

### Task 11: SEO, keep-alive, acessibilidade e deploy

**Files:**
- Create: `src/app/{sitemap,robots}.ts`, `src/components/seo/JsonLd.tsx`, `src/app/api/keepalive/route.ts`, `vercel.json`, `README.md`
- Test: `e2e/seo.spec.ts`, `e2e/a11y.spec.ts` (`@axe-core/playwright`)

**Interfaces:**
- Consumes: as queries da Task 5.
- Produces:
  - `GET /api/keepalive`: exige o header `Authorization: Bearer ${CRON_SECRET}`, faz `select id from store_settings limit 1` e retorna `{ok:true}`. Sem o header, retorna 401.
  - O cron em `vercel.json` roda diariamente: `{"crons":[{"path":"/api/keepalive","schedule":"0 12 * * *"}]}`.

- [ ] **Step 1: testes que falham.**
  - A home tem JSON-LD `@type: "ClothingStore"` com `postalCode "24710-390"`, `telephone "+5521978603899"` e `openingHoursSpecification` de Mo–Sa, 09:00–19:00.
  - A página de produto tem JSON-LD `Product` com `priceCurrency "BRL"`.
  - `/sitemap.xml` lista as 4 páginas e todos os produtos visíveis.
  - `/api/keepalive` sem o header → 401.
  - axe sem violações `serious` ou `critical` em `/`, `/verao`, `/fantasias?tema=halloween`, em um produto e em `/carrinho`.
- [ ] **Step 2:** FAIL. **Step 3:** implementar.
  - Metadados e Open Graph por página e por produto (imagem OG = capa do produto).
  - README em pt-BR: como acessar o admin, como cadastrar um produto e a lista de `TODO(cliente)`.
- [ ] **Step 4:** PASS. Rodar também `npm run build`, que deve terminar sem erros.
- [ ] **Step 5: deploy.**
  - Criar o projeto na Vercel ligado ao repositório (plano Hobby), com as env vars `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `CRON_SECRET`.
  - Confirmar que o deploy está `READY`.
  - Rodar `e2e/smoke.spec.ts` contra a URL de produção.
- [ ] **Step 6:** commit `feat: seo, keepalive, deploy`.
