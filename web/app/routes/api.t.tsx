import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import db from "~/lib/db.server";
import { scriptOrder } from "~/lib/script-order.server";

const EVENTS = new Set(["view", "product", "add_to_cart", "cart", "checkout", "contact", "order", "leave"]);
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const ok = () => new Response(null, { status: 204, headers: cors });
const stores = new Map<string, { id: string; host: string; at: number } | null>();

export const loader = (_: LoaderFunctionArgs) => ok();

export async function action({ request }: ActionFunctionArgs) {
  if (request.method === "OPTIONS") return ok();
  let b: any;
  try { b = JSON.parse((await request.text()).slice(0, 8000)); } catch { return ok(); }
  if (!b || typeof b.k !== "string" || !EVENTS.has(b.e) || typeof b.d !== "string") return ok();
  let s = stores.get(b.k);
  if (s === undefined || (s && Date.now() - s.at > 300e3)) {
    const st = await db.store.findUnique({ where: { trackKey: b.k }, select: { id: true, url: true, active: true } });
    s = st && st.active ? { id: st.id, host: new URL(st.url).hostname.replace(/^www\./, ""), at: Date.now() } : null;
    stores.set(b.k, s);
  }
  if (!s) return ok();
  // only events from the shop's own site (its domain or a subdomain)
  let host = "";
  try { host = new URL(String(b.u)).hostname.replace(/^www\./, ""); } catch { return ok(); }
  if (host !== s.host && !host.endsWith("." + s.host) && !s.host.endsWith("." + host)) return ok();
  const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null);
  await db.visitEvent.create({ data: {
    storeId: s.id, deviceId: String(b.d).slice(0, 64), sessionId: str(b.s, 64), event: b.e,
    url: str(b.u, 500), title: str(b.t, 200), referrer: str(b.r, 300) || null,
    utm: b.m && typeof b.m === "object" ? b.m : undefined, data: b.x && typeof b.x === "object" ? b.x : undefined,
    ip: (request.headers.get("x-forwarded-for") || "").split(",")[0].trim().slice(0, 64) || null,
    ua: (request.headers.get("user-agent") || "").slice(0, 300) || null,
  } }).catch(() => {});
  if (b.e === "order") await scriptOrder(s.id, String(b.d).slice(0, 64), b.x).catch((e) => console.error("[script-order]", e?.message));
  return ok();
}
