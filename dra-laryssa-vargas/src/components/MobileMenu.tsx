import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { Divider } from '@/components/Divider'
import { logos, navLinks, site } from '@/data/site'

/** Menu lateral do celular (carregado só quando é aberto pela primeira vez). */
export default function MobileMenu({ aberto, onChange }: { aberto: boolean; onChange: (v: boolean) => void }) {
  return (
    <Sheet open={aberto} onOpenChange={onChange}>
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
                    <a href={l.href} className="flex min-h-14 items-center border-b border-taupe/30 font-serif text-2xl text-tinta">
                      {l.label}
                    </a>
                  </SheetClose>
                </li>
              ))}
            </ul>
          </nav>
          <Button asChild variant="whats" className="mt-auto w-full">
            <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              Agendar avaliação
            </a>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
