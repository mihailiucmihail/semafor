// Every 5 minutes: fetch new orders of every active store, score them, mark red / yellow ones in the shop, alert.
import db from "./db.server";
import { quota, limitReached } from "./plan.server";
import { connectorFor, scriptOnly } from "./connectors";
import { scoreNormOrder } from "./check.server";
import { settingsOf, REASON_RO } from "./settings";
import { normEmail, normPhone } from "../../core/normalize";
import type { NormOrder } from "./connectors/types";

const EVERY = 5 * 60e3;
const FIRST_DAYS = 30;     // a new store: last 30 days are checked (for the statistics) but never marked
const MAX_PER_RUN = 500;

export function verdictText(level: "red" | "yellow", r: { matched: any[]; networkShops: number; networkReasons: string[] }) {
  const parts: string[] = [];
  if (r.matched.length) parts.push("Pe lista neagră: " + [...new Set(r.matched.map((m) => `${m.raw} (${REASON_RO[m.reason] ?? m.reason})`))].join("; "));
  if (r.networkShops) parts.push(`Raportat de ${r.networkShops} alte magazine din rețea` + (r.networkReasons.length ? ": " + r.networkReasons.map((x) => REASON_RO[x] ?? x).join(", ") : ""));
  return `Semafor ${level === "red" ? "🔴 ROȘU" : "🟡 GALBEN"} — ${parts.join(". ")}`;
}

async function linkDevice(storeId: string, o: NormOrder) {
  const e = o.email ? normEmail(o.email) : null;
  const p = o.phone ? normPhone(o.phone, o.shipping?.country || "RO") : null;
  if (!e && !p) return null;
  const since = new Date(o.createdAt.getTime() - 3 * 86400e3);
  const ev = await db.visitEvent.findMany({ where: { storeId, event: "contact", createdAt: { gte: since } }, orderBy: { createdAt: "desc" }, take: 300, select: { deviceId: true, data: true } });
  for (const x of ev) {
    const d: any = x.data || {};
    if ((e && d.email && normEmail(d.email) === e) || (p && d.phone && normPhone(d.phone, "RO") === p)) return x.deviceId;
  }
  return null;
}

export async function alert(account: { email: string; settings: unknown }, store: { name: string }, o: NormOrder, level: string, text: string) {
  const s = settingsOf(account.settings);
  if (s.alertOn === "off" || (s.alertOn === "red" && level !== "red")) return;
  const key = process.env.RESEND_API_KEY; if (!key) return;
  const to = s.alertEmail || account.email;
  await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || "Semafor <alerte@semafor.app>", to: [to],
      subject: `${level === "red" ? "🔴" : "🟡"} Comanda ${o.name} — ${store.name}`,
      text: `${text}\n\nClient: ${[o.shipping?.firstName, o.shipping?.lastName].filter(Boolean).join(" ")} · ${o.email ?? ""} · ${o.phone ?? ""}\nTotal: ${o.total ?? ""} ${o.currency ?? ""}\n\nVezi comanda în Semafor: ${process.env.APP_URL || ""}/app/orders`,
    }),
  }).catch(() => {});
}

