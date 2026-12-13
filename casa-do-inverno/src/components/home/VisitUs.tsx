import { WhatsAppIcon } from "@/components/layout/WhatsAppFab";
import { SITE } from "@/lib/site";
import type { StoreSettings } from "@/lib/types";
import { SectionTitle } from "./SectionTitle";

export function VisitUs({ settings, showSpecialHours }: { settings: StoreSettings; showSpecialHours: boolean }) {
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(SITE.mapsQuery)}&output=embed`;
  return (
    <section aria-labelledby="onde-estamos" className="mx-auto max-w-6xl px-5 py-20">
      <SectionTitle id="onde-estamos" eyebrow="Venha conhecer a barraca" title="Onde estamos" />
      <div className="grid gap-10 md:grid-cols-2">
        <div className="space-y-6">
          <div>
            <p className="eyebrow text-ink-soft">Endereço</p>
            <p className="mt-2 text-lg">{settings.address}</p>
            <p className="mt-1 text-ink-soft">{settings.reference}</p>
          </div>
          <div>
            <p className="eyebrow text-ink-soft">Horário</p>
            <p className="mt-2 text-lg">{settings.hours}</p>
            {showSpecialHours && settings.special_hours_text && (
              <p className="mt-2 inline-block bg-ink px-3 py-1 text-sm text-cream">{settings.special_hours_text}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="bg-ink px-5 py-3 text-xs uppercase tracking-[0.2em] text-cream">
              Como chegar
            </a>
            <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-xs uppercase tracking-[0.2em]">
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp
            </a>
            <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="border border-ink px-5 py-3 text-xs uppercase tracking-[0.2em]">
              Siga no Instagram
            </a>
          </div>
        </div>
        <iframe
          title="Mapa da Casa do Inverno"
          src={mapSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-80 w-full border-0 md:h-full md:min-h-80"
        />
      </div>
    </section>
  );
}
