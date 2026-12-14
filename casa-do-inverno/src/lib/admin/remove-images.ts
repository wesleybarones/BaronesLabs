import { BUCKET } from "@/lib/images";

type StorageClient = {
  storage: {
    from: (bucket: string) => {
      remove: (paths: string[]) => PromiseLike<{ data: { name: string }[] | null; error: { message: string } | null }>;
    };
  };
};

const isStored = (p: string) => !!p && !p.startsWith("/") && !p.startsWith("http");

/**
 * Apaga fotos do bucket e confere o retorno: o Storage devolve [] sem erro quando
 * não consegue apagar (ex.: falta de policy). Nesse caso registra no log da Vercel.
 */
export async function removeStoredImages(supabase: StorageClient, paths: string[]): Promise<boolean> {
  const stored = paths.filter(isStored);
  if (!stored.length) return true;
  const { data, error } = await supabase.storage.from(BUCKET).remove(stored);
  const removed = data?.length ?? 0;
  if (error || removed < stored.length) {
    console.error("[storage] fotos não apagadas do bucket", { pedidas: stored.length, apagadas: removed, erro: error?.message });
    return false;
  }
  return true;
}
