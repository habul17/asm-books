import Link from "next/link";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatMoney } from "@/lib/format";
import { PAYMENT_MODE_LABELS } from "@/lib/payments/validation";
import { searchVendorPayments, type VendorPaymentFilters } from "@/server/vendor-payments";

export async function VendorPaymentList({ filters, limit }: { filters: VendorPaymentFilters; limit?: number }) {
  const { count, total, items } = await searchVendorPayments(filters, limit);
  return (
    <section aria-label="Payments made" className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {count === items.length ? `${count} payment${count === 1 ? "" : "s"}` : `Showing ${items.length} of ${count}`}
        {count > 0 && <> · paid {formatMoney(total)}</>}
      </p>
      {items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
          {filters.query ? `No payments match “${filters.query}”.` : "No payments made yet."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-foreground/[0.07] glass rounded-3xl overflow-hidden">
          {items.map((p) => (
            <li key={p.id}>
              <Link
                href={`/payments-made/${p.id}`}
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 px-4 py-4 sm:px-5 hover:bg-foreground/[0.04]",
                  p.status === "cancelled" && "opacity-60",
                )}
              >
                <span className="font-medium break-words">{p.vendorName}</span>
                <span className={cn("text-right font-medium tabular-nums", p.status === "cancelled" && "line-through")}>
                  {formatMoney(p.amount)}
                </span>
                <span className="text-[0.8125rem] leading-snug break-words text-muted-foreground">
                  <span className="font-mono">{p.number}</span> · <span className="whitespace-nowrap">{formatDate(p.date)}</span>
                  {p.reference && <> · {p.reference}</>}
                </span>
                <span className="flex justify-end">
                  {p.status === "cancelled" ? (
                    <Badge variant="destructive">cancelled</Badge>
                  ) : (
                    <Badge variant="secondary">{PAYMENT_MODE_LABELS[p.mode]}</Badge>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function VendorPaymentListSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  );
}
