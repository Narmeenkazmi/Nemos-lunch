/** Pakistan Standard Time (PKT, UTC+5, no DST) */
export const PAKISTAN_TZ = "Asia/Karachi";

/** Today's calendar date as YYYY-MM-DD in Pakistan (for logging & DB keys). */
export function getPakistanTodayString(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: PAKISTAN_TZ });
}

/** Add calendar days to a YYYY-MM-DD string (timezone-neutral). */
export function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + delta);
  const y2 = dt.getUTCFullYear();
  const m2 = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d2 = String(dt.getUTCDate()).padStart(2, "0");
  return `${y2}-${m2}-${d2}`;
}

/** Long label for a Pakistan calendar day (consistent server + client). */
export function formatPakistanLongDate(dateStr: string): string {
  return new Date(`${dateStr}T12:00:00+05:00`).toLocaleDateString("en-PK", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: PAKISTAN_TZ,
  });
}

/** Short label for carousel chips. */
export function formatPakistanShortDate(dateStr: string): string {
  return new Date(`${dateStr}T12:00:00+05:00`).toLocaleDateString("en-PK", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: PAKISTAN_TZ,
  });
}
