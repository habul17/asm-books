import Link from "next/link";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatMoney } from "@/lib/format";
import { PAYMENT_MODE_LABELS } from "@/lib/payments/validation";
import { searchExpenses, type ExpenseFilters } from "@/server/expenses";

export async function ExpenseList({ filters, limit }: { filters: ExpenseFilters; limit?: number }) {
  const { count, total, items } = await searchExpenses(filters, limit);
  return (
    <section aria-label="Expenses" className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {count === items.length ? `${count} expense${count === 1 ? "" : "s"}` : `Showing ${items.length} of ${count}`}
        {count > 0 && <> · spent {formatMoney(total)}</>}
      </p>
      {items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
          {filters.query ? `No expenses match “${filters.query}”.` : "No expenses recorded yet."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-foreground/[0.07] glass rounded-3xl overflow-hidden">
          {items.map((p) => (
            <li key={p.id}>
              <Link
                href={`/expenses/${p.id}`}
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 px-4 py-4 sm:px-5 hover:bg-foreground/[0.04]",
                  p.status === "cancelled" && "opacity-60",
                )}
              >
                <span className="font-medium break-words">{p.category}</span>
                <span className={cn("text-right font-medium tabular-nums", p.status === "cancelled" && "line-through")}>
                  {formatMoney(p.amount)}
                </span>
                <span className="text-[0.8125rem] leading-snug break-words text-muted-foreground">
                  <span className="font-mono">{p.number}</span> · <span className="whitespace-nowrap">{formatDate(p.date)}</span>
                  {p.paidTo && <> · {p.paidTo}</>}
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

export function ExpenseListSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  );
}
