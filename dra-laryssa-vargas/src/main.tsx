import { StrictMode, startTransition } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import './index.css'
import App from './App.tsx'
import { encerrarIntro, introAtiva } from '@/introState'

// O HTML já vem pré-renderizado (aparece antes do JS); aqui o React
// "hidrata" a página, reaproveitando o que já está na tela.
const raizApp = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
// em transição: o React divide o trabalho em pedaços e não trava o celular
if (raizApp.hasChildNodes()) startTransition(() => void hydrateRoot(raizApp, app))
else createRoot(raizApp).render(app)

// Abertura animada num "palco" separado, por cima do site já desenhado
const palco = document.getElementById('intro-root')
if (palco && introAtiva()) {
  const raiz = createRoot(palco)
  const fim = () => {
    encerrarIntro()
    document.getElementById('intro-capa')?.remove()
    raiz.unmount()
  }
  // a abertura vem num pacote separado, baixado só quando ela vai aparecer
  import('@/components/Intro').then(({ Intro }) =>
    startTransition(() =>
      raiz.render(
        <LazyMotion features={domAnimation} strict>
          <MotionConfig reducedMotion="user">
            <Intro onDone={fim} />
          </MotionConfig>
        </LazyMotion>,
      ),
    ),
  )
} else {
  document.getElementById('intro-capa')?.remove()
}

// Página "sem internet": registra o service worker depois que tudo carregou
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const registrar = () => navigator.serviceWorker.register('/sw.js').catch(() => {})
  if (document.readyState === 'complete') setTimeout(registrar, 3000)
  else addEventListener('load', () => setTimeout(registrar, 3000))
}
