import { useEffect, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { site } from '@/data/site'

/**
 * Botão flutuante de WhatsApp: dourado, com halo suave de tempos em tempos.
 * Depois de alguns segundos de navegação, mostra por instantes o convite
 * "Agende sua avaliação" ao lado (uma vez por visita).
 */
export function WhatsAppFloat() {
  const [convite, setConvite] = useState(false)

  useEffect(() => {
    let jaMostrou = false
    try {
      jaMostrou = sessionStorage.getItem('convite-whats') === '1'
    } catch {
      /* sem armazenamento */
    }
    if (jaMostrou) return
    const abrir = window.setTimeout(() => {
      setConvite(true)
      try {
        sessionStorage.setItem('convite-whats', '1')
      } catch {
        /* sem armazenamento */
      }
    }, 9000)
    const fechar = window.setTimeout(() => setConvite(false), 16000)
    return () => {
      window.clearTimeout(abrir)
      window.clearTimeout(fechar)
    }
  }, [])

  return (
    <div className="fixed bottom-5 right-5 z-30 flex items-center gap-3 lg:bottom-8 lg:right-8">
      <AnimatePresence>
        {convite && (
          <m.a
            href={site.whatsapp.link}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, x: 12, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 12, scale: 0.95 }}
            transition={{ duration: 0.35 }}
            className="whitespace-nowrap rounded-full bg-offwhite px-4 py-2.5 text-[14px] font-medium text-petroleo shadow-[0_10px_30px_-10px_rgba(31,59,67,0.55)]"
          >
            Agende sua avaliação ✦
          </m.a>
        )}
      </AnimatePresence>
      <a
        href={site.whatsapp.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Agendar avaliação pelo WhatsApp"
        className="whats-float btn-whats relative grid size-16 place-items-center rounded-full !overflow-visible lg:size-[68px]"
      >
        <WhatsAppIcon className="size-8" />
      </a>
    </div>
  )
}
