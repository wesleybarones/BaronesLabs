export const MAX_SIDE = 1600;

export const IMAGE_ERRORS = {
  unsupported: "Formato de imagem não suportado",
  unreadable: "Não consegui ler essa foto. Tente tirar de novo ou enviar em JPG.",
};

export function targetSize(width: number, height: number, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export function assertImageFile(file: File) {
  if (!file.type.startsWith("image/")) throw new Error(IMAGE_ERRORS.unsupported);
}

/** Comprime no navegador para WebP com lado maior ≤ 1600 px (~0,2 MB). */
export async function compressImage(file: File): Promise<File> {
  assertImageFile(file);
  const { default: imageCompression } = await import("browser-image-compression");
  try {
    const out = await imageCompression(file, {
      maxWidthOrHeight: MAX_SIDE,
      maxSizeMB: 0.25,
      fileType: "image/webp",
      initialQuality: 0.8,
      useWebWorker: false, // o worker baixaria a lib do jsdelivr; tudo fica no próprio site
    });
    if (out.type !== "image/webp") throw new Error(IMAGE_ERRORS.unreadable);
    return new File([out], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch (e) {
    if (e instanceof Error && e.message === IMAGE_ERRORS.unreadable) throw e;
    throw new Error(IMAGE_ERRORS.unreadable);
  }
}
