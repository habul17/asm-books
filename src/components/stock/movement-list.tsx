"use client";

import { ArrowDownIcon, ArrowUpIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { cn } from "cn";

import { PartPhoto } from "@/components/catalogue/part-photo";
import { Button } from "@/components/ui/button";
import { InfoTip } from "@/components/ui/info-tip";
import { Input } from "@/components/ui/input";
import { formatQty } from "@/lib/format";
import {
  BUY_SOON_DAYS,
  MOVEMENT_PERIODS,
  movementView,
  periodLabel,
  withPace,
  type MovementInput,
  type MovementPeriod,
  type MovementRow,
  type MovementView,
} from "@/lib/stock/movement";

const PAGE = 100;

const VIEWS: { value: MovementView; label: string; help: (p: string) => string }[] = [
  { value: "fast", label: "Fast", help: (p) => `Parts that sold in the last ${p}, the most sold first.` },
  {
    value: "buy",
    label: "Buy soon",
    help: () => `Selling parts whose stock runs out within ${BUY_SOON_DAYS} days at this pace, or is already out.`,
  },
  { value: "slow", label: "Slow", help: (p) => `Parts on the shelf that sold least in the last ${p}; not sold at all first.` },
];

function Change({ row }: { row: MovementRow }) {
  if (row.sold <= 0) return null;
  if (row.change == null) return <span className="text-xs text-muted-foreground">new</span>;
  const pct = Math.round(Math.abs(row.change) * 100);
  if (pct === 0) return <span className="text-xs text-muted-foreground">same</span>;
  const up = row.change > 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${up ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"}`}>
      {up ? <ArrowUpIcon className="size-3" /> : <ArrowDownIcon className="size-3" />}
      {pct}%
    </span>
  );
}

function stockText(r: MovementRow) {
  const stock = `Stock ${formatQty(r.stockQty)} ${r.unit}`;
  if (r.stockQty <= 0) return r.sold > 0 ? `${stock} · out of stock` : stock;
  if (r.daysLeft == null) return stock;
  if (r.daysLeft > 365) return `${stock} · lasts over a year`;
  return `${stock} · lasts about ${r.daysLeft} day${r.daysLeft === 1 ? "" : "s"}`;
}

/** Which parts sell fast and which sit, compared with the period before, to decide what to buy. */
export function MovementList({ rows: input, days }: { rows: MovementInput[]; days: MovementPeriod }) {
  const [view, setView] = useState<MovementView>("fast");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const q = useDeferredValue(query);
  const label = periodLabel(days);

  const rows = useMemo(() => withPace(input, days), [input, days]);
  const counts = useMemo(
    () => Object.fromEntries(VIEWS.map((v) => [v.value, movementView(rows, v.value).length])) as Record<MovementView, number>,
    [rows],
  );
  const list = useMemo(() => movementView(rows, view, q), [rows, view, q]);
  const shown = list.slice(0, limit);
  const current = VIEWS.find((v) => v.value === view)!;

  return (
    <div className="flex flex-col gap-3">
      {/* What to look at: the main switch, so it is the one dark control on the screen. */}
      <div role="group" aria-label="Show" className="-mx-4 -my-3 flex scroll-px-4 gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] md:mx-0 md:px-0">
        {VIEWS.map((v) => {
          const on = view === v.value;
          return (
            <button
              key={v.value}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setView(v.value);
                setLimit(PAGE);
              }}
              className={cn(
                "flex h-(--control-h-sm) shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                on ? "bg-primary text-primary-foreground" : "glass text-foreground hover:bg-(--glass-hover)",
              )}
            >
              {v.label}
              <span className={cn("tabular-nums", on ? "text-primary-foreground/80" : "text-muted-foreground")}>{counts[v.value]}</span>
            </button>
          );
        })}
      </div>

      {/* The period is a setting, so it stays quiet next to the main switch. */}
      {/* The (i) after the periods says what this list shows. */}
      <div className="flex items-center gap-1">
        <nav aria-label="Sold in the last" className="flex gap-0.5 text-sm">
            {MOVEMENT_PERIODS.map((p) => (
              <Link
                key={p}
                href={`/fast-slow?days=${p}`}
                scroll={false}
                replace
                aria-current={p === days ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center rounded-full px-2.5 whitespace-nowrap transition-colors",
                  p === days ? "bg-foreground/[0.08] font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {periodLabel(p)}
              </Link>
            ))}
        </nav>
        <InfoTip label="About this list">
          {current.help(label)} Arrows compare with the {label} before.
        </InfoTip>
      </div>

      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(PAGE);
          }}
          placeholder="Search part no or name"
          aria-label="Search parts"
          className="rounded-full pl-10"
        />
      </div>

      {list.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
          {query ? `No parts match “${query}”.` : view === "buy" ? "Nothing is about to run out." : "No parts here."}
        </p>
      ) : (
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between px-4 text-xs font-medium text-muted-foreground sm:px-5">
            <span>Part</span>
            <span>Sold</span>
          </div>
          <ul className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-3xl">
            {shown.map((r, i) => {
              const short = r.sold > 0 && r.daysLeft != null && r.daysLeft < BUY_SOON_DAYS;
              return (
                <li key={r.id}>
                  <Link
                    href={`/catalogue?id=${r.id}`}
                    className="grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-foreground/[0.04] sm:px-5"
                  >
                    <PartPhoto photo={r.photo} />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate">
                        {view === "fast" && <span className="mr-1 text-muted-foreground tabular-nums">{i + 1}.</span>}
                        <span className="font-semibold">{r.partNo}</span> {r.description}
                      </span>
                      <span className="truncate text-xs text-muted-foreground tabular-nums">
                        {r.sold > 0
                          ? `${formatQty(r.perMonth >= 10 ? Math.round(r.perMonth) : r.perMonth)} a month · ${r.customers} customer${r.customers === 1 ? "" : "s"}`
                          : `Not sold in the last ${label}`}
                      </span>
                      <span className={cn("truncate text-xs tabular-nums", short ? "font-medium text-destructive" : "text-muted-foreground")}>
                        {stockText(r)}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-0.5 text-right tabular-nums">
                      <span className="font-semibold">
                        {formatQty(Math.max(0, r.sold))} <span className="text-xs font-normal text-muted-foreground">{r.unit}</span>
                      </span>
                      <Change row={r} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {list.length > shown.length && (
        <Button type="button" variant="outline" className="self-center" onClick={() => setLimit((l) => l + PAGE)}>
          Show more ({list.length - shown.length} left)
        </Button>
      )}
    </div>
  );
}
