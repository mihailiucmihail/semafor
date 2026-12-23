// Visitor's country → page language (23.12.2026). Railway sends no country header, so the IP is looked up in the
// DB-IP Lite country database (CC BY 4.0, credited in the page footer). Order: the language the visitor chose
// (cookie "sl", set by /<lang>) → the country of the IP → the browser's languages → English.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { Reader } from "mmdb-lib";
import { COUNTRY_LANG, LANGS, isLang, type Lang } from "./i18n";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let reader: Reader<any> | null | undefined;
function db() {
  if (reader !== undefined) return reader;
  try {
    const req = createRequire(import.meta.url);
    const file = req.resolve("@ip-location-db/dbip-country-mmdb/dbip-country.mmdb");
    reader = new Reader(readFileSync(file));
  } catch (e) {
    console.error("[geo] database not loaded", e);
    reader = null;
  }
  return reader;
}

export function clientIp(request: Request): string {
  const xf = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "";
  return xf.split(",")[0].trim();
}

export function countryOf(ip: string): string | null {
  if (!ip) return null;
  try {
    const r = db()?.get(ip) as { country_code?: string; country?: { iso_code?: string } } | null | undefined;
    const cc = r?.country_code || r?.country?.iso_code;
    return cc ? String(cc).toUpperCase() : null;
  } catch {
    return null;
  }
}

export function cookieLang(request: Request): Lang | null {
  const m = /(?:^|;\s*)sl=([a-z]{2})/.exec(request.headers.get("cookie") || "");
  return m && isLang(m[1]) ? m[1] : null;
}

export function browserLang(request: Request): Lang | null {
  const al = request.headers.get("accept-language") || "";
  for (const part of al.split(",")) {
    const code = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    const l = code === "gr" ? "el" : code;
    if (isLang(l)) return l;
  }
  return null;
}

export function pickLang(request: Request): Lang {
  const c = cookieLang(request);
  if (c) return c;
  const cc = countryOf(clientIp(request));
  if (cc && COUNTRY_LANG[cc]) return COUNTRY_LANG[cc];
  return browserLang(request) ?? "en"; // another country: the browser's language if we have it (a Romanian in Germany)
}

export { LANGS };
