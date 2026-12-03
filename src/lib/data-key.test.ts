import { describe, expect, it } from "vitest";

import { dataKey } from "./data-key";

describe("dataKey", () => {
  it("is the same for the same data", () => {
    expect(dataKey({ id: 1, lines: [{ partNo: "1005", qty: 2 }] })).toBe(dataKey({ id: 1, lines: [{ partNo: "1005", qty: 2 }] }));
  });
  it("changes when the data changes", () => {
    expect(dataKey({ id: 1, lines: [{ partNo: "1005" }] })).not.toBe(dataKey({ id: 1, lines: [{ partNo: "1005" }, { partNo: "1101" }] }));
    expect(dataKey({ amount: 100 })).not.toBe(dataKey({ amount: 101 }));
  });
  it("handles dates and undefined", () => {
    expect(dataKey({ d: new Date(0) })).not.toBe(dataKey({ d: new Date(1) }));
    expect(typeof dataKey(undefined)).toBe("string");
  });
});
