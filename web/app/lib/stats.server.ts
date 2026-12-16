// "Statistică": what every visitor did on the shop (from the tracking script), grouped per browser.
import db from "./db.server";

import { STEPS, sourceOf } from "./steps";
export { STEPS, STEP_RO, STEP_ICON, sourceOf } from "./steps";

export async function visitors(storeIds: string[], since: Date, filter?: string) {
  if (!storeIds.length) return { rows: [], funnel: {} as Record<string, number>, total: 0 };
  const ev = await db.visitEvent.findMany({ where: { storeId: { in: storeIds }, createdAt: { gte: since } }, orderBy: { createdAt: "asc" }, take: 30000, select: { deviceId: true, event: true, url: true, title: true, referrer: true, utm: true, data: true, createdAt: true, storeId: true } });
  const by = new Map<string, any>();
  for (const e of ev) {
    let v = by.get(e.deviceId);
    if (!v) { v = { deviceId: e.deviceId, storeId: e.storeId, first: e.createdAt, last: e.createdAt, pages: 0, steps: new Set<string>(), seconds: 0, source: null as string | null, contact: {} as any, products: [] as string[], lastUrl: null as string | null, lastTitle: null as string | null }; by.set(e.deviceId, v); }
    v.last = e.createdAt;
    if (!v.source && (e.event !== "leave")) v.source = sourceOf(e.utm, e.referrer);
    if (e.event === "view" || e.event === "product" || e.event === "cart" || e.event === "checkout" || e.event === "order") { v.pages++; v.lastUrl = e.url; v.lastTitle = e.title; }
    if (e.event !== "leave") v.steps.add(e.event === "cart" ? "add_to_cart" : e.event);
    v.steps.add("view");
    const d: any = e.data || {};
    if (e.event === "leave") v.seconds += Number(d.seconds) || 0;
    if (e.event === "contact") Object.assign(v.contact, d);
    if (e.event === "add_to_cart" && d.name && !v.products.includes(d.name)) v.products.push(d.name);
  }
  const ordered = await db.orderCheck.findMany({ where: { storeId: { in: storeIds }, deviceId: { in: [...by.keys()] } }, select: { deviceId: true, orderName: true, level: true } });
  for (const o of ordered) { const v = by.get(o.deviceId!); if (v) { v.order = { name: o.orderName, level: o.level }; v.steps.add("order"); } }
  const funnel: Record<string, number> = {};
  for (const s of STEPS) funnel[s] = 0;
  const rows = [...by.values()].map((v) => {
    for (const s of v.steps) if (s in funnel) funnel[s]++;
    const lastStep = [...STEPS].reverse().find((s) => v.steps.has(s)) || "view";
    return { ...v, steps: [...v.steps], lastStep };
  }).sort((a, b) => +b.last - +a.last);
  const f = filter === "cart" ? rows.filter((r) => r.steps.includes("add_to_cart") && !r.steps.includes("order"))
    : filter === "checkout" ? rows.filter((r) => r.steps.includes("checkout") && !r.steps.includes("order"))
    : filter === "contact" ? rows.filter((r) => r.steps.includes("contact") && !r.steps.includes("order"))
    : filter === "order" ? rows.filter((r) => r.steps.includes("order")) : rows;
  return { rows: f.slice(0, 300), funnel, total: rows.length };
}
