import { prerender } from 'react-dom/static'
import App from './App.tsx'

/** Gera o HTML estático completo da página (aguarda as seções carregadas sob demanda). */
export async function render() {
  const { prelude } = await prerender(<App />)
  const leitor = prelude.getReader()
  const dec = new TextDecoder()
  let html = ''
  for (;;) {
    const { done, value } = await leitor.read()
    if (done) break
    html += dec.decode(value, { stream: true })
  }
  return html + dec.decode()
}
