// Stripe webhook signature check (no imports from the app, so the tests can load it).
import crypto from "node:crypto";

export function verify(raw: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=", 2)).filter((p) => p.length === 2).map(([k, v]) => [k, v]));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 600) return false;
  const want = crypto.createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex");
  return header.split(",").some((p) => p.startsWith("v1=") && p.length === 3 + want.length && crypto.timingSafeEqual(Buffer.from(p.slice(3)), Buffer.from(want)));
}

