import Link from "next/link";
import { NAV, SITE } from "@/lib/site";
import { Logo } from "@/components/brand/Logo";

type Props = { hours?: string; specialHours?: string | null; address?: string; instagram?: string; whatsapp?: string };

export function Footer({ hours = SITE.hours, specialHours, address = SITE.address, instagram = SITE.instagram, whatsapp = SITE.whatsapp }: Props) {
  return (
    <footer className="mt-24 bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <Logo variant="white" size="md" />
          <p className="mt-4 max-w-xs text-sm text-cream/75">
            O nome é inverno, mas aqui o verão é o ano todo. Moda praia, moda inverno e fantasias em Alcântara.
          </p>
        </div>
        <nav aria-label="Rodapé">
          <p className="eyebrow text-cream/60">Navegue</p>
          <ul className="mt-4 space-y-2">
            {NAV.map((i) => (
              <li key={i.href}><Link href={i.href} className="hover:underline">{i.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow text-cream/60">Visite a barraca</p>
          <p className="mt-4 text-sm">{address}</p>
          <p className="mt-2 text-sm">{hours}</p>
          {specialHours && <p className="mt-2 text-sm font-semibold text-[#e8c77a]">{specialHours}</p>}
          <div className="mt-4 flex gap-4 text-sm">
            <a href={instagram} target="_blank" rel="noopener noreferrer" className="underline">Instagram</a>
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="underline">WhatsApp</a>
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10 py-5 text-center text-xs text-cream/60">
        © {new Date().getFullYear()} Casa do Inverno · Feito por Barones Labs
      </div>
    </footer>
  );
}
