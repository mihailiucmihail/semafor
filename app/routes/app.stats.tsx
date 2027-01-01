import type { LoaderFunctionArgs } from "@remix-run/node";
import { orderSources } from "../semafor/origin.server";
import { useLoaderData, useSearchParams } from "@remix-run/react";
import { useEffect, useState } from "react";
import { Page, Layout, Card, BlockStack, InlineGrid, InlineStack, Text, IndexTable, Badge, Select, Banner, Box, Link, Avatar, Button, TextField } from "@shopify/polaris";
import { PersonIcon, ShieldNoneIcon, AlertTriangleIcon, ShieldPersonIcon, EmailIcon, PhoneIcon, OrderIcon, SearchIcon } from "@shopify/polaris-icons";
import { Kpi, SignalStrip, SectionHead, IdLine, Lamp } from "../components/semafor-ui";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import { requireFeature } from "../semafor/plan.server";
import { enrichFromShopify } from "../semafor/recovery.server";
import { popupLeadMap } from "../semafor/popup.server";
import { attributionSummary, backfillAttribution } from "../semafor/attribution.server";
import { AttrKpi } from "../components/attribution";
import db from "../db.server";
import { botsOf } from "../semafor/bot.server";
import { classifyTouch, learnNames, adFullLabel, pickTouch } from "../../core/adattr";
import { memo } from "../semafor/memo.server";
import { ensureShop, SECRET } from "../semafor/shop.server";
import { buildIdentifiers, nameOnlyEntries, nameOnlyHit } from "../semafor/entries.server";
import { hmacId } from "../../core/hash";
import { normEmail, normPhone, normName } from "../../core/normalize";
import { useT, useLang, dateLocale, type TKey } from "../i18n";

const DAY = 86_400_000;
const PAGE = 20, SPAGE = 10, TTL = 10 * 60_000;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session, redirect, admin } = await authenticate.admin(request);
  const shop = await ensureShop(session.shop, session.accessToken ?? "");
  requireFeature(shop, "checkout_stats", redirect);
  const sp = new URL(request.url).searchParams;
  const f = sp.get("f") || "";
  const days = Math.min(90, Math.max(1, Number(sp.get("d")) || 30));
  // how many rows the page shows ("Arată încă" adds a page); only these rows are sent to the browser
  const n = Math.min(2000, Math.max(PAGE, Number(sp.get("n")) || PAGE));
  const sn = Math.min(50, Math.max(SPAGE, Number(sp.get("sn")) || SPAGE));
  // the heavy part (every checkout step of the period) is computed at most every 10 minutes per shop and period
  const c = await memo(`stats:${shop.id}:${days}`, TTL, () => computeStats(shop, admin, days), sp.get("fresh") === "1");
  const storeHandle = session.shop.replace(".myshopify.com", "");
  // ?q= search: name, e-mail, phone (any spelling), city, order number — over every buyer of the last 90 days
  const q = (sp.get("q") || "").trim().slice(0, 100);
  let rows: any[];
  let found: FoundOrder[] = [];
  if (q) {
    // orders of this person: by phone (Semafor's hashes — Shopify search can't look up a shipping phone),
    // otherwise Shopify's own order search (name, e-mail, order number)
    found = await findOrders(admin, shop, q).catch((e) => { console.error("[stats] search", e); return []; });
    const ids = new Set(found.map((o) => o.id));
    const wide = days >= 90 ? c : await memo(`stats:${shop.id}:90`, TTL, () => computeStats(shop, admin, 90));
    rows = wide.lists.all.map(wide.row).filter((r: any) => matchesQuery(r, q) || (r.orderId && ids.has(`gid://shopify/Order/${r.orderId}`)));
  } else {
    const pick = c.lists[f as keyof typeof c.lists] ?? c.lists.all;
    rows = pick.map(c.row);
  }
  // where each shown order came from (Meta ad / Google ad / search…), from Shopify's visit data
  const shownRows = rows.slice(0, n);
  const withOrder = shownRows.filter((r: any) => r.orderId).map((r: any) => String(r.orderId));
  if (withOrder.length) {
    const src = await orderSources(admin as any, withOrder).catch(() => new Map());
    for (const r of shownRows) if (r.orderId && src.has(String(r.orderId))) r.src = src.get(String(r.orderId));
  }
  return {
    days, f, q, found, since: c.since, at: c.at, n, sn,
    kpi: c.kpi, orders: c.orders,
    suspicious: c.suspicious.slice(0, sn), suspiciousTotal: c.suspicious.length,
    devices: shownRows, devicesTotal: rows.length,
    storeHandle, attr: c.attr, robotsHidden: (c as any).robotsHidden ?? 0,
  };
};

type FoundOrder = { id: string; num: string; name: string; customer: string; email: string; createdAt: string; status: string; level: string | null };

const QFIND = `#graphql
query($q: String!) { orders(first: 25, query: $q, sortKey: CREATED_AT, reverse: true) { nodes { id name createdAt email displayFinancialStatus displayFulfillmentStatus cancelledAt
  shippingAddress { name } customer { displayName } } } }`;
const QNODES = `#graphql
query($ids: [ID!]!) { nodes(ids: $ids) { ... on Order { id name createdAt email displayFinancialStatus displayFulfillmentStatus cancelledAt
  shippingAddress { name } customer { displayName } } } }`;

