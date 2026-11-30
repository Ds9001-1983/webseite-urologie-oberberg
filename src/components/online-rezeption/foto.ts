import { GRENZEN } from "@/lib/online-rezeption/validierung";

const MAX_KANTE = 1600;

/**
 * Verkleinert ein Foto im Browser auf höchstens 1.600 px (lange Seite) als JPG.
 * Das Original verlässt das Gerät nicht. Beim Neuzeichnen fallen EXIF-Daten (z. B. GPS) weg.
 * Wirft, wenn der Browser das Bild nicht lesen kann (z. B. HEIC am Desktop).
 */
export async function verkleinereFoto(datei: File): Promise<Blob> {
  if (!datei.type.startsWith("image/") && datei.type !== "") throw new Error("kein Bild");
  const bild = await ladeBild(datei);
  const breite0 = "naturalWidth" in bild ? bild.naturalWidth : bild.width;
  const hoehe0 = "naturalHeight" in bild ? bild.naturalHeight : bild.height;
  if (!breite0 || !hoehe0) throw new Error("leeres Bild");
  const faktor = Math.min(1, MAX_KANTE / Math.max(breite0, hoehe0));
  const breite = Math.round(breite0 * faktor);
  const hoehe = Math.round(hoehe0 * faktor);

  const canvas = document.createElement("canvas");
  canvas.width = breite;
  canvas.height = hoehe;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("kein Canvas");
  ctx.fillStyle = "#ffffff"; // transparente PNGs auf Weiß
  ctx.fillRect(0, 0, breite, hoehe);
  ctx.drawImage(bild, 0, 0, breite, hoehe);
  if ("close" in bild) bild.close();

  for (const qualitaet of [0.8, 0.65, 0.5]) {
    const blob = await new Promise<Blob | null>((fertig) => canvas.toBlob(fertig, "image/jpeg", qualitaet));
    if (blob && blob.size <= GRENZEN.fotoBytes) return blob;
  }
  throw new Error("zu groß");
}

async function ladeBild(datei: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(datei, { imageOrientation: "from-image" });
    } catch {
      // weiter mit <img>
    }
  }
  const url = URL.createObjectURL(datei);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
