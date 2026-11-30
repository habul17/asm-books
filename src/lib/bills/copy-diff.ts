// Compares a saved purchase bill with a new copy of it from the vendor, and applies the
// differences the owner accepts. Parts already sold from the bill are protected: their
// quantity cannot drop below what was sold, and their price cannot change.

/** A row of the saved bill. */
export interface BillRow {
  productId: number | null;
  partNo: string | null;
  description: string;
  qty: number;
  rate: number;
  discountPct: number;
  gstRate: number;
}

/** A row read from the new copy, already matched to a part where possible. */
export interface CopyRow {
  productId: number | null;
  partNo: string | null;
  description: string;
  qty: number;
  rate: number;
  gstRate: number;
}

/** What was already sold from this bill, by part. */
export interface SoldFromBill {
  qty: number;
  invoices: string[];
}

/** One part whose quantity or price differs between the saved bill and the new copy. */
export interface CopyChange {
  productId: number;
  partNo: string | null;
  description: string;
  /** 0 when the part is new on the copy. */
  oldQty: number;
  /** 0 when the part is gone from the copy. */
  newQty: number;
  oldRate: number | null;
  newRate: number | null;
  gstRate: number;
  /** Why this change cannot be made; null when it can. */
  blocked: string | null;
}

const q3 = (n: number) => Math.round(n * 1000) / 1000;
const sameRate = (a: number, b: number) => Math.abs(a - b) < 0.005;
const fmt = (n: number) => String(q3(n));

function invoiceList(sold: SoldFromBill) {
  const shown = sold.invoices.slice(0, 3).join(", ");
  return sold.invoices.length > 3 ? `${shown} and ${sold.invoices.length - 3} more` : shown;
}

/**
 * Why a change cannot be made, or null. Pieces already sold from this bill keep their
 * quantity and price, and stock cannot be taken off below zero.
 */
export function blockedReason(
  change: Pick<CopyChange, "oldQty" | "newQty" | "oldRate" | "newRate">,
  sold: SoldFromBill | undefined,
  stockNow: number,
): string | null {
  const soldQty = sold?.qty ?? 0;
  if (soldQty > 0 && change.newQty < soldQty) {
    const what = change.newQty === 0 ? "It can't be removed." : `The quantity can't go below ${fmt(soldQty)}.`;
    return `${fmt(soldQty)} already sold from this bill (${invoiceList(sold!)}). ${what}`;
  }
  const rateChanged = change.oldRate != null && change.newRate != null && !sameRate(change.oldRate, change.newRate);
  if (soldQty > 0 && rateChanged) {
    return `Already sold at the old price (${invoiceList(sold!)}). The price can't change.`;
  }
  const takenOff = q3(change.oldQty - change.newQty);
  if (takenOff > 0 && takenOff > stockNow) {
    return `Only ${fmt(Math.max(stockNow, 0))} in stock now, so ${fmt(takenOff)} can't be taken off.`;
  }
  return null;
}

/** Each part's total quantity and first rate, in the order the rows first name it. */
function byPart<R extends { productId: number | null; qty: number; rate: number }>(rows: R[]) {
  const out = new Map<number, { first: R; qty: number }>();
  for (const r of rows) {
    if (r.productId == null) continue;
    const seen = out.get(r.productId);
    if (seen) seen.qty = q3(seen.qty + r.qty);
    else out.set(r.productId, { first: r, qty: q3(r.qty) });
  }
  return out;
}

/**
 * The differences between the saved bill and the new copy. Rows of the copy that are not
 * matched to a part are listed apart and are never applied.
 */
