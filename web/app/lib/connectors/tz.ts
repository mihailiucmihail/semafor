/** "2026-12-16 14:05:00" in Romanian local time → Date. */
export function bucharest(s: string | null | undefined): Date {
  if (!s) return new Date(NaN);
  if (/[zZ]|[+-]\d\d:?\d\d$/.test(s)) return new Date(s);
  const iso = s.trim().replace(" ", "T");
  const asUtc = new Date(iso + "Z");
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Bucharest", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const p = Object.fromEntries(f.formatToParts(asUtc).map((x) => [x.type, x.value]));
  const local = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return new Date(asUtc.getTime() - (local - asUtc.getTime()));
}
const COUNTRY: Record<string, string> = { romania: "RO", "românia": "RO", moldova: "MD", "republica moldova": "MD", bulgaria: "BG", ungaria: "HU", hungary: "HU", germania: "DE", germany: "DE", italia: "IT", italy: "IT", spania: "ES", spain: "ES", franta: "FR", "franța": "FR", france: "FR", austria: "AT", polonia: "PL", poland: "PL" };
export function countryCode(v: string | null | undefined, fallback = "RO"): string {
  if (!v) return fallback;
  const t = v.trim();
  if (/^[A-Za-z]{2}$/.test(t)) return t.toUpperCase();
  return COUNTRY[t.toLowerCase()] ?? fallback;
}
/** "Popescu Ion" → first/last guess (only used for name matching, which never blocks alone). */
export function splitName(full: string | null | undefined) {
  const p = (full || "").trim().split(/\s+/).filter(Boolean);
  if (p.length < 2) return { firstName: p[0] ?? null, lastName: null };
  return { firstName: p.slice(0, -1).join(" "), lastName: p[p.length - 1] };
}
