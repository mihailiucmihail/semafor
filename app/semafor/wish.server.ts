// Storefront favourites (hearts) for stores whose theme has a wishlist: saving and the admin list.
import db from "../db.server";
import { classifyTouch, pickTouch, adFullLabel, learnNames } from "../../core/adattr";

type Admin = { graphql: (q: string, o?: any) => Promise<Response> };

/** Stores whose theme reports favourites (Nottessa; more through env SEMAFOR_WISH_SHOPS). */
const WISH_SHOPS = ["8w4g-t6wmwu-t0.myshopify.com", ...(process.env.SEMAFOR_WISH_SHOPS || "").split(",")].map((s) => s.trim().toLowerCase()).filter(Boolean);
export const hasWishlist = (domain: string | null | undefined) => WISH_SHOPS.includes(String(domain || "").toLowerCase());

export const HANDLE_RE = /^[\p{L}\p{N}][\p{L}\p{N}_-]{0,120}$/u;
/** Valid, unique handles from the browser, at most 60. */
export const cleanHandles = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string").map((x) => x.trim().toLowerCase()).filter((x) => HANDLE_RE.test(x)))].slice(0, 60) : []);

/** The browser sends its whole list each time: listed = active, everything else it had before = removed. */
export async function saveWishlist(shopId: string, deviceId: string, handles: string[], country: string | null) {
  const old = await db.wishItem.findMany({ where: { shopId, deviceId }, select: { id: true, handle: true, active: true } });
  const had = new Map(old.map((o) => [o.handle, o]));
  const fresh = handles.filter((h) => !had.has(h));
  const back = old.filter((o) => !o.active && handles.includes(o.handle)).map((o) => o.id);
  const gone = old.filter((o) => o.active && !handles.includes(o.handle)).map((o) => o.id);
  if (fresh.length) await db.wishItem.createMany({ data: fresh.map((handle) => ({ shopId, deviceId, handle, country })), skipDuplicates: true });
  if (back.length) await db.wishItem.updateMany({ where: { id: { in: back } }, data: { active: true } });
  if (gone.length) await db.wishItem.updateMany({ where: { id: { in: gone } }, data: { active: false } });
}

const SRC: Record<string, string> = { meta_ads: "Реклама Meta", google_ads: "Реклама Google", google_shopping: "Google (бесплатно)", google: "Поиск Google", email: "Письмо", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", direct: "Прямой заход", other: "Другой сайт", unknown: "" };

export type WishProduct = { handle: string; title: string; image: string | null; adminId: string | null; status: string | null; now: number; removed: number; last: string };
export type WishPerson = { dev: string; name: string | null; email: string | null; country: string | null; source: string; ordered: boolean; hasClient: boolean; last: string; items: string[] };

async function products(admin: Admin, handles: string[]) {
  const out = new Map<string, { title: string; image: string | null; id: string; status: string }>();
  for (let i = 0; i < handles.length; i += 40) {
    const part = handles.slice(i, i + 40);
    const vars = Object.fromEntries(part.map((h, k) => [`h${k}`, { handle: h }]));
    const q = `query(${part.map((_, k) => `$h${k}: ProductIdentifierInput!`).join(",")}){ ${part.map((_, k) => `p${k}: productByIdentifier(identifier: $h${k}){ id title status featuredMedia{ preview{ image{ url(transform:{maxWidth:240}) } } } }`).join(" ")} }`;
    try {
      const j: any = await (await admin.graphql(q, { variables: vars })).json();
      part.forEach((h, k) => { const p = j.data?.[`p${k}`]; if (p) out.set(h, { title: p.title, id: p.id, status: p.status, image: p.featuredMedia?.preview?.image?.url ?? null }); });
    } catch (e: any) { console.error("[semafor] wishlist products", e?.message || e); }
  }
  return out;
}

export async function wishReport(admin: Admin, shopId: string) {
  const rows = await db.wishItem.findMany({ where: { shopId }, orderBy: { updatedAt: "desc" }, take: 5000 });
  const byHandle = new Map<string, WishProduct>(), byDev = new Map<string, WishPerson>();
  for (const r of rows) {
    const p = byHandle.get(r.handle) ?? { handle: r.handle, title: r.handle, image: null, adminId: null, status: null, now: 0, removed: 0, last: r.updatedAt.toISOString() };
    if (r.active) p.now++; else p.removed++;
    byHandle.set(r.handle, p);
    if (!r.active) continue;
    const d = byDev.get(r.deviceId) ?? { dev: r.deviceId, name: null, email: null, country: r.country, source: "", ordered: false, hasClient: false, last: r.updatedAt.toISOString(), items: [] };
    d.items.push(r.handle); byDev.set(r.deviceId, d);
  }
  const info = await products(admin, [...byHandle.keys()].slice(0, 200));
  for (const p of byHandle.values()) { const i = info.get(p.handle); if (i) { p.title = i.title; p.image = i.image; p.adminId = i.id.split("/").pop() ?? null; p.status = i.status; } }

  const people = [...byDev.values()].slice(0, 200), ids = people.map((d) => d.dev);
  if (ids.length) {
    const [touches, attempts, leads, camps] = await Promise.all([
      db.adTouch.findMany({ where: { shopId, deviceId: { in: ids } }, orderBy: { createdAt: "asc" }, take: 5000 }),
      db.checkoutAttempt.findMany({ where: { shopId, deviceId: { in: ids } }, orderBy: { createdAt: "asc" }, take: 5000, select: { deviceId: true, email: true, firstName: true, lastName: true, event: true, country: true } }),
      db.popupLead.findMany({ where: { shopId, deviceId: { in: ids } }, select: { deviceId: true, email: true } }),
      db.adTouch.findMany({ where: { shopId, campaignId: { not: null } }, select: { campaignId: true, campaign: true }, orderBy: { createdAt: "desc" }, take: 3000 }),
    ]);
    const names = learnNames(camps as any[]), who = new Map(people.map((d) => [d.dev, d]));
    for (const a of attempts as any[]) {
      const d = who.get(a.deviceId)!; d.hasClient = true;
      if (a.email) d.email = a.email;
      const n = [a.firstName, a.lastName].filter(Boolean).join(" "); if (n) d.name = n;
      if (a.event === "completed") d.ordered = true;
      if (!d.country && a.country) d.country = a.country;
    }
    for (const l of leads) { const d = who.get(l.deviceId)!; if (!d.email) d.email = l.email; }
    for (const d of people) {
      const t = pickTouch((touches as any[]).filter((x) => x.deviceId === d.dev), new Date(d.last));
      if (!t) continue;
      const v = classifyTouch(t as any);
      d.source = v.channel === "meta_ads" ? adFullLabel(v, names) || SRC.meta_ads : v.channel === "other" ? (t as any).source || (t as any).referrer || SRC.other : SRC[v.channel] || "";
    }
  }
  return {
    products: [...byHandle.values()].sort((a, b) => b.now - a.now || b.removed - a.removed || (a.last < b.last ? 1 : -1)),
    people, hearts: rows.filter((r) => r.active).length, visitors: byDev.size,
  };
}
