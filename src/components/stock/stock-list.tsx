"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";

import { PartPhoto } from "@/components/catalogue/part-photo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formatMoney, formatQty } from "@/lib/format";
import { filterStock, type StockRow, type StockShow, type StockSort } from "@/lib/stock/filter";

const PAGE = 100;
/** How many purchase bills a row spells out before "and N more". */
const LOTS_SHOWN = 3;

/** "40 × ₹120.00 + 30 × ₹137.29": the stock split by purchase bill, oldest first. */
function lotsText(lots: { left: number; cost: number | null }[]) {
  if (lots.length === 1) return `× ${lots[0].cost != null ? formatMoney(lots[0].cost) : "no price"}`;
  const parts = lots
    .slice(0, LOTS_SHOWN)
    .map((l) => `${formatQty(l.left)} × ${l.cost != null ? formatMoney(l.cost) : "no price"}`);
  const more = lots.length > LOTS_SHOWN ? ` + ${lots.length - LOTS_SHOWN} more bills` : "";
  return parts.join(" + ") + more;
}

const SHOWS: { value: StockShow; label: string }[] = [
  { value: "in", label: "In stock" },
  { value: "out", label: "Out of stock" },
  { value: "all", label: "All parts" },
];

/** Every part's stock, searchable, with what it cost (owner only). */
export function StockList({ items, owner }: { items: StockRow[]; owner: boolean }) {
  const [query, setQuery] = useState("");
  const [show, setShow] = useState<StockShow>("in");
  const [sort, setSort] = useState<StockSort>(owner ? "value" : "qty");
  const [limit, setLimit] = useState(PAGE);
  const q = useDeferredValue(query);

  const rows = useMemo(() => filterStock(items, { query: q, show, sort }), [items, q, show, sort]);
  const totalValue = rows.reduce((s, r) => s + (r.value ?? 0), 0);
  const noCost = owner ? rows.filter((r) => r.stockQty > 0 && r.missingCost).length : 0;
  const shown = rows.slice(0, limit);

  return (
    <div className="flex flex-col gap-3">
      {owner && (
        <div className="flex flex-col gap-0.5 glass rounded-3xl px-4 py-3">
          <p className="text-sm text-muted-foreground">Total cost of {show === "all" ? "all parts" : "this stock"}</p>
          <p className="text-2xl font-semibold tabular-nums">{formatMoney(totalValue)}</p>
          <p className="text-xs text-muted-foreground">
            {rows.length} part{rows.length === 1 ? "" : "s"} · actual cost: each purchase bill&rsquo;s pieces at that
            bill&rsquo;s price
            {noCost > 0 && ` · ${noCost} with some pieces at no known price (counted as ₹0)`}
          </p>
        </div>
      )}

      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(PAGE);
          }}
          placeholder="Search part no or name"
          aria-label="Search stock"
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {SHOWS.map((s) => (
          <Button
            key={s.value}
            type="button"
            size="sm"
            variant={show === s.value ? "default" : "outline"}
            aria-pressed={show === s.value}
            onClick={() => {
              setShow(s.value);
              setLimit(PAGE);
            }}
          >
            {s.label}
          </Button>
        ))}
        <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          <span aria-hidden>Sort</span>
          <NativeSelect size="sm" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as StockSort)} className="text-foreground">
            {owner && <NativeSelectOption value="value">Highest cost</NativeSelectOption>}
            <NativeSelectOption value="qty">Most stock</NativeSelectOption>
            <NativeSelectOption value="partNo">Part no</NativeSelectOption>
          </NativeSelect>
        </div>
      </div>

      {!owner && (
        <p className="text-sm text-muted-foreground">
          {rows.length} part{rows.length === 1 ? "" : "s"}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
          {query ? `No parts match “${query}”.` : "No parts here."}
        </p>
      ) : (
        <ul className="divide-y divide-foreground/[0.07] overflow-hidden glass rounded-3xl">
          {shown.map((r) => (
            <li key={r.id}>
              <Link
                href={`/catalogue?id=${r.id}`}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 px-4 py-4 text-sm sm:px-5 transition-colors hover:bg-foreground/[0.04]"
              >
                <PartPhoto photo={r.photo} size="md" />
                {/* Like Fast & Slow: part no, the name, then how many, each on its own line. */}
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-[0.9375rem] font-semibold tabular-nums">{r.partNo}</span>
                  <span className="line-clamp-2 leading-snug break-words">{r.description}</span>
                  <span className={`text-[0.8125rem] tabular-nums ${r.stockQty < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                    {formatQty(r.stockQty)} {r.unit}
                    {owner && r.lots && r.lots.length > 0 && (r.lots.length === 1 ? ` ${lotsText(r.lots)}` : ` · ${lotsText(r.lots)}`)}
                  </span>
                </span>
                <span className="text-right tabular-nums">
                  {owner ? (
                    <span className="font-semibold">{formatMoney(r.value)}</span>
                  ) : (
                    <span className="font-medium">
                      {formatQty(r.stockQty)} <span className="text-xs text-muted-foreground">{r.unit}</span>
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {rows.length > shown.length && (
        <Button type="button" variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
          Show more ({rows.length - shown.length} left)
        </Button>
      )}
    </div>
  );
}
