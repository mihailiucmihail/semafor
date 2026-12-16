// WooCommerce REST API v3 — consumer key/secret over HTTPS (Basic auth), private order notes.
import { call, num, origin } from "./http";
import { countryCode } from "./tz";
import type { Connector, NormOrder, NormAddress } from "./types";

export function woocommerce(shopUrl: string, c: { key: string; secret: string }): Connector {
  const base = origin(shopUrl) + "/wp-json/wc/v3";
  const auth = { Authorization: "Basic " + Buffer.from(`${c.key}:${c.secret}`).toString("base64") };
  const addr = (a: any): NormAddress | null => a && (a.address_1 || a.first_name) ? ({
    firstName: a.first_name || null, lastName: a.last_name || null, phone: a.phone || null,
    address1: a.address_1 || null, address2: a.address_2 || null, city: a.city || null, zip: a.postcode || null, country: countryCode(a.country),
  }) : null;
  const map = (o: any): NormOrder => ({
    id: String(o.id), name: String(o.number ?? o.id), createdAt: new Date(o.date_created_gmt ? o.date_created_gmt + "Z" : o.date_created),
    email: o.billing?.email || null, phone: o.billing?.phone || o.shipping?.phone || null,
    total: num(o.total), currency: o.currency ?? null, status: o.status ?? null, payment: o.payment_method_title || null,
    shipping: addr(o.shipping) ?? addr(o.billing), billing: addr(o.billing), ip: o.customer_ip_address || null,
  });
  return {
    async fetchOrders(since, max) {
      const out: NormOrder[] = [];
      for (let page = 1; page <= 50 && out.length < max; page++) {
        const q = new URLSearchParams({ after: since.toISOString().slice(0, 19), dates_are_gmt: "true", orderby: "date", order: "asc", per_page: "100", page: String(page), status: "any" });
        const rows: any[] = await call(`${base}/orders?${q}`, { headers: auth });
        out.push(...rows.map(map));
        if (rows.length < 100) break;
      }
      return out.slice(0, max);
    },
    async mark(o, text) {
      await call(`${base}/orders/${encodeURIComponent(o.id)}/notes`, { method: "POST", headers: { ...auth, "Content-Type": "application/json" }, body: JSON.stringify({ note: text, customer_note: false }) });
    },
    async test() {
      await call(`${base}/orders?per_page=1`, { headers: auth });
      return new URL(base).host;
    },
  };
}
