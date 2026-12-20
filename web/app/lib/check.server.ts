// Scores one order (any platform, already mapped to NormOrder) against the account's list + the network.
import db from "./db.server";
import { SECRET } from "./secret.server";
import { hmacId } from "../../core/hash";
import { extractIdentifiers, scoreOrder, type OrderLike } from "../../core/score";
import { webLevel } from "./level";
import type { IdKind } from "../../core/normalize";
import { settingsOf } from "./settings";
import { accountRef } from "./entries.server";
import type { NormOrder } from "./connectors/types";

export function toOrderLike(o: NormOrder): OrderLike {
  const a = (x: NormOrder["shipping"]) => x ? { first_name: x.firstName, last_name: x.lastName, phone: x.phone, address1: x.address1, address2: x.address2, city: x.city, zip: x.zip, country_code: x.country } : null;
  return {
    email: o.email, phone: o.phone,
    customer: { first_name: o.shipping?.firstName ?? o.billing?.firstName, last_name: o.shipping?.lastName ?? o.billing?.lastName, email: o.email, phone: o.phone },
    shipping_address: a(o.shipping), billing_address: a(o.billing),
  };
}

export async function scoreNormOrder(account: { id: string; country: string; settings: unknown }, o: NormOrder) {
  const s = settingsOf(account.settings);
  const ids = extractIdentifiers(toOrderLike(o), o.shipping?.country || account.country);
  const hashOf = new Map(ids.map((x) => [`${x.kind}:${x.normalized}`, hmacId(SECRET, x.kind, x.normalized)]));
  const hashes = [...hashOf.values()];
  const own = hashes.length ? await db.identifier.findMany({ where: { accountId: account.id, hash: { in: hashes } }, include: { entry: { select: { id: true, reason: true } } } }) : [];
  const ownBy = new Map<string, { entryId: string; reason: string }[]>();
  for (const r of own) { const l = ownBy.get(r.hash) ?? []; l.push({ entryId: r.entry.id, reason: r.entry.reason }); ownBy.set(r.hash, l); }
  const net = hashes.length ? await db.networkReport.findMany({ where: { hash: { in: hashes }, accountRef: { not: accountRef(account.id) }, expiresAt: { gt: new Date() } } }) : [];
  const netBy = new Map<string, { refs: Set<string>; reasons: Set<string> }>();
  for (const r of net) { const x = netBy.get(r.hash) ?? { refs: new Set(), reasons: new Set() }; x.refs.add(r.accountRef); x.reasons.add(r.reason); netBy.set(r.hash, x); }
  const key = (k: IdKind, n: string) => hashOf.get(`${k}:${n}`)!;
  const res = scoreOrder({
    ids, thresholds: s.thresholds, networkThresholds: { yellow: s.network.yellow, red: s.network.red },
    own: (k, n) => ownBy.get(key(k, n)) ?? [],
    network: (k, n) => { const x = netBy.get(key(k, n)); return x ? { kind: k, shops: x.refs.size, reasons: [...x.reasons] } : null; },
  });
  let strongShops = 0, nameAddressShops = 0;
  for (const id of ids) {
    const x = netBy.get(key(id.kind, id.normalized)); if (!x) continue;
    if (id.kind === "email" || id.kind === "phone") strongShops = Math.max(strongShops, x.refs.size);
    else if (id.kind === "name_address") nameAddressShops = Math.max(nameAddressShops, x.refs.size);
  }
  const level = webLevel(res, { strongShops, nameAddressShops }, { yellow: s.network.yellow, red: s.network.red });
  const raw = new Map(ids.map((x) => [`${x.kind}:${x.normalized}`, x.raw]));
  return {
    level, score: res.score, networkShops: res.networkShops, networkReasons: res.networkReasons,
    matched: res.matches.map((m) => ({ kind: m.kind, raw: raw.get(`${m.kind}:${m.normalized}`) ?? m.normalized, entryId: m.entryId, reason: m.reason })),
  };
}
