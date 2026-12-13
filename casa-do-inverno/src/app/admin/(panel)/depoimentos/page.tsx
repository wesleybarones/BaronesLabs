import { TestimonialsManager } from "@/components/admin/TestimonialsManager";
import { getAdmin } from "@/lib/admin";
import type { Testimonial } from "@/lib/types";

export const metadata = { title: "Depoimentos" };

export default async function TestimonialsPage() {
  const admin = await getAdmin();
  if (!admin) return null;
  const { data } = await admin.supabase.from("testimonials").select("*").order("position").order("created_at");
  return <TestimonialsManager items={(data ?? []) as Testimonial[]} />;
}
