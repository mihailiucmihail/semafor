// Gomag Public API — https://apidocs.gomag.ro (headers Apikey + ApiShop, leaky-bucket rate limit, no webhooks).
import { call, ymd, num, origin } from "./http";
import { bucharest, countryCode } from "./tz";
import type { Connector, NormOrder, NormAddress } from "./types";

const BASE = "https://api.gomag.ro/api/v1";

export function gomag(shopUrl: string, c: { apiKey: string }): Connector {
  const shop = origin(shopUrl);
  const headers = { Apikey: c.apiKey, ApiShop: shop };
  const addr = (a: any): NormAddress | null => a ? ({
    firstName: a.firstname ?? null, lastName: a.lastname ?? null, phone: a.phone ?? null,
    address1: a.address ?? null, city: a.city ?? null, zip: a.zipcode ?? null, country: countryCode(a.country),
  }) : null;
  const map = (o: any): NormOrder => ({
    id: String(o.id), name: String(o.number ?? o.id), createdAt: bucharest(o.date),
    email: o.shipping?.email || o.billing?.email || null,
    phone: o.shipping?.phone || o.billing?.phone || null,
    total: num(o.total), currency: o.currency ?? null, status: o.status ?? null, payment: o.payment?.name ?? null,
    shipping: addr(o.shipping), billing: addr(o.billing),
  });
  const list = (body: any): any[] => Array.isArray(body) ? body : body?.orders ? (Array.isArray(body.orders) ? body.orders : Object.values(body.orders)) : [];
  return {
    async fetchOrders(since, max) {
      const out: NormOrder[] = [];
      for (let page = 1; page <= 50 && out.length < max; page++) {
        const q = new URLSearchParams({ startDate: ymd(new Date(since.getTime() - 86400e3)), page: String(page), limit: "100" });
        const body = await call(`${BASE}/order/read/json?${q}`, { headers });
        const rows = list(body);
        for (const o of rows) { const n = map(o); if (n.createdAt >= since) out.push(n); }
        const pages = Number(body?.pages ?? 0);
        if (!rows.length || (pages && page >= pages)) break;
      }
      return out.sort((a, b) => +a.createdAt - +b.createdAt).slice(0, max);
    },
    async mark(o, text) {
      const fd = new FormData();
      fd.set("data", JSON.stringify({ order: o.id, note: text }));
      await call(`${BASE}/order/note/add/json`, { method: "POST", headers, body: fd });
    },
    async test() {
      const body = await call(`${BASE}/order/read/json?${new URLSearchParams({ startDate: ymd(new Date(Date.now() - 86400e3)), page: "1" })}`, { headers });
      if (body && typeof body === "object" && (body.error || body.errors)) throw new Error(String(body.message || body.error || JSON.stringify(body.errors)));
      return new URL(shop).host;
    },
  };
}
