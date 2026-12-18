/**
 * Where did ONE order come from? (Semafor block on the order page + a tag in the orders list)
 *  - Shopify's customerJourneySummary (first / last visit, UTM, landing page) → core/adattr.ts decides the channel:
 *    Meta ad, Google ad (click id in the link), free Google Shopping listing, Google search, Instagram, e-mail, direct…
 *  - a picture of what the buyer saw: the Meta ad's cover (Meta API, env META_ADS_TOKEN) or, for Google, the photo of
 *    the product the visit landed on (that is the photo of the Google Shopping listing).
 *  - order tag "Source: …" / "Sursă: …" (replaces an older one of ours), so the list shows it without opening the order.
 * Never throws.
 */
import { orderSource, productHandle, isMetaId, type Channel, type OrderSource } from "../../core/adattr";

type Admin = { graphql: (q: string, o?: any) => Promise<Response> };

async function gql(admin: Admin, q: string, variables?: any) {
  const r = await admin.graphql(q, variables ? { variables } : undefined);
  const j: any = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 300));
  return j.data;
}

export const SOURCE_TAG: Record<"ro" | "en", Record<Channel, string>> = {
  en: {
    meta_ads: "Source: Meta ad", google_ads: "Source: Google ad", google_shopping: "Source: Google (free, product)", google: "Source: Google search",
    email: "Source: e-mail", instagram: "Source: Instagram", facebook: "Source: Facebook", tiktok: "Source: TikTok",
    direct: "Source: direct", other: "Source: other site", unknown: "",
  },
  ro: {
    meta_ads: "Sursă: reclamă Meta", google_ads: "Sursă: reclamă Google", google_shopping: "Sursă: Google (gratuit, produs)", google: "Sursă: căutare Google",
    email: "Sursă: e-mail", instagram: "Sursă: Instagram", facebook: "Sursă: Facebook", tiktok: "Sursă: TikTok",
    direct: "Sursă: direct", other: "Sursă: alt site", unknown: "",
  },
};
const isOurTag = (t: string) => t.startsWith("Source: ") || t.startsWith("Sursă: ");

export type Origin = OrderSource & {
  ready: boolean;
  at: string | null;            // time of the visit that brought the order
  landing: string | null;       // page it landed on (path)
  referrer: string | null;      // host
  image: string | null;         // ad cover / product photo
  imageKind: "ad" | "product" | null;
  product: string | null;       // product title (Google)
  adName: string | null;        // Meta ad name
  campaignName: string | null;  // Meta campaign name
  link: string | null;          // Meta: ad preview link
};

const VISIT = `occurredAt source sourceType referrerUrl landingPage utmParameters{ source medium campaign content term }`;