async function findOrders(admin: any, shop: { id: string; country: string }, q: string): Promise<FoundOrder[]> {
  const raw = q.replace(/[\s()+.-]/g, "");
  const nodes = new Map<string, any>();
  if (/^\d{6,}$/.test(raw)) {
    const p = normPhone(q, shop.country);
    const h = p ? hmacId(SECRET, "phone", p) : null;
    const ids = h ? ((await db.orderCheck.findMany({ where: { shopId: shop.id, personHashes: { has: h } }, select: { orderId: true }, orderBy: { checkedAt: "desc" }, take: 25 })) as any[]).map((r) => r.orderId) : [];
    if (ids.length) { const j: any = await (await admin.graphql(QNODES, { variables: { ids } })).json(); for (const o of j?.data?.nodes ?? []) if (o?.id) nodes.set(o.id, o); }
  }
  if (!nodes.size) {
    const term = /^#?\d{1,6}$/.test(q.trim()) ? `name:#${q.trim().replace(/^#/, "")}` : q.trim();
    const j: any = await (await admin.graphql(QFIND, { variables: { q: term } })).json();
    for (const o of j?.data?.orders?.nodes ?? []) if (o?.id) nodes.set(o.id, o);
  }
  const list = [...nodes.values()];
  const checks = list.length ? ((await db.orderCheck.findMany({ where: { shopId: shop.id, orderId: { in: list.map((o) => o.id) } }, select: { orderId: true, level: true, networkLevel: true } })) as any[]) : [];
  const rank: Record<string, number> = { green: 0, yellow: 1, red: 2 };
  const lvl = new Map(checks.map((c) => [c.orderId, (rank[c.networkLevel] ?? 0) > (rank[c.level] ?? 0) ? c.networkLevel : c.level]));
  return list.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).map((o) => ({
    id: o.id, num: String(o.id).split("/").pop()!, name: o.name, customer: o.shippingAddress?.name || o.customer?.displayName || "", email: o.email || "",
    createdAt: o.createdAt, status: o.cancelledAt ? "CANCELLED" : `${o.displayFinancialStatus}|${o.displayFulfillmentStatus}`, level: lvl.get(o.id) ?? null,
  }));
}

