# Casa do Inverno: site com catálogo, carrinho e admin (design / prompt mestre)

Data: 2026-12-13
Status: aprovado pelo cliente em 2026-12-13

## 1. Intenção

A Casa do Inverno é uma **barraca de camelô com mais de 30 anos no mesmo ponto**, na
R. Antônio Alves, Alcântara, São Gonçalo (RJ), CEP 24710-390 (Plus Code 5XJW+5W). É a
primeira barraca da rua, ao lado da lanchonete do Chinês. No Google Maps, a loja aparece
como "Casa do Inverno Alcântara", com nota 5,0 em 9 avaliações. Apesar do nome, vende **moda verão** (biquíni, maiô, sunga, saída de
praia, proteção UV), **moda inverno** (segundo as avaliações do Google, gorros, meias,
luvas e acessórios de frio) e **fantasias** de carnaval e Halloween. Grande parte
do catálogo é **infantil** (tamanhos 2 a 12) e os adultos vão de P a G.

Hoje a loja vende pelo Instagram (@casadoinvernoalcantara, perfil novo, cerca de 940
seguidores) e pelo WhatsApp. O site existe para:
- dar uma vitrine organizada por estação, que a cliente navega sozinha;
- deixar a cliente montar um pedido e mandá-lo pronto pelo WhatsApp;
- deixar a dona cadastrar produtos pelo celular, sem depender de ninguém;
- contar a história da barraca e mostrar como chegar.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- 4 páginas de venda: Início, Inverno, Verão e Fantasias (carnaval + Halloween).
- Carrinho que gera um pedido no WhatsApp.
- Painel admin simples, usável no celular.
- Custo zero de operação: Vercel Hobby + Supabase Free.

**Não-objetivos (fora da v1)**
- Pagamento online (Pix automático, Mercado Pago).
- Conta de cliente, login de cliente, histórico de pedidos.
- Pedidos salvos no banco. O pedido vive só no WhatsApp.
- Controle de estoque por quantidade (só disponível / esgotado por tamanho).
- Cálculo de frete. O frete por moto é combinado no WhatsApp.
- Domínio próprio (fica para depois; a v1 roda em `*.vercel.app`).

**Anti-objetivos (seria um fracasso mesmo funcionando)**
- Um admin que a dona não consiga usar sozinha pelo celular.
- Um site com cara de template genérico, ou que brigue com a logo.
- Um site lento no celular com 4G fraco. A maioria das clientes vem do Instagram, no celular.

## 3. Restrições
- **Gratuito.** Vercel Hobby e Supabase Free.
  - A Vercel Hobby é, pelas regras, para uso não comercial. O cliente conhece esse risco
    e escolheu a Vercel mesmo assim.
  - O Supabase Free pausa o projeto após 7 dias sem requisições. Mitigação: um cron diário
    da Vercel (permitido no Hobby) faz uma consulta leve ao banco.
  - O Supabase Free tem 1 GB de storage. As fotos são comprimidas no navegador antes do
    upload (WebP, lado maior ≤ 1600 px, cerca de 200 KB).
- **Repositório novo**, separado do BaronesLabs.
- **Mobile-first.**
- Idioma: português do Brasil. Moeda: R$.

## 4. Abordagens consideradas
| | Abordagem | Prós | Contras |
|---|---|---|---|
| **A (escolhida)** | Next.js + Supabase (banco, auth, storage) na Vercel | Admin de verdade com login e upload de fotos; tudo grátis | Duas contas para manter; risco das regras de uso do Hobby |
| B | Next.js só com serviços da Vercel (Postgres, Blob) | Um só fornecedor | Login do admin feito do zero; cota grátis menor |
| C | Site estático + Google Sheets como admin | Mais simples | Sem tela de admin real; upload de foto ruim; fácil de quebrar |

Também foi oferecida a Cloudflare Pages no lugar da Vercel, porque permite uso comercial
no plano grátis. O cliente preferiu a Vercel.

## 5. Identidade visual (decidida com o cliente)
- **Logo:** floco de neve sobre o telhado de uma casa, "casa do" em minúsculas e
  "INVERNO" em versal espaçada, filetes finos e um losango. O arquivo original tem fundo
  creme; será redesenhada em SVG (grafite e branco, fundo transparente).
- **Base elegante**, seguindo a logo:
  - fundo creme `#F2EEE7`;
  - texto e traços em grafite `#2B2826`;
  - títulos em serifa clássica (ex.: Cormorant Garamond ou similar, em versal espaçada);
  - corpo em sans legível (ex.: Inter);
  - filetes finos e o losango como ornamento.
