import type { ActionFunctionArgs } from "@remix-run/node";
import { handleEvent, verify, webhookSecret } from "~/lib/stripe.server";
import { syncStore } from "~/lib/sync.server";
import db from "~/lib/db.server";

export async function action({ request }: ActionFunctionArgs) {
  const raw = await request.text();
  const secret = await webhookSecret().catch(() => null);
  if (!secret || !verify(raw, request.headers.get("stripe-signature"), secret)) return new Response("bad signature", { status: 400 });
  const ev = JSON.parse(raw);
  try { await handleEvent(ev); }
  catch (e) { console.error("[stripe]", e); return new Response("retry", { status: 500 }); }
  // a fresh payment: check the orders that waited
  const md = ev?.data?.object?.metadata;
  const acc = md?.purpose === "semafor" ? md.account : null;
  if (acc && ev.type === "checkout.session.completed") {
    const stores = await db.store.findMany({ where: { accountId: acc, active: true }, select: { id: true } });
    for (const s of stores) syncStore(s.id).catch(() => {});
  }
  return new Response("ok");
}
export const loader = () => new Response("Method Not Allowed", { status: 405 });
