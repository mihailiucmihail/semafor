import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyVisit, orderSource, groupByAd, type AdOrder } from "../core/adattr.ts";

const v = (source: string, utm: any = null, sourceType: string | null = null) => ({ source, sourceType, landingPage: "https://mihailiuc.ro/", utmParameters: utm });

test("our new ad links: facebook / paid / names", () => {
  const r = classifyVisit(v("an unknown source", { source: "facebook", medium: "paid", campaign: "FACEBOOK | ROMANIA MIA IVORY | F 28-38", term: "ROMANIA MIA IVORY", content: "ROMANIA MIA IVORY" }));
  assert.equal(r.channel, "meta_ads");
  assert.equal(r.campaign, "FACEBOOK | ROMANIA MIA IVORY | F 28-38");
  assert.equal(r.ad, "ROMANIA MIA IVORY");
});

test("Meta auto links with IDs (#4397)", () => {
  const r = classifyVisit(v("an unknown source", { source: "facebook", medium: "paid", campaign: "120252784777700594", content: "120252784781220594", term: "120252784777890594" }));
  assert.equal(r.channel, "meta_ads");
  assert.equal(r.ad, "120252784781220594");
  assert.equal(r.adset, "120252784777890594");
});

test("old hand-made links: the same word everywhere", () => {
  const r = classifyVisit(v("Instagram", { source: "miaciocolataromania", medium: "miaciocolataromania", campaign: "miaciocolataromania", content: "miaciocolataromania", term: "52551879738451" }));
  assert.equal(r.channel, "meta_ads");
  assert.equal(r.campaign, "miaciocolataromania");
  const g = classifyVisit(v("x", { source: "germania-mia-maro", medium: "germania-mia-maro", campaign: "germania-mia-maro", content: "germania-mia-maro" }));
  assert.equal(g.channel, "meta_ads");
  assert.equal(g.campaign, "germania-mia-maro");
});

test("other channels", () => {
  assert.equal(classifyVisit(v("email", { source: "shopify_email", medium: "email", campaign: "Black Friday_201" }, "NEWSLETTER")).channel, "email");
  assert.equal(classifyVisit(v("Instagram", { source: "ig", medium: "social", content: "link_in_bio" })).channel, "instagram");
  assert.equal(classifyVisit(v("Instagram")).channel, "instagram");
  assert.equal(classifyVisit(v("Google", null, "SEO")).channel, "google");
  assert.equal(classifyVisit(v("direct")).channel, "direct");
  assert.equal(classifyVisit(v("https://mihailiuc.ro/cart")).channel, "direct");
  assert.equal(classifyVisit(v("https://www.pinterest.com/")).channel, "other");
  assert.equal(classifyVisit(null).channel, "unknown");
});

test("an ad in either visit wins; last click preferred", () => {
  const ad = { source: "facebook", medium: "paid", campaign: "C", content: "A" };
  const first = orderSource({ firstVisit: v("x", ad), lastVisit: v("email", { source: "shopify_email", medium: "email" }, "NEWSLETTER") });
  assert.equal(first.channel, "meta_ads"); assert.equal(first.touch, "first"); assert.equal(first.also, "email");
  const last = orderSource({ firstVisit: v("Google", null, "SEO"), lastVisit: v("x", ad) });
  assert.equal(last.channel, "meta_ads"); assert.equal(last.touch, "last"); assert.equal(last.also, "google");
  const none = orderSource({ firstVisit: null, lastVisit: null });
  assert.equal(none.channel, "unknown");
  const direct = orderSource({ firstVisit: v("Instagram"), lastVisit: v("direct") });
  assert.equal(direct.channel, "instagram"); assert.equal(direct.touch, "first");
});

