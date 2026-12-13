-- Casa do Inverno: dados iniciais. Preços marcados TODO(cliente) são provisórios.
insert into public.store_settings (id, whatsapp, address, reference, hours, special_hours_text, special_hours_until, instagram, about_text)
values (1, '5521978603899', 'R. Antônio Alves, Alcântara, São Gonçalo - RJ, 24710-390',
  'Primeira barraca da rua, ao lado da lanchonete do Chinês',
  'Segunda a sábado, das 9h às 19h',
  'Dezembro: horário especial, das 8h às 20h', '2026-12-31',
  'https://www.instagram.com/casadoinvernoalcantara',
  -- TODO(cliente): substituir pela história real (fundador, ano, lembranças).
  'Há mais de 30 anos no mesmo ponto da Rua Antônio Alves, a Casa do Inverno é a primeira barraca da rua, ao lado da lanchonete do Chinês. Começou vendendo roupas de frio — daí o nome — e foi crescendo com Alcântara: hoje tem biquíni, maiô, sunga, saída de praia, acessórios de inverno e as fantasias que fazem o Carnaval e o Halloween da criançada. Muitas clientes compram com a gente há anos, e é esse atendimento de perto que a gente leva para o site.')
on conflict (id) do nothing;

insert into public.products (slug, name, description, category, theme, audience, price, promo_price, sizes, colors, images, featured, visible) values
('biquini-cortininha-liso', 'Biquíni Cortininha Liso', 'Clássico de cortininha com amarração, para renovar a marquinha. Várias cores. TODO(cliente): conferir preço.', 'verao', null, 'adulto', 49.90, null,
 '[{"label":"P","available":true},{"label":"M","available":true},{"label":"G","available":true}]', '{Vermelho,Verde,Marrom,Azul}',
 '{/seed/biquini-cortininha-2.webp,/seed/biquini-cortininha-3.webp,/seed/biquini-cortininha-5.webp,/seed/biquini-cortininha-6.webp,/seed/biquini-cortininha-8.webp}', true, true),
('biquini-tomara-que-caia-cortininha', 'Biquíni Tomara que Caia com Cortininha', 'Top tomara que caia com calcinha de cortininha e amarração lateral. Várias cores disponíveis. TODO(cliente): conferir preço.', 'verao', null, 'adulto', 59.90, null,
 '[{"label":"P","available":true},{"label":"M","available":true},{"label":"G","available":true}]', '{Terracota,Preto,Vermelho}',
 '{/seed/biquini-tomara-que-caia.webp}', true, true),
('biquini-shortinho-infantil', 'Biquíni Shortinho Infantil', 'Top com shortinho de amarrar. Temos outras estampas. TODO(cliente): conferir preço.', 'verao', null, 'infantil', 49.90, null,
 '[{"label":"2","available":true},{"label":"4","available":true},{"label":"6","available":true},{"label":"8","available":true},{"label":"10","available":true}]', '{}',
 '{/seed/biquini-shortinho.webp}', false, true),
('maio-com-ziper-infantil', 'Maiô com Zíper Infantil', 'O maiô com zíper que é sucesso: manga longa, fácil de vestir e com proteção. Ajustado na grade de 2 a 12.', 'verao', null, 'infantil', 60.00, null,
 '[{"label":"2","available":true},{"label":"4","available":true},{"label":"6","available":true},{"label":"8","available":true},{"label":"10","available":true},{"label":"12","available":true}]', '{}',
 '{/seed/maio-ziper-infantil.webp}', true, true),
('biquini-cauda-de-sereia', 'Biquíni + Cauda de Sereia', 'Conjunto de biquíni com cauda de sereia. A diversão da praia e da piscina. TODO(cliente): conferir preço.', 'verao', null, 'infantil', 89.90, null,
 '[{"label":"2","available":true},{"label":"4","available":true},{"label":"6","available":true},{"label":"8","available":true},{"label":"10","available":false}]', '{Rosa,Lilás}',
 '{/seed/cauda-sereia-1.webp,/seed/cauda-sereia-2.webp,/seed/cauda-sereia-3.webp}', true, true),
('sunga-blusa-protecao-uv', 'Sunga + Blusa Proteção UV', 'Conjunto de sunga com blusa de proteção UV, estampa de herói. TODO(cliente): conferir preço.', 'verao', null, 'infantil', 69.90, 59.90,
 '[{"label":"2","available":true},{"label":"4","available":true},{"label":"6","available":true},{"label":"8","available":true},{"label":"10","available":true}]', '{}',
 '{/seed/sunga-blusa-uv.webp}', false, true),
