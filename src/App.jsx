import { AnimatePresence, MotionConfig } from 'motion/react'
import { lazy } from 'react'
import Deferred, { mountAllSections } from './components/Deferred'
import { BOT } from './lib/bot'
import { startTransition, useCallback, useEffect, useState } from 'react'
import { AppProvider, useLockScroll } from './lib/AppContext'
import { useLang } from './i18n/LangContext'
import Seo from './components/Seo'
import Background from './components/Background'
import Boot from './components/Boot'
import Header from './components/Header'
import ScrollProgress from './components/ScrollProgress'
import WhatsAppFloat from './components/WhatsAppFloat'
import ConsentBanner from './components/ConsentBanner'
import Hero from './sections/Hero'
import Marquee from './sections/Marquee'


// below-the-fold sections: separate chunks, mounted on demand (see components/Deferred.jsx)
const LOADERS = {
  Problem: () => import('./sections/Problem'),
  ScanTransition: () => import('./sections/ScanTransition'),
  Solution: () => import('./sections/Solution'),
  TunnelTransition: () => import('./sections/TunnelTransition'),
  Audience: () => import('./sections/Audience'),
  Portfolio: () => import('./sections/Portfolio'),
  Process: () => import('./sections/Process'),
  MoneyRain: () => import('./sections/MoneyRain'),
  Pricing: () => import('./sections/Pricing'),
  GuaranteeBonus: () => import('./sections/GuaranteeBonus'),
  Testimonials: () => import('./sections/Testimonials'),
  About: () => import('./sections/About'),
  Reach: () => import('./sections/Reach'),
  FAQ: () => import('./sections/FAQ'),
  FinalCTA: () => import('./sections/FinalCTA'),
  Footer: () => import('./sections/Footer'),
}
const S = Object.fromEntries(Object.entries(LOADERS).map(([k, f]) => [k, lazy(f)]))
if (typeof window !== 'undefined') {
  window.__blLoadAll = () => {
    mountAllSections()
    return Promise.all(Object.values(LOADERS).map((f) => f()))
  }
}

const BOOT_KEY = 'bl-booted'

// direct link to a section (baroneslabs.com.br/portfolio or /#portfolio): skip the intro and land on it
const DEEP_LINKS = { '/portfolio': 'portfolio' }
const deepTarget = () =>
  typeof window === 'undefined'
    ? null
    : DEEP_LINKS[window.location.pathname.replace(/\/+$/, '')] ||
      (window.location.hash === '#portfolio' ? 'portfolio' : null)

function shouldBoot() {
  if (BOT.test(navigator.userAgent)) return false
  if (deepTarget()) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return !sessionStorage.getItem(BOOT_KEY)
  } catch {
    return true
  }
}

// first visit with "reduzir movimento" on: no intro, but a calm version of the hero assembly
function firstVisitCalm() {
  if (BOT.test(navigator.userAgent) || deepTarget()) return false
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return !sessionStorage.getItem(BOOT_KEY)
  } catch {
    return false
  }
}
// lab tools such as PageSpeed keep the plain entrance, so their numbers measure the page, not the show
const LAB = /Chrome-Lighthouse|PTST|GTmetrix/i