/** One search box for everything a buyer typed: words must all appear; a phone matches by its last 9 digits. */
function matchesQuery(r: any, q: string): boolean {
  const hay = [r.id, r.dev, ...r.names, ...r.emails, ...r.phones, r.city, r.popup, r.orderName, ...(r.matched || [])].filter(Boolean).join(" ").toLowerCase();
  const digits = [...r.phones, r.orderName || ""].map((p: string) => p.replace(/\D/g, ""));
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => {
    const d = w.replace(/\D/g, "");
    if (d.length >= 6 && d.length === w.replace(/[\s+()#.-]/g, "").length) return digits.some((p) => p.includes(d.slice(-9)));
    return hay.includes(w.replace(/^#/, "")) || hay.includes(w);
  });
}

async function computeStats(shop: Awaited<ReturnType<typeof ensureShop>>, admin: any, days: number) {
  await enrichFromShopify(admin as any, shop.id, 14).catch(() => 0);
  const since = new Date(Date.now() - days * DAY);

  const attempts = (await db.checkoutAttempt.findMany({ where: { shopId: shop.id, createdAt: { gt: since } }, orderBy: { createdAt: "asc" }, take: 20000 })) as any[];

  // blacklist lookup for every identity tried in checkout (one query)
  const perAttempt = attempts.map((a) => buildIdentifiers({ email: a.email ?? undefined, phone: a.phone ?? undefined, firstName: a.firstName ?? undefined, lastName: a.lastName ?? undefined, address1: a.address1 ?? undefined, city: a.city ?? undefined, reason: "other" }, shop.country)
    .filter((i) => ["email", "phone", "name_address", "address"].includes(i.kind))
    .map((i) => ({ ...i, hash: hmacId(SECRET, i.kind, i.normalized) })));
  const hashes = [...new Set(perAttempt.flat().map((i) => i.hash))];
  const hits = hashes.length ? ((await db.identifier.findMany({ where: { shopId: shop.id, hash: { in: hashes } }, select: { hash: true, entry: { select: { reason: true, createdAt: true } } } })) as any[]) : [];
  // only tries made while the customer was already on the list count as "blacklisted tried" / "slipped through"
  const hitAt = new Map<string, number>();
  for (const h of hits) { const at = +new Date(h.entry.createdAt); if (!hitAt.has(h.hash) || at < hitAt.get(h.hash)!) hitAt.set(h.hash, at); }
  const nameOnly = await nameOnlyEntries(shop.id);

  type Dev = { id: string; first: Date; last: Date; emails: Set<string>; phones: Set<string>; names: Set<string>; steps: number; completed: boolean; matched: string[]; events: string[]; orderId: string | null; city: string | null; items: any[] | null };
  const devs = new Map<string, Dev>();
  attempts.forEach((a, idx) => {
    const d: Dev = devs.get(a.deviceId) ?? { id: a.deviceId, first: a.createdAt, last: a.createdAt, emails: new Set<string>(), phones: new Set<string>(), names: new Set<string>(), steps: 0, completed: false, matched: [] as string[], events: [] as string[], orderId: null, city: null, items: null };
    d.last = a.createdAt; d.steps++;
    if (!d.events.includes(a.event)) d.events.push(a.event);
    if (a.orderId) d.orderId = a.orderId;
    if (a.city) d.city = a.city;
    if (Array.isArray(a.items) && a.items.length) d.items = a.items; // what was in the cart / checkout last
    if (a.event === "completed") d.completed = true;
    const e = a.email && normEmail(a.email); if (e) d.emails.add(a.email);
    const p = a.phone && normPhone(a.phone, shop.country); if (p) d.phones.add(a.phone);
    const n = normName(a.firstName, a.lastName); if (n) d.names.add([a.firstName, a.lastName].filter(Boolean).join(" "));
    let hitNow = false;
    for (const i of perAttempt[idx]) if (hitAt.has(i.hash) && hitAt.get(i.hash)! <= +a.createdAt) { hitNow = true; if (!d.matched.includes(i.raw)) d.matched.push(i.raw); }
    if (nameOnly.length && nameOnlyHit(nameOnly, a.firstName, a.lastName, a.createdAt)) { hitNow = true; const raw = [a.firstName, a.lastName].filter(Boolean).join(" "); if (!d.matched.includes(raw)) d.matched.push(raw); }
    if (hitNow && !(d as any).blackSince) (d as any).blackSince = a.createdAt;
    if (a.event === "completed" && (d as any).blackSince) (d as any).completedAfter = true;
    devs.set(a.deviceId, d);
  });
  // "cart" rows (before checkout) only matter for browsers whose e-mail is known from the pop-up
  const leads = await popupLeadMap(shop.id, [...devs.keys()]);
  const inCheckout = (d: Dev) => d.events.some((e) => e !== "cart");
  const allRaw = [...devs.values()].filter((d) => inCheckout(d) || leads.has(d.id));
  // robots (Meta / Google product checkers, scripts, browsers in data centres) are not buyers: hidden from the lists and counts
  const robots = new Set<string>();
  try {
    const ids = new Set(allRaw.map((d) => d.id));
    const bots = await botsOf(attempts.filter((a) => ids.has(a.deviceId)), 800);
    for (const [k, v] of bots) if (v) robots.add(k);
  } catch { /* DNS unavailable → nothing hidden */ }
  const all = allRaw.filter((d) => d.completed || !robots.has(d.id));
  const checkoutDevs = all.filter(inCheckout);
  const black = all.filter((d) => d.matched.length);
  const hopping = all.filter((d) => d.emails.size >= 3 || d.phones.size >= 3 || d.names.size >= 3 || d.emails.size + d.phones.size + d.names.size >= 6);
  const slipped = black.filter((d) => (d as any).completedAfter);

  const checks = (await db.orderCheck.findMany({ where: { shopId: shop.id, checkedAt: { gt: since } }, select: { level: true, networkLevel: true } })) as any[];
  const rank = { green: 0, yellow: 1, red: 2 } as const;
  const lv = (c: any) => (rank[c.networkLevel as keyof typeof rank] > rank[c.level as keyof typeof rank] ? c.networkLevel : c.level);
  const orders = { green: checks.filter((c) => lv(c) === "green").length, yellow: checks.filter((c) => lv(c) === "yellow").length, red: checks.filter((c) => lv(c) === "red").length };

  const suspicious = [...new Set([...black, ...hopping])]
    .sort((a, b) => +b.last - +a.last).slice(0, 50)
    .map((d) => ({ id: d.id.slice(0, 6), last: d.last, emails: [...d.emails], phones: [...d.phones], names: [...d.names], matched: d.matched, completed: d.matched.length ? !!(d as any).completedAfter : d.completed, hopping: hopping.includes(d) }));

  // every device, newest first, with the order it ended in (if any)
  const orderIds = all.map((d) => d.orderId).filter(Boolean) as string[];
  const names = orderIds.length ? ((await db.orderCheck.findMany({ where: { shopId: shop.id, orderId: { in: orderIds } }, select: { orderId: true, orderName: true } })) as any[]) : [];
  const nameOf = new Map(names.map((n) => [n.orderId, n.orderName]));
  // recovery e-mails per buyer: how many were sent and whether she came back / ordered after the first one
  const sends = (await db.emailSend.findMany({ where: { shopId: shop.id, status: "sent", kind: { not: "welcome" }, createdAt: { gt: new Date(+since - 7 * DAY) } }, select: { deviceId: true, email: true, kind: true, createdAt: true }, orderBy: { createdAt: "asc" } })) as any[];
  const byDev = new Map<string, any[]>(), byMail = new Map<string, any[]>();
  for (const x of sends) {
    (byDev.get(x.deviceId) ?? byDev.set(x.deviceId, []).get(x.deviceId)!).push(x);
    const m = String(x.email).toLowerCase(); (byMail.get(m) ?? byMail.set(m, []).get(m)!).push(x);
  }
  const lastAt = new Map<string, Date>(); // last checkout activity per device
  for (const a of attempts) lastAt.set(a.deviceId, a.createdAt);
  const mailInfo = (d: any) => {
    const list = new Map<string, any>();
    for (const x of byDev.get(d.id) ?? []) list.set(x.kind + +x.createdAt, x);
    const lead = leads.get(d.id)?.email;
    for (const e of [...(d.emails as Set<string>), ...(lead ? [lead] : [])]) for (const x of byMail.get(e.toLowerCase()) ?? []) list.set(x.kind + +x.createdAt, x);
    const all = [...list.values()].sort((a, b) => +a.createdAt - +b.createdAt);
    if (!all.length) return null;
    const first = all[0].createdAt;
    const back = +(lastAt.get(d.id) ?? 0) > +first;
    const orderedAfter = d.completed && +(lastAt.get(d.id) ?? 0) > +first;
    return { count: all.length, kinds: all.map((x) => x.kind), last: all[all.length - 1].createdAt, back, orderedAfter };
  };
  const newest = (l: Dev[]) => [...l].sort((a, b) => +b.last - +a.last).slice(0, 2000);
  const lists = { all: newest(all), black: newest(black), slipped: newest(slipped), hopping: newest(hopping), ordered: newest(all.filter((d) => d.completed)) };
  // ad that brought the browser (theme UTM visits, owner store) → shown as a badge
  const adOf = new Map<string, string>();
  const visitOf = new Map<string, { channel: string; campaign: string | null }>(); // same, when it was not a Meta ad
  try {
    const ids = [...new Set(Object.values(lists).flat().map((d) => d.id))].slice(0, 5000);
    const ts = ids.length ? ((await db.adTouch.findMany({ where: { shopId: shop.id, deviceId: { in: ids } }, orderBy: { createdAt: "asc" }, select: { deviceId: true, createdAt: true, source: true, medium: true, campaign: true, content: true, term: true, fbclid: true, referrer: true } })) as any[]) : [];
    const names = learnNames((await db.adTouch.findMany({ where: { shopId: shop.id, campaignId: { not: null } }, select: { campaignId: true, campaign: true }, orderBy: { createdAt: "desc" }, take: 3000 })) as any[]);
    const byDev = new Map<string, any[]>();
    for (const t of ts) (byDev.get(t.deviceId) ?? byDev.set(t.deviceId, []).get(t.deviceId)!).push(t);
    for (const [dev, list] of byDev) {
      const t = pickTouch(list, lastAt.get(dev) ?? null);
      if (!t) continue;
      const v = classifyTouch(t);
      if (v.channel === "meta_ads") adOf.set(dev, adFullLabel(v, names));
      else visitOf.set(dev, { channel: v.channel, campaign: v.channel === "other" ? t.source || t.referrer || null : v.campaign });
    }
  } catch { /* table missing on an old deployment → no badges */ }
  const row = (d: Dev) => ({
    id: d.id.slice(0, 6), dev: d.id, first: d.first, last: d.last, emails: [...d.emails], phones: [...d.phones], names: [...d.names], city: d.city,
    items: (d.items ?? []).slice(0, 4).map((i: any) => ({ title: String(i?.title || ""), image: i?.image || null, variant: i?.variant || null, qty: Number(i?.qty) || 1 })),
    events: d.events, steps: d.steps, completed: d.completed, orderId: d.orderId ? d.orderId.split("/").pop() : null, orderName: d.orderId ? nameOf.get(d.orderId) ?? null : null,
    matched: d.matched, ad: adOf.get(d.id) ?? null, visit: visitOf.get(d.id) ?? null, mail: mailInfo(d), popup: leads.get(d.id)?.email ?? null, popupSource: leads.get(d.id)?.source ?? null,
  });

  const firstAttempt = (await db.checkoutAttempt.findFirst({ where: { shopId: shop.id }, orderBy: { createdAt: "asc" }, select: { createdAt: true } })) as any;
  return {
    at: new Date().toISOString(), since: (firstAttempt?.createdAt as Date | undefined) ?? null,
    robotsHidden: allRaw.length - all.length,
    kpi: { attempts: attempts.filter((a) => a.event !== "cart").length, devices: checkoutDevs.length, completedDevices: checkoutDevs.filter((d) => d.completed).length, black: black.length, slipped: slipped.length, hopping: hopping.length },
    orders, suspicious, lists, row,
    attr: await (async () => { await backfillAttribution(db, admin as any, shop); return attributionSummary(db, shop.id, 30); })(),
  };
}

/** Order source badge: "Reclamă Google · fi_shopping", "Căutare Google"… */
const SRC_TONE: Record<string, "success" | "info" | "attention" | undefined> = { meta_ads: "success", google_ads: "success", google_shopping: "info", google: "info" };
const srcText = (s: { channel: string; campaign?: string | null }, tr: (k: any, v?: any) => string) => tr(`stats.src.${s.channel}`) + (s.campaign ? ` · ${s.campaign}` : "");

const initials = (s: string) => (s.split(/[\s@.]+/).filter(Boolean).slice(0, s.includes("@") ? 1 : 2).map((w) => w[0]).join("") || "?").toUpperCase();

/** Same number written three ways (0741…, 40741…, +40741…) → shown once. */
function uniqPhones(list: string[]) {
  const seen = new Set<string>()
  return list.filter((p) => { const k = p.replace(/\D/g, "").slice(-9); if (seen.has(k)) return false; seen.add(k); return true })
}

export default function Stats() {
  const { days, f, q, found, since, at, n: shown, sn, kpi, orders, suspicious, suspiciousTotal, devices, devicesTotal, storeHandle, attr, robotsHidden } = useLoaderData<typeof loader>();
  const [sp, setSp] = useSearchParams();
  const [qText, setQText] = useState(q);
  useEffect(() => setQText(q), [q]);
  const search = (v: string) => { const x = params(); x.delete("n"); x.delete("f"); if (v.trim()) x.set("q", v.trim()); else x.delete("q"); setSp(x, { preventScrollReset: true }); };
  const params = () => { const x = new URLSearchParams(sp); x.delete("fresh"); return x; };
  /** next page of a list: the server sends only the extra rows; the page keeps its scroll position */
  const more = (key: "n" | "sn", cur: number, step: number) => { const x = params(); x.set(key, String(cur + step)); setSp(x, { preventScrollReset: true, replace: true }); };
  const filterBy = (v: string) => { const n = params(); n.delete("n"); if (!v || f === v) n.delete("f"); else n.set("f", v); setSp(n); setTimeout(() => document.getElementById("sf-attempts")?.scrollIntoView({ behavior: "smooth", block: "start" }), 300); };
  const tr = useT();
  const lang = useLang();
  const loc = dateLocale(lang);
  const short = (d: string | Date) => new Date(d).toLocaleString(loc, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <Page fullWidth>
      <TitleBar title={tr("nav.stats")} />
      <Layout>
        <Layout.Section>
          <BlockStack gap="500">
            <InlineStack align="space-between" blockAlign="center" gap="300">
              <BlockStack gap="050">
                <Text as="p" tone="subdued">{since ? tr("stats.trackingSince", { date: new Date(since).toLocaleString(loc) }) : tr("stats.noAttemptsYet")}</Text>
                <InlineStack gap="200" blockAlign="center">
                  <Text as="span" variant="bodySm" tone="subdued">{tr("stats.updatedAt", { time: new Date(at).toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" }) })}</Text>
                  <Button variant="plain" size="slim" onClick={() => { const x = params(); x.set("fresh", "1"); setSp(x, { preventScrollReset: true, replace: true }); }}>{tr("stats.refresh")}</Button>
                </InlineStack>
              </BlockStack>
              <Box minWidth="200px">
                <Select label={tr("stats.period")} labelInline value={String(days)} onChange={(v) => { const n = params(); n.delete("n"); n.delete("sn"); n.set("d", v); setSp(n); }}
                  options={[{ label: tr("stats.today"), value: "1" }, { label: tr("stats.d7"), value: "7" }, { label: tr("stats.d30"), value: "30" }, { label: tr("stats.d90"), value: "90" }]} />
              </Box>
            </InlineStack>

            <Card>
              <BlockStack gap="300">
                <form onSubmit={(e) => { e.preventDefault(); search(qText); }}>
                  <TextField label={tr("stats.search")} labelHidden autoComplete="off" prefix={<SearchIconBox />} placeholder={tr("stats.searchPlaceholder")}
                    value={qText} onChange={setQText} clearButton onClearButtonClick={() => { setQText(""); search(""); }}
                    connectedRight={<Button submit variant="primary">{tr("stats.search")}</Button>} />
                </form>
                {q ? (found.length ? (
                  <BlockStack gap="200">
                    <Text as="h3" variant="headingSm">{tr("stats.foundOrders", { n: found.length })}</Text>
                    {found.map((o: any) => (
                      <InlineStack key={o.id} gap="300" blockAlign="center" wrap>
                        <Lamp level={o.level} />
                        <Link url={`https://admin.shopify.com/store/${storeHandle}/orders/${o.num}`} target="_top">{o.name}</Link>
                        <Text as="span" fontWeight="semibold">{o.customer || "—"}</Text>
                        <Text as="span" variant="bodySm" tone="subdued">{o.email}</Text>
                        <Text as="span" variant="bodySm" tone="subdued">{new Date(o.createdAt).toLocaleDateString(loc)}</Text>
                        {o.status === "CANCELLED" ? <Badge tone="critical">{tr("stats.cancelled")}</Badge> : null}
                      </InlineStack>
                    ))}
                    <Button variant="plain" onClick={() => document.getElementById("sf-attempts")?.scrollIntoView({ behavior: "smooth", block: "start" })}>{tr("stats.searchSeeCheckout", { n: devicesTotal })}</Button>
                  </BlockStack>
                ) : <Text as="p" tone="subdued">{tr("stats.noOrdersFound")}</Text>) : null}
              </BlockStack>
            </Card>

            <BlockStack gap="300">
              <SectionHead title={tr("stats.checkout")} />
              <InlineGrid columns={{ xs: 2, sm: 2, lg: 4 }} gap="300">
                <Kpi icon={PersonIcon} label={tr("stats.kpiDevices")} value={kpi.devices} hint={tr("stats.kpiDevicesHint", { c: kpi.completedDevices, a: kpi.attempts })} onClick={() => filterBy("ordered")} active={f === "ordered"} />
                <Kpi icon={ShieldPersonIcon} label={tr("stats.kpiBlack")} value={kpi.black} tone={kpi.black ? "critical" : undefined} hint={tr("stats.kpiBlackHint")} onClick={() => filterBy("black")} active={f === "black"} />
                <Kpi icon={ShieldNoneIcon} label={tr("stats.kpiSlipped")} value={kpi.slipped} tone={kpi.slipped ? "critical" : "success"} hint={tr("stats.kpiSlippedHint")} onClick={() => filterBy("slipped")} active={f === "slipped"} />
                <Kpi icon={AlertTriangleIcon} label={tr("stats.kpiHopping")} value={kpi.hopping} tone={kpi.hopping ? "caution" : undefined} hint={tr("stats.kpiHoppingHint")} onClick={() => filterBy("hopping")} active={f === "hopping"} />
              </InlineGrid>
              {robotsHidden > 0 && <Text as="p" variant="bodySm" tone="subdued">{tr("stats.robotsHidden", { n: robotsHidden })}</Text>}
            </BlockStack>

            <InlineGrid columns={{ xs: 2, sm: 2, lg: 4 }} gap="300"><AttrKpi s={attr} /></InlineGrid>

            <Card>
              <BlockStack gap="300">
                <SectionHead title={tr("nav.checks")} description={(orders.green + orders.yellow + orders.red === 1 ? tr("dash.checked1") : tr("dash.checked", { n: orders.green + orders.yellow + orders.red }))}>
                  <Button variant="plain" url="/app/checks" icon={OrderIcon}>{tr("dash.viewChecks")}</Button>
                </SectionHead>
                <SignalStrip green={orders.green} yellow={orders.yellow} red={orders.red}
                  labels={{ green: tr("level.green"), yellow: tr("level.yellow"), red: tr("level.red") }} emptyText={tr("stats.noChecks")} />
              </BlockStack>
            </Card>

            <Card padding="0">
              <Box padding="400"><SectionHead title={tr("stats.suspicious")} description={tr("stats.suspiciousHint")} /></Box>
              {suspicious.length === 0 ? (
                <Box padding="400" paddingBlockStart="0"><Text as="p" tone="subdued">{tr("stats.noSuspicious")}</Text></Box>
              ) : (
                <><div className="sf-phone-only sf-cl">
                  {suspicious.map((s: any, i: number) => (
                    <div className="sf-cl-row" key={"m" + s.id + i}>
                      <div className="sf-cl-top">
                        <span className="sf-cl-name">{s.names[0] || s.emails[0] || "#" + s.id}{s.names.length > 1 ? <small> {tr("stats.moreNames", { n: s.names.length - 1 })}</small> : null}</span>
                        <span className="sf-cl-date">{short(s.last)}</span>
                      </div>
                      <div className="sf-cl-ct">{[...s.emails.slice(0, 2), ...uniqPhones(s.phones).slice(0, 2)].join(" · ") || "—"}</div>
                      <div className="sf-cl-chips">
                        {s.matched.length ? s.matched.slice(0, 2).map((m: string, k: number) => <Badge key={k} tone="critical">{m}</Badge>) : s.hopping ? <Badge tone="warning">{tr("stats.hopping")}</Badge> : null}
                        {s.completed ? <Badge tone="critical">{tr("common.ordered")}</Badge> : <Badge>{tr("stats.notOrdered")}</Badge>}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="sf-table sf-md-hide-5 sf-desk-only">
                  <IndexTable resourceName={{ singular: tr("stats.resDevice"), plural: tr("stats.resDevices") }} itemCount={suspicious.length} selectable={false}
                    headings={[{ title: tr("stats.colDevice") }, { title: tr("stats.colTried") }, { title: tr("stats.colBlack") }, { title: tr("common.result") }, { title: tr("stats.colLast") }]}>
                    {suspicious.map((s: any, i: number) => (
                      <IndexTable.Row id={s.id + i} key={s.id + i} position={i}>
                        <IndexTable.Cell><Text as="span" variant="bodySm" tone="subdued">#{s.id}</Text></IndexTable.Cell>
                        <IndexTable.Cell>
                          <BlockStack gap="050">
                            {s.names.slice(0, 3).map((x: string, k: number) => <Text key={"n" + k} as="span" variant="bodySm" fontWeight="semibold"><span className="sf-break">{x}</span></Text>)}
                            {s.emails.slice(0, 3).map((x: string, k: number) => <IdLine key={"e" + k} icon={EmailIcon} label={tr("kind.email")}>{x}</IdLine>)}
                            {uniqPhones(s.phones).slice(0, 3).map((x: string, k: number) => <IdLine key={"p" + k} icon={PhoneIcon} label={tr("kind.phone")}>{x}</IdLine>)}
                          </BlockStack>
                        </IndexTable.Cell>
                        <IndexTable.Cell>
                          {s.matched.length
                            ? <BlockStack gap="100" inlineAlign="start">{s.matched.slice(0, 4).map((m: string, k: number) => <Badge key={k} tone="critical">{m}</Badge>)}</BlockStack>
                            : s.hopping ? <Badge tone="warning">{tr("stats.hopping")}</Badge> : <Text as="span" tone="subdued">—</Text>}
                        </IndexTable.Cell>
                        <IndexTable.Cell>{s.completed ? <Badge tone="critical">{tr("common.ordered")}</Badge> : <Badge>{tr("stats.notOrdered")}</Badge>}</IndexTable.Cell>
                        <IndexTable.Cell><Text as="span" variant="bodySm"><span className="sf-nowrap">{short(s.last)}</span></Text></IndexTable.Cell>
                      </IndexTable.Row>
                    ))}
                  </IndexTable>
                </div></>
              )}
              {suspiciousTotal > suspicious.length && (
                <Box padding="300"><InlineStack align="center"><Button onClick={() => more("sn", sn, 10)}>{tr("stats.showMore", { n: Math.min(10, suspiciousTotal - suspicious.length), left: suspiciousTotal - suspicious.length })}</Button></InlineStack></Box>
              )}
            </Card>

            <div id="sf-attempts" />
            <Card padding="0">
              <Box padding="400">
                <BlockStack gap="300">
                <SectionHead title={q ? tr("stats.searchResults", { q, n: devicesTotal }) : f ? tr(`stats.filter.${f}` as TKey) : tr("stats.allAttempts")} description={q ? tr("stats.searchHint") : tr("stats.allAttemptsHint")}>
                  {f && !q ? <Button variant="plain" onClick={() => filterBy("")}>{tr("stats.showAll")}</Button> : null}
                </SectionHead>
                </BlockStack>
              </Box>
              {devices.length === 0 ? (
                <Box padding="400" paddingBlockStart="0"><Text as="p" tone="subdued">{tr(q ? "stats.noResults" : "stats.noAttempts")}</Text></Box>
              ) : (
                <><div className="sf-phone-only sf-cl">
                  {devices.map((d: any, i: number) => {
                    const stepKey = d.completed ? "completed" : d.events.includes("payment") ? "payment" : d.events.includes("shipping") ? "shipping" : d.events.includes("address") ? "address" : d.events.includes("contact") ? "contact" : !d.events.includes("started") && d.events.includes("cart") ? "cart" : "started";
                    const title = d.names[0] || d.emails[0] || d.popup || d.phones[0] || tr("common.customer");
                    const contacts = [...d.emails.slice(0, 2), ...uniqPhones(d.phones).slice(0, 1)];
                    if (d.popup && !d.emails.some((x: string) => x.toLowerCase() === d.popup)) contacts.push(d.popup);
                    return (
                      <div className="sf-cl-row" key={"m" + d.id + i}>
                        <div className="sf-cl-top">
                          <span className="sf-cl-name"><Link url={`/app/client/${d.dev}`} removeUnderline>{title}</Link>{d.city ? <small> · {d.city}</small> : null}</span>
                          <span className="sf-cl-date">{short(d.last)}</span>
                        </div>
                        {d.items?.length > 0 && <Items items={d.items} />}
                        {d.names.length > 1 && <div className="sf-cl-ct">{tr("stats.otherNames", { list: d.names.slice(1).join(", ") })}</div>}
                        <div className="sf-cl-ct">{contacts.join(" · ") || "—"}</div>
                        <div className="sf-cl-chips">
                          {d.orderId
                            ? <><Badge tone="success">{tr(`stats.step.${stepKey}` as TKey)}</Badge><Link url={`https://admin.shopify.com/store/${storeHandle}/orders/${d.orderId}`} target="_top">{d.orderName || tr("stats.order")}</Link></>
                            : <><Badge tone={d.matched.length ? "critical" : undefined}>{tr(d.matched.length ? "stats.blackNoOrder" : "stats.abandoned")}</Badge><span className="sf-cl-muted">{tr(`stats.step.${stepKey}` as TKey)}</span></>}
                          {d.popup && <Badge tone="magic">{tr(d.popupSource === "cart" ? "popup.origin.cart" : d.popupSource === "site" ? "popup.origin.site" : "popup.badge")}</Badge>}
                          {d.ad && <Badge tone="success">{`▶ ${tr("stats.src.meta_ads")} · ${d.ad}`}</Badge>}
                          {!d.ad && d.visit && !(d.src && d.src.channel !== "unknown") && <Badge tone={SRC_TONE[d.visit.channel] ?? undefined}>{srcText(d.visit, tr)}</Badge>}
                          {d.src && d.src.channel !== "unknown" && !(d.ad && d.src.channel === "meta_ads") && <Badge tone={SRC_TONE[d.src.channel] ?? undefined}>{srcText(d.src, tr)}</Badge>}
                          {d.mail && <Badge tone={d.mail.orderedAfter ? "success" : d.mail.back ? "attention" : "info"}>{`✉ ${d.mail.count}` + (d.mail.orderedAfter ? " · " + tr("stats.orderedAfter") : d.mail.back ? " · " + tr("stats.cameBack") : "")}</Badge>}
                          <Link url={`/app/client/${d.dev}`}>{tr(d.steps === 1 ? "stats.stepsOne" : "stats.stepsMany", { n: d.steps })}</Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="sf-table sf-lg-hide-4 sf-md-hide-2 sf-md-hide-6 sf-desk-only">
                  <IndexTable resourceName={{ singular: tr("index.resSingular"), plural: tr("index.resPlural") }} itemCount={devices.length} selectable={false}
                    headings={[{ title: tr("common.customer") }, { title: tr("stats.colContact") }, { title: tr("stats.colReached") }, { title: tr("stats.colEmails") }, { title: tr("common.result") }, { title: tr("common.when") }]}>
                    {devices.map((d: any, i: number) => {
                      const stepKey = d.completed ? "completed" : d.events.includes("payment") ? "payment" : d.events.includes("shipping") ? "shipping" : d.events.includes("address") ? "address" : d.events.includes("contact") ? "contact" : !d.events.includes("started") && d.events.includes("cart") ? "cart" : "started";
                      const step = tr(`stats.step.${stepKey}` as TKey);
                      const title = d.names[0] || d.emails[0] || d.popup || d.phones[0] || tr("common.customer");
                      return (
                        <IndexTable.Row id={d.id + i} key={d.id + i} position={i}>
                          <IndexTable.Cell>
                            <InlineStack gap="300" wrap={false} blockAlign="start">
                              {d.items?.[0]?.image ? <Cover src={d.items[0].image} /> : <Avatar size="sm" initials={initials(title)} name={title} />}
                              <BlockStack gap="050">
                                <Link url={`/app/client/${d.dev}`} removeUnderline><Text as="span" fontWeight="semibold"><span className="sf-break">{title}</span></Text></Link>
                                {d.city && <Text as="span" variant="bodySm" tone="subdued">{d.city}</Text>}
                                {d.items?.length > 0 && <Items items={d.items} firstCoverShown={!!d.items[0]?.image} />}
                                {d.names.length > 1 && <Text as="span" variant="bodySm" tone="caution"><span className="sf-break">{tr("stats.otherNames", { list: d.names.slice(1).join(", ") })}</span></Text>}
                              </BlockStack>
                            </InlineStack>
                          </IndexTable.Cell>
                          <IndexTable.Cell>
                            <BlockStack gap="050">
                              {d.emails.slice(0, 3).map((x: string, k: number) => <IdLine key={"e" + k} icon={EmailIcon} label={tr("kind.email")}>{x}</IdLine>)}
                              {uniqPhones(d.phones).slice(0, 3).map((x: string, k: number) => <IdLine key={"p" + k} icon={PhoneIcon} label={tr("kind.phone")}>{x}</IdLine>)}
                              {d.popup && !d.emails.some((x: string) => x.toLowerCase() === d.popup) && <IdLine icon={EmailIcon} label={tr("kind.email")}>{d.popup}</IdLine>}
                              {d.popup && <span><Badge tone="magic">{tr(d.popupSource === "cart" ? "popup.origin.cart" : d.popupSource === "site" ? "popup.origin.site" : "popup.badge")}</Badge></span>}
                              {!d.emails.length && !d.phones.length && !d.popup && <Text as="span" tone="subdued">—</Text>}
                            </BlockStack>
                          </IndexTable.Cell>
                          <IndexTable.Cell>
                            <BlockStack gap="050">
                              <Text as="span" variant="bodySm" tone={d.completed ? "success" : undefined}>{step}</Text>
                              {d.ad ? <span><Badge tone="success">{`▶ ${tr("stats.src.meta_ads")} · ${d.ad}`}</Badge></span> : d.visit && !(d.src && d.src.channel !== "unknown") ? <span><Badge tone={SRC_TONE[d.visit.channel] ?? undefined}>{srcText(d.visit, tr)}</Badge></span> : null}
                              <Link url={`/app/client/${d.dev}`}><Text as="span" variant="bodySm">{tr(d.steps === 1 ? "stats.stepsOne" : "stats.stepsMany", { n: d.steps })}</Text></Link>
                            </BlockStack>
                          </IndexTable.Cell>
                          <IndexTable.Cell>
                            {d.mail ? (
                              <BlockStack gap="100" inlineAlign="start">
                                <Badge tone="info">{tr(d.mail.count === 1 ? "stats.mailOne" : "stats.mailMany", { n: d.mail.count })}</Badge>
                                <Text as="span" variant="bodySm" tone="subdued">{d.mail.kinds.map((k: string) => (k === "auto1" ? "1" : k === "auto2" ? "2" : k === "auto3" ? "3" : tr("common.manual"))).join(", ")} · {tr("stats.mailLast", { date: new Date(d.mail.last).toLocaleString(loc, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) })}</Text>
                                {d.mail.orderedAfter ? <Badge tone="success">{tr("stats.orderedAfter")}</Badge> : d.mail.back ? <Badge tone="attention">{tr("stats.cameBack")}</Badge> : null}
                              </BlockStack>
                            ) : <Text as="span" tone="subdued">—</Text>}
                          </IndexTable.Cell>
                          <IndexTable.Cell>
                            {d.orderId
                              ? <BlockStack gap="100" inlineAlign="start"><Button variant="plain" url={`https://admin.shopify.com/store/${storeHandle}/orders/${d.orderId}`} target="_top">{d.orderName || tr("stats.order")}</Button>{d.src && d.src.channel !== "unknown" && <Badge tone={SRC_TONE[d.src.channel] ?? undefined}>{srcText(d.src, tr)}</Badge>}</BlockStack>
                              : d.matched.length ? <Badge tone="critical">{tr("stats.blackNoOrder")}</Badge> : <Badge>{tr("stats.abandoned")}</Badge>}
                          </IndexTable.Cell>
                          <IndexTable.Cell><Text as="span" variant="bodySm"><span className="sf-nowrap">{short(d.last)}</span></Text></IndexTable.Cell>
                        </IndexTable.Row>
                      );
                    })}
                  </IndexTable>
                </div></>
              )}
              {devicesTotal > devices.length && (
                <Box padding="300"><InlineStack align="center"><Button onClick={() => more("n", shown, 20)}>{tr("stats.showMore", { n: Math.min(20, devicesTotal - devices.length), left: devicesTotal - devices.length })}</Button></InlineStack></Box>
              )}
            </Card>
            {kpi.attempts === 0 && <Banner tone="info">{tr("stats.appear")}</Banner>}
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

function SearchIconBox() {
  return <span style={{ display: "inline-flex", width: 20, height: 20 }}><SearchIcon /></span>;
}

/** Product covers of what the buyer had in the cart / checkout — visible in the list without opening the buyer. */
function Cover({ src, size = 44 }: { src: string; size?: number }) {
  const url = src.includes("cdn.shopify.com") && !src.includes("width=") ? src + (src.includes("?") ? "&" : "?") + "width=120" : src;
  return <img src={url} alt="" width={size} height={size} loading="lazy" style={{ width: size, height: size, objectFit: "cover", borderRadius: 8, flexShrink: 0, background: "#f1f1f1" }} />;
}
function Items({ items, firstCoverShown = false }: { items: { title: string; image: string | null; variant: string | null; qty: number }[]; firstCoverShown?: boolean }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "6px 0" }}>
      {items.map((it, k) => (
        <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, maxWidth: 260 }}>
          {it.image && !(firstCoverShown && k === 0) && <Cover src={it.image} size={40} />}
          <span style={{ fontSize: 12, lineHeight: 1.3 }}>{it.title}{it.variant ? ` — ${it.variant}` : ""}{it.qty > 1 ? ` × ${it.qty}` : ""}</span>
        </div>
      ))}
    </div>
  );
}
