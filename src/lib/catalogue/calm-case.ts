// Short forms that stay in capitals when an ALL-CAPS name is shown in normal case.
const KEEP = new Set(["LED", "HID", "DRL", "USB", "ISI", "AC", "DC", "ABS", "GPS", "DVR", "HD", "RGB", "SMD", "COB", "SUV", "MUV", "PVC", "FM"]);

/**
 * "WIRING HARNESS" → "Wiring harness", for showing on screen only. Names that are not
 * all capitals are left as typed; short forms (LED) and words with digits (12V) stay as they are.
 */
export function calmCase(name: string): string {
  if (name !== name.toUpperCase() || !/[A-Z]/.test(name)) return name;
  let first = true;
  return name.replace(/[A-Z0-9]+/g, (w) => {
    const out = KEEP.has(w) || /\d/.test(w) ? w : first ? w[0] + w.slice(1).toLowerCase() : w.toLowerCase();
    first = false;
    return out;
  });
}
