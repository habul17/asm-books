import { connection, type NextRequest } from "next/server";

import { kindFromSlug, salesDocHref } from "@/lib/sales-docs/kinds";
import { getCurrentUser } from "@/server/auth";
import { idFrom, pdfResponse } from "@/server/pdf-response";
import { getSalesDoc } from "@/server/sales-docs";

// Starting the headless browser takes a few seconds on a cold start.
export const maxDuration = 60;

/** A quote, sales order or delivery challan as a real A4 PDF, for sharing on WhatsApp. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ kind: string; id: string }> }) {
  await connection();
  if (!(await getCurrentUser())) return new Response("Please sign in.", { status: 401 });
  const { kind: slug, id: raw } = await params;
  const kind = kindFromSlug(slug);
  const id = idFrom(raw);
  const doc = kind == null || id == null ? null : await getSalesDoc(kind, id);
  if (!kind || !doc) return new Response("Not found.", { status: 404 });
  return pdfResponse(request, salesDocHref(kind, doc.id), doc.number);
}
