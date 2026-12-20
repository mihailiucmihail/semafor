import { test } from "node:test";
import assert from "node:assert/strict";
import { bucharest, countryCode, splitName } from "../app/lib/connectors/tz.ts";
import { trackerJs } from "../app/lib/tracker.ts";

test("Gomag local time → UTC (winter +02:00, summer +03:00)", () => {
  assert.equal(bucharest("2026-12-16 14:05:00").toISOString(), "2026-12-16T12:05:00.000Z");
  assert.equal(bucharest("2026-07-01 10:00:00").toISOString(), "2026-07-01T07:00:00.000Z");
});
test("country names", () => {
  assert.equal(countryCode("Romania"), "RO");
  assert.equal(countryCode("Republica Moldova"), "MD");
  assert.equal(countryCode("ro"), "RO");
  assert.equal(countryCode(""), "RO");
});
test("full name split", () => assert.deepEqual(splitName("Ana Maria Pop"), { firstName: "Ana Maria", lastName: "Pop" }));
test("tracker script is valid JavaScript", () => { new Function(trackerJs("https://x/api/t", "abc")); });
test("tracker sends the dataLayer purchase once, with order number and buyer", () => {
  const sent: any[] = [];
  const store = new Map<string, string>();
  const ss = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  const w: any = { dataLayer: [{ event: "purchase", currency: "RON", value: 125, ecommerce: { transaction_id: "1042" } }] };
  const timers: Function[] = [];
  const doc: any = { title: "", referrer: "", readyState: "complete", body: { innerText: "" }, documentElement: { scrollHeight: 1 }, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, visibilityState: "visible" };
  const nav: any = { sendBeacon: (_u: string, b: any) => { sent.push(b); return true; } };
  class B { p: string[]; constructor(p: string[]) { this.p = p; } }
  const run = new Function("window", "document", "navigator", "location", "localStorage", "sessionStorage", "Blob", "addEventListener", "setTimeout", "scrollY", "innerHeight", "crypto",
    trackerJs("https://x/api/t", "k").replace("(function(){", "(function(){").replace(/\}\)\(\);$/, "})();"));
  run(w, doc, nav, { href: "https://s.ro/", pathname: "/", search: "" }, ss, ss, B, () => {}, (f: Function) => timers.push(f), 0, 1, {});
  w.dataLayer.push({ user_data: { email: "ana@x.ro", phone: "0722 123 456" } }); // Gomag pushes the buyer as its own entry
  w.dataLayer.push({ event: "purchase", ecommerce: { transaction_id: "1042" } }); // same order again → not resent
  timers.forEach((f) => f());
  const orders = sent.map((b) => JSON.parse(b.p[0])).filter((x) => x.e === "order");
  assert.equal(orders.length, 1);
  assert.equal(orders[0].x.orderNo, "1042");
  assert.equal(orders[0].x.email, "ana@x.ro");
  assert.equal(orders[0].x.phone, "0722 123 456");
  assert.equal(orders[0].x.total, "125");
  assert.equal(orders[0].x.currency, "RON");
});

test("web level: name + address alone is yellow; e-mail, phone or device keeps red", async () => {
  const { webLevel } = await import("../app/lib/level.ts");
  const th = { yellow: 1, red: 3 };
  const none = { strongShops: 0, nameAddressShops: 0 };
  assert.equal(webLevel({ level: "red", matches: [{ kind: "name_address" }] }, none, th), "yellow");
  assert.equal(webLevel({ level: "red", matches: [{ kind: "name_address" }, { kind: "device" }] }, none, th), "red");
  assert.equal(webLevel({ level: "red", matches: [{ kind: "phone" }] }, none, th), "red");
  assert.equal(webLevel({ level: "green", matches: [] }, { strongShops: 0, nameAddressShops: 5 }, th), "yellow");
  assert.equal(webLevel({ level: "green", matches: [] }, { strongShops: 3, nameAddressShops: 0 }, th), "red");
});

test("stripe webhook signature", async () => {
  const crypto = await import("node:crypto");
  const { verify } = await import("../app/lib/stripe-sig.ts");
  const raw = '{"id":"evt_1"}', secret = "whsec_test", t = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex");
  assert.equal(verify(raw, `t=${t},v1=${sig}`, secret), true);
  assert.equal(verify(raw + " ", `t=${t},v1=${sig}`, secret), false);
  assert.equal(verify(raw, `t=${t - 3600},v1=${sig}`, secret), false);
  assert.equal(verify(raw, null, secret), false);
});
