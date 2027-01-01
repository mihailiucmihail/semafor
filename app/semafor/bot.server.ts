// Robot or person: the User-Agent stored with each pixel event, plus the IP's host name (reverse DNS, cached).
import { promises as dns } from "node:dns";
import { botOf, type BotInfo } from "../../core/bot";

const cache = new Map<string, { host: string | null; at: number }>();
const DAY = 86_400_000;

async function hostOf(ip: string): Promise<string | null> {
  const c = cache.get(ip);
  if (c && Date.now() - c.at < DAY) return c.host;
  let host: string | null = null;
  try {
    const names = await Promise.race([dns.reverse(ip), new Promise<string[]>((_, rej) => setTimeout(() => rej(new Error("timeout")), 1500))]);
    host = names?.[0] ?? null;
  } catch { host = null; }
  cache.set(ip, { host, at: Date.now() });
  if (cache.size > 20_000) cache.delete(cache.keys().next().value as string);
  return host;
}

/** Robot verdict for each browser, from its events (newest User-Agent and IPs). At most `limit` DNS lookups, in parallel. */
export async function botsOf(rows: { deviceId: string; ip?: string | null; ua?: string | null }[], limit = 400): Promise<Map<string, BotInfo>> {
  const byDev = new Map<string, { ips: Set<string>; uas: Set<string> }>();
  for (const r of rows) {
    const e = byDev.get(r.deviceId) ?? byDev.set(r.deviceId, { ips: new Set(), uas: new Set() }).get(r.deviceId)!;
    if (r.ip) e.ips.add(r.ip);
    if (r.ua) e.uas.add(r.ua);
  }
  const out = new Map<string, BotInfo>();
  const ips = [...new Set([...byDev.values()].flatMap((e) => [...e.ips]))].slice(0, limit);
  const hosts = new Map<string, string | null>();
  for (let i = 0; i < ips.length; i += 40) {
    const part = ips.slice(i, i + 40);
    const got = await Promise.all(part.map((ip) => hostOf(ip)));
    part.forEach((ip, k) => hosts.set(ip, got[k]));
  }
  for (const [dev, e] of byDev) {
    let v: BotInfo = null;
    for (const ua of e.uas) { v = botOf(ua, null); if (v) break; }
    if (!v) for (const ip of e.ips) { v = botOf(null, hosts.get(ip) ?? null); if (v) break; }
    out.set(dev, v);
  }
  return out;
}