test("grouping by ad: counts, revenue per currency, cancelled left out, ID names", () => {
  const mk = (n: string, total: number, cur: string, campaign: string, ad: string, cancelled = false): AdOrder => ({
    id: "gid://shopify/Order/" + n, name: "#" + n, at: "2026-11-1" + n.slice(-1) + "T10:00:00Z", total, currency: cur, cancelled,
    src: { channel: "meta_ads", campaign, adset: null, ad, touch: "last", also: null },
  });
  const rows = groupByAd([
    mk("1", 300, "RON", "111111111111", "222222222222"),
    mk("2", 76, "EUR", "111111111111", "222222222222"),
    mk("3", 400, "RON", "111111111111", "222222222222", true),
    mk("4", 350, "RON", "germania-mia-maro", ""),
  ], { campaigns: { "111111111111": "ROMANIA MIA IVORY" }, ads: { "222222222222": "Reel Ivory" } });
  assert.equal(rows.length, 2);
  assert.equal(rows[0].campaign, "ROMANIA MIA IVORY");
  assert.equal(rows[0].ad, "Reel Ivory");
  assert.equal(rows[0].orders.length, 3);
  assert.deepEqual(rows[0].revenue, { RON: 300, EUR: 76 });
  assert.equal(rows[1].ad, "—");
});

import { periodRange, parsePeriod, midnightIn } from "../core/adattr.ts";
test("periods: today / yesterday are Romanian calendar days", () => {
  const now = new Date("2026-11-15T13:40:00Z"); // 15:40 in Bucharest (UTC+2)
  assert.equal(midnightIn("Europe/Bucharest", now).toISOString(), "2026-11-14T22:00:00.000Z");
  const t = periodRange("today", now);
  assert.equal(t.since.toISOString(), "2026-11-14T22:00:00.000Z"); assert.equal(t.until, null); assert.equal(t.metaSince, "2026-11-15");
  const y = periodRange("yesterday", now);
  assert.equal(y.since.toISOString(), "2026-11-13T22:00:00.000Z"); assert.equal(y.until!.toISOString(), "2026-11-14T22:00:00.000Z"); assert.equal(y.metaUntil, "2026-11-14");
  const s = periodRange("today", new Date("2026-07-01T00:30:00Z")); // 03:30 summer time (UTC+3)
  assert.equal(s.since.toISOString(), "2026-06-30T21:00:00.000Z");
  assert.equal(parsePeriod("today"), "today"); assert.equal(parsePeriod("7"), 7); assert.equal(parsePeriod("x"), 30);
});

import { cartRows } from "../core/adattr.ts";
test("carts: the last ad visit before the cart, the furthest step, the last items", () => {
  const items = (t: string) => [{ title: t, qty: 1, price: 350, variant: "Ivory" }];
  const rows = cartRows([
    { deviceId: "d1", event: "cart", createdAt: "2026-11-15T10:00:00Z", items: items("MIA"), total: 350, currency: "RON" },
    { deviceId: "d1", event: "contact", createdAt: "2026-11-15T10:05:00Z" },
    { deviceId: "d2", event: "cart", createdAt: "2026-11-15T11:00:00Z", items: items("AVELINE"), total: 400, currency: "RON" },
    { deviceId: "d3", event: "cart", createdAt: "2026-11-15T12:00:00Z", items: [], total: null },
  ], [
    { deviceId: "d1", createdAt: "2026-11-14T09:00:00Z", source: "facebook", medium: "paid", campaign: "OLD", content: "old ad" },
    { deviceId: "d1", createdAt: "2026-11-15T09:58:00Z", source: "facebook", medium: "paid", campaign: "FACEBOOK | MIA GREIGE | F 28-38", content: "FACEBOOK MIA GREIGE carusel" },
    { deviceId: "d1", createdAt: "2026-11-16T09:00:00Z", source: "facebook", medium: "paid", campaign: "LATER", content: "later" },
    { deviceId: "d2", createdAt: "2026-11-15T10:59:00Z", fbclid: true },
  ]);
  assert.equal(rows.length, 2);
  const d1 = rows.find((r) => r.deviceId === "d1")!;
  assert.equal(d1.step, "contact"); assert.equal(d1.items[0].title, "MIA");
  assert.equal(d1.src?.channel, "meta_ads"); assert.equal(d1.src?.ad, "FACEBOOK MIA GREIGE carusel");
  const d2 = rows.find((r) => r.deviceId === "d2")!;
  assert.equal(d2.src?.channel, "meta_ads"); assert.equal(d2.src?.ad, null);
});

