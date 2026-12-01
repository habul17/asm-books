// Items on an invoice, quote, sales order or challan are kept in part-number order,
// the way the shop reads them: 1304, 1321, 1708, 1723, 7416, 7416B, 7418. Rows typed
// by hand (no part number) stay at the bottom in the order they were added.

/** Compares part numbers the way people read them: numbers by value, then any letters. */
export const comparePartNo = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });

/** The rows in part-number order. Rows with the same part keep their order; rows without one go last. */
export function sortByPartNo<L extends { partNo: string | null }>(lines: L[]): L[] {
  const withPart = lines.filter((l) => l.partNo);
  const without = lines.filter((l) => !l.partNo);
  return [...withPart.sort((a, b) => comparePartNo(a.partNo as string, b.partNo as string)), ...without];
}

/** Adds a row in its place by part number, after any rows of the same part. Other rows do not move. */
export function insertByPartNo<L extends { partNo: string | null }>(lines: L[], line: L): L[] {
  const at = line.partNo
    ? lines.findIndex((l) => !l.partNo || comparePartNo(l.partNo, line.partNo as string) > 0)
    : -1;
  return at < 0 ? [...lines, line] : [...lines.slice(0, at), line, ...lines.slice(at)];
}
