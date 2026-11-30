import { useCallback, useState } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import { Intro, deveMostrarIntro } from '@/components/Intro'
import { ScrollProgress } from '@/components/ScrollProgress'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import { About } from '@/sections/About'
import { BeforeAfter } from '@/sections/BeforeAfter'
import { Differentials } from '@/sections/Differentials'
import { Faq } from '@/sections/Faq'
import { FinalCta } from '@/sections/FinalCta'
import { Footer } from '@/sections/Footer'
import { ForWhom } from '@/sections/ForWhom'
import { Header } from '@/sections/Header'
import { Hero } from '@/sections/Hero'
import { Location } from '@/sections/Location'
import { Procedures } from '@/sections/Procedures'
import { Process } from '@/sections/Process'
import { TrustBar } from '@/sections/TrustBar'

export default function App() {
  const [intro, setIntro] = useState(deveMostrarIntro)
  const fimIntro = useCallback(() => setIntro(false), [])

  return (
    <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{intro && <Intro key="intro" onDone={fimIntro} />}</AnimatePresence>
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-full bg-petroleo px-5 py-3 text-offwhite focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Pular para o conteúdo
      </a>
      {!intro && <ScrollProgress />}
      <Header />
      <main id="conteudo">
        <Hero ready={!intro} />
        <TrustBar />
        <About />
        <Procedures />
        <Process />
        <BeforeAfter />
        <Differentials />
        <ForWhom />
        <Faq />
        <Location />
        <FinalCta />
      </main>
      <Footer />
      <WhatsAppFloat />
    </MotionConfig>
    </LazyMotion>
  )
}
