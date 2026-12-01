import { useEffect, useState } from 'react'

/**
 * Estado da abertura animada. A decisão de mostrar a abertura é tomada por um
 * script curto no <head> (antes de qualquer pintura), que coloca a classe
 * `intro` no <html>. Ao terminar, a classe sai e o evento `intro:fim` é disparado.
 */
export const introAtiva = () => typeof document !== 'undefined' && document.documentElement.classList.contains('intro')

export function encerrarIntro() {
  document.documentElement.classList.remove('intro')
  window.dispatchEvent(new Event('intro:fim'))
  // se a pessoa chegou por um link com âncora (ex.: #localizacao), vai até ela
  const alvo = location.hash && document.querySelector(decodeURIComponent(location.hash))
  if (alvo) alvo.scrollIntoView()
}

/** true quando a abertura já terminou (ou não houve abertura). */
export function useIntroConcluida() {
  // começa em false no servidor e no navegador (hidratação idêntica)
  const [pronto, setPronto] = useState(false)
  useEffect(() => {
    const fim = () => setPronto(true)
    if (!introAtiva()) return fim()
    window.addEventListener('intro:fim', fim)
    return () => window.removeEventListener('intro:fim', fim)
  }, [])
  return pronto
}
