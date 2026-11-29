import Link from "next/link";
import { Fragment } from "react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatMoney } from "@/lib/format";
import { PAYMENT_MODE_LABELS } from "@/lib/payments/validation";
import { searchPayments, type PaymentFilters } from "@/server/payments";

export async function PaymentList({ filters, limit }: { filters: PaymentFilters; limit?: number }) {
  const { count, total, profit, items } = await searchPayments(filters, limit, { withProfit: true });
  return (
    <section aria-label="Payments received" className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {count === items.length ? `${count} payment${count === 1 ? "" : "s"}` : `Showing ${items.length} of ${count}`}
        {count > 0 && <> · received {formatMoney(total)}</>}
        {count > 0 && profit && (
          <>
            {" "}
            · profit <span className="font-medium text-foreground">{formatMoney(profit.amount)}</span>
            {profit.untraced > 0 && <> ({formatMoney(profit.untraced)} was for old dues or advance, not counted)</>}
          </>
        )}
      </p>
      {items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
          {filters.query ? `No payments match “${filters.query}”.` : "No payments recorded yet."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-foreground/[0.07] glass rounded-3xl overflow-hidden">
          {items.map((p) => (
            <li key={p.id}>
              <Link
                href={`/payments/${p.id}`}
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-4 py-3 hover:bg-foreground/[0.04]",
                  p.status === "cancelled" && "opacity-60",
                )}
              >
                <span className="truncate font-medium">{p.customerName}</span>
                <span className={cn("text-right font-medium tabular-nums", p.status === "cancelled" && "line-through")}>
                  {formatMoney(p.amount)}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  <span className="font-mono">{p.number}</span> · paid {formatDate(p.date)}
                  {p.reference && <> · {p.reference}</>}
                  {p.profit != null && <> · profit {formatMoney(p.profit)}</>}
                </span>
                <span className="flex justify-end">
                  {p.status === "cancelled" ? (
                    <Badge variant="destructive">cancelled</Badge>
                  ) : (
                    <Badge variant="secondary">{PAYMENT_MODE_LABELS[p.mode]}</Badge>
                  )}
                </span>
                {p.invoices.length > 0 && (
                  <span className="col-span-2 min-w-0 text-xs break-words text-muted-foreground">
                    For{" "}
                    {/* The comma sits outside the no-wrap part so several invoices wrap onto new lines on a phone. */}
                    {p.invoices.map((inv, i) => (
                      <Fragment key={inv.id}>
                        {i > 0 && ", "}
                        <span className="whitespace-nowrap">
                          <span className="font-mono">{inv.number}</span> of {formatDate(inv.date)}
                        </span>
                      </Fragment>
                    ))}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PaymentListSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  );
}
