import { useCallback, useEffect, useState } from "react";
import Lenis from "lenis";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Diferenciais, Disfarcado, Facts, Marquee, Servicos } from "./components/Sections1";
import { Clube, ComoAgendar, CtaFinal, Faq, Fabio, Footer, Galeria, OndeFica } from "./components/Sections2";
import { Cursor, ScrollProgress, StickyCta, Toast, useToast } from "./components/Overlays";
import { Blade } from "./components/primitives";
import { setLenis } from "./lib/scroll";
import { INTRO_HOLD, Intro, shouldShowIntro } from "./components/Intro";

export default function App() {
  const [ctaVisible, setCtaVisible] = useState(false);
  const onCtaVisible = useCallback((v: boolean) => setCtaVisible(v), []);
  const toast = useToast();
  const [intro] = useState(shouldShowIntro);
  const [introDone, setIntroDone] = useState(!intro);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    setLenis(lenis);
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); setLenis(null); };
  }, []);

  return (
    <>
      {intro && !introDone && <Intro onDone={() => setIntroDone(true)} />}
      <ScrollProgress />
      <Cursor />
      <Nav />
      <main>
        <Hero delay={intro ? INTRO_HOLD + 0.25 : 0} />
        <Marquee />
        <Facts />
        <Blade />
        <Diferenciais />
        <Disfarcado />
        <Servicos />
        <ComoAgendar />
        <Galeria />
        <Blade />
        <Fabio />
        <Clube />
        <Faq />
        <OndeFica onCopy={toast.fire} />
        <CtaFinal onVisible={onCtaVisible} />
      </main>
      <Footer />
      <StickyCta hide={ctaVisible} />
      <Toast show={toast.show} />
    </>
  );
}
