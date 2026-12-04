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
// The first column is the photo (2.75rem) plus the row's side padding: in a subgrid, a row's
// padding comes out of its edge columns, and without it the photo was squeezed to a sliver.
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
  const searched = query.trim() !== "";

  return (
    <section aria-label="Search results" className="grid grid-cols-[3.75rem_minmax(0,1fr)_auto_auto] gap-x-3 sm:grid-cols-[4rem_minmax(0,1fr)_auto_auto]">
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
            const rowClass = cn(
              "transition-colors outline-none hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.06]",
              selected && "bg-white/80 hover:bg-white/80 dark:bg-white/10 dark:hover:bg-white/10 plain:bg-tint/10 plain:hover:bg-tint/10",
            );
            if (searched) {
              // A search finds a few parts, so each gets room: big photo, the whole name, stock and price.
              return (
                <li key={p.id} className="col-span-4">
                  <Link
                    href={href(query, p.id, show)}
                    scroll={false}
                    data-product-result
                    aria-current={selected ? "true" : undefined}
                    className={cn(rowClass, "flex items-start gap-4 px-4 py-4 sm:px-5")}
                  >
                    <PartPhoto photo={p.photo} className="size-20" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span
                        className={cn(
                          "text-[0.9375rem] leading-snug font-semibold break-words",
                          !p.active && "text-muted-foreground line-through",
                        )}
                      >
                        {p.description}
                      </span>
                      <span className="text-sm break-words text-muted-foreground">
                        {!p.active && <span className="font-medium text-destructive">Switched off · </span>}
                        {p.partNo && <span className="font-medium text-foreground">{p.partNo}</span>}
                        {p.partNo && p.category ? " · " : ""}
                        {p.category}
                      </span>
                      <span className="mt-1 flex items-end justify-between gap-3 tabular-nums">
                        <span className={cn("text-sm font-medium", tag ? STATUS_COLOR[p.status] : "text-muted-foreground")}>
                          {formatQty(p.stockQty)} in stock{tag && tag !== "out" ? ` · ${tag}` : ""}
                        </span>
                        <span className="flex flex-col items-end whitespace-nowrap">
                          <span className="text-base font-semibold">{formatMoney(p.price)}</span>
                          {p.cost != null && <span className="text-xs text-muted-foreground">cost {formatMoney(p.cost)}</span>}
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            }
            return (
              <li key={p.id} className={ROW}>
                <Link
                  href={href(query, p.id, show)}
                  scroll={false}
                  data-product-result
                  aria-current={selected ? "true" : undefined}
                  className={cn(ROW, rowClass, "min-h-18 items-center px-4 py-3.5 sm:px-5")}
                >
                  <PartPhoto photo={p.photo} className="size-11" />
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
                    {/* Only a warning goes under the count; the unit (Nos) is left out to keep rows calm. */}
                    {tag && <span className={cn("text-xs font-medium", STATUS_COLOR[p.status])}>{tag}</span>}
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
    <div className="flex flex-col gap-5">
      <div className="flex gap-2">
        {[12, 20, 12, 13].map((w, i) => (
          <Skeleton key={i} className="h-(--control-h-sm) rounded-full" style={{ width: `${w * 0.25}rem` }} />
        ))}
      </div>
      <div className="glass flex flex-col divide-y divide-foreground/[0.07] overflow-hidden rounded-3xl">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex min-h-18 items-center gap-4 px-4 py-3.5 sm:px-5">
            <Skeleton className="size-11 rounded-full" />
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