export async function syncStore(storeId: string) {
  const store = await db.store.findUnique({ where: { id: storeId }, include: { account: true } });
  if (!store || !store.active) return { fetched: 0 };
  if (scriptOnly(store)) return { fetched: 0 };      // no API key: orders come from the site script (script-order.server.ts)
  const con = connectorFor(store);
  const since = store.syncedUntil ?? new Date(Date.now() - FIRST_DAYS * 86400e3);
  let fetched = 0, flagged = 0;
  const q = await quota(store.account);
  if (q.left <= 0) { await limitReached(store.account); return { fetched: 0, limited: true }; }   // syncedUntil stays: after payment the waiting orders are checked
  let left = q.left, limited = false;
  try {
    const orders = await con.fetchOrders(new Date(since.getTime() - 10 * 60e3), MAX_PER_RUN);
    let newest = since;
    for (const o of orders) {
      if (isNaN(+o.createdAt)) continue;
      fetched++;
      if (o.createdAt > newest) newest = o.createdAt;
      const exists = await db.orderCheck.findUnique({ where: { storeId_orderId: { storeId: store.id, orderId: o.id } }, select: { id: true } });
      if (exists) continue;
      if (left <= 0) { limited = true; break; }
      left--;
      const r = await scoreNormOrder(store.account, o);
      const deviceId = await linkDevice(store.id, o).catch(() => null);
      const chk = await db.orderCheck.create({ data: {
        accountId: store.accountId, storeId: store.id, orderId: o.id, orderName: o.name, orderedAt: o.createdAt,
        total: o.total ?? null, currency: o.currency ?? null, status: o.status ?? null, payment: o.payment ?? null,
        customer: { name: [o.shipping?.firstName ?? o.billing?.firstName, o.shipping?.lastName ?? o.billing?.lastName].filter(Boolean).join(" "), email: o.email, phone: o.phone, address: o.shipping?.address1 ?? o.billing?.address1, city: o.shipping?.city ?? o.billing?.city, country: o.shipping?.country, ip: o.ip },
        level: r.level, score: r.score, networkShops: r.networkShops, matched: r.matched, deviceId,
      } });
      if (r.level === "green") continue;
      flagged++;
      const fresh = o.createdAt >= store.createdAt;   // never write on orders placed before the store was connected
      const text = verdictText(r.level as "red" | "yellow", r);
      if (fresh && store.markOrders && con.mark) {
        try { await con.mark(o, text, r.level as "red" | "yellow"); await db.orderCheck.update({ where: { id: chk.id }, data: { marked: true } }); }
        catch (e: any) { await db.orderCheck.update({ where: { id: chk.id }, data: { markError: String(e?.message || e).slice(0, 300) } }); }
      }
      if (fresh) await alert(store.account, store, o, r.level, text);
    }
    if (limited) {   // stop where the free orders ran out; the rest waits for a paid plan
      await db.store.update({ where: { id: store.id }, data: { lastSyncAt: new Date(), lastError: null } });
      await limitReached(store.account);
    } else await db.store.update({ where: { id: store.id }, data: { syncedUntil: newest > since ? newest : since, lastSyncAt: new Date(), lastError: null } });
  } catch (e: any) {
    await db.store.update({ where: { id: store.id }, data: { lastSyncAt: new Date(), lastError: String(e?.message || e).slice(0, 500) } });
    throw e;
  }
  return { fetched, flagged };
}

/** Re-checks the last 30 days of one account after the list changed (only the light, nothing is written in the shop). */
export async function recheckAccount(accountId: string) {
  const account = await db.account.findUnique({ where: { id: accountId } });
  if (!account) return;
  const rows = await db.orderCheck.findMany({ where: { accountId, orderedAt: { gte: new Date(Date.now() - 30 * 86400e3) } }, take: 2000 });
  for (const c of rows) {
    const cu: any = c.customer || {};
    const [firstName, ...rest] = String(cu.name || "").split(" ");
    const o: NormOrder = { id: c.orderId, name: c.orderName, createdAt: c.orderedAt, email: cu.email, phone: cu.phone, shipping: { firstName, lastName: rest.join(" ") || null, address1: cu.address, city: cu.city, country: cu.country } };
    const r = await scoreNormOrder(account, o);
    if (r.level !== c.level || r.score !== c.score || r.networkShops !== c.networkShops)
      await db.orderCheck.update({ where: { id: c.id }, data: { level: r.level, score: r.score, networkShops: r.networkShops, matched: r.matched } });
  }
}

declare global { var __smfSync: NodeJS.Timeout | undefined }
export function startSync() {
  if (globalThis.__smfSync || process.env.SYNC === "off") return;
  const run = async () => {
    const stores = await db.store.findMany({ where: { active: true }, select: { id: true } }).catch(() => []);
    for (const s of stores) await syncStore(s.id).catch((e) => console.error("[sync]", s.id, e?.message));
  };
  globalThis.__smfSync = setInterval(run, EVERY);
  setTimeout(run, 15e3);
}
