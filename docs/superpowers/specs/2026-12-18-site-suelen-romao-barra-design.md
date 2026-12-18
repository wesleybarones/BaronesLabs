# Site — Studio Suelen Romão Barra

## Intenção
Site de uma página para o salão Studio Suelen Romão, unidade Barra da Tijuca (RJ).
Objetivo principal: levar a visitante a **agendar pelo WhatsApp**. Secundário: mostrar
o menu com preços, a história da Suelen e os resultados.

Inspiração de estrutura e clima: spokeandweal.com (vídeo no topo, títulos serifados com
itálico, seções escuras alternando com claras, serviços em lista numerada, bloco final
"Agende"). Estrutura e ritmo inspirados, não copiados; identidade visual é a da Suelen.

## Conteúdo (fontes: PDF "Beauty Menu", @suelenromaobarra, @suelenromao_)
- Especialidades: Mega hair, mechas, colorimetria, corte, tratamentos, unhas.
- Atendimento: seg, qua, sex e sáb.
- Endereço: Av. Olegário Maciel, 75, sala 203 — Barra da Tijuca, RJ.
  **A confirmar** (a localização do Instagram diz nº 175).
- WhatsApp: (21) 97109-4507 → https://api.whatsapp.com/send?phone=5521971094507
- História: começou na Rocinha; hoje também na Barra. "Da favela para o mundo".
- Menu completo do PDF, com preços, observações e combos.

## Seções
1. **Topo** — vídeo de fundo mudo em loop (clipes 14s da cliente de corset vinho),
   título serifado, tags (Mega hair · Mechas · Corte), botões "Agendar pelo WhatsApp" e "Ver o menu".
2. **Faixa rolando** — Mega hair ✦ Mechas ✦ Colorimetria ✦ Corte ✦ Tratamentos ✦ Unhas.
3. **Missão/intro** — frase grande + parágrafo curto sobre o espaço intimista.
4. **Sobre a Suelen** — foto redonda, texto da trajetória, vídeo da entrevista "Da favela para o mundo" (com play e som).
5. **Menu** — categorias numeradas (01 Escova … 09 Unhas) que abrem e mostram itens e preços; combos em destaque.
6. **Resultados** — faixa de vídeos verticais (mudos, tocando ao entrar na tela; ao tocar abrem com som) + galeria de fotos.
7. **Instagram** — chamada para os dois perfis.
8. **Agende** — endereço, dias, mapa, vídeo "como chegar", botão WhatsApp.
9. **Rodapé**.

## Visual
- Escuro quase preto alternando com bege claro do PDF (#F4ECE3), detalhes em cobre (#B87346 / gradiente do PDF).
- Títulos serifados com trechos em itálico; corpo em sans-serif limpa. Botões em pílula.
- Em português, prioridade para celular.

## Técnica (decisão do builder)
- HTML/CSS/JS puro, sem framework, na pasta `suelen-romao/` deste repositório.
- Fotos convertidas para WebP; vídeos recomprimidos para web (fundo ≤ ~2 MB, sem áudio; demais 720p).
- Pronto para publicar na Vercel (publicação só quando pedido).

## Fora do escopo
- Agendamento online próprio, área de cliente, blog.
- Fotos pessoais/de família da Suelen.

## Pendências para o cliente
- Confirmar número do endereço (75 sala 203 vs 175).
- Confirmar autorização de uso das fotos de clientes.
- Horário de funcionamento (só temos os dias).
