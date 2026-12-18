// Dados do site. Para mudar preço, endereço ou WhatsApp, edite só este arquivo.
window.SR = {
  ADDRESS: 'Av. Olegário Maciel, 75 — Sala 203',
  CITY: 'Barra da Tijuca · Rio de Janeiro',
  DAYS: 'Segunda, Quarta, Sexta e Sábado',
  WHATSAPP: 'https://api.whatsapp.com/send?phone=5521971094507&text=Ol%C3%A1!%20Quero%20agendar%20um%20hor%C3%A1rio.',
  ACADEMY_WHATSAPP: 'https://api.whatsapp.com/send?phone=5521966298323&text=Ol%C3%A1!%20Quero%20saber%20sobre%20a%20masterclass%20Suelen%20Rom%C3%A3o%20Academy.',
  MENU: [
    { id: 'escova', title: 'Escova', items: [
      { name: 'Prancha comum', price: 'R$ 70' },
      { name: 'Prancha mega hair', price: 'R$ 90' },
      { name: 'Triondas / babyliss', price: 'R$ 120' },
      { name: 'Escova comum', price: 'R$ 100 à R$ 170' },
    ] },
    { id: 'coloracao', title: 'Coloração', brands: "Wella · L'Oréal", items: [
      { name: 'Retoque de raiz', price: 'À partir de R$ 240' },
    ], notes: ['Faça retoque de raiz e ganhe 20% OFF em qualquer tratamento.'] },
    { id: 'mega-hair', title: 'Mega Hair', items: [
      { name: 'Manutenção queratina (com equipe)', price: 'À partir de R$ 650' },
      { name: 'Manutenção queratina (com Suelen)', price: 'À partir de R$ 950' },
    ], notes: ['Agende sua avaliação para orçamento de colocação.', 'Trabalhamos com todos os tipos de cabelos.'] },
    { id: 'corte', title: 'Corte', items: [
      { name: 'Corte', price: 'R$ 220' },
      { name: 'Corte pontas', price: 'R$ 190' },
      { name: 'Corte bordado', price: 'R$ 100' },
    ], notes: ['Faça o corte e ganhe a lavagem e secagem.'] },
    { id: 'tratamentos', title: 'Tratamentos', brands: "L'Oréal · Wella · Braé · Redken · Truss · Joico · Kpro", items: [
      { name: 'Nutrição', price: 'R$ 160 à R$ 300' },
      { name: 'Cauterização', price: 'R$ 180 à R$ 400' },
      { name: 'Reconstrução', price: 'À partir de R$ 160' },
      { name: 'Alta frequência', price: 'Adicional de R$ 120' },
    ] },
    { id: 'combo', title: 'Combo Especial', featured: true, items: [
      { name: 'Manutenção ponto / fita (até 5 telas) + Botox', price: '6x R$ 146,70' },
    ] },
    { id: 'cronograma', title: 'Cronograma Capilar', featured: true, items: [
      { name: '4 tratamentos', price: '6x R$ 186,60' },
    ], notes: ['Ganhe 1 brinde exclusivo Truss, Braé ou Kpro.', 'Para mega hair, consultar valores.'] },
    { id: 'alinhamento', title: 'Alinhamento', items: [
      { name: 'Com formol', price: 'À partir de R$ 390' },
      { name: 'Sem formol', price: 'À partir de R$ 360' },
    ] },
    { id: 'unhas', title: 'Unhas', items: [
      { name: 'Spa dos pés', price: 'R$ 90' },
      { name: 'Pé e mão simples', price: 'R$ 75' },
      { name: 'Alongamento de unhas', price: 'À partir de R$ 230' },
    ] },
  ],
};
