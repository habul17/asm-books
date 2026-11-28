import { HomeIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "cn";

import { buttonVariants, PRIMARY_PILL } from "@/components/ui/button";

/** What a wrong or old link shows: a plain explanation and the way back. */
export function NotFoundCard() {
  return (
    <div className="glass mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl px-6 py-10 text-center">
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight">Page not found</h1>
      <p className="text-sm text-balance text-muted-foreground">
        This link is wrong or the page was removed. Nothing has been changed.
      </p>
      <Link href="/" className={cn(buttonVariants(), PRIMARY_PILL, "mt-3")}>
        <HomeIcon /> Go to Home
      </Link>
    </div>
  );
}
