import { timingSafeEqual } from "node:crypto";
import { createPublicClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function authorized(header: string | null) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  const a = Buffer.from(header), b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Chamado diariamente pelo cron da Vercel: uma consulta evita que o Supabase Free pause o projeto. */
export async function GET(request: Request) {
  if (!authorized(request.headers.get("authorization"))) return Response.json({ ok: false }, { status: 401 });
  const { error } = await createPublicClient().from("store_settings").select("id").limit(1);
  if (error) return Response.json({ ok: false }, { status: 500 });
  return Response.json({ ok: true });
}
