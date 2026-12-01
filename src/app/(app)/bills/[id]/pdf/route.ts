import { connection } from "next/server";

import { getCurrentUser } from "@/server/auth";
import { getBill } from "@/server/bills";
import { filesToPdf, PDF_MAX_BYTES } from "@/server/document-pdf";
import { readDocumentFile, searchDocuments } from "@/server/documents";
import { idFrom, pdfFileName } from "@/server/pdf-response";

// Shrinking several phone photos can take a few seconds.
export const maxDuration = 60;

/**
 * The vendor's bill as one PDF, for sharing on WhatsApp: every file attached to the bill
 * that this user may see, oldest first. Photos become PDF pages; a single PDF is sent as it is.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  const user = await getCurrentUser();
  if (!user) return new Response("Please sign in.", { status: 401 });
  const id = idFrom((await params).id);
  const bill = id == null ? null : await getBill(id);
  if (!bill) return new Response("Not found.", { status: 404 });

  const { items } = await searchDocuments({ query: "", folder: "all", billId: bill.id }, 20);
  const ordered = [...items].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id);
  const files = (await Promise.all(ordered.map((d) => readDocumentFile(d.id, user)))).filter((f) => f != null);
  if (!files.length) return new Response("No file is attached to this bill.", { status: 404 });

  const title = `${bill.vendorName} bill ${bill.billNo}`;
  let pdf: Uint8Array;
  try {
    pdf = files.length === 1 && files[0].mimeType === "application/pdf" ? files[0].bytes : await filesToPdf(files, title);
  } catch (error) {
    console.error("Bill PDF failed", bill.id, error instanceof Error ? error.message : "unknown error");
    return new Response("Could not make the PDF. Please try again.", { status: 500 });
  }
  if (pdf.length > PDF_MAX_BYTES) return new Response("The attached files are too big to send together.", { status: 413 });

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(pdf.length),
      "Content-Disposition": `inline; filename="${pdfFileName(title)}"`,
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
