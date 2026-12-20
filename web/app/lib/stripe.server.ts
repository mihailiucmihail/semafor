// Stripe for the Semafor Web plans: Checkout (subscription, RON), the customer portal, and the webhook that keeps Account.paidUntil.
// The secret key comes only from the environment (STRIPE_SECRET_KEY, put in Railway by the owner); the webhook endpoint and
// its signing secret are created by the app itself on first use and kept in Kv (or STRIPE_WEBHOOK_SECRET).
import db from "./db.server";
import { PLANS, type PlanKey } from "./plans";
export { verify } from "./stripe-sig";

const VERSION = "2024-06-20";   // fixed: subscription.current_period_end lives on the subscription in this version
const APP = () => (process.env.APP_URL || "").replace(/\/$/, "");
export const stripeOn = () => !!process.env.STRIPE_SECRET_KEY;

function form(o: Record<string, unknown>, pre = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null) continue;
    const key = pre ? `${pre}[${k}]` : k;
    if (typeof v === "object") form(v as Record<string, unknown>, key, out);
    else out.append(key, String(v));
  }
  return out;
}

export async function stripe(path: string, body?: Record<string, unknown>, method = body ? "POST" : "GET") {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Plata nu e încă pornită.");
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, "Stripe-Version": VERSION, ...(body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    body: body ? form(body).toString() : undefined,
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error?.message || `Stripe ${r.status}`);
  return j;
}

const EVENTS = ["checkout.session.completed", "customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted", "invoice.paid"];

/** Makes sure Stripe sends our webhook; returns the signing secret. */
export async function webhookSecret(): Promise<string | null> {
  if (process.env.STRIPE_WEBHOOK_SECRET) return process.env.STRIPE_WEBHOOK_SECRET;
  const kv = await db.kv.findUnique({ where: { key: "stripe_whsec" } });
  if (kv) return kv.value;
  if (!stripeOn() || !APP()) return null;
  const ep = await stripe("webhook_endpoints", { url: `${APP()}/api/stripe`, enabled_events: EVENTS, description: "Semafor Web — abonamente" });
  await db.kv.create({ data: { key: "stripe_whsec", value: ep.secret } });
  return ep.secret;
}

export async function checkoutUrl(account: { id: string; email: string; stripeCustomer: string | null }, plan: PlanKey) {
  await webhookSecret();
  const P = PLANS[plan];
  const s = await stripe("checkout/sessions", {
    mode: "subscription",
    locale: "ro",
    client_reference_id: account.id,
    ...(account.stripeCustomer ? { customer: account.stripeCustomer } : { customer_email: account.email }),
    line_items: { 0: { quantity: 1, price_data: { currency: "ron", unit_amount: P.lei * 100, recurring: { interval: "month" }, product_data: { name: `Semafor ${P.name}` } } } },
    metadata: { account: account.id, plan },
    subscription_data: { metadata: { account: account.id, plan } },
    allow_promotion_codes: true,
    billing_address_collection: "required",
    tax_id_collection: { enabled: true },
    success_url: `${APP()}/app/billing?ok=1`,
    cancel_url: `${APP()}/app/billing`,
  });
  return s.url as string;
}

/** Stripe's own page where the merchant changes the card, downloads invoices or cancels. */
export async function portalUrl(customer: string) {
  const body = { customer, return_url: `${APP()}/app/billing`, locale: "ro" };
  try { return (await stripe("billing_portal/sessions", body)).url as string; }
  catch (e: any) {
    if (!/configuration/i.test(String(e?.message))) throw e;   // the account has no portal set up yet: make a default one
    await stripe("billing_portal/configurations", {
      business_profile: { headline: "Semafor — abonament" },
      features: { invoice_history: { enabled: true }, payment_method_update: { enabled: true }, subscription_cancel: { enabled: true, mode: "at_period_end" } },
    });
    return (await stripe("billing_portal/sessions", body)).url as string;
  }
}

/** Copies a subscription's state onto the account. */
async function applySub(sub: any) {
  const accountId = sub?.metadata?.account;
  if (!accountId) return;
  const plan = sub.metadata.plan === "pro" ? "pro" : "start";
  const live = ["active", "trialing", "past_due"].includes(sub.status);
  const end = new Date((sub.current_period_end ?? sub.items?.data?.[0]?.current_period_end ?? 0) * 1000);
  await db.account.updateMany({
    where: { id: accountId },
    data: { plan, stripeCustomer: String(sub.customer), stripeSub: sub.id, paidUntil: live ? new Date(end.getTime() + 2 * 86400e3) : (sub.ended_at ? new Date(sub.ended_at * 1000) : end) },
  });
}

export async function handleEvent(ev: any) {
  const o = ev?.data?.object;
  if (!o) return;
  if (ev.type === "checkout.session.completed" && o.subscription) await applySub(await stripe(`subscriptions/${o.subscription}`));
  else if (ev.type.startsWith("customer.subscription.")) await applySub(await stripe(`subscriptions/${o.id}`));
  else if (ev.type === "invoice.paid" && o.subscription) await applySub(await stripe(`subscriptions/${o.subscription}`));
}
