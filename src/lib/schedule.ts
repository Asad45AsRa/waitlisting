// Daily reset clock. Winners change once a day at 12:00 AM (midnight) in this USA time zone.
// Change it with RESET_TIMEZONE in .env.local (e.g. America/Los_Angeles, America/Chicago, UTC). DST is handled automatically.
export const RESET_TZ = process.env.RESET_TIMEZONE || "America/New_York";

function parts(ms: number) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: RESET_TZ, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const o: Record<string, number> = {};
  for (const p of f.formatToParts(new Date(ms))) if (p.type !== "literal") o[p.type] = Number(p.value);
  return o;
}

/** Offset (ms) of RESET_TZ from UTC at that moment. */
function offset(ms: number) {
  const s = Math.floor(ms / 1000) * 1000;
  const p = parts(s);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - s;
}

/** "YYYY-MM-DD" of the given moment in the reset time zone. */
export function dayKey(ms = Date.now()): string {
  const p = parts(ms);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** The previous calendar day (YYYY-MM-DD) of a dayKey. */
export function prevDayKey(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

/** Next 12:00 AM in the reset time zone (as a UTC Date). */
export function nextResetAt(ms = Date.now()): Date {
  const p = parts(ms);
  const guess = Date.UTC(p.year, p.month - 1, p.day + 1, 0, 0, 0);
  let r = guess - offset(guess);
  r = guess - offset(r);
  return new Date(r);
}