import { learnNames as _ln, adLabel as _al } from '../core/adattr.ts';
test('ad label never shows a bare Meta id', () => {
  const names = _ln([{ campaignId: '120252785078690594', campaign: 'MIA DARK CHERRY' }, { campaignId: '1', campaign: 'x' }]);
  assert.equal(_al({ campaign: '120252785078690594', ad: '120252785078690999' }, names), 'MIA DARK CHERRY');
  assert.equal(_al({ campaign: 'ROMANIA MIA', ad: 'Reel 1' }), 'ROMANIA MIA');
  assert.equal(_al({ campaign: null, ad: '120252784781220594' }), 'Reclamă Meta · …0594');
});

test("Google: free Shopping listing vs paid click vs search (VisorCar #1013)", async () => {
  const { productHandle } = await import("../core/adattr.ts");
  const feed = { source: "google", medium: "cpc", campaign: "fi_shopping", content: "sag_organic" };
  const g = (landing: string, utm: any, src = "Google") => ({ source: src, sourceType: null, landingPage: landing, utmParameters: utm });
  // #1013: our paid Shopping campaign "VisorCar FI · Товары" (suffix utm_medium=cpc&utm_campaign=fi_shopping)
  const p1013 = classifyVisit(g("https://visorcar.com/fi/products/visorcar", feed));
  assert.equal(p1013.channel, "google_ads"); assert.equal(p1013.campaign, "fi_shopping");
  const free = { source: "google", medium: "product_sync", campaign: "sag_organic", content: "sag_organic" };
  assert.equal(classifyVisit(g("https://visorcar.com/fi/products/visorcar", free)).channel, "google_shopping");
  const paid = classifyVisit(g("https://visorcar.com/fi/products/visorcar?gad_source=1&gad_campaignid=2233&gclid=abc", free));
  assert.equal(paid.channel, "google_ads"); assert.equal(paid.campaign, "2233");
  const named = classifyVisit(g("https://x.com/?gclid=abc", { source: "google", medium: "cpc", campaign: "Visor FI" }));
  assert.equal(named.channel, "google_ads"); assert.equal(named.campaign, "Visor FI");
  assert.equal(classifyVisit(g("https://x.com/products/a?srsltid=AfmB", null)).channel, "google_shopping");
  assert.equal(classifyVisit(g("https://fluffzoo.com/it/products/squirrel-chase-toy", null)).channel, "google");
  // the paid Google visit wins over a later direct / search visit
  const o = orderSource({ firstVisit: g("https://x.com/?gclid=1", free), lastVisit: g("https://x.com/", null, "Google") });
  assert.equal(o.channel, "google_ads"); assert.equal(o.touch, "first");
  assert.equal(productHandle("https://visorcar.com/fi/products/visorcar?x=1"), "visorcar");
  assert.equal(productHandle("https://visorcar.com/"), null);
});

import { classifyTouch as _ct, pickTouch as _pt, adFullLabel as _afl } from '../core/adattr.ts';
test('checkout source: reel, Google, referrer, direct', () => {
  const at = (h: number) => new Date(Date.UTC(2026, 11, 31, h));
  const ad = { deviceId: 'd', createdAt: at(1), source: 'instagram', medium: 'paid_social', campaign: 'nottessa_de', content: 'ginevra_women', fbclid: true, referrer: 'l.instagram.com' };
  assert.equal(_ct(ad).channel, 'meta_ads');
  assert.equal(_afl(_ct(ad)), 'ginevra women · nottessa de');
  assert.equal(_afl({ campaign: 'MIA fan', ad: null }), 'MIA fan');
  assert.equal(_ct({ deviceId: 'd', createdAt: at(1), source: 'google', medium: 'cpc' }).channel, 'google_ads');
  assert.equal(_ct({ deviceId: 'd', createdAt: at(1), referrer: 'www.google.de' }).channel, 'google');
  assert.equal(_ct({ deviceId: 'd', createdAt: at(1), source: 'instagram', medium: 'social' }).channel, 'instagram');
  assert.equal(_ct({ deviceId: 'd', createdAt: at(1), referrer: 'chatgpt.com' }).channel, 'other');
  const direct = { deviceId: 'd', createdAt: at(3) }, search = { deviceId: 'd', createdAt: at(2), referrer: 'www.google.de' };
  assert.equal(_ct(direct).channel, 'direct');
  assert.equal(_pt([ad, search, direct]), ad);
  assert.equal(_pt([search, direct]), search);
  assert.equal(_pt([direct]), direct);
  assert.equal(_pt([ad], at(0)), null);
});
