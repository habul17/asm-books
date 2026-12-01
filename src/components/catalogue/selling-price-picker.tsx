"use client";

import { useId, useState, useSyncExternalStore } from "react";

import { Badge } from "@/components/ui/badge";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select";
import { formatMoney } from "@/lib/format";
import { round2 } from "@/lib/pricing";

import { QuickMarkup } from "./quick-markup";

interface Price {
  id: number;
  name: string;
  folder: string;
  price: number | null;
  manual: boolean;
}

const ALL = "all";
/** The price list last chosen on this device, so the next part opens on it too. */
const KEY = "asm:item-price-list";

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
const readSaved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const profitOf = (price: number | null, cost: number | null) => (price == null || cost == null ? null : round2(price - cost));

/**
 * One price list's selling price at a time, chosen from a list (the shop's usual list
 * first), with "All price lists" for the full table. `purchasePrice` is null for staff,
 * who see no profit.
 */
export function SellingPricePicker({
  prices,
  defaultListId,
  purchasePrice,
  owner,
}: {
  prices: Price[];
  defaultListId: number | null;
  purchasePrice: number | null;
  owner: boolean;
}) {
  const id = useId();
  const saved = useSyncExternalStore(subscribe, readSaved, () => null);
  const [picked, setPicked] = useState<string | null>(null);
  const known = (v: string | null) => v != null && (v === ALL || prices.some((p) => String(p.id) === v));
  const fallback = prices.find((p) => p.id === defaultListId) ?? prices[0];
  const choice = [picked, saved].find(known) ?? (fallback ? String(fallback.id) : ALL);

  const choose = (value: string) => {
    setPicked(value);
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // Not saved on this device; the choice still applies until the page closes.
    }
  };

  if (!prices.length) {
    return (
      <section className="flex flex-col gap-2">
        <h3 className="font-medium">Selling price</h3>
        <p className="text-sm text-muted-foreground">No price lists switched on.</p>
      </section>
    );
  }

  const folders = [...new Set(prices.map((p) => p.folder))];
  const one = choice === ALL ? null : prices.find((p) => String(p.id) === choice);
  const profit = one ? profitOf(one.price, purchasePrice) : null;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">
          <label htmlFor={id}>Selling price</label>
        </h3>
        <NativeSelect id={id} value={choice} onChange={(e) => choose(e.target.value)} className="w-56 max-w-full">
          {folders.map((folder) => {
            const options = prices
              .filter((p) => p.folder === folder)
              .map((p) => (
                <NativeSelectOption key={p.id} value={String(p.id)}>
                  {p.name}
                  {p.id === defaultListId ? " (usual)" : ""}
                </NativeSelectOption>
              ));
            return folder ? (
              <NativeSelectOptGroup key={folder} label={folder}>
                {options}
              </NativeSelectOptGroup>
            ) : (
              options
            );
          })}
          <NativeSelectOption value={ALL}>All price lists</NativeSelectOption>
        </NativeSelect>
      </div>

      {one ? (
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-2xl border border-foreground/[0.07] px-4 py-3">
          <span className="text-2xl font-semibold tabular-nums">{one.price != null ? formatMoney(one.price) : "No price"}</span>
          {one.manual && <Badge variant="secondary">fixed price</Badge>}
          {owner && profit != null && (
            <span className="text-sm text-muted-foreground tabular-nums">
              Profit {formatMoney(profit)}
              {purchasePrice ? ` (${Math.round((profit / purchasePrice) * 100)}%)` : ""}
            </span>
          )}
          <span className="basis-full text-xs text-muted-foreground">Per piece, before GST</span>
        </div>
      ) : (
        <ul className="divide-y divide-foreground/[0.07] rounded-2xl border border-foreground/[0.07] text-sm">
          {prices.map((p) => {
            const each = profitOf(p.price, purchasePrice);
            return (
              <li key={p.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    {p.name}
                    {p.manual && <Badge variant="secondary">fixed</Badge>}
                  </span>
                  {p.folder && <span className="block text-xs text-muted-foreground">{p.folder}</span>}
                </span>
                <span className="text-right tabular-nums">
                  {formatMoney(p.price)}
                  {owner && each != null && <span className="block text-xs text-muted-foreground">profit {formatMoney(each)}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {owner && <QuickMarkup purchasePrice={purchasePrice} />}
    </section>
  );
}
