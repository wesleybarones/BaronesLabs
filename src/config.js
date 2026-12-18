/* ═══════════════════════════════════════════
   BARONES LABS · CONFIGURAÇÃO DO SITE
   Edite aqui: número, links e projetos.
   ═══════════════════════════════════════════ */

// Número do WhatsApp no formato internacional, só dígitos (ex.: 5521999998888).
// TROCAR: substitua [SEU_NUMERO] pelo seu DDD + número.
// Endereço definitivo do site (usado em canonical, Open Graph, sitemap e dados estruturados).
export const SITE_URL = 'https://baroneslabs.com.br'
export const OG_IMAGE = `${SITE_URL}/og-baroneslabs-v3-1200x630.jpg`

export const WHATSAPP_NUMBER = '5521990296352'
export const WHATSAPP_DISPLAY = '+55 21 99029-6352'

export const INSTAGRAM_HANDLE = 'wesleybarones'
export const INSTAGRAM_URL = `https://instagram.com/${INSTAGRAM_HANDLE}`

// Foto do Wesley (src/assets/wesley.webp).
// Enquanto estiver vazio, aparece o placeholder estilizado.
import wesleyPhoto from './assets/wesley.webp'
export const ABOUT_PHOTO = wesleyPhoto

/*
  Avaliações reais do Perfil da Empresa no Google (copiadas do Google, sem edição).
  Para adicionar outra: copie nome, data e texto exatamente como estão no Google.
  Só entram avaliações com comentário (as só de estrelas ficam de fora).
*/
export const GOOGLE_REVIEWS_URL = 'https://www.google.com/maps?cid=14365799348690095596'
export const GOOGLE_RATING = { score: '5,0', count: 16 }
export const REVIEWS = [
  {
    name: 'Iury Ferreira',
    business: 'Papel de Parede RJ',
    stars: 5,
    when: 'nov. 2026',
    text: 'Amei o meu site, sou um dos donos da microempresa Papel de parede rj e precisava muito de um site com a minha cara e a Baroneslabs me deu isso!!! Muito top o trabalho realizado, meu site ficou dinâmico, interativa, fácil de mexer, fácil do público entender o que eu queria explicar, não ficou pesado, muito pelo contrário  ficou muito suave de mexer, muito Boom !!!\nEstou super satisfeito mesmo!!!\nEu recomendo fácil!!!!\nA atenção dada pra fazer o site do seu jeito é surreal, excelente profissional!!!!',
  },
  {
    name: 'Laryssa Vargas',
    stars: 5,
    when: 'dez. 2026',
    text: "Quero agradecer ao Wesley pelo excelente trabalho na criação do meu site! Ficou simplesmente maravilhoso, muito profissional, moderno e exatamente como eu queria. Dá para perceber o cuidado e a dedicação em cada detalhe.\n\nAlém de entregar um resultado incrível, o Wesley foi extremamente atencioso, paciente, prestativo e sempre muito solícito durante todo o processo. É muito bom encontrar profissionais que trabalham com tanto comprometimento e carinho pelo que fazem.\n\nSuper recomendo seu trabalho! Muito obrigada, Wesley! ❤️",
  },
  {
    name: 'Brenda Elis',
    stars: 5,
    when: 'nov. 2026',
    text: 'Excelente profissional! O Wesley realiza um trabalho impecável, com muita dedicação, competência e compromisso. É nítido o cuidado e a qualidade em cada detalhe. Além de ser atencioso, demonstra muito profissionalismo e respeito pelos clientes. Recomendo de olhos fechados! Sucesso sempre, Wesley!',
  },
  {
    name: 'Caio Lopes',
    stars: 5,
    when: 'dez. 2026',
    text: 'Excelente experiência! Desde o primeiro contato, demonstraram profissionalismo, atenção e comprometimento. O trabalho ficou excelente, superando minhas expectativas. Atendimento de qualidade, comunicação clara e muita competência em todas as etapas. Recomendo com certeza!',
  },
  {
    name: 'Joaopedro',
    stars: 5,
    when: 'dez. 2026',
    text: 'Experiência excelente, muito rápido! Do primeiro contato até o site pronto foram 2 dias só. E ficou muito bom, está de parabéns! Obrigado Wesley!',
  },
  {
    name: 'Nutri Felipe Azeredo Sodré',
    stars: 5,
    when: 'dez. 2026',
    text: 'Excelente!!! Fez o site no tempo combinado e com qualidade maior do que eu esperava. Vale o investimento!',
  },
  {
    name: 'Kaio Martins Soler',
    stars: 5,
    when: 'dez. 2026',
    text: 'Excelente empresa! A BaronesLabs se destaca pelo profissionalismo, comprometimento e atenção aos detalhes. Uma empresa que valoriza a inovação, a qualidade e a satisfação dos clientes. Recomendo a todos que buscam soluções eficientes, atendimento diferenciado e confiança.',
  },
  {
    name: 'Ingrid Lima',
    stars: 5,
    when: 'dez. 2026',
    text: 'Excelente atendimento! Profissionalismo, atenção e qualidade em todo o processo. O resultado ficou ótimo e superou minhas expectativas. Recomendo!',
  },
  {
    name: 'Rafael Azeredo Cardoso',
    stars: 5,
    when: 'nov. 2026',
    text: 'Saiu melhor que a encomenda, excelente resultado. Estou super satisfeito e meu negócio agradece, ficou incrível. Obg ❤️',
  },
  {
    name: 'Adriano De Cesar Maciel',
    stars: 5,
    when: 'nov. 2026',
    text: 'Muito top , trabalho impecável,  ficou melhor do que eu imaginava.  Pode fechar sem medo .',
  },
  {
    name: 'Isabelle Senna',
    stars: 5,
    when: 'nov. 2026',
    text: 'Que empresa de respeito! Desde o primeiro contato senti segurança. Profissional muito atencioso, competente e entregou muito mais do que eu esperava em apenas 48 horas. Recomendo de olhos fechados.',
  },
  {
    name: 'Darleide Ferreira',
    stars: 5,
    when: 'nov. 2026',
    text: 'Empresa de confiança, trabalho muito bom',
  },
  {
    name: 'Bruno Henrique Almeida Brandão',
    stars: 5,
    when: 'nov. 2026',
    text: 'Muito bom',
  },
]

