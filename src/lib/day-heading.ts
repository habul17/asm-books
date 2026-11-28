const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const utc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

/**
 * A heading for a day in a list: "Today", "Yesterday", "Sat, 15 Nov" this year, or
 * "15 Nov 2025" for another year. Both dates are YYYY-MM-DD in India time.
 */
export function dayHeading(iso: string, today: string): string {
  const day = iso.slice(0, 10);
  const diff = Math.round((utc(today) - utc(day)) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  const d = new Date(utc(day));
  const dayMonth = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return day.slice(0, 4) === today.slice(0, 4) ? `${DAYS[d.getUTCDay()]}, ${dayMonth}` : `${dayMonth} ${day.slice(0, 4)}`;
}
