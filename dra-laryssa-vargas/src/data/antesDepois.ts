/**
 * Casos de antes e depois. Use apenas fotos reais, com autorização assinada
 * da paciente, mesmo ângulo, luz e enquadramento.
 * Se o array ficar vazio, a seção é escondida automaticamente.
 */
export type CasoAntesDepois = {
  id: string
  procedimento: string
  antes: string
  depois: string
  alt: string
}

export const antesDepois: CasoAntesDepois[] = [
  {
    id: 'caso-1',
    procedimento: 'Preenchimento labial',
    antes: '/antes-depois/placeholder-antes.svg',
    depois: '/antes-depois/placeholder-depois.svg',
    alt: 'Espaço reservado para foto de antes e depois de preenchimento labial',
  },
  {
    id: 'caso-2',
    procedimento: 'Toxina botulínica',
    antes: '/antes-depois/placeholder-antes.svg',
    depois: '/antes-depois/placeholder-depois.svg',
    alt: 'Espaço reservado para foto de antes e depois de toxina botulínica',
  },
  {
    id: 'caso-3',
    procedimento: 'Full face',
    antes: '/antes-depois/placeholder-antes.svg',
    depois: '/antes-depois/placeholder-depois.svg',
    alt: 'Espaço reservado para foto de antes e depois de harmonização full face',
  },
]
