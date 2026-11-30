/**
 * Dados centrais do site. Altere aqui nome, contatos, endereço e fotos.
 * Regras: sem horário de funcionamento, sem preços, sem promoções.
 */

const WHATSAPP_NUMERO = '5521981834533'
const MENSAGEM_PADRAO = 'Olá, Dra. Laryssa! Vim pelo site e gostaria de agendar uma avaliação.'

export function whatsappLink(mensagem: string = MENSAGEM_PADRAO) {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`
}

export function whatsappProcedimento(procedimento: string) {
  return whatsappLink(
    `Olá, Dra. Laryssa! Vim pelo site e gostaria de saber mais sobre ${procedimento}.`,
  )
}

const enderecoCompleto =
  'Rua Yolanda Saad Abuzaid, Galeria Top Center 105, sala 409, Alcântara, São Gonçalo - RJ'

export const site = {
  nome: 'Dra. Laryssa Vargas',
  titulo: 'Cirurgiã-dentista · Especialista em Harmonização Orofacial',
  especialidade: 'Harmonização Orofacial',
  cro: 'CRO-RJ 44790',
  formacao: 'Odontologia pela Universidade Salgado de Oliveira',
  endereco: {
    rua: 'Rua Yolanda Saad Abuzaid',
    complemento: 'Galeria Top Center 105, sala 409',
    bairro: 'Alcântara',
    cidade: 'São Gonçalo',
    uf: 'RJ',
    completo: enderecoCompleto,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enderecoCompleto)}`,
    tambemAtende: 'Itaboraí',
  },
  whatsapp: {
    exibicao: '(21) 98183-4533',
    numero: WHATSAPP_NUMERO,
    link: whatsappLink(),
  },
  instagram: {
    usuario: '@dra.laryssavargas',
    link: 'https://instagram.com/dra.laryssavargas',
  },
  avisoEtico:
    'Procedimentos realizados mediante avaliação individual. Resultados variam de pessoa para pessoa.',
} as const

export const logos = {
  claro: '/logo/logo-claro.png', // sobre fundos claros
  escuro: '/logo/logo-escuro.png', // sobre petróleo
  monoClaro: '/logo/mono-claro.png',
  monoEscuro: '/logo/mono-escuro.png',
} as const

/**
 * Fotos em /public/fotos. Se um arquivo não existir, o componente
 * SafeImage mostra um placeholder neutro (ou esconde o item da galeria).
 * Renomeie aqui caso os nomes dos arquivos 02 a 10 sejam diferentes.
 */
export const fotos = {
  retrato: {
    src: '/fotos/dra-01-retrato.jpg',
    alt: 'Retrato da Dra. Laryssa Vargas, cirurgiã-dentista, de cabelos longos e blusa branca',
  },
  labios: {
    src: '/fotos/dra-02-labios.jpg',
    alt: 'Close de lábios com preenchimento de aspecto natural',
  },
  botox: {
    src: '/fotos/dra-03-botox.jpg',
    alt: 'Dra. Laryssa aplicando toxina botulínica na testa de uma paciente',
  },
  fullFace: {
    src: '/fotos/dra-04-full-face.jpg',
    alt: 'Dra. Laryssa aplicando o procedimento em uma paciente com marcações de planejamento no rosto',
  },
  bioestimulador: {
    src: '/fotos/dra-05-bioestimulador.jpg',
    alt: 'Dra. Laryssa realizando procedimento na região da bochecha de uma paciente',
  },
  sorrisoGengival: {
    src: '/fotos/dra-06-sorriso.jpg',
    alt: 'Close de um sorriso harmonioso',
  },
  marcacao: {
    src: '/fotos/dra-11-marcacao-em-pe.jpg',
    alt: 'Dra. Laryssa, de máscara e luvas, fazendo a marcação facial em uma paciente antes do procedimento',
  },
  procedimento: {
    src: '/fotos/dra-12-procedimento.jpg',
    alt: 'Dra. Laryssa concentrada durante a aplicação de um procedimento nos lábios',
  },
  galeria: [
    { src: '/fotos/dra-07-consultorio.jpg', alt: 'Ambiente do consultório em Alcântara, São Gonçalo' },
    { src: '/fotos/dra-08-avaliacao.jpg', alt: 'Dra. Laryssa conversando com a paciente durante a avaliação' },
    { src: '/fotos/dra-09-planejamento.jpg', alt: 'Planejamento facial com marcações delicadas' },
    { src: '/fotos/dra-10-detalhe.jpg', alt: 'Detalhe das mãos da Dra. Laryssa com luvas, preparando o atendimento' },
  ],
} as const

export const navLinks = [
  { href: '#sobre', label: 'Sobre' },
  { href: '#procedimentos', label: 'Procedimentos' },
  { href: '#antes-e-depois', label: 'Antes e depois' },
  { href: '#faq', label: 'FAQ' },
  { href: '#localizacao', label: 'Localização' },
] as const
