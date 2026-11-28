import type { Metadata } from "next";

import { NotFoundCard } from "@/components/layout/not-found-card";

export const metadata: Metadata = { title: "Page not found" };

/** A link outside the app's pages: the card on the same soft glow background. */
export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center bg-canvas px-4 py-10">
      <div aria-hidden className="app-backdrop pointer-events-none absolute inset-0 -z-10" />
      <NotFoundCard />
    </main>
  );
}
