import { InstagramIcon, WhatsAppIcon } from '@/components/BrandIcons'
import { StarField } from '@/components/StarField'
import { logos, site } from '@/data/site'

export function Footer() {
  const e = site.endereco
  const linkCls =
    'inline-flex min-h-11 items-center gap-3 text-offwhite underline decoration-champagne/60 underline-offset-[6px] hover:decoration-champagne'
  return (
    <footer className="on-dark relative isolate bg-petroleo-escuro pb-28 pt-16 text-offwhite lg:pb-16">
      <StarField tom="escuro" />
      <div className="container-site grid grid-cols-1 gap-10 md:grid-cols-[auto_1fr_1fr] md:gap-16">
        <a href="#inicio" aria-label={`${site.nome}, voltar ao início`} className="self-start rounded-md">
          <img src={logos.escuro} alt={site.nome} width={520} height={463} loading="lazy" className="h-32 w-auto" />
        </a>

        <div>
          <p className="font-serif text-[22px] font-semibold">
            {site.nome} · {site.cro}
          </p>
          <p className="mt-1 text-[15px] text-nevoa">{site.titulo}</p>
          <address className="mt-5 text-[15px] not-italic text-nevoa">
            {e.rua}, {e.complemento}
            <br />
            {e.bairro}, {e.cidade}/{e.uf} · Também atende {e.tambemAtende}
          </address>
        </div>

        <ul className="flex flex-col gap-1">
          <li>
            <a href={site.instagram.link} target="_blank" rel="noopener noreferrer" className={linkCls}>
              <InstagramIcon className="size-5 text-champagne" />
              {site.instagram.usuario}
            </a>
          </li>
          <li>
            <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer" className={linkCls}>
              <WhatsAppIcon className="size-5 text-champagne" />
              {site.whatsapp.exibicao}
            </a>
          </li>
        </ul>
      </div>

      <div className="container-site mt-12 border-t border-champagne/30 pt-6 text-[13px] text-nevoa md:flex md:items-center md:justify-between md:gap-8">
        <p>{site.avisoEtico}</p>
        <div className="mt-3 flex flex-col gap-1 md:mt-0 md:items-end md:text-right">
          <p>© 2026 {site.nome}. Todos os direitos reservados.</p>
          <p>
            Feito por{' '}
            <a
              href="https://baroneslabs.com.br/"
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center font-medium text-champagne-claro underline decoration-champagne/60 underline-offset-4 hover:decoration-champagne md:min-h-0"
            >
              BaronesLabs
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
