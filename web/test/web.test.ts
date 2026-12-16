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
