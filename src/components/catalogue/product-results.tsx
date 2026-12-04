import Link from "next/link";
import { cn } from "cn";

import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney, formatQty } from "@/lib/format";
import { ITEMS_SHOWS, type ItemStatus, type ItemsShow } from "@/lib/stock/item-status";
import { searchProducts } from "@/server/catalogue";

import { PartPhoto } from "./part-photo";

function href(query: string, id?: number, show: ItemsShow = "all") {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (show !== "all") params.set("show", show);
  if (id) params.set("id", String(id));
  const qs = params.toString();
  return qs ? `/catalogue?${qs}` : "/catalogue";
}

export { href as catalogueHref };

const STATUS_TEXT: Record<ItemStatus, string | null> = { out: "out", buy: "buy soon", slow: "slow", ok: null };
const STATUS_COLOR: Record<ItemStatus, string> = {
  out: "text-destructive",
  buy: "text-destructive",
  slow: "text-amber-700 dark:text-amber-400",
  ok: "",
};

const EMPTY: Record<ItemsShow, string> = {
  all: "No parts match",
  buy: "Nothing is about to run out",
  out: "Nothing is out of stock",
  slow: "No slow parts",
};

/** All · Buy soon · Out · Slow, as tap chips like every other list. Keeps the search, drops the open part. */
export function ItemsTabs({ query, show }: { query: string; show: ItemsShow }) {
  return (
    <nav aria-label="Show" className="flex flex-wrap gap-2">
      {ITEMS_SHOWS.map((s) => {
        const on = s.value === show;
        return (
          <Link
            key={s.value}
            href={href(query, undefined, s.value)}
            scroll={false}
            replace
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex h-(--control-h-sm) shrink-0 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              on ? "bg-primary text-primary-foreground" : "glass text-foreground hover:bg-(--glass-hover)",
            )}
          >
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Every row shares the list's columns, so stock and price line up down the page. */
const ROW = "col-span-4 grid grid-cols-subgrid";

export async function ProductResults({
  query,
  selectedId,
  show,
}: {
  query: string;
  selectedId: number | null;
  show: ItemsShow;
}) {
  const { total, items } = await searchProducts(query, undefined, show);

  return (
    <section aria-label="Search results" className="grid grid-cols-[2.75rem_minmax(0,1fr)_auto_auto] gap-x-3">
      <div className={cn(ROW, "px-4 pb-1.5 text-xs font-medium text-muted-foreground sm:px-5")}>
        <span />
        <span>Part</span>
        <span className="text-right">Stock</span>
        <span className="text-right">Price</span>
      </div>
      {items.length === 0 ? (
        <p className="col-span-4 rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
          {EMPTY[show]}
          {query ? ` “${query}”` : ""}.
        </p>
      ) : (
        <ul className={cn(ROW, "glass divide-y divide-foreground/[0.07] overflow-hidden rounded-3xl")}>
          {items.map((p) => {
            const selected = p.id === selectedId;
            const tag = STATUS_TEXT[p.status];
            return (
              <li key={p.id} className={ROW}>
                <Link
                  href={href(query, p.id, show)}
                  scroll={false}
                  data-product-result
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    ROW,
                    "min-h-16 items-center px-4 py-2.5 transition-colors outline-none hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.06] sm:px-5",
                    selected && "bg-white/80 hover:bg-white/80 dark:bg-white/10 dark:hover:bg-white/10 plain:bg-tint/10 plain:hover:bg-tint/10",
                  )}
                >
                  <PartPhoto photo={p.photo} className="size-11 rounded-lg" />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span
                      className={cn(
                        "truncate text-sm font-medium",
                        selected && "text-tint dark:text-foreground",
                        !p.active && "text-muted-foreground line-through",
                      )}
                    >
                      {p.description}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {!p.active && <span className="font-medium text-destructive">Switched off · </span>}
                      {[p.partNo, p.category].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="flex flex-col items-end whitespace-nowrap tabular-nums">
                    <span className={cn("text-sm", tag ? "font-semibold" : "font-medium", STATUS_COLOR[p.status])}>
                      {formatQty(p.stockQty)}
                    </span>
                    <span className={cn("text-xs", tag ? cn("font-medium", STATUS_COLOR[p.status]) : "text-muted-foreground")}>
                      {tag ?? p.unit}
                    </span>
                  </span>
                  <span className="flex flex-col items-end whitespace-nowrap tabular-nums">
                    <span className="text-sm font-medium">{formatMoney(p.price)}</span>
                    {p.cost != null && <span className="text-xs text-muted-foreground">cost {formatMoney(p.cost)}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {total > items.length && (
        <p className="col-span-4 pt-3 text-center text-xs text-muted-foreground" aria-live="polite">
          Showing {items.length} of {total.toLocaleString("en-IN")}. Type to narrow down.
        </p>
      )}
    </section>
  );
}

export function ProductResultsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        {[12, 20, 12, 13].map((w, i) => (
          <Skeleton key={i} className="h-(--control-h-sm) rounded-full" style={{ width: `${w * 0.25}rem` }} />
        ))}
      </div>
      <Skeleton className="mx-4 h-3 w-1/2" />
      <div className="glass flex flex-col divide-y divide-foreground/[0.07] overflow-hidden rounded-3xl">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex min-h-16 items-center gap-3 px-4 py-2.5 sm:px-5">
            <Skeleton className="size-11 rounded-lg" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-8 w-10" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