export function compareCopy(
  current: BillRow[],
  copy: CopyRow[],
  sold: Map<number, SoldFromBill>,
  stock: Map<number, number>,
): { changes: CopyChange[]; unchanged: number; notFound: CopyRow[] } {
  const before = byPart(current);
  const after = byPart(copy);
  const notFound = copy.filter((r) => r.productId == null);
  const changes: CopyChange[] = [];
  let unchanged = 0;

  const add = (productId: number, change: Omit<CopyChange, "blocked" | "productId">) =>
    changes.push({ productId, ...change, blocked: blockedReason(change, sold.get(productId), stock.get(productId) ?? 0) });

  for (const [productId, old] of before) {
    const now = after.get(productId);
    if (!now) {
      add(productId, {
        partNo: old.first.partNo,
        description: old.first.description,
        oldQty: old.qty,
        newQty: 0,
        oldRate: old.first.rate,
        newRate: null,
        gstRate: old.first.gstRate,
      });
    } else if (now.qty !== old.qty || !sameRate(now.first.rate, old.first.rate)) {
      add(productId, {
        partNo: old.first.partNo,
        description: old.first.description,
        oldQty: old.qty,
        newQty: now.qty,
        oldRate: old.first.rate,
        newRate: now.first.rate,
        gstRate: old.first.gstRate,
      });
    } else {
      unchanged += 1;
    }
  }
  for (const [productId, now] of after) {
    if (before.has(productId)) continue;
    add(productId, {
      partNo: now.first.partNo,
      description: now.first.description,
      oldQty: 0,
      newQty: now.qty,
      oldRate: null,
      newRate: now.first.rate,
      gstRate: now.first.gstRate,
    });
  }
  return { changes, unchanged, notFound };
}

/** The discount most rows of the bill have, for parts that are new on the copy. */
export function usualDiscount(current: BillRow[]): number {
  const counts = new Map<number, number>();
  for (const r of current) counts.set(r.discountPct, (counts.get(r.discountPct) ?? 0) + 1);
  let best = 0;
  let most = 0;
  for (const [pct, n] of counts) if (n > most) [best, most] = [pct, n];
  return best;
}

/**
 * The bill's rows with the chosen changes made. A changed part keeps its first row (with
 * its discount and GST) at the new quantity and price; its other rows are merged into it.
 * Parts new on the copy go at the end with `newRowDiscount`.
 */
export function applyCopy(current: BillRow[], chosen: CopyChange[], newRowDiscount: number): BillRow[] {
  const byId = new Map(chosen.map((c) => [c.productId, c]));
  const done = new Set<number>();
  const rows: BillRow[] = [];
  for (const r of current) {
    const c = r.productId != null ? byId.get(r.productId) : undefined;
    if (!c) {
      rows.push(r);
      continue;
    }
    if (c.newQty <= 0 || done.has(c.productId)) continue;
    done.add(c.productId);
    rows.push({ ...r, qty: c.newQty, rate: c.newRate ?? r.rate });
  }
  for (const c of chosen) {
    if (c.oldQty > 0 || c.newQty <= 0 || c.newRate == null) continue;
    rows.push({
      productId: c.productId,
      partNo: c.partNo,
      description: c.description,
      qty: c.newQty,
      rate: c.newRate,
      discountPct: newRowDiscount,
      gstRate: c.gstRate,
    });
  }
  return rows;
}

/** One line per change, for the bill's notes. */
export function describeChange(c: Pick<CopyChange, "partNo" | "description" | "oldQty" | "newQty" | "oldRate" | "newRate">): string {
  const name = c.partNo || c.description;
  if (c.oldQty === 0) return `${name} added (${fmt(c.newQty)})`;
  if (c.newQty === 0) return `${name} removed (was ${fmt(c.oldQty)})`;
  const parts: string[] = [];
  if (c.newQty !== c.oldQty) parts.push(`qty ${fmt(c.oldQty)} → ${fmt(c.newQty)}`);
  if (c.oldRate != null && c.newRate != null && !sameRate(c.oldRate, c.newRate)) parts.push(`rate ${c.oldRate} → ${c.newRate}`);
  return `${name} ${parts.join(", ")}`;
}
