import Link from "next/link";
import { cn } from "cn";

import { Skeleton } from "@/components/ui/skeleton";
import { calmCase } from "@/lib/catalogue/calm-case";
import { shortName } from "@/lib/catalogue/short-name";
import { formatMoney, formatQty } from "@/lib/format";
import { ITEMS_SHOWS, type ItemStatus, type ItemsShow } from "@/lib/stock/item-status";
import { itemCounts, searchProducts } from "@/server/catalogue";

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

/** The stock count's colour says it all, with no words: red is out, yellow is buy soon. */
const STATUS_COLOR: Record<ItemStatus, string> = {
  out: "text-destructive",
  buy: "text-yellow-600 dark:text-yellow-400",
  slow: "",
  ok: "",
};
/** Read out by screen readers, which cannot see the colour. */
const STATUS_SR: Record<ItemStatus, string> = { out: ", out of stock", buy: ", buy soon", slow: "", ok: "" };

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

type Item = Awaited<ReturnType<typeof searchProducts>>["items"][number];

/**
 * Before a search: parts in their categories, each group in its own card under a small
 * heading, like a printed catalogue. Each row is the photo, the name and part no, and the
 * stock count on the right in the status colour (red out, yellow buy soon).
 */
function GroupedList({ items, query, selectedId, show }: { items: Item[]; query: string; selectedId: number | null; show: ItemsShow }) {
  const groups: { name: string; items: Item[] }[] = [];
  for (const p of items) {
    const name = p.category ? calmCase(p.category) : "Other parts";
    const last = groups.at(-1);
    if (last && last.name === name) last.items.push(p);
    else groups.push({ name, items: [p] });
  }
  return (
    <div className="flex flex-col gap-6">
      {groups.map((g, gi) => (
        <section key={`${g.name}-${gi}`} className="flex flex-col gap-2" aria-label={g.name}>
          <h2 className="px-4 text-xs font-medium tracking-wide text-muted-foreground uppercase">{g.name}</h2>
          <ul className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-3xl">
            {g.items.map((p) => {
              const selected = p.id === selectedId;
              return (
                <li key={p.id}>
                  <Link
                    href={href(query, p.id, show)}
                    scroll={false}
                    data-product-result
                    aria-current={selected ? "true" : undefined}
                    className={cn(
                      "flex min-h-16 items-center gap-4 px-4 py-3 transition-colors outline-none hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.06] sm:px-5",
                      selected && "bg-white/80 hover:bg-white/80 dark:bg-white/10 dark:hover:bg-white/10 plain:bg-tint/10 plain:hover:bg-tint/10",
                    )}
                  >
                    <PartPhoto photo={p.photo} className="size-11" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span
                        className={cn(
                          "line-clamp-2 text-sm font-medium",
                          selected && "text-tint dark:text-foreground",
                          !p.active && "text-muted-foreground line-through",
                        )}
                      >
                        {shortName(p.description, null)}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {!p.active && <span className="font-medium text-destructive">Switched off · </span>}
                        {p.partNo}
                      </span>
                    </span>
                    <span className={cn("shrink-0 text-sm font-semibold tabular-nums", STATUS_COLOR[p.status])}>
                      {formatQty(p.stockQty)}
                      <span className="sr-only"> in stock{STATUS_SR[p.status]}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Before a search: how many parts, and how many need buying soon or are out. Tapping opens that list. */
export async function ItemsSummary() {
  const c = await itemCounts();
  const cell = (label: string, n: number, show: ItemsShow, color: string) => (
    <Link
      href={href("", undefined, show)}
      scroll={false}
      replace
      className="flex flex-col gap-1 rounded-2xl px-3 py-2 transition-colors hover:bg-foreground/[0.04]"
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn("text-xl font-semibold tabular-nums", n > 0 && color)}>{n.toLocaleString("en-IN")}</span>
    </Link>
  );
  return (
    <div className="glass grid grid-cols-3 gap-1 rounded-3xl p-2">
      {cell("Parts", c.total, "all", "")}
      {cell("Buy soon", c.buy, "buy", STATUS_COLOR.buy)}
      {cell("Out", c.out, "out", STATUS_COLOR.out)}
    </div>
  );
}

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
    <section aria-label="Search results" className="flex flex-col">
      {items.length > 0 && !searched ? (
        <GroupedList items={items} query={query} selectedId={selectedId} show={show} />
      ) : items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
          {EMPTY[show]}
          {query ? ` “${query}”` : ""}.
        </p>
      ) : (
        <ul className={cn("glass divide-y divide-foreground/[0.07] overflow-hidden rounded-3xl")}>
          {items.map((p) => {
            const selected = p.id === selectedId;
            const rowClass = cn(
              "transition-colors outline-none hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.06]",
              selected && "bg-white/80 hover:bg-white/80 dark:bg-white/10 dark:hover:bg-white/10 plain:bg-tint/10 plain:hover:bg-tint/10",
            );
            if (searched) {
              // A search finds a few parts, so each gets room: big photo, the whole name, stock and price.
              return (
                <li key={p.id}>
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
                        {shortName(p.description, p.category)}
                      </span>
                      <span className="text-sm break-words text-muted-foreground">
                        {!p.active && <span className="font-medium text-destructive">Switched off · </span>}
                        {p.partNo && <span className="font-medium text-foreground">{p.partNo}</span>}
                        {p.partNo && p.category ? " · " : ""}
                        {p.category}
                      </span>
                      <span className="mt-1 flex items-end justify-between gap-3 tabular-nums">
                        <span className={cn("text-sm font-semibold", STATUS_COLOR[p.status])}>
                          {formatQty(p.stockQty)} in stock
                          <span className="sr-only">{STATUS_SR[p.status]}</span>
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
            return null;
          })}
        </ul>
      )}
      {total > items.length && (
        <p className="pt-3 text-center text-xs text-muted-foreground" aria-live="polite">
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
          <div key={i} className="flex min-h-16 items-center gap-4 px-4 py-3 sm:px-5">
            <Skeleton className="size-11 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
