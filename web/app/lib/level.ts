// Web version rule (owner, 20.12.2026): name + address alone is yellow — a relative or a neighbour can share them.
// Red only with e-mail, phone or the same device. The Shopify app keeps its own scoring (core/score.ts is shared).
type Level = "green" | "yellow" | "red";
// same as networkLevel in core/score.ts (kept here so this file has no imports)
const networkLevel = (shops: number, th: { yellow: number; red: number }): Level => (shops >= th.red ? "red" : shops >= th.yellow ? "yellow" : "green");

const RANK = { green: 0, yellow: 1, red: 2 } as const;
const max = (a: Level, b: Level): Level => (RANK[a] >= RANK[b] ? a : b);
const cap = (l: Level): Level => (l === "red" ? "yellow" : l);

export function webLevel(
  own: { level: Level; matches: { kind: string }[] },
  net: { strongShops: number; nameAddressShops: number },
  th: { yellow: number; red: number },
): Level {
  const strong = own.matches.some((m) => m.kind === "email" || m.kind === "phone" || m.kind === "device");
  const ownLevel = strong ? own.level : cap(own.level);
  const netLevel = max(networkLevel(net.strongShops, th), cap(networkLevel(net.nameAddressShops, th)));
  return max(ownLevel, netLevel);
}
