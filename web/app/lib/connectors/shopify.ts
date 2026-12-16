// Shopify Admin GraphQL — custom-app access token (shpat_…), orders + tagsAdd.
import { call, num } from "./http";
import type { Connector, NormOrder, NormAddress } from "./types";

const V = "2025-10";
export function shopify(_url: string, c: { token: string; domain: string }): Connector {
  const dom = c.domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const gql = async (query: string, variables?: any) => {
    const r = await call(`https://${dom}/admin/api/${V}/graphql.json`, { method: "POST", headers: { "X-Shopify-Access-Token": c.token, "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) });
    if (r?.errors) throw new Error(JSON.stringify(r.errors).slice(0, 300));
    return r.data;
  };
  const addr = (a: any): NormAddress | null => a ? ({ firstName: a.firstName, lastName: a.lastName, phone: a.phone, address1: a.address1, address2: a.address2, city: a.city, zip: a.zip, country: a.countryCodeV2 }) : null;
  const A = "firstName lastName phone address1 address2 city zip countryCodeV2";
  return {
    async fetchOrders(since, max) {
      const out: NormOrder[] = [];
      let after: string | null = null;
      do {
        const d: any = await gql(`query($q:String!,$after:String){orders(first:100,after:$after,query:$q,sortKey:CREATED_AT){pageInfo{hasNextPage endCursor} nodes{id name createdAt email phone clientIp displayFinancialStatus displayFulfillmentStatus paymentGatewayNames totalPriceSet{shopMoney{amount currencyCode}} shippingAddress{${A}} billingAddress{${A}}}}}`,
          { q: `created_at:>='${since.toISOString()}'`, after });
        for (const o of d.orders.nodes) out.push({
          id: o.id, name: o.name, createdAt: new Date(o.createdAt), email: o.email, phone: o.phone || o.shippingAddress?.phone || null,
          total: num(o.totalPriceSet?.shopMoney?.amount), currency: o.totalPriceSet?.shopMoney?.currencyCode, status: o.displayFulfillmentStatus,
          payment: (o.paymentGatewayNames || []).join(", ") || null, shipping: addr(o.shippingAddress), billing: addr(o.billingAddress), ip: o.clientIp,
        });
        after = d.orders.pageInfo.hasNextPage ? d.orders.pageInfo.endCursor : null;
      } while (after && out.length < max);
      return out.slice(0, max);
    },
    async mark(o, _t, level) {
      const d: any = await gql(`mutation($id:ID!,$tags:[String!]!){tagsAdd(id:$id,tags:$tags){userErrors{message}}}`, { id: o.id, tags: [level === "red" ? "Semafor 🔴" : "Semafor 🟡"] });
      const e = d?.tagsAdd?.userErrors?.[0]?.message; if (e) throw new Error(e);
    },
    async test() { const d: any = await gql(`{shop{name}}`); return d.shop.name; },
  };
}
