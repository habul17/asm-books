import { describe, expect, it } from "vitest";

import { applyCopy, blockedReason, compareCopy, describeChange, usualDiscount, type BillRow, type CopyRow } from "./copy-diff";

const row = (productId: number, qty: number, rate: number, extra: Partial<BillRow> = {}): BillRow => ({
  productId,
  partNo: `P${productId}`,
  description: `Part ${productId}`,
  qty,
  rate,
  discountPct: 20,
  gstRate: 18,
  ...extra,
});
const copyRow = (productId: number | null, qty: number, rate: number): CopyRow => ({
  productId,
  partNo: productId ? `P${productId}` : "X9",
  description: productId ? `Part ${productId}` : "Unknown part",
  qty,
  rate,
  gstRate: 18,
});

// The vendor's corrected bill: a repeated row dropped (1 → 23 only) and one quantity lowered.
const saved = [row(1, 23, 150), row(2, 10, 220), row(3, 5, 45), row(1, 23, 150)];
const copy = [copyRow(1, 23, 150), copyRow(2, 9, 220), copyRow(3, 5, 45)];
const nothingSold = new Map();
const stock = new Map([
  [1, 146],
  [2, 49],
  [3, 5],
]);

describe("compareCopy", () => {
  it("finds the repeated row and the lower quantity, and nothing else", () => {
    const { changes, unchanged, notFound } = compareCopy(saved, copy, nothingSold, stock);
    expect(changes.map((c) => [c.productId, c.oldQty, c.newQty, c.blocked])).toEqual([
      [1, 46, 23, null],
      [2, 10, 9, null],
    ]);
    expect(unchanged).toBe(1);
    expect(notFound).toEqual([]);
  });

  it("lists parts added, removed and re-priced", () => {
    const { changes } = compareCopy([row(1, 5, 10), row(2, 5, 10)], [copyRow(1, 5, 12), copyRow(4, 3, 7)], nothingSold, stock);
    expect(changes.map((c) => [c.productId, c.oldQty, c.newQty, c.oldRate, c.newRate])).toEqual([
      [1, 5, 5, 10, 12],
      [2, 5, 0, 10, null],
      [4, 0, 3, null, 7],
    ]);
  });

  it("keeps rows it could not match to a part apart", () => {
    const { changes, notFound } = compareCopy([row(1, 5, 10)], [copyRow(1, 5, 10), copyRow(null, 2, 50)], nothingSold, stock);
    expect(changes).toEqual([]);
    expect(notFound.map((r) => r.description)).toEqual(["Unknown part"]);
  });
});

describe("blockedReason: pieces already sold from the bill are protected", () => {
  const sold = { qty: 6, invoices: ["INV/26-27/0031"] };
  it("blocks a quantity below what was sold", () => {
    expect(blockedReason({ oldQty: 10, newQty: 4, oldRate: 5, newRate: 5 }, sold, 50)).toBe(
      "6 already sold from this bill (INV/26-27/0031). The quantity can't go below 6.",
    );
  });
  it("blocks removing a part that was sold", () => {
    expect(blockedReason({ oldQty: 10, newQty: 0, oldRate: 5, newRate: null }, sold, 50)).toMatch(/can't be removed/);
  });
  it("blocks a new price for pieces already sold", () => {
    expect(blockedReason({ oldQty: 10, newQty: 10, oldRate: 5, newRate: 6 }, sold, 50)).toMatch(/price can't change/);
  });
  it("allows lowering to exactly what was sold, and adding more", () => {
    expect(blockedReason({ oldQty: 10, newQty: 6, oldRate: 5, newRate: 5 }, sold, 50)).toBeNull();
    expect(blockedReason({ oldQty: 10, newQty: 15, oldRate: 5, newRate: 5 }, sold, 50)).toBeNull();
  });
  it("blocks taking off more than is in stock", () => {
    expect(blockedReason({ oldQty: 10, newQty: 2, oldRate: 5, newRate: 5 }, undefined, 3)).toBe(
      "Only 3 in stock now, so 8 can't be taken off.",
    );
  });
  it("allows a new price when nothing was sold", () => {
    expect(blockedReason({ oldQty: 10, newQty: 10, oldRate: 5, newRate: 6 }, undefined, 10)).toBeNull();
  });
});

describe("applyCopy", () => {
  it("merges the repeated row into one at the new quantity and keeps every discount", () => {
    const { changes } = compareCopy(saved, copy, nothingSold, stock);
    expect(applyCopy(saved, changes, 20).map((r) => [r.productId, r.qty, r.rate, r.discountPct])).toEqual([
      [1, 23, 150, 20],
      [2, 9, 220, 20],
      [3, 5, 45, 20],
    ]);
  });

  it("changes only the chosen parts", () => {
    const { changes } = compareCopy(saved, copy, nothingSold, stock);
    expect(applyCopy(saved, changes.filter((c) => c.productId === 2), 20).map((r) => [r.productId, r.qty])).toEqual([
      [1, 23],
      [2, 9],
      [3, 5],
      [1, 23],
    ]);
  });

  it("adds new parts at the end with the usual discount, and drops removed ones", () => {
    const current = [row(1, 5, 10), row(2, 5, 10)];
    const { changes } = compareCopy(current, [copyRow(1, 5, 10), copyRow(4, 3, 7)], nothingSold, stock);
    expect(applyCopy(current, changes, usualDiscount(current)).map((r) => [r.productId, r.qty, r.rate, r.discountPct])).toEqual([
      [1, 5, 10, 20],
      [4, 3, 7, 20],
    ]);
  });
});

describe("usualDiscount and describeChange", () => {
  it("picks the discount most rows have", () => {
    expect(usualDiscount([row(1, 1, 1), row(2, 1, 1, { discountPct: 0 }), row(3, 1, 1)])).toBe(20);
    expect(usualDiscount([])).toBe(0);
  });
  it("says each change in a few words", () => {
    expect(describeChange({ partNo: "1301", description: "", oldQty: 46, newQty: 23, oldRate: 150, newRate: 150 })).toBe("1301 qty 46 → 23");
    expect(describeChange({ partNo: "1304", description: "", oldQty: 10, newQty: 0, oldRate: 220, newRate: null })).toBe(
      "1304 removed (was 10)",
    );
    expect(describeChange({ partNo: "7", description: "", oldQty: 0, newQty: 3, oldRate: null, newRate: 7 })).toBe("7 added (3)");
  });
});