/*
  PORTFÓLIO
  Para adicionar um projeto, copie um objeto e preencha:
  - id: identificador único (usado nas traduções do segmento em src/i18n/translations.js → portfolio.segments)
  - name: nome exibido
  - url: link do site no ar (vazio = botão desativado)
  - desktop / mobile: prints em src/assets/portfolio (proporção 16:10 e 9:19.5), importados acima. Vazio = placeholder "PREVIEW".
  - accent: cor de destaque do placeholder
*/
import lizanoDesktop from './assets/portfolio/lizano-desktop.webp'
import lizanoMobile from './assets/portfolio/lizano-mobile.webp'
import papelDesktop from './assets/portfolio/papeldeparederj-desktop.webp'
import papelMobile from './assets/portfolio/papeldeparederj-mobile.webp'
import laryssaDesktop from './assets/portfolio/dralaryssavargas-desktop.webp'
import laryssaMobile from './assets/portfolio/dralaryssavargas-mobile.webp'

export const PROJECTS = [
  {
    id: 'lizano',
    name: 'Lizano',
    url: 'https://www.lizano.com.br',
    desktop: lizanoDesktop,
    mobile: lizanoMobile,
    accent: '#E8C9A0',
  },
  {
    id: 'dralaryssavargas',
    name: 'Dra. Laryssa Vargas',
    url: 'https://dralaryssavargas.com.br',
    desktop: laryssaDesktop,
    mobile: laryssaMobile,
    accent: '#C9A46A',
  },
  {
    id: 'papeldeparederj',
    name: 'Papel de Parede RJ',
    url: 'https://www.papeldeparederj.com.br',
    desktop: papelDesktop,
    mobile: papelMobile,
    accent: '#D9B26A',
  },
]

export function waLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