- **Uma cor de destaque por página.** Ela aparece em botões, chips de filtro, faixas e
  hovers; a base não muda.
  - Início: grafite (neutro)
  - Inverno: azul-gelo
  - Verão: coral / turquesa
  - Fantasias: roxo e dourado (carnaval) e laranja-abóbora quando o filtro Halloween estiver ativo
- As fotos dos produtos trazem a cor. O layout é limpo, com bastante respiro.
- **Tom do texto:** próximo e caloroso, de quem atende na barraca, mas bem escrito. Dá para
  brincar com o nome ("o nome é inverno, mas aqui o verão é o ano todo").

## 6. Páginas

### 6.1 Início `/`
1. **Header fixo:** logo, menu (Início, Inverno, Verão, Fantasias), ícone do carrinho com
   contador. No mobile, o menu vira hambúrguer.
2. **Hero com banners deslizando:** carrossel automático (cerca de 5 s, pausa no toque e no
   hover, setas e bolinhas, arrastar no celular). Os banners são gerenciados no admin:
   imagem, título opcional, subtítulo, texto do botão e link (para uma página ou um
   produto). Sem banners cadastrados, mostra um banner padrão da marca.
3. **Sobre a barraca:** a história de mais de 30 anos no mesmo ponto, com foto da barraca.
   *Provisório:* texto genérico e foto ilustrativa, marcados com `TODO` até o cliente mandar
   a história real (fundador, ano, lembrança marcante) e as fotos.
4. **Destaques:** grade com os produtos marcados como "destaque" no admin (até 8), com
   atalhos para as 3 categorias.
5. **Depoimentos:** 2 ou 3 avaliações reais do Google, só com o primeiro nome de quem
   escreveu, mais o selo "5,0 no Google". São editáveis no admin. Seed inicial:
   - Evellyn: "Atendimento excelente! Produtos de qualidade! Compro com eles há anos!"
   - William: "Melhor lugar para comprar toucas, meias, luvas e acessórios de frio. E ainda tem fantasias!"
   - Joyce: "O melhor lugar para comprar acessórios de inverno! Qualidade, atendimento e preço justo!"

   (Os textos acima foram traduzidos de volta a partir da versão em inglês do Google. O
   builder deve conferir o original em português no Google Maps antes de publicar.)
6. **Contato e endereço:**
   - endereço por escrito e a referência "primeira barraca da rua, ao lado da lanchonete do Chinês";
   - horário vindo do admin (normal: seg. a sáb., 9h às 19h; aviso especial: dezembro, 8h às 20h);
   - mapa do Google Maps incorporado pela busca "Casa do Inverno Alcântara, R. Antônio Alves,
     São Gonçalo - RJ, 24710-390" (embed sem chave de API), mais o botão "Como chegar" com o
     link do cliente (`https://maps.app.goo.gl/RpJtyqahYvySQNmS7`);
   - selo "5,0 no Google", com link para as avaliações;
   - botões de WhatsApp e Instagram.
7. **Rodapé:** logo, menu, horário, redes, "Feito por Barones Labs" (o builder confirma
   isso com o cliente).
8. **Botão flutuante de WhatsApp** em todas as páginas públicas.

### 6.2 Páginas de categoria: `/inverno`, `/verao`, `/fantasias`
- Faixa de título com a cor da página e uma frase curta.
- **Filtros:** Público (Infantil / Adulto), Tamanho e, só em Fantasias, Tema (Carnaval /
  Halloween). Ordenar por: novidades, menor preço, maior preço.
- Grade de cards: foto, nome, preço (o preço promocional aparece com o antigo riscado), selo
  "Promoção" ou "Esgotado". Esgotado continua visível, mas não pode ser comprado.
- Estado vazio amigável: "Novidades chegando, siga a gente no Instagram".

### 6.3 Produto `/produto/[slug]`
- Galeria de fotos (deslizar no celular), nome, preço, descrição.
- Seleção de **tamanho** (obrigatória quando houver tamanhos; tamanho esgotado aparece
  desabilitado) e **cor** (quando houver).
- Quantidade, botão "Adicionar ao carrinho" e "Dúvida? Chama no WhatsApp", que leva uma
  mensagem já citando o produto.
- "Você também pode gostar": produtos da mesma categoria.

### 6.4 Carrinho (gaveta lateral + página `/carrinho`)
- Itens com foto, nome, tamanho, cor, quantidade (+/−), remover e subtotal.
- O carrinho fica salvo no navegador (localStorage) e sobrevive ao recarregar a página.
- Formulário para finalizar:
  - nome (obrigatório);
  - forma de receber: **Retirar na barraca** ou **Entrega por moto (endereços próximos)**;
  - endereço (obrigatório só para entrega) e observação.
