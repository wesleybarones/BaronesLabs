/**
 * Casos de antes e depois. Use apenas fotos reais, com autorização assinada
 * da paciente, mesmo ângulo, luz e enquadramento.
 * As imagens de cada par foram recortadas e alinhadas (800 x 800 px).
 * Se o array ficar vazio, a seção é escondida automaticamente.
 */
export type CasoAntesDepois = {
  id: string
  procedimento: string
  antes: string
  depois: string
  alt: string
}

const img = (nome: string) => ({
  antes: `/antes-depois/${nome}-antes.jpg`,
  depois: `/antes-depois/${nome}-depois.jpg`,
})

export const antesDepois: CasoAntesDepois[] = [
  {
    id: 'labios-frontal',
    procedimento: 'Preenchimento labial',
    ...img('labios-frontal'),
    alt: 'Lábios vistos de frente, antes e depois do preenchimento labial',
  },
  {
    id: 'glabela',
    procedimento: 'Toxina botulínica · entre as sobrancelhas',
    ...img('glabela'),
    alt: 'Testa e região entre as sobrancelhas franzidas, antes e depois da toxina botulínica',
  },
  {
    id: 'labios-sorriso',
    procedimento: 'Toxina botulínica · sorriso gengival',
    ...img('labios-sorriso'),
    alt: 'Sorriso visto de frente, antes e depois da toxina botulínica para sorriso gengival',
  },
  {
    id: 'labios-perfil',
    procedimento: 'Preenchimento labial · perfil',
    ...img('labios-perfil-v2'),
    alt: 'Rosto de perfil, antes e depois do preenchimento labial',
  },
  {
    id: 'pes-galinha',
    procedimento: 'Toxina botulínica · pés de galinha',
    ...img('pes-galinha'),
    alt: 'Canto do olho sorrindo, antes e depois da toxina botulínica nos pés de galinha',
  },
  {
    id: 'masculino',
    procedimento: 'Toxina botulínica · região dos olhos',
    ...img('masculino'),
    alt: 'Paciente masculino sorrindo, antes e depois da toxina botulínica na região dos olhos',
  },
]
