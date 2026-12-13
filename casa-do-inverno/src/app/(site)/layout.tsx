import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartProvider } from "@/components/cart/CartProvider";
import { Footer } from "@/components/layout/Footer";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StoreProvider } from "@/components/layout/StoreContext";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { isSpecialHoursActive } from "@/lib/hours";
import { getSettings } from "@/lib/queries";

// O aviso especial expira por data: as páginas são refeitas a cada 5 min no máximo.
export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const special = isSpecialHoursActive(settings.special_hours_until, new Date()) ? settings.special_hours_text : null;
  return (
    <StoreProvider whatsapp={settings.whatsapp}>
      <CartProvider>
        <SiteHeader />
        {children}
        <Footer hours={settings.hours} specialHours={special} address={settings.address} instagram={settings.instagram} whatsapp={settings.whatsapp} />
        <WhatsAppFab phone={settings.whatsapp} />
        <CartDrawer />
      </CartProvider>
    </StoreProvider>
  );
}
