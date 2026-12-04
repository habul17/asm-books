import Link from "next/link";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MONEY_KIND_INFO } from "@/lib/banking/entries";
import { formatDate, formatMoney } from "@/lib/format";
import { PAYMENT_MODE_LABELS } from "@/lib/payments/validation";
import { searchMoneyEntries, type MoneyEntryFilters } from "@/server/money-entries";

const SIGN = { in: "+ ", out: "− ", transfer: "" } as const;

export async function MoneyEntryList({ filters }: { filters: MoneyEntryFilters }) {
  const { count, items } = await searchMoneyEntries(filters);
  return (
    <section aria-label="Banking entries" className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {count === items.length ? `${count} entr${count === 1 ? "y" : "ies"}` : `Showing ${items.length} of ${count}`}
      </p>
      {items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
          {filters.query
            ? `No entries match “${filters.query}”.`
            : "Nothing entered yet. Add the owner's own money, loans, GST paid and cash put in the bank here."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-foreground/[0.07] glass rounded-3xl overflow-hidden">
          {items.map((e) => {
            const info = MONEY_KIND_INFO[e.kind];
            const cancelled = e.status === "cancelled";
            return (
              <li key={e.id}>
                <Link
                  href={`/banking/${e.id}`}
                  className={cn(
                    "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 px-4 py-4 sm:px-5 hover:bg-foreground/[0.04]",
                    cancelled && "opacity-60",
                  )}
                >
                  <span className="font-medium break-words">{info.label}</span>
                  <span className={cn("text-right font-medium tabular-nums", cancelled && "line-through")}>
                    {SIGN[info.flow]}
                    {formatMoney(e.amount)}
                  </span>
                  <span className="text-[0.8125rem] leading-snug break-words text-muted-foreground">
                    <span className="whitespace-nowrap">{formatDate(e.date)}</span>
                    {e.party && <> · {e.party}</>}
                  </span>
                  <span className="flex justify-end">
                    {cancelled ? (
                      <Badge variant="destructive">cancelled</Badge>
                    ) : (
                      e.mode && <Badge variant="secondary">{PAYMENT_MODE_LABELS[e.mode]}</Badge>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function MoneyEntryListSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  );
}
