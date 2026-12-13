import "server-only";
import { createServerClient } from "./supabase/server";

export class NotAuthorizedError extends Error {
  constructor() {
    super("Acesso não autorizado");
  }
}

/** Retorna o cliente com sessão e o usuário, ou null se não for admin. */
export async function getAdmin() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  return data ? { supabase, userId: user.id, email: user.email ?? "" } : null;
}

/** Para Server Actions: lança erro se não houver sessão de admin. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new NotAuthorizedError();
  return admin;
}
