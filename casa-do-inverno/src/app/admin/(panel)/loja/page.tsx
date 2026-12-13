import { SettingsForm } from "@/components/admin/SettingsForm";
import { getAdmin } from "@/lib/admin";
import type { StoreSettings } from "@/lib/types";

export const metadata = { title: "Loja" };

export default async function StoreSettingsPage() {
  const admin = await getAdmin();
  if (!admin) return null;
  const { data } = await admin.supabase
    .from("store_settings")
    .select("whatsapp, address, reference, hours, special_hours_text, special_hours_until, instagram, about_text")
    .eq("id", 1)
    .single();
  if (!data) return <p>Não foi possível carregar as informações da loja.</p>;
  return <SettingsForm settings={data as StoreSettings} />;
}
