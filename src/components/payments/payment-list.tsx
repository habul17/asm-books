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
    <section aria-label="Payments received" className="flex flex-col gap-3">
      {/* The totals in one glass box: the count on top, then one figure per column, so each reads
          at a glance and a lakh-sized total still fits on a phone. */}
      <div aria-live="polite" className="glass flex flex-col gap-3 rounded-3xl py-4">
        <span className="px-4 text-xs text-muted-foreground">
          {count === items.length ? `${count} payment${count === 1 ? "" : "s"}` : `Showing ${items.length} of ${count} payments`}
        </span>
        <div className={cn("grid divide-x divide-foreground/[0.07]", profit && count > 0 ? "grid-cols-2" : "grid-cols-1")}>
          <Figure label="Received">{formatMoney(count > 0 ? total : 0)}</Figure>
          {count > 0 && profit && <Figure label="Profit">{formatMoney(profit.amount)}</Figure>}
        </div>
      </div>
      {count > 0 && profit && profit.untraced > 0 && (
        <p className="px-1 text-xs text-muted-foreground">
          {formatMoney(profit.untraced)} was for old dues or advance, so it is not in the profit.
        </p>
      )}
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
                  "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 px-4 py-4 sm:px-5 hover:bg-foreground/[0.04]",
                  p.status === "cancelled" && "opacity-60",
                )}
              >
                <span className="font-medium break-words">{p.customerName}</span>
                <span className={cn("text-right font-medium tabular-nums", p.status === "cancelled" && "line-through")}>
                  {formatMoney(p.amount)}
                </span>
                <span className="text-[0.8125rem] leading-snug break-words text-muted-foreground">
                  <span className="font-mono">{p.number}</span> · paid <span className="whitespace-nowrap">{formatDate(p.date)}</span>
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
                          <span className="font-mono">{inv.number}</span> of <span className="whitespace-nowrap">{formatDate(inv.date)}</span>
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

/** One total in the summary box: a small label over the figure. */
function Figure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 px-4">
      <span className="truncate text-xs text-muted-foreground">{label}</span>
      <span className="truncate text-lg font-semibold tabular-nums sm:text-xl">{children}</span>
    </div>
  );
}

export function PaymentListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-[6.5rem] rounded-3xl" />
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  );
}
