import { connection, type NextRequest } from "next/server";

import { getCurrentUser } from "@/server/auth";
import { getPurchaseReturn } from "@/server/purchase-returns";
import { idFrom, pdfResponse } from "@/server/pdf-response";

// Starting the headless browser takes a few seconds on a cold start.
export const maxDuration = 60;

/** The purchase return as a real A4 PDF, for sharing on WhatsApp. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  if (!(await getCurrentUser())) return new Response("Please sign in.", { status: 401 });
  const id = idFrom((await params).id);
  const doc = id == null ? null : await getPurchaseReturn(id);
  if (!doc) return new Response("Not found.", { status: 404 });
  return pdfResponse(request, `/purchase-returns/${doc.id}`, doc.number);
}