('sunga-infantil', 'Sunga Infantil', 'Sunga infantil estampada. O verão vem aí!', 'verao', null, 'infantil', 29.99, null,
 '[{"label":"2","available":true},{"label":"4","available":true},{"label":"6","available":true},{"label":"8","available":true},{"label":"10","available":true},{"label":"12","available":true}]', '{}',
 '{/seed/sunga-infantil.webp}', false, true),
('fantasia-homem-aranha', 'Fantasia Homem-Aranha Completa', 'Fantasia completa com máscara. TODO(cliente): conferir preço e tamanhos.', 'fantasias', 'carnaval', 'infantil', 89.90, null,
 '[{"label":"2","available":true},{"label":"4","available":true},{"label":"6","available":true},{"label":"8","available":true}]', '{}',
 '{/seed/fantasia-homem-aranha.webp}', true, true),
('fantasia-moana-completa', 'Fantasia Moana Completa', 'Top + colar + faixa + saia: completa! TODO(cliente): conferir preço e tamanhos.', 'fantasias', 'carnaval', 'infantil', 99.90, null,
 '[{"label":"2","available":true},{"label":"4","available":true},{"label":"6","available":true},{"label":"8","available":true}]', '{}',
 '{/seed/fantasia-moana-1.webp,/seed/fantasia-moana-2.webp}', true, true),
('luva-longa', 'Luva Longa', 'Luva longa de cetim para completar a fantasia. TODO(cliente): conferir preço.', 'fantasias', 'carnaval', 'adulto', 19.90, null,
 '[]', '{Preto,Branco,Vermelho}', '{/seed/luva-longa.webp}', false, true),
('fantasia-bruxinha', 'Fantasia de Bruxinha', 'TODO(cliente): produto de exemplo para a seção Halloween — trocar pelo real.', 'fantasias', 'halloween', 'infantil', 79.90, null,
 '[{"label":"4","available":true},{"label":"6","available":true},{"label":"8","available":true}]', '{}', '{/seed/foto-em-breve.webp}', false, true),
('gorro-de-la', 'Gorro de Lã', 'TODO(cliente): produto de exemplo de inverno — trocar pelo real.', 'inverno', null, 'adulto', 29.90, null,
 '[{"label":"Único","available":true}]', '{Preto,Cinza,Vinho}', '{/seed/foto-em-breve.webp}', false, true),
('luva-de-la-infantil', 'Luva de Lã Infantil', 'TODO(cliente): produto de exemplo de inverno — trocar pelo real.', 'inverno', null, 'infantil', 19.90, null,
 '[{"label":"Único","available":true}]', '{}', '{/seed/foto-em-breve.webp}', false, true),
('produto-oculto-teste', 'Produto Oculto (teste)', 'Usado nos testes: nunca aparece no site.', 'verao', null, 'adulto', 10.00, null,
 '[]', '{}', '{/seed/foto-em-breve.webp}', false, false);

insert into public.banners (image, title, subtitle, cta_label, cta_href, position) values
('/seed/biquini-cortininha-1.webp', 'O nome é inverno, mas aqui o verão é o ano todo', 'Biquínis, maiôs e sungas do 2 ao G', 'Ver moda verão', '/verao', 0),
('/seed/fantasia-moana-1.webp', 'Carnaval 2027 começa aqui', 'Fantasias completas para a criançada', 'Ver fantasias', '/fantasias', 1),
('/seed/cauda-sereia-3.webp', 'Chegou a cauda de sereia', 'Biquíni + cauda, do 2 ao 8', 'Quero ver', '/produto/biquini-cauda-de-sereia', 2);

-- TODO(cliente): textos traduzidos da versão em inglês do Google; conferir o original.
insert into public.testimonials (name, text, rating, position) values
('Evellyn', 'Atendimento excelente! Produtos de qualidade! Compro com eles há anos! Recomendo muito!', 5, 0),
('William', 'Melhor lugar para comprar toucas, meias, luvas e qualquer acessório de frio. E ainda tem fantasias!', 5, 1),
('Joyce', 'O melhor lugar para comprar acessórios de inverno! Qualidade, atendimento e preço justo!', 5, 2);
