import "server-only";

import { PDFDocument } from "pdf-lib";
import sharp from "sharp";

/** A4 in PDF points. */
const A4 = { width: 595.28, height: 841.89 };
const MARGIN = 18;
/** Photos are shrunk so the PDF stays small enough to send; the second size is used when the first is too big. */
const PHOTO_SIZES = [
  { edge: 1800, quality: 78 },
  { edge: 1200, quality: 62 },
] as const;
/** The most this app can send back in one reply, less some room. */
export const PDF_MAX_BYTES = 4.3 * 1024 * 1024;

export interface StoredFile {
  mimeType: string;
  bytes: Uint8Array;
}

/** A phone photo as a smaller JPEG, turned the right way up. Any accepted photo type works, WebP included. */
async function photoAsJpeg(bytes: Uint8Array, { edge, quality }: (typeof PHOTO_SIZES)[number]) {
  const { data, info } = await sharp(bytes)
    .rotate()
    .resize({ width: edge, height: edge, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/**
 * Joins stored files into one PDF, in the order given: each photo becomes an A4 page
 * (turned sideways when the photo is wider than tall), and each PDF adds all its pages.
 */
export async function filesToPdf(files: StoredFile[], title: string): Promise<Uint8Array> {
  let pdf = await buildPdf(files, title, PHOTO_SIZES[0]);
  if (pdf.length > PDF_MAX_BYTES && files.some((f) => f.mimeType !== "application/pdf")) {
    pdf = await buildPdf(files, title, PHOTO_SIZES[1]);
  }
  return pdf;
}

async function buildPdf(files: StoredFile[], title: string, size: (typeof PHOTO_SIZES)[number]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  out.setTitle(title);
  out.setProducer("ASM Books");
  for (const file of files) {
    if (file.mimeType === "application/pdf") {
      const source = await PDFDocument.load(file.bytes, { ignoreEncryption: true });
      const pages = await out.copyPages(source, source.getPageIndices());
      for (const page of pages) out.addPage(page);
      continue;
    }
    const photo = await photoAsJpeg(file.bytes, size);
    const image = await out.embedJpg(photo.data);
    const wide = photo.width > photo.height;
    const page = out.addPage(wide ? [A4.height, A4.width] : [A4.width, A4.height]);
    const room = { width: page.getWidth() - MARGIN * 2, height: page.getHeight() - MARGIN * 2 };
    const scale = Math.min(room.width / photo.width, room.height / photo.height);
    const width = photo.width * scale;
    const height = photo.height * scale;
    page.drawImage(image, { x: (page.getWidth() - width) / 2, y: (page.getHeight() - height) / 2, width, height });
  }
  return out.save();
}
