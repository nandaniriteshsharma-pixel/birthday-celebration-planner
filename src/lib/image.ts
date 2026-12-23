export type PreparedImage = { blob: Blob; width: number; height: number };

/** Shrinks a photo for the web and applies its camera rotation. GIFs are kept as they are. */
export async function prepareImage(file: File, maxSide = 2000): Promise<PreparedImage> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(
      `“${file.name}” can't be opened as a photo here. Save it as JPG or PNG and try again.`,
    );
  }
  const { width, height } = bitmap;
  if (file.type === "image/gif") {
    bitmap.close();
    return { blob: file, width, height };
  }
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't prepare photos.");
  // JPEG has no transparency, so see-through areas become paper-coloured instead of black.
  ctx.fillStyle = "#f4ecdc";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
  if (!blob) throw new Error("This photo couldn't be prepared. Try another one.");
  return { blob, width: w, height: h };
}
