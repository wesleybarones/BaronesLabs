import { WhatsAppIcon } from '@/components/BrandIcons'
import { site } from '@/data/site'

export function WhatsAppFloat() {
  return (
    <a
      href={site.whatsapp.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Agendar avaliação pelo WhatsApp"
      className="fixed bottom-5 right-5 z-30 grid size-14 place-items-center rounded-full border border-champagne/60 bg-petroleo text-champagne shadow-[0_10px_30px_-8px_rgba(31,59,67,0.55)] transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none lg:bottom-8 lg:right-8 lg:size-16"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}
