import { SUPABASE_URL } from "./supabase/env";

export const BUCKET = "product-images";

/** `images` guarda um caminho do bucket ou uma URL/caminho público (seed em /seed). */
export function imageUrl(path: string): string {
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
}
