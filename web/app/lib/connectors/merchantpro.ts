// MerchantPro REST API v2 — https://{shop}/api/v2/orders, HTTP Basic (key:secret), no webhooks.
import { call, num, origin } from "./http";
import { countryCode, splitName } from "./tz";
import type { Connector, NormOrder, NormAddress } from "./types";

export function merchantpro(shopUrl: string, c: { apiKey: string; apiSecret: string }): Connector {
  const base = origin(shopUrl) + "/api/v2";
  const headers = { Authorization: "Basic " + Buffer.from(`${c.apiKey}:${c.apiSecret}`).toString("base64"), "Content-Type": "application/json" };
  const addr = (o: any, p: "billing" | "shipping"): NormAddress | null => {
    if (!o[`${p}_name`] && !o[`${p}_address`]) return null;
    return { ...splitName(o[`${p}_name`]), phone: o[`${p}_phone`] ?? null, address1: o[`${p}_address`] ?? null, city: o[`${p}_city`] ?? null, zip: o[`${p}_postal_code`] ?? null, country: countryCode(o[`${p}_country_code`] || o[`${p}_country_name`]) };
  };
  const map = (o: any): NormOrder => ({
    id: String(o.id), name: String(o.id), createdAt: new Date(o.date_created),
    email: o.customer_email || null, phone: o.shipping_phone || o.billing_phone || null,
    total: num(o.total_amount), currency: o.currency ?? null,
    status: o.shipping_status_text || o.shipping_status || null, payment: o.payment_method_name || o.payment_method_code || null,
    shipping: addr(o, "shipping"), billing: addr(o, "billing"), ip: o.customer_ip_address ?? null,
  });
  return {
    async fetchOrders(since, max) {
      const out: NormOrder[] = [];
      for (let start = 0; start < 5000 && out.length < max; start += 100) {
        const q = new URLSearchParams({ created_after: since.toISOString(), sort: "date_created", start: String(start), limit: "100" });
        const body = await call(`${base}/orders?${q}`, { headers });
        const rows: any[] = body?.data ?? [];
        out.push(...rows.map(map));
        if (rows.length < 100) break;
      }
      return out.filter((o) => o.createdAt >= since).sort((a, b) => +a.createdAt - +b.createdAt).slice(0, max);
    },
    async mark(o, _text, level) {
      const cur = await call(`${base}/orders/${encodeURIComponent(o.id)}?fields=tags`, { headers });
      const names: string[] = (cur?.tags ?? []).map((t: any) => t?.name).filter(Boolean);
      const tag = level === "red" ? "Semafor ROȘU" : "Semafor GALBEN";
      if (names.includes(tag)) return;
      await call(`${base}/orders/${encodeURIComponent(o.id)}`, { method: "PATCH", headers, body: JSON.stringify({ tags: [...names, tag].map((name) => ({ name })) }) });
    },
    async test() {
      await call(`${base}/orders?limit=1`, { headers });
      return new URL(base).host;
    },
  };
}
