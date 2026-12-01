import { Suspense, lazy, type ComponentType } from 'react'

/** Espera o bloco da seção chegar perto da tela (ou resolve na hora, se não houver HTML pronto). */
function quandoPerto(nome: string) {
  return new Promise<void>((resolve) => {
    if (typeof document === 'undefined') return resolve()
    const el = document.querySelector(`[data-secao="${nome}"]`)
    if (!el || !el.hasChildNodes() || !('IntersectionObserver' in window)) return resolve()
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect()
          resolve()
        }
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(el)
  })
}

/**
 * Seção carregada sob demanda. No build, o HTML é gerado completo; no navegador,
 * o React mantém esse HTML na tela e só "liga" a seção quando ela se aproxima,
 * evitando travar o celular ao abrir a página.
 */
export function secaoSobDemanda(nome: string, carregar: () => Promise<{ default: ComponentType }>) {
  const Preguicoso = lazy(() => quandoPerto(nome).then(carregar))
  function Secao() {
    return (
      <div data-secao={nome}>
        <Suspense fallback={null}>
          <Preguicoso />
        </Suspense>
      </div>
    )
  }
  Secao.displayName = `Secao(${nome})`
  return Secao
}