- O botão **"Enviar pedido pelo WhatsApp"** abre `wa.me/5521978603899` com uma mensagem
  formatada, por exemplo:

  ```
  Olá, Casa do Inverno! Quero fazer um pedido:

  • 1x Biquíni Tomara que Caia: Tam. M, Cor Vermelho: R$ 59,90
  • 2x Sunga Infantil: Tam. 6: R$ 70,00

  Total dos produtos: R$ 129,90
  Receber: Entrega por moto (frete a combinar)
  Endereço: ...
  Nome: ...
  Obs.: ...
  ```
- Depois de enviar, o site pergunta "Pedido enviado? Limpar carrinho".

### 6.5 Admin `/admin`
- Login com e-mail e senha (Supabase Auth). **Não há cadastro público.** Os usuários admin
  são criados pelo builder no painel do Supabase.
- Interface pensada para o celular: botões grandes, poucos campos por tela, tudo em português.
- **Produtos:** lista com busca e filtro por categoria; criar, editar, duplicar, ocultar e excluir.
  - Campos: nome, descrição, categoria (Inverno / Verão / Fantasias), tema (Carnaval /
    Halloween, só para Fantasias), público (Infantil / Adulto), preço, preço promocional
    (opcional), tamanhos (chips rápidos: 2, 4, 6, 8, 10, 12, 14, PP, P, M, G, GG, Único),
    disponível/esgotado por tamanho, cores (texto livre), fotos (várias, tiradas direto da
    câmera, reordenáveis, a primeira é a capa), destaque na home (sim/não), visível (sim/não).
  - O slug é gerado a partir do nome.
- **Banners:** criar, ordenar, ativar/desativar, com imagem, textos e link.
- **Depoimentos:** criar, editar, ordenar e ocultar (nome, texto, nota).
- **Informações da loja:** WhatsApp, endereço, referência, horário normal, aviso de
  horário especial (com data de fim opcional, para sumir sozinho), Instagram, texto do "Sobre".

## 7. Dados (Supabase)
- `products`: id, slug, name, description, category (`inverno|verao|fantasias`), theme
  (`carnaval|halloween|null`), audience (`infantil|adulto`), price, promo_price, sizes (jsonb:
  `[{label, available}]`), colors (text[]), images (text[], caminhos no storage, a ordem
  importa), featured, visible, created_at, updated_at.
- `banners`: id, image, title, subtitle, cta_label, cta_href, position, active.
- `store_settings`: linha única com whatsapp, address, reference, hours, special_hours_text,
  special_hours_until, instagram, about_text.
- `testimonials`: id, name, text, rating, position, active.
- `admins`: user_id (referência a auth.users).
- **RLS:**
  - o público lê produtos visíveis, banners ativos e as configurações;
  - escrita só para usuários que estão em `admins`;
  - o bucket de storage `product-images` tem leitura pública e escrita só para admins.
- **Seed:** produtos de exemplo baseados nos posts do Instagram (biquíni shortinho, biquíni
  tomara que caia com cortininha, maiô com zíper, biquíni + cauda de sereia infantil, sunga
  + blusa UV, sunga infantil, fantasias Homem-Aranha e Moana, luva longa), com fotos
  provisórias e marcados para substituição.

## 8. Decisões técnicas (escolhas do builder, comunicadas ao cliente)
- Next.js (App Router) + TypeScript + Tailwind CSS.
- Páginas públicas com renderização no servidor e revalidação (ISR), invalidada quando o admin salva.
- `next/image` para otimizar as imagens.
- Carrinho em estado do cliente, persistido em localStorage.
- Compressão de imagem no navegador antes do upload.
- SEO:
  - metadados e Open Graph por página e por produto;
  - JSON-LD `LocalBusiness` (com endereço e horário) e `Product`;
  - sitemap e robots.
- Acessibilidade: contraste AA (atenção à cor de destaque sobre o creme), carrossel
  pausável e navegável por teclado, `alt` nas fotos (campo opcional no admin, com o nome do
  produto como padrão).
- Cron diário da Vercel para manter o Supabase ativo.

## 9. Fica a cargo do builder
- Biblioteca do carrossel, componentes de UI e estrutura de pastas.
- Tons exatos das cores de destaque (desde que harmonizem com creme e grafite e passem em AA).
- Fontes exatas, dentro de "serifa clássica + sans legível".
- Microcopy e textos provisórios.

## 10. Pendências do cliente (não bloqueiam a construção)
- História real da barraca (fundador, ano, lembranças) e fotos da barraca.
- Fotos reais dos produtos (o admin vai cadastrar).
- E-mail(s) de quem vai acessar o admin.
- Prazo (o carnaval de 2027 é no começo de fevereiro).
- Domínio próprio (futuro).
- Logo em arquivo original, se existir.
