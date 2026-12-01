import { describe, expect, it } from "vitest";

import { insertByPartNo, sortByPartNo } from "./line-order";

const row = (partNo: string | null, tag = "") => ({ partNo, tag });
const parts = (ls: { partNo: string | null; tag: string }[]) => ls.map((l) => `${l.partNo ?? "-"}${l.tag}`);

describe("sortByPartNo", () => {
  it("orders part numbers by value, letters after the plain number", () => {
    expect(parts(sortByPartNo([row("7418B"), row("1723"), row("7416B"), row("1304"), row("7416"), row("2101A"), row("2101")]))).toEqual([
      "1304", "1723", "2101", "2101A", "7416", "7416B", "7418B",
    ]);
  });
  it("puts rows typed by hand last, in their own order, and keeps rows of the same part in order", () => {
    expect(parts(sortByPartNo([row(null, "x"), row("2105", "a"), row(null, "y"), row("1007"), row("2105", "b")]))).toEqual([
      "1007", "2105a", "2105b", "-x", "-y",
    ]);
  });
  it("does not change the rows it was given", () => {
    const input = [row("2"), row("1")];
    sortByPartNo(input);
    expect(parts(input)).toEqual(["2", "1"]);
  });
});

describe("insertByPartNo", () => {
  const list = [row("1304"), row("1821"), row("7418B"), row(null, "x")];
  it("puts a new part in its place", () => {
    expect(parts(insertByPartNo(list, row("1723")))).toEqual(["1304", "1723", "1821", "7418B", "-x"]);
  });
  it("puts a part after every row with a smaller number, before rows typed by hand", () => {
    expect(parts(insertByPartNo(list, row("9001")))).toEqual(["1304", "1821", "7418B", "9001", "-x"]);
  });
  it("adds a row typed by hand at the bottom", () => {
    expect(parts(insertByPartNo(list, row(null, "y")))).toEqual(["1304", "1821", "7418B", "-x", "-y"]);
  });
  it("puts a part first when it is the smallest", () => {
    expect(parts(insertByPartNo(list, row("1001")))[0]).toBe("1001");
  });
});
