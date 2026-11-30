import { useEffect, useState } from 'react'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { Divider } from '@/components/Divider'
import { logos, navLinks, site } from '@/data/site'
import { cn } from '@/lib/utils'

function Brand() {
  return (
    <a href="#inicio" className="flex min-h-11 items-center gap-3" aria-label={`${site.nome}, voltar ao início`}>
      <img src={logos.monoClaro} alt="" width={44} height={44} className="h-11 w-auto" />
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap font-serif text-[15px] font-semibold uppercase tracking-[0.05em] text-petroleo sm:text-[19px]">
          {site.nome}
        </span>
        <span className="mt-1 whitespace-nowrap font-serif text-[12px] italic text-dourado sm:text-[13px]">
          cirurgiã-dentista · harmonização orofacial
        </span>
      </span>
    </a>
  )
}

export function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 h-[var(--header-h)] bg-offwhite/85 backdrop-blur-md transition-shadow duration-300',
        scrolled && 'shadow-[0_1px_0_rgba(166,154,137,0.45)]',
      )}
    >
      <div className="container-site flex h-full items-center justify-between gap-6">
        <Brand />

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="inline-flex min-h-11 items-center text-[15px] text-tinta transition-colors hover:text-petroleo hover:underline hover:decoration-champagne hover:underline-offset-8"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden lg:block">
          <Button asChild size="sm">
            <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer">
              Agendar avaliação
            </a>
          </Button>
        </div>

        <Sheet>
          <SheetTrigger
            className="grid size-11 place-items-center rounded-full text-petroleo hover:bg-areia lg:hidden"
            aria-label="Abrir menu"
          >
            <Menu className="size-6" strokeWidth={1.5} />
          </SheetTrigger>
          <SheetContent>
            <div className="flex h-full flex-col px-7 pb-10 pt-20">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Navegue pelas seções do site</SheetDescription>
              <img src={logos.claro} alt={site.nome} className="mx-auto mb-8 h-28 w-auto" />
              <Divider className="mb-4" />
              <nav aria-label="Menu móvel">
                <ul className="flex flex-col">
                  {navLinks.map((l) => (
                    <li key={l.href}>
                      <SheetClose asChild>
                        <a
                          href={l.href}
                          className="flex min-h-14 items-center border-b border-taupe/30 font-serif text-2xl text-tinta"
                        >
                          {l.label}
                        </a>
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              </nav>
              <Button asChild className="mt-auto w-full">
                <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  Agendar avaliação
                </a>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
