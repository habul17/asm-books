import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";


/** "08-11-2026, 10:42 am" in India time. */
export function formatDateTime(d: Date | null): string {
  if (!d) return "never";
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).replace(/\//g, "-");
}

export function OwnerOnly({ what }: { what: string }) {
  return (
    <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
      Only the owner can {what}. Ask the owner if you need a change.
    </p>
  );
}

export function BackTitle({ href, label, title }: { href: string; label: string; title: string }) {
  return (
    <div className="flex flex-col gap-1">
      <Link href={href} className="-my-2.5 flex w-fit items-center gap-1 py-2.5 text-sm text-muted-foreground hover:text-foreground md:my-0 md:py-0" aria-label={label}>
        <ArrowLeftIcon className="size-4" /> Users
      </Link>
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight md:text-[2.125rem]">{title}</h1>
    </div>
  );
}
