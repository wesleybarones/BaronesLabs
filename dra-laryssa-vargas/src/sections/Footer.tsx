import type { ReactNode } from 'react'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InstagramIcon, WhatsAppIcon } from '@/components/BrandIcons'
import { Star } from '@/components/Divider'
import { StarField } from '@/components/StarField'
import { logos, navLinks, site } from '@/data/site'

function Rotulo({ children }: { children: string }) {
  return <p className="label mb-4 !text-[10.5px]">{children}</p>
}

function Icone({ children }: { children: ReactNode }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-champagne/60 text-champagne">
      {children}
    </span>
  )
}

export function Footer() {
  const e = site.endereco
  const link = 'inline-flex min-h-11 items-center gap-3 text-[15px] text-offwhite transition-colors hover:text-champagne-claro'

  return (
    <footer className="on-dark relative isolate overflow-hidden bg-petroleo-escuro pb-28 pt-16 text-offwhite lg:pb-12 lg:pt-20">
      <StarField tom="escuro" />
      {/* arco dourado sutil saindo do canto */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-56 size-[620px] rounded-full border border-champagne/15" />
        <div className="absolute -right-32 -top-48 size-[540px] rounded-full border border-champagne/10" />
      </div>

      <div className="container-site relative">
        {/* assinatura */}
        <div className="flex flex-col items-center text-center">
          <div aria-hidden="true" className="flex w-full max-w-md items-center gap-5 text-champagne">
            <span className="h-px flex-1 bg-current opacity-50" />
            <a href="#inicio" aria-label={`${site.nome}, voltar ao início`} className="rounded-full">
              <img src={logos.monoEscuro} alt="" width={160} height={156} loading="lazy" className="h-20 w-auto" />
            </a>
            <span className="h-px flex-1 bg-current opacity-50" />
          </div>
          <p className="mt-5 font-serif text-[26px] italic leading-tight text-offwhite sm:text-[30px]">
            Realce o que já é <span className="text-champagne">seu</span>, com naturalidade.
          </p>
          <p className="mt-2 text-[14px] tracking-[0.06em] text-nevoa">
            {site.nome} · {site.titulo.replace('Cirurgiã-dentista · ', 'cirurgiã-dentista · ')}
          </p>
          <Button asChild variant="whats" size="sm" className="mt-7">
            <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              Agendar avaliação
            </a>
          </Button>
        </div>

        {/* colunas */}
        <div className="mt-14 grid grid-cols-1 gap-10 border-t border-champagne/25 pt-12 text-center sm:grid-cols-3 sm:text-left">
          <div>
            <Rotulo>Consultório</Rotulo>
            <address className="text-[15px] not-italic leading-relaxed text-nevoa">
              {e.rua}
              <br />
              {e.complemento}
              <br />
              {e.bairro}, {e.cidade}/{e.uf}
            </address>
            <a href={e.mapsUrl} target="_blank" rel="noopener noreferrer" className={`${link} mt-1 justify-center sm:justify-start`}>
              <MapPin className="size-4 text-champagne" strokeWidth={1.5} />
              <span className="underline decoration-champagne/60 underline-offset-[6px]">Como chegar</span>
            </a>
          </div>

          <div>
            <Rotulo>Contato</Rotulo>
            <ul className="flex flex-col items-center gap-1 sm:items-start">
              <li>
                <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer" className={link}>
                  <Icone>
                    <WhatsAppIcon className="size-4" />
                  </Icone>
                  {site.whatsapp.exibicao}
                </a>
              </li>
              <li>
                <a href={site.instagram.link} target="_blank" rel="noopener noreferrer" className={link}>
                  <Icone>
                    <InstagramIcon className="size-4" />
                  </Icone>
                  {site.instagram.usuario}
                </a>
              </li>
            </ul>
          </div>

          <nav aria-label="Rodapé">
            <Rotulo>Navegação</Rotulo>
            <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-1">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className={`${link} min-h-10 justify-center sm:justify-start`}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* aviso e créditos */}
        <p className="mx-auto mt-12 max-w-2xl text-center font-serif text-[15px] italic text-nevoa">{site.avisoEtico}</p>
        <div className="mt-6 flex flex-col items-center gap-2 border-t border-champagne/20 pt-6 text-[12.5px] text-nevoa/90 sm:flex-row sm:justify-between">
          <p className="flex items-center gap-2">
            <Star className="size-2.5 text-champagne" />© 2026 {site.nome} · {site.cro}
          </p>
          <p>
            Feito por{' '}
            <a
              href="https://baroneslabs.com.br/"
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center font-medium text-champagne-claro underline decoration-champagne/60 underline-offset-4 hover:decoration-champagne sm:min-h-0"
            >
              BaronesLabs
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
