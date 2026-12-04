/**
 * A part's name without its category at the front, for lists that already show the
 * category: "Buzzer - DC Intermittent - 12V" in Buzzer reads "DC Intermittent - 12V".
 * A stray dash or comma left at the end ("3wire -") is trimmed too. Display only; the
 * saved name is unchanged. A name that is just the category stays whole.
 */
export function shortName(description: string, category: string | null | undefined): string {
  const tidy = (name: string) => name.replace(/[\s\-–—:/,]+$/, "") || name;
  const cat = category?.trim();
  if (!cat) return tidy(description);
  const escaped = cat.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // The category, then a separator (space, dash, colon, slash or comma), at the very start.
  const rest = description.replace(new RegExp(`^\\s*${escaped}(?:[\\s\\-–—:/,]+)`, "i"), "");
  return tidy(rest === description || rest.trim() === "" ? description : rest);
}
