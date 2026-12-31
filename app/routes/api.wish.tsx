import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import db from "../db.server";
import { cleanHandles, hasWishlist, saveWishlist } from "../semafor/wish.server";

/**
 * Favourites from the store theme (snippet at the end of nottessa-v4): the whole list of product handles one browser keeps,
 * sent only after the visitor accepted cookies, with the same browser id as the Semafor pixel (_smf_dev).
 * Body is JSON sent as text/plain (no CORS preflight).
 */
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const hits = new Map<string, { n: number; t: number }>();

export const loader = async (_: LoaderFunctionArgs) => new Response(null, { status: 204, headers: CORS });

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  const now = Date.now(); const h = hits.get(ip);
  if (h && now - h.t < 600_000) { if (++h.n > 80) return new Response("slow down", { status: 429, headers: CORS }); } else hits.set(ip, { n: 1, t: now });
  if (hits.size > 5000) hits.clear();

  let b: any;
  try { b = JSON.parse((await request.text()).slice(0, 12_000)); } catch { return new Response("bad json", { status: 400, headers: CORS }); }
  const domain = typeof b?.shop === "string" ? b.shop.trim().toLowerCase().slice(0, 120) : "", deviceId = typeof b?.deviceId === "string" ? b.deviceId : "";
  if (!hasWishlist(domain) || !/^[a-z0-9]{8,64}$/i.test(deviceId) || !Array.isArray(b.list)) return new Response("missing", { status: 400, headers: CORS });
  const shop = await db.shop.findUnique({ where: { domain }, select: { id: true, uninstalledAt: true } });
  if (!shop || shop.uninstalledAt) return new Response("unknown shop", { status: 404, headers: CORS });
  await saveWishlist(shop.id, deviceId, cleanHandles(b.list), /^[A-Z]{2}$/.test(b.country) ? b.country : null);
  return new Response("ok", { headers: CORS });
};
