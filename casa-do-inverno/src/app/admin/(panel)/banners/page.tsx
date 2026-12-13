import { BannersManager } from "@/components/admin/BannersManager";
import { getAdmin } from "@/lib/admin";
import type { Banner } from "@/lib/types";

export const metadata = { title: "Banners" };

export default async function BannersPage() {
  const admin = await getAdmin();
  if (!admin) return null;
  const { data } = await admin.supabase.from("banners").select("*").order("position").order("created_at");
  return <BannersManager banners={(data ?? []) as Banner[]} />;
}
