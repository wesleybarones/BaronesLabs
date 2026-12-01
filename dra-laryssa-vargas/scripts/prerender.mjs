// Gera o HTML estático da página a partir do App, para a primeira pintura
// acontecer antes de o JavaScript carregar.
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const raiz = resolve(import.meta.dirname, '..')
const { render } = await import(pathToFileURL(resolve(raiz, 'dist-ssr/entry-server.js')).href)
const arquivo = resolve(raiz, 'dist/index.html')
const html = readFileSync(arquivo, 'utf8')
if (!html.includes('<!--app-->')) throw new Error('marcador <!--app--> não encontrado no index.html')
let final = html.replace('<!--app-->', await render())

// Embute o CSS no próprio HTML: elimina uma requisição que bloqueia a pintura
final = final.replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/, (_, href) => {
  const css = readFileSync(resolve(raiz, 'dist', href.slice(1)), 'utf8')
  return `<style>${css}</style>`
})
// Começa a baixar o JavaScript só depois da primeira pintura: a página
// pré-renderizada já aparece (e os botões de WhatsApp já funcionam, pois são links)
let entrada = ''
final = final.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>\s*/, (_, src) => {
  entrada = src
  return ''
})
if (!entrada) throw new Error('script principal não encontrado')
// espera a página carregar E o navegador confirmar a primeira pintura
const carregador = `<script>(function(){var ok=0,feito=0;function fontes(){if(document.getElementById('fontes'))return;var l=document.createElement('link');l.id='fontes';l.rel='stylesheet';l.href='/fonts/fontes.css';document.head.appendChild(l)}function f(){if(feito)return;feito=1;setTimeout(function(){var s=document.createElement('script');s.type='module';s.crossOrigin='';s.src='${entrada}';document.head.appendChild(s)},50)}function t(){if(++ok===2)f()}if(document.readyState==='complete')t();else addEventListener('load',t);try{new PerformanceObserver(function(l){if(l.getEntriesByName('first-contentful-paint').length){fontes();t()}}).observe({type:'paint',buffered:true})}catch(e){fontes();t()}setTimeout(function(){fontes();f()},4000)})()</script>`
final = final.replace('</body>', `${carregador}\n  </body>`)
writeFileSync(arquivo, final)
rmSync(resolve(raiz, 'dist-ssr'), { recursive: true, force: true })
console.log('✓ HTML pré-renderizado')
