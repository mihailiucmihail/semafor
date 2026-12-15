// E-mail to the merchant the moment Semafor hides the payment methods for someone (Dec 2026, the owner: "чтобы он
// точно не навредил, не блокировал оплату" — a wrong block must be seen the same day, not weeks later).
//
// Called from /api/attempt for every checkout step the pixel reports. The payment Function hides payment only when
// the buyer's e-mail or phone is on the shop's own list (see blocklistPayload: addresses and devices no longer block),
// so the alert uses exactly that rule. One e-mail per blacklist entry per day. Never throws.
import db from "../db.server";
import { unauthenticated } from "../shopify.server";
import { SECRET } from "./shop.server";
import { buildIdentifiers } from "./entries.server";
import { planOf } from "./plan.server";
import { can } from "../../core/plans";
import { hmacId } from "../../core/hash";

const REASON: Record<string, { ro: string; en: string }> = {
  refuz_colet: { ro: "a refuzat un colet cu plata ramburs", en: "refused a cash-on-delivery parcel" },
  return_no_reason: { ro: "returnări frecvente fără motiv", en: "frequent returns without a valid reason" },
  chargeback: { ro: "plată cu cardul contestată (chargeback)", en: "disputed card payment (chargeback)" },
  return_fraud: { ro: "fraudă la retur", en: "return fraud" },
  abuse: { ro: "amenințări / insulte", en: "threats / insults" },
  other: { ro: "alt motiv", en: "other reason" },
};
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const PROD_CLIENT_ID = "ff9a2bc78999c0b605d1fd3a38678477";

let emailCache = new Map<string, { at: number; email: string | null }>();
async function shopEmail(domain: string) {
  const c = emailCache.get(domain);
  if (c && Date.now() - c.at < 6 * 3600_000) return c.email;
  let email: string | null = null;
  try {
    const { admin } = await unauthenticated.admin(domain);
    const r: any = await (await (admin as any).graphql(`query { shop { email contactEmail } }`)).json();
    email = r?.data?.shop?.contactEmail || r?.data?.shop?.email || null;
  } catch (e: any) { console.error("[semafor] block alert shop email", e?.message || e); }
  emailCache.set(domain, { at: Date.now(), email });
  return email;
}

export async function alertBlockedAttempt(
  shop: { id: string; domain: string; plan: string | null; country: string },
  typed: { email?: string | null; phone?: string | null; firstName?: string | null; lastName?: string | null; city?: string | null; country?: string | null },
  cart: { total?: number | null; currency?: string | null; items?: { title: string; qty: number }[] | null },
) {
  try {
    if (!process.env.RESEND_API_KEY || process.env.BLOCK_ALERTS === "off") return;
    if (!can(planOf(shop), "checkout_block")) return;
    if (!typed.email && !typed.phone) return;
    const ids = buildIdentifiers({ email: typed.email ?? undefined, phone: typed.phone ?? undefined, reason: "other" }, typed.country || shop.country)
      .filter((i) => i.kind === "email" || i.kind === "phone")
      .map((i) => ({ ...i, hash: hmacId(SECRET, i.kind, i.normalized) }));
    if (!ids.length) return;
    const hits = (await db.identifier.findMany({
      where: { shopId: shop.id, hash: { in: ids.map((i) => i.hash) }, entry: { OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] } },
      select: { hash: true, entry: { select: { id: true, reason: true, createdAt: true, orderName: true, source: true } } },
    })) as any[];
    if (!hits.length) return;
    const entry = hits.map((h) => h.entry).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))[0];
    const matched = ids.filter((i) => hits.some((h) => h.hash === i.hash));

    // once per entry per day
    const key = `block-alert:${shop.id}:${entry.id}:${new Date().toISOString().slice(0, 10)}`;
    const fresh = await db.appKv.create({ data: { key, value: "1" } }).then(() => true, () => false);
    if (!fresh) return;

    const to = await shopEmail(shop.domain);
    if (!to) return;
    const ro = shop.country === "RO" || shop.country === "MD";
    const L = (r: string, e: string) => (ro ? r : e);
    const store = shop.domain.replace(/\.myshopify\.com$/, "");
    const handle = process.env.SHOPIFY_API_KEY === PROD_CLIENT_ID ? "semafor" : "semafor-app";
    const link = `https://admin.shopify.com/store/${store}/apps/${handle}/app/blacklist/${entry.id}`;
    const name = [typed.firstName, typed.lastName].filter(Boolean).join(" ") || L("Fără nume", "No name");
    const items = (cart.items || []).slice(0, 5).map((i) => `${esc(i.title)}${i.qty > 1 ? ` × ${i.qty}` : ""}`).join("<br>");
    const total = cart.total != null ? `${cart.total} ${esc(cart.currency || "")}` : "";
    const reason = (REASON[entry.reason] || REASON.other)[ro ? "ro" : "en"];
    const since = new Date(entry.createdAt).toLocaleDateString(ro ? "ro-RO" : "en-GB");
    const row = (k: string, v: string) => v ? `<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top">${k}</td><td style="padding:4px 0">${v}</td></tr>` : "";
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a;max-width:560px">
<h2 style="margin:0 0 8px">${L("Semafor a ascuns plata la finalizarea comenzii", "Semafor hid the payment methods at checkout")}</h2>
<p style="margin:0 0 14px;color:#444">${L("Clientul nu poate plăti, deci comanda nu se plasează. Verificați că blocarea e corectă.", "The buyer cannot pay, so the order can't be placed. Please check the block is right.")}</p>
<table style="border-collapse:collapse;font-size:14px">
${row(L("Client", "Buyer"), esc(name) + (typed.city ? `, ${esc(typed.city)}` : ""))}
${row(L("Potrivire cu lista", "Matched"), matched.map((m) => `${m.kind === "email" ? "E-mail" : L("Telefon", "Phone")}: <b>${esc(m.raw)}</b>`).join("<br>"))}
${row(L("În listă din", "On the list since"), `${since} — ${esc(reason)}${entry.orderName ? ` (${esc(entry.orderName)})` : ""}`)}
${row(L("Coș", "Cart"), [items, total && `<b>${total}</b>`].filter(Boolean).join("<br>"))}
</table>
<p style="margin:18px 0 6px"><a href="${link}" style="display:inline-block;background:#1a1a1a;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">${L("Deschide clientul în Semafor", "Open the buyer in Semafor")}</a></p>
<p style="color:#666;font-size:13px;margin:10px 0 0">${L("Dacă e o greșeală, scoateți clientul din lista neagră: plata apare imediat. Primiți cel mult un e-mail pe zi pentru același client.", "If it's a mistake, remove the buyer from the blacklist: payment shows again right away. At most one e-mail a day per buyer.")}</p></div>`;
    const { sendMail } = await import("./recovery.server");
    const from = `alerts@${process.env.SEMAFOR_MAIL_DOMAIN || "semafor.kastelmail.com"}`;
    await sendMail({ to, subject: L(`Semafor: plata ascunsă pentru ${name}`, `Semafor: payment hidden for ${name}`), html, fromName: "Semafor", fromEmail: from });
  } catch (e: any) {
    console.error("[semafor] block alert", e?.message || e);
  }
}
