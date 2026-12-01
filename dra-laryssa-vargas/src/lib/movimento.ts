import { useSyncExternalStore } from 'react'

const consulta = '(prefers-reduced-motion: reduce)'

function assinar(aviso: () => void) {
  const mq = window.matchMedia(consulta)
  mq.addEventListener('change', aviso)
  return () => mq.removeEventListener('change', aviso)
}

/**
 * "Reduzir movimento" do sistema, compatível com o HTML pré-renderizado:
 * durante a hidratação vale `false` (igual ao servidor) e logo em seguida
 * passa ao valor real do aparelho.
 */
export function useMovimentoReduzido() {
  return useSyncExternalStore(
    assinar,
    () => window.matchMedia(consulta).matches,
    () => false,
  )
}