// ── Meta: the ad behind a visit (name or id in utm_content) → cover picture ─────────────────────────
type MetaHit = { id: string; name: string; campaign: string | null; image: string | null; link: string | null };
const metaCache = new Map<string, { t: number; v: MetaHit | null }>();
const metaAccount = (shopDomain: string) => {
  try { const m = JSON.parse(process.env.META_AD_ACCOUNTS || "{}"); if (m[shopDomain]) return String(m[shopDomain]); } catch { /* bad JSON: fall back */ }
  return process.env.META_STORE_AD_ACCOUNT || "act_1514522812566848";
};
async function metaAd(shopDomain: string, ad: string | null, campaign: string | null): Promise<MetaHit | null> {
  const token = process.env.META_ADS_TOKEN;
  if (!token || (!ad && !campaign)) return null;
  const key = `${shopDomain}|${ad}|${campaign}`;
  const c = metaCache.get(key);
  if (c && Date.now() - c.t < 6 * 3600_000) return c.v;
  const v = process.env.META_API_VERSION || "v23.0";
  // thumbnail_url is 64 px by default: ask for a bigger one
  const fields = "id,name,campaign{name},creative.thumbnail_width(480).thumbnail_height(480){thumbnail_url,image_url},preview_shareable_link";
  const pick = (a: any): MetaHit => ({
    id: String(a.id), name: String(a.name || ""), campaign: a.campaign?.name ?? null,
    image: a.creative?.image_url || a.creative?.thumbnail_url || null, link: a.preview_shareable_link || null,
  });
  let hit: MetaHit | null = null;
  try {
    if (ad && isMetaId(ad)) {
      const j: any = await (await fetch(`https://graph.facebook.com/${v}/${ad}?fields=${encodeURIComponent(fields)}&access_token=${token}`, { signal: AbortSignal.timeout(10_000) })).json();
      if (!j.error) hit = pick(j);
    } else if (ad) {
      const filtering = JSON.stringify([{ field: "ad.name", operator: "EQUAL", value: ad }]);
      const j: any = await (await fetch(`https://graph.facebook.com/${v}/${metaAccount(shopDomain)}/ads?fields=${encodeURIComponent(fields)}&filtering=${encodeURIComponent(filtering)}&limit=5&access_token=${token}`, { signal: AbortSignal.timeout(10_000) })).json();
      const list: any[] = j.data ?? [];
      const a = list.find((x) => !campaign || x.campaign?.name === campaign) ?? list[0];
      if (a) hit = pick(a);
    }
  } catch (e: any) {
    console.error("[semafor] origin meta", e?.message || e);
  }
  metaCache.set(key, { t: Date.now(), v: hit });
  return hit;
}

async function productOf(admin: Admin, handle: string | null) {
  if (!handle) return null;
  try {
    const d = await gql(admin, `query($h:String!){ productByIdentifier(identifier:{ handle:$h }){ title featuredMedia{ preview{ image{ url(transform:{ maxWidth:480, maxHeight:480 }) } } } } }`, { h: handle });
    const p = d?.productByIdentifier;
    return p ? { title: String(p.title || ""), image: p.featuredMedia?.preview?.image?.url ?? null } : null;
  } catch (e: any) {
    console.error("[semafor] origin product", e?.message || e);
    return null;
  }
}

const path = (u: string | null | undefined) => { if (!u) return null; try { const x = new URL(u); return x.pathname; } catch { return String(u).split("?")[0]; } };
const host = (u: string | null | undefined) => { if (!u) return null; try { return new URL(u).host.replace(/^www\./, ""); } catch { return null; } };

/**
 * Source of one order (+ picture). With `tag`, also puts the "Source: …" tag on the order when the journey is ready.
 * tagLang: order tags stay Romanian or English (filters other tools rely on).
 */
export async function orderOrigin(admin: Admin, shopDomain: string, orderId: string, opts: { tag?: boolean; tagLang?: "ro" | "en" } = {}): Promise<Origin | null> {
  try {
    const d = await gql(admin, `query($id:ID!){ order(id:$id){ id tags customerJourneySummary{ ready firstVisit{ ${VISIT} } lastVisit{ ${VISIT} } } } }`, { id: orderId });
    const o = d?.order;
    if (!o) return null;
    const j = o.customerJourneySummary;
    const src = orderSource(j);
    const visit = src.touch === "first" ? j?.firstVisit : src.touch === "last" ? j?.lastVisit : null;
    const out: Origin = {
      ...src, ready: !!j?.ready, at: visit?.occurredAt ?? null, landing: path(visit?.landingPage), referrer: host(visit?.referrerUrl),
      image: null, imageKind: null, product: null, adName: null, campaignName: null, link: null,
    };
    if (src.channel === "meta_ads") {
      const m = await metaAd(shopDomain, src.ad, src.campaign);
      if (m) { out.image = m.image; out.imageKind = m.image ? "ad" : null; out.adName = m.name || null; out.campaignName = m.campaign; out.link = m.link; }
      else { out.adName = src.ad && !isMetaId(src.ad) ? src.ad : null; out.campaignName = src.campaign && !isMetaId(src.campaign) ? src.campaign : null; }
    }
    if (!out.image) {
      // Google Shopping shows the product's photo; for the other channels the product they landed on helps too
      const p = await productOf(admin, productHandle(visit?.landingPage) ?? productHandle(j?.firstVisit?.landingPage) ?? productHandle(j?.lastVisit?.landingPage));
      if (p) { out.product = p.title || null; out.image = p.image; out.imageKind = p.image ? "product" : null; }
    }
    if (opts.tag && out.ready && src.channel !== "unknown") {
      const want = SOURCE_TAG[opts.tagLang ?? "en"][src.channel];
      const tags: string[] = o.tags ?? [];
      const stale = tags.filter((t) => isOurTag(t) && t !== want);
      if (stale.length) await gql(admin, `mutation($id:ID!,$tags:[String!]!){ tagsRemove(id:$id,tags:$tags){ userErrors{ message } } }`, { id: orderId, tags: stale });
      if (want && !tags.includes(want)) await gql(admin, `mutation($id:ID!,$tags:[String!]!){ tagsAdd(id:$id,tags:$tags){ userErrors{ message } } }`, { id: orderId, tags: [want] });
    }
    return out;
  } catch (e: any) {
    console.error("[semafor] origin", shopDomain, orderId, e?.message || e);
    return null;
  }
}