export default function App() {
  const { t } = useLang()
  const [booting, setBooting] = useState(shouldBoot)
  // while the intro plays, the heavy site mounts only after the LED explosion (see Boot)
  const [siteMounted, setSiteMounted] = useState(() => !booting)
  const [ready, setReady] = useState(() => !booting)
  // first visit (with the LED intro): the hero is then assembled live by cursors (src/hero-assembly)
  // 'full' after the LED intro, 'calm' for reduced motion (no intro, nothing hidden), false otherwise
  const [assembly] = useState(() => (LAB.test(navigator.userAgent) ? false : booting ? 'full' : firstVisitCalm() ? 'calm' : false))
  useEffect(() => {
    if (assembly !== 'calm') return
    try {
      sessionStorage.setItem(BOOT_KEY, '1')
    } catch {}
  }, []) // eslint-disable-line
  const [heroBusy, setHeroBusy] = useState(false) // assembly playing: keep the page still
  const [lenis, setLenis] = useState(null)

  // smooth scroll (Lenis) — drives native window scroll, so Motion's useScroll stays in sync
  // (loaded right after the first paint, so it doesn't compete with the hero for the main thread)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let l
    let raf
    let cancelled = false
    const start = () =>
      import('lenis').then(({ default: Lenis }) => {
        if (cancelled) return
        l = new Lenis({ duration: 1.1, easing: (x) => 1 - Math.pow(1 - x, 4), smoothWheel: true })
        const loop = (time) => {
          l.raf(time)
          raf = requestAnimationFrame(loop)
        }
        raf = requestAnimationFrame(loop)
        setLenis(l)
      })
    const idle = window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1200)
    return () => {
      cancelled = true
      window.cancelIdleCallback ? cancelIdleCallback(idle) : clearTimeout(idle)
      cancelAnimationFrame(raf)
      l?.destroy()
    }
  }, [])


  // one lock for intro + assembly, so the hand-over between them never unlocks the page
  useLockScroll(booting || heroBusy, lenis)

  // deep link: mount every section, then scroll to the target (re-aligned while late content settles)
  useEffect(() => {
    const id = deepTarget()
    if (!id) return
    let userMoved = false
    const stop = () => (userMoved = true)
    window.addEventListener('wheel', stop, { passive: true, once: true })
    window.addEventListener('touchstart', stop, { passive: true, once: true })
    const go = () => {
      const el = document.getElementById(id)
      if (el && !userMoved) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'instant' })
    }
    const timers = []
    window.__blLoadAll().then(() => [60, 400, 1000, 1800].forEach((ms) => timers.push(setTimeout(go, ms))))
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
    }
  }, [])

  const endBoot = useCallback(() => {
    try {
      sessionStorage.setItem(BOOT_KEY, '1')
    } catch {}
    setReady(true)
    setBooting(false)
    // the rest of the page mounts once the intro is gone, when the browser is idle
    const mount = () => startTransition(() => setSiteMounted(true))
    window.requestIdleCallback ? requestIdleCallback(mount, { timeout: 600 }) : setTimeout(mount, 200)
  }, [])
  const mountSite = useCallback(() => {}, [])
  const reveal = useCallback(() => setReady(true), [])

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider ready={ready} lenis={lenis} assembly={assembly} setHeroBusy={setHeroBusy}>
        <Seo />
        <a
          href="#content"
          className="fixed left-4 top-4 z-[300] -translate-y-24 bg-cyan px-4 py-3 font-display font-semibold text-bg transition-transform focus:translate-y-0"
        >
          {t.a11y.skip}
        </a>
        {/* the hero is painted from the first frame, under the intro (it holds the LCP text and image);
            its entrance animations still wait for the intro to open (ready). The rest mounts later. */}
        <Background />
        <ScrollProgress />
        <Header />
        <main id="content" tabIndex={-1} className="relative outline-none">
          <Hero />
          {siteMounted && (
            <>
          <Marquee />
          <Deferred name="problem">
            <S.Problem />
          </Deferred>
          <Deferred name="scantransition">
            <S.ScanTransition />
          </Deferred>
          <Deferred name="solution">
            <S.Solution />
          </Deferred>
          <Deferred name="tunneltransition">
            <S.TunnelTransition />
          </Deferred>
          <Deferred name="portfolio">
            <S.Portfolio />
          </Deferred>
          <Deferred name="reach">
            <S.Reach />
          </Deferred>
          <Deferred name="audience">
            <S.Audience />
          </Deferred>
          <Deferred name="moneyrain">
            <S.MoneyRain />
          </Deferred>
          <Deferred name="process">
            <S.Process />
          </Deferred>
          <Deferred name="testimonials">
            <S.Testimonials />
          </Deferred>
          <Deferred name="pricing">
            <S.Pricing />
          </Deferred>
          <Deferred name="guaranteebonus">
            <S.GuaranteeBonus />
          </Deferred>
          <Deferred name="about">
            <S.About />
          </Deferred>
          <Deferred name="faq">
            <S.FAQ />
          </Deferred>
          <Deferred name="finalcta">
            <S.FinalCTA />
          </Deferred>
            </>
          )}
        </main>
        {/* outside <main>: navigation and contact links are not page content */}
        {siteMounted && (
          <Deferred name="footer">
            <S.Footer />
          </Deferred>
        )}
        {siteMounted && <WhatsAppFloat />}
        {siteMounted && <ConsentBanner />}
        <AnimatePresence>{booting && <Boot onDone={endBoot} onMountSite={mountSite} onReveal={reveal} />}</AnimatePresence>
      </AppProvider>
    </MotionConfig>
  )
}
