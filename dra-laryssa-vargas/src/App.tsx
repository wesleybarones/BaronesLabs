import { Suspense, lazy, memo } from 'react'
import { secaoSobDemanda } from '@/lib/secaoSobDemanda'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import { useIntroConcluida } from '@/introState'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import { Header } from '@/sections/Header'
import { Hero } from '@/sections/Hero'
import { TrustBar } from '@/sections/TrustBar'

// Seções abaixo da primeira tela: o HTML delas já vem pronto; o JavaScript de
// cada uma só é baixado e ativado quando a pessoa rola até perto dela.
const About = secaoSobDemanda('About', () => import('@/sections/About').then((m) => ({ default: m.About })))
const BeforeAfter = secaoSobDemanda('BeforeAfter', () => import('@/sections/BeforeAfter').then((m) => ({ default: m.BeforeAfter })))
const Differentials = secaoSobDemanda('Differentials', () => import('@/sections/Differentials').then((m) => ({ default: m.Differentials })))
const Faq = secaoSobDemanda('Faq', () => import('@/sections/Faq').then((m) => ({ default: m.Faq })))
const FinalCta = secaoSobDemanda('FinalCta', () => import('@/sections/FinalCta').then((m) => ({ default: m.FinalCta })))
const Footer = secaoSobDemanda('Footer', () => import('@/sections/Footer').then((m) => ({ default: m.Footer })))
const ForWhom = secaoSobDemanda('ForWhom', () => import('@/sections/ForWhom').then((m) => ({ default: m.ForWhom })))
const Location = secaoSobDemanda('Location', () => import('@/sections/Location').then((m) => ({ default: m.Location })))
const Testimonials = secaoSobDemanda('Testimonials', () => import('@/sections/Testimonials').then((m) => ({ default: m.Testimonials })))
const Quiz = secaoSobDemanda('Quiz', () => import('@/sections/Quiz').then((m) => ({ default: m.Quiz })))
const Procedures = secaoSobDemanda('Procedures', () => import('@/sections/Procedures').then((m) => ({ default: m.Procedures })))
const Process = secaoSobDemanda('Process', () => import('@/sections/Process').then((m) => ({ default: m.Process })))


// Seções de baixo isoladas (memo): mudanças de estado do App, como o fim da
// abertura, não podem tocar nelas enquanto ainda estão "dormindo".
const Conteudo = memo(function Conteudo() {
  return (
    <>
      <About />
      <Procedures />
      <Process />
      <BeforeAfter />
      <Testimonials />
      <Quiz />
      <Differentials />
      <ForWhom />
      <Faq />
      <Location />
      <FinalCta />
    </>
  )
})
const Rodape = memo(function Rodape() {
  return <Footer />
})

// Só estes dois dependem do fim da abertura; o App em si nunca é redesenhado
// (assim as seções que ainda estão "dormindo" não são afetadas).
function HeroAposIntro() {
  return <Hero ready={useIntroConcluida()} />
}
const RingMedallion = lazy(() => import('@/components/RingMedallion').then((m) => ({ default: m.RingMedallion })))
function MedalhaoAposIntro() {
  return useIntroConcluida() ? (
    <Suspense fallback={null}>
      <RingMedallion />
    </Suspense>
  ) : null
}

export default function App() {

  return (
    <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-full bg-petroleo px-5 py-3 text-offwhite focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <HeroAposIntro />
        <TrustBar />
        <Conteudo />
      </main>
      <Rodape />
      <WhatsAppFloat />
      <MedalhaoAposIntro />
    </MotionConfig>
    </LazyMotion>
  )
}
