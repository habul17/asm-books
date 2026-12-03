/**
 * A short key that changes whenever the data changes. An edit form keyed with it is built
 * again when a newer copy of the record arrives, so it never shows (and saves back) old values.
 */
export function dataKey(data: unknown): string {
  const text = JSON.stringify(data) ?? "";
  let hash = 0x811c9dc5; // FNV-1a
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}
