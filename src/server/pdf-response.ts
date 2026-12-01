import "server-only";

import type { NextRequest } from "next/server";

import { SESSION_COOKIE } from "@/lib/auth/session-token";

import { printPageToPdf } from "./invoice-pdf";

/** This app's own addresses. The session cookie is only ever handed to one of these. */
function ownOrigin(request: NextRequest): string | null {
  const host = request.headers.get("host") ?? "";
  // Off Vercel (development, or a local copy run for testing) only this computer counts.
  if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
    return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? `http://${host}` : null;
  }
  const allowed = [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
  ].filter(Boolean);
  return allowed.includes(host) ? `https://${host}` : null;
}

/** A safe file name for a document number, e.g. "QT/26-27/0004" → "QT-26-27-0004.pdf". */
export const pdfFileName = (number: string) => `${number.replace(/[^A-Za-z0-9_-]+/g, "-")}.pdf`;

/**
 * Prints one of this app's document pages to a real A4 PDF (selectable text), for
 * sharing on WhatsApp. The caller must already have checked that the user may see it.
 */
export async function pdfResponse(request: NextRequest, pathname: string, number: string): Promise<Response> {
  const origin = ownOrigin(request);
  const session = request.cookies.get(SESSION_COOKIE);
  if (!origin || !session) return new Response("Could not make the PDF.", { status: 400 });

  let pdf: Uint8Array;
  try {
    pdf = await printPageToPdf(origin, pathname, session);
  } catch (error) {
    console.error("PDF failed", pathname, error instanceof Error ? error.message : "unknown error");
    return new Response("Could not make the PDF. Please try again.", { status: 500 });
  }

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(pdf.length),
      "Content-Disposition": `inline; filename="${pdfFileName(number)}"`,
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** A document id from the address, or null when it is not a positive whole number. */
export function idFrom(raw: string): number | null {
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