/**
 * New order (webhook): Shopify often fills the journey a little after the order is created, so try now and again
 * after 2 and 10 minutes until it is ready.
 */
export function tagOrderOrigin(admin: Admin, shopDomain: string, orderId: string, tagLang: "ro" | "en") {
  const tries = [0, 2 * 60_000, 10 * 60_000];
  const run = async (i: number) => {
    const r = await orderOrigin(admin, shopDomain, orderId, { tag: true, tagLang });
    if ((!r || !r.ready) && i + 1 < tries.length) setTimeout(() => void run(i + 1), tries[i + 1] - tries[i]).unref?.();
  };
  void run(0);
}

// ── Many orders at once (statistics list): channel + campaign, cached ──────────────────────────────
const srcCache = new Map<string, { t: number; v: { channel: Channel; campaign: string | null } }>();
/** Source of up to a few hundred orders (ids "gid://shopify/Order/…" or bare numbers), 100 per Admin call. Never throws. */
export async function orderSources(admin: Admin, ids: string[]): Promise<Map<string, { channel: Channel; campaign: string | null }>> {
  const out = new Map<string, { channel: Channel; campaign: string | null }>();
  const gid = (x: string) => (x.startsWith("gid://") ? x : `gid://shopify/Order/${x}`);
  const todo: string[] = [];
  for (const raw of [...new Set(ids)].slice(0, 500)) {
    const c = srcCache.get(gid(raw));
    if (c && Date.now() - c.t < 30 * 60_000) out.set(raw, c.v); else todo.push(raw);
  }
  for (let i = 0; i < todo.length; i += 100) {
    const part = todo.slice(i, i + 100);
    try {
      const d = await gql(admin, `query($ids:[ID!]!){ nodes(ids:$ids){ ... on Order { id customerJourneySummary{ ready firstVisit{ ${VISIT} } lastVisit{ ${VISIT} } } } } }`, { ids: part.map(gid) });
      for (const n of (d?.nodes ?? []) as any[]) {
        if (!n?.id) continue;
        const s = orderSource(n.customerJourneySummary);
        const v = { channel: s.channel, campaign: s.channel === "meta_ads" || s.channel === "google_ads" ? (s.campaign && !isMetaId(s.campaign) ? s.campaign : null) : null };
        if (n.customerJourneySummary?.ready || s.channel !== "unknown") srcCache.set(n.id, { t: Date.now(), v });
        const raw = part.find((x) => gid(x) === n.id);
        if (raw) out.set(raw, v);
      }
    } catch (e: any) {
      console.error("[semafor] orderSources", e?.message || e);
    }
  }
  return out;
}
