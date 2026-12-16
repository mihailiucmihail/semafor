// Blacklist entries: create / delete / lookup, network sharing (hashes only).
import db from "./db.server";
import { SECRET } from "./secret.server";
import { hmacId, shopRef } from "../../core/hash";
import { normEmail, normPhone, normName, normAddress, normNameAddress, NORM_VERSION, type IdKind } from "../../core/normalize";
import type { Reason } from "../../core/reasons";
import { settingsOf } from "./settings";

export interface EntryInput {
  email?: string; phone?: string; firstName?: string; lastName?: string;
  address1?: string; city?: string; reason: Reason; note?: string;
  source?: "manual" | "order" | "import"; orderRef?: string;
}

export function buildIdentifiers(i: EntryInput, country = "RO") {
  const out: { kind: IdKind; raw: string; normalized: string }[] = [];
  const add = (kind: IdKind, raw: string | undefined, n: string | null) => { if (raw && n) out.push({ kind, raw: raw.trim(), normalized: n }); };
  for (const e of (i.email || "").split(/[,;\s]+/)) add("email", e, e ? normEmail(e) : null);
  for (const p of (i.phone || "").split(/[,;]+/)) add("phone", p, p.trim() ? normPhone(p, country) : null);
  const name = normName(i.firstName, i.lastName);
  const rawName = [i.firstName, i.lastName].filter(Boolean).join(" ");
  add("name", rawName || undefined, name);
  const addr = normAddress({ address1: i.address1, city: i.city, country });
  const rawAddr = [i.address1, i.city].filter(Boolean).join(", ");
  add("address", rawAddr || undefined, addr);
  add("name_address", rawName && rawAddr ? `${rawName} / ${rawAddr}` : undefined, normNameAddress(name, addr));
  const seen = new Set<string>();
  return out.filter((x) => { const k = x.kind + ":" + x.normalized; if (seen.has(k)) return false; seen.add(k); return true; });
}

const NETWORK_KINDS = new Set(["email", "phone", "name_address"]);
export const accountRef = (accountId: string) => shopRef(SECRET, "acct:" + accountId);

async function share(accountId: string, country: string, reason: string, ids: { kind: string; hash: string }[]) {
  const ref = accountRef(accountId);
  const expiresAt = new Date(Date.now() + 730 * 86400e3);
  for (const x of ids.filter((i) => NETWORK_KINDS.has(i.kind))) {
    await db.networkReport.upsert({
      where: { hash_accountRef: { hash: x.hash, accountRef: ref } },
      create: { hash: x.hash, kind: x.kind as IdKind, reason: reason as Reason, country, accountRef: ref, expiresAt },
      update: { reason: reason as Reason, expiresAt },
    });
  }
}

export async function createEntry(account: { id: string; country: string; settings: unknown }, input: EntryInput, actor: string) {
  const ids = buildIdentifiers(input, account.country);
  if (!ids.some((x) => x.kind !== "name")) throw new Error("Adaugă cel puțin un e-mail, un telefon sau o adresă.");
  const s = settingsOf(account.settings);
  const shared = s.network.share && s.network.reasons.includes(input.reason);
  const entry = await db.blockEntry.create({
    data: {
      accountId: account.id, reason: input.reason, note: input.note || null, source: input.source ?? "manual",
      orderRef: input.orderRef || null, shared, createdBy: actor,
      identifiers: { create: ids.map((x) => ({ accountId: account.id, kind: x.kind, raw: x.raw, normalized: x.normalized, hash: hmacId(SECRET, x.kind, x.normalized), normVersion: NORM_VERSION })) },
    },
    include: { identifiers: true },
  });
  if (shared) await share(account.id, account.country, input.reason, entry.identifiers);
  await db.auditLog.create({ data: { accountId: account.id, actor, action: "entry.create", entryId: entry.id, payload: { reason: input.reason, kinds: ids.map((x) => x.kind), shared } } });
  return entry;
}

export async function deleteEntry(accountId: string, entryId: string, actor: string) {
  const e = await db.blockEntry.findFirst({ where: { id: entryId, accountId }, include: { identifiers: true } });
  if (!e) return;
  if (e.shared) await db.networkReport.deleteMany({ where: { accountRef: accountRef(accountId), hash: { in: e.identifiers.map((x) => x.hash) } } });
  await db.blockEntry.delete({ where: { id: e.id } });
  await db.auditLog.create({ data: { accountId, actor, action: "entry.delete", entryId, payload: { reason: e.reason } } });
}

/** Existing entries of this account holding the same e-mail / phone / name+address. */
export async function findExisting(accountId: string, input: Partial<EntryInput>, country = "RO") {
  const hashes = buildIdentifiers({ reason: "other", ...input } as EntryInput, country)
    .filter((x) => NETWORK_KINDS.has(x.kind)).map((x) => hmacId(SECRET, x.kind, x.normalized));
  if (!hashes.length) return [];
  return db.blockEntry.findMany({ where: { accountId, identifiers: { some: { hash: { in: hashes } } } }, take: 5 });
}
