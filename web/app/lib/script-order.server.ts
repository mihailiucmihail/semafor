// Orders reported by the site script ("thank you" page) for stores without an API key.
// The script sends what the buyer typed in the checkout (e-mail, phone, name, address) and the order number it can read.
import db from "./db.server";
import { scoreNormOrder } from "./check.server";
import { alert, verdictText } from "./sync.server";
import type { NormOrder } from "./connectors/types";
import { scriptOnly } from "./connectors";
import { quota, limitReached } from "./plan.server";

const str = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);

export async function scriptOrder(storeId: string, deviceId: string, data: any) {
  const store = await db.store.findUnique({ where: { id: storeId }, include: { account: true } });
  if (!store || !store.active || !scriptOnly(store)) return;   // stores with an API key get their orders from the API
  if ((await quota(store.account)).left <= 0) { await limitReached(store.account); return; }   // free orders used up
  const d = data && typeof data === "object" ? data : {};
  // fill gaps from what this visitor typed in the last 3 hours (other tabs / pages of the checkout)
  const since = new Date(Date.now() - 3 * 3600e3);
  const ev = await db.visitEvent.findMany({ where: { storeId, deviceId, event: "contact", createdAt: { gte: since } }, orderBy: { createdAt: "desc" }, take: 50, select: { data: true } });
  const pick = (k: string) => str(d[k], 150) ?? ev.map((e: any) => str(e.data?.[k], 150)).find(Boolean) ?? null;
  const email = pick("email"), phone = pick("phone");
  let first = pick("first"), last = pick("last");
  const full = pick("name");
  if (!first && !last && full) { const p = full.split(/\s+/); last = p.length > 1 ? p.pop()! : null; first = p.join(" "); }
  if (!email && !phone && !first && !last) return;          // nothing to check
  const now = new Date();
  const no = str(d.orderNo, 40);
  const orderId = no ? `site-${no}` : `site-${deviceId.slice(0, 16)}-${Math.floor(now.getTime() / 600e3)}`; // same visitor, same 10 min = one order
  const exists = await db.orderCheck.findUnique({ where: { storeId_orderId: { storeId, orderId } }, select: { id: true } });
  if (exists) return;
  const t = parseFloat(String(d.total ?? ""));
  const total = isFinite(t) && t >= 0 && t < 1e7 ? Math.round(t * 100) / 100 : null;
  const currency = str(d.currency, 5)?.toUpperCase() ?? null;
  const o: NormOrder = {
    id: orderId, name: no ? `#${no}` : "(din site)", createdAt: now, email, phone, total, currency,
    shipping: { firstName: first, lastName: last, phone, address1: pick("address"), city: pick("city"), country: store.account.country || "RO" },
  };
  const r = await scoreNormOrder(store.account, o);
  await db.orderCheck.create({ data: {
    accountId: store.accountId, storeId, orderId, orderName: o.name, orderedAt: now, total, currency,
    customer: { name: [first, last].filter(Boolean).join(" "), email, phone, address: o.shipping?.address1, city: o.shipping?.city, country: o.shipping?.country, source: "site" },
    level: r.level, score: r.score, networkShops: r.networkShops, matched: r.matched, deviceId,
  } }).catch(() => null);
  if (r.level !== "green") await alert(store.account, store, o, r.level, verdictText(r.level as "red" | "yellow", r));
}
