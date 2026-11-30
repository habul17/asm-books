import { describe, expect, it } from "vitest";

import {
  heldBySales,
  lotsOnHand,
  lotsValue,
  newestCost,
  priceSteps,
  rateForQty,
  takeOldestFirst,
  totalCost,
  unitCost,
  type Batch,
} from "./fifo";

// The owner's example: Monday 5 at ₹5, Tuesday 5 at ₹10.
const mon: Batch = { billId: 1, billNo: "A1", date: "2026-11-10", qty: 5, cost: 5 };
const tue: Batch = { billId: 2, billNo: "B7", date: "2026-11-11", qty: 5, cost: 10 };

describe("lotsOnHand", () => {
  it("keeps the newest pieces: after selling 2, three ₹5 and five ₹10 are left", () => {
    expect(lotsOnHand([tue, mon], 8, null).map((l) => [l.billNo, l.left, l.cost])).toEqual([
      ["A1", 3, 5],
      ["B7", 5, 10],
    ]);
  });
  it("puts stock from no bill first, as older stock", () => {
    expect(lotsOnHand([mon], 7, 4).map((l) => [l.billNo, l.left, l.cost])).toEqual([
      [null, 2, 4],
      ["A1", 5, 5],
    ]);
  });
  it("is empty with no stock", () => {
    expect(lotsOnHand([mon, tue], 0, null)).toEqual([]);
    expect(lotsOnHand([mon, tue], -2, null)).toEqual([]);
  });
  it("orders two bills of the same day by when they were entered", () => {
    const a = { ...mon, billId: 3, date: "2026-11-12" };
    const b = { ...tue, billId: 4, date: "2026-11-12" };
    expect(lotsOnHand([b, a], 10, null).map((l) => l.billId)).toEqual([3, 4]);
  });
});

describe("changing an older invoice", () => {
  // Bill A: 43 pieces, of which other sales hold 38. Bill B: 48, of which a later invoice holds 4.
  // The invoice being changed held 50, and nothing else is on the shelf.
  const a: Batch = { billId: 1, billNo: "A", date: "2026-10-29", qty: 43, cost: 394 };
  const b: Batch = { billId: 2, billNo: "B", date: "2026-11-20", qty: 48, cost: 394 };
  const held = new Map([
    [1, 38],
    [2, 4],
  ]);

  it("puts its pieces back only where other sales left room, the rest as older stock", () => {
    expect(lotsOnHand([a, b], 50, 394, held).map((l) => [l.billNo, l.left])).toEqual([
      [null, 1],
      ["A", 5],
      ["B", 44],
    ]);
  });

  it("never lets two sales take more from a bill than it had", () => {
    const first = takeOldestFirst(lotsOnHand([a, b], 50, 394, held), 44, 394).portions;
    const fromB = first.filter((p) => p.billId === 2).reduce((s, p) => s + p.qty, 0);
    // The later invoice then grows from 4 to 10 pieces: 6 left on the shelf plus its own 4.
    const later = takeOldestFirst(lotsOnHand([a, b], 10, 394, new Map([[1, 43], [2, fromB]])), 10, 394).portions;
    const laterFromB = later.filter((p) => p.billId === 2).reduce((s, p) => s + p.qty, 0);
    expect(fromB + laterFromB).toBeLessThanOrEqual(48);
  });

  it("is the same as before when nothing is held", () => {
    expect(lotsOnHand([a, b], 50, 394, new Map())).toEqual(lotsOnHand([a, b], 50, 394));
  });
});

describe("heldBySales", () => {
  it("adds up what each sale took from each bill", () => {
    const taken = [
      { invoiceId: 7, billId: 1, date: "2026-10-29", qty: 5 },
      { invoiceId: 8, billId: 1, date: "2026-10-29", qty: 3 },
      { invoiceId: 8, billId: 2, date: "2026-11-20", qty: 4 },
    ];
    expect(heldBySales(taken)).toEqual(
      new Map([
        [1, 8],
        [2, 4],
      ]),
    );
  });

  it("gives returned pieces back from the sale's newest bill first", () => {
    const taken = [
      { invoiceId: 8, billId: 1, date: "2026-10-29", qty: 3 },
      { invoiceId: 8, billId: 2, date: "2026-11-20", qty: 4 },
    ];
    expect(heldBySales(taken, new Map([[8, 5]]))).toEqual(new Map([[1, 2]]));
  });
});

describe("takeOldestFirst", () => {
  const lots = lotsOnHand([mon, tue], 8, null);
  it("takes 3 from the old bill and 2 from the new one", () => {
    const { portions, rest } = takeOldestFirst(lots, 5, 10);
    expect(portions.map((p) => [p.billNo, p.qty, p.cost])).toEqual([
      ["A1", 3, 5],
      ["B7", 2, 10],
    ]);
    expect(totalCost(portions)).toBe(35);
    expect(unitCost(portions)).toBe(7);
    expect(rest.map((l) => [l.billNo, l.left])).toEqual([["B7", 3]]);
  });
  it("marks pieces beyond the stock as short", () => {
    const { portions } = takeOldestFirst(lots, 10, 10);
    expect(portions.at(-1)).toMatchObject({ qty: 2, short: true, cost: 10 });
  });
  it("gives no total when a cost is unknown", () => {
    expect(totalCost(takeOldestFirst(lotsOnHand([], 3, null), 2, null).portions)).toBeNull();
  });
});

describe("rateForQty: one row at the highest price of the batches used", () => {
  // Selling price = cost + 20%.
  const steps = priceSteps(lotsOnHand([mon, tue], 8, null), newestCost([mon, tue], null), (c) => (c == null ? null : c * 1.2));
  it("2 pieces all from the old bill: the old price", () => {
    expect(rateForQty(steps, 2)).toBe(6);
    expect(rateForQty(steps, 3)).toBe(6);
  });
  it("5 pieces running into the new bill: all at the new price", () => {
    expect(rateForQty(steps, 5)).toBe(12);
  });
  it("a second row of the same part starts where the first ended", () => {
    expect(rateForQty(steps, 1, 3)).toBe(12);
    expect(rateForQty(steps, 1, 2)).toBe(6);
  });
  it("with no stock, the newest bill's price", () => {
    const none = priceSteps([], newestCost([mon, tue], null), (c) => c);
    expect(rateForQty(none, 4)).toBe(10);
  });
  it("one step when every batch has the same price (e.g. an MRP price list)", () => {
    expect(priceSteps(lotsOnHand([mon, tue], 8, null), 10, () => 99)).toEqual([{ from: 0, price: 99 }]);
  });
});

describe("lotsValue: stock on hand at what each batch cost", () => {
  it("adds each batch at its own price", () => {
    const lots = [
      { billId: 1, billNo: "A1", date: "2026-01-01", left: 40, cost: 120 },
      { billId: 2, billNo: "B7", date: "2026-03-01", left: 30, cost: 137.29 },
    ];
    expect(lotsValue(lots)).toEqual({ value: 8918.7, missingCost: false });
  });

  it("flags pieces with no known price and counts them as 0", () => {
    const lots = [
      { billId: null, billNo: null, date: null, left: 5, cost: null },
      { billId: 2, billNo: "B7", date: "2026-03-01", left: 2, cost: 10 },
    ];
    expect(lotsValue(lots)).toEqual({ value: 20, missingCost: true });
  });

  it("is 0 with nothing on hand", () => {
    expect(lotsValue([])).toEqual({ value: 0, missingCost: false });
  });
});
