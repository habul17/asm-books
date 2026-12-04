"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";

import { PartPhoto } from "@/components/catalogue/part-photo";
import { Button } from "@/components/ui/button";
import { InfoTip } from "@/components/ui/info-tip";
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
    // Non-breaking spaces keep "30 × ₹419.49" together when the line wraps.
    .map((l) => `${formatQty(l.left)}\u00a0×\u00a0${l.cost != null ? formatMoney(l.cost) : "no\u00a0price"}`);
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
        <div className="flex flex-col gap-1 glass rounded-3xl px-4 py-3">
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            Total cost of {show === "all" ? "all parts" : "this stock"}
            <InfoTip label="About the total cost">
              The actual cost: each purchase bill&rsquo;s pieces at that bill&rsquo;s price.
            </InfoTip>
          </p>
          <p className="text-2xl font-semibold tabular-nums">{formatMoney(totalValue)}</p>
          {noCost > 0 && (
            <p className="text-xs text-muted-foreground">
              {noCost} part{noCost === 1 ? " has" : "s have"} some pieces at no known price (counted as ₹0)
            </p>
          )}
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
      </div>

      {/* The count and the sort share one row just above the list they describe. */}
      <div className="flex items-center justify-between gap-3 px-1">
        <p className="text-sm text-muted-foreground">
          {rows.length} part{rows.length === 1 ? "" : "s"}
        </p>
        <NativeSelect size="sm" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as StockSort)}>
          {owner && <NativeSelectOption value="value">Highest cost first</NativeSelectOption>}
          <NativeSelectOption value="qty">Most stock first</NativeSelectOption>
          <NativeSelectOption value="partNo">By part no</NativeSelectOption>
        </NativeSelect>
      </div>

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
                className="flex items-start gap-4 px-4 py-4 text-sm sm:px-5 transition-colors hover:bg-foreground/[0.04]"
              >
                <PartPhoto photo={r.photo} size="md" />
                {/* Part no and its value on top; the whole name gets the full width below. */}
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex items-baseline justify-between gap-3 tabular-nums">
                    <span className="text-[0.9375rem] font-semibold">{r.partNo}</span>
                    {owner ? (
                      <span className="font-semibold">{formatMoney(r.value)}</span>
                    ) : (
                      <span className={`font-semibold ${r.stockQty < 0 ? "text-destructive" : ""}`}>
                        {formatQty(r.stockQty)} <span className="text-xs font-normal text-muted-foreground">{r.unit}</span>
                      </span>
                    )}
                  </span>
                  <span className="leading-snug break-words">{r.description}</span>
                  {/* Staff see the count on the top right already; the owner also sees how it was bought. */}
                  {owner && (
                    <span className={`text-[0.8125rem] tabular-nums ${r.stockQty < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                      {formatQty(r.stockQty)} {r.unit}
                      {r.lots && r.lots.length > 0 && (r.lots.length === 1 ? ` ${lotsText(r.lots)}` : ` · ${lotsText(r.lots)}`)}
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
