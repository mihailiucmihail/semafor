// Checkout check from the site script (no API key needed): the buyer typed an e-mail or phone in the shop's checkout;
// the answer only says whether to hide cash on delivery (ramburs). Nothing else about the list leaves the server.
import db from "./db.server";
import { scoreNormOrder } from "./check.server";
import { settingsOf } from "./settings";
import { quota } from "./plan.server";
import type { NormOrder } from "./connectors/types";

const RANK = { green: 0, yellow: 1, red: 2 } as const;
const stores = new Map<string, { at: number; v: { id: string; host: string; account: any } | null }>();
const hits = new Map<string, { n: number; at: number }>();

/** At most `max` calls a minute per key (an IP, a store), so the list can't be probed by trying e-mails. */
export function limited(key: string, max: number, now = Date.now()) {
  const h = hits.get(key);
  if (!h || now - h.at > 60e3) { hits.set(key, { n: 1, at: now }); if (hits.size > 5000) hits.clear(); return false; }
  h.n++;
  return h.n > max;
}

const str = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);

export async function codCheck(b: any, ip: string): Promise<{ h: 0 | 1 }> {
  const no = { h: 0 as const };
  if (!b || typeof b.k !== "string") return no;
  const email = str(b.email, 120), phone = str(b.phone, 30);
  if (!email && !phone) return no;
  if (limited("ip:" + ip, 20) || limited("k:" + b.k, 300)) return no;
  let c = stores.get(b.k);
  if (!c || Date.now() - c.at > 60e3) {
    const st = await db.store.findUnique({ where: { trackKey: b.k }, include: { account: true } });
    c = { at: Date.now(), v: st && st.active ? { id: st.id, host: new URL(st.url).hostname.replace(/^www\./, ""), account: st.account } : null };
    stores.set(b.k, c);
  }
  const s = c.v;
  if (!s) return no;
  let host = "";
  try { host = new URL(String(b.u)).hostname.replace(/^www\./, ""); } catch { return no; }
  if (host !== s.host && !host.endsWith("." + s.host) && !s.host.endsWith("." + host)) return no;
  const set = settingsOf(s.account.settings);
  if (set.hideCod === "off") return no;
  if ((await quota(s.account)).left <= 0) return no;   // no checks past the plan, as for orders
  const first = str(b.first, 60), last = str(b.last, 60);
  const o: NormOrder = {
    id: "checkout", name: "", createdAt: new Date(), email, phone, total: null, currency: null,
    shipping: { firstName: first, lastName: last, phone, address1: str(b.address, 150), city: str(b.city, 60), country: s.account.country || "RO" },
  };
  const r = await scoreNormOrder(s.account, o);
  const hide = RANK[r.level as keyof typeof RANK] >= RANK[set.hideCod];
  if (hide) {
    await db.visitEvent.create({ data: {
      storeId: s.id, deviceId: String(b.d || "x").slice(0, 64), sessionId: null, event: "cod_hidden", url: str(b.u, 500),
      data: { level: r.level, kinds: [...new Set(r.matched.map((m: any) => m.kind))], networkShops: r.networkShops },
      ip: ip.slice(0, 64) || null,
    } }).catch(() => {});
  }
  return { h: hide ? 1 : 0 };
}
