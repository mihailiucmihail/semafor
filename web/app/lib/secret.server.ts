// Server secret: HMAC of identifiers (DB + network) and encryption of store API keys.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export const SECRET = process.env.SECRET || (process.env.NODE_ENV === "production" ? (() => { throw new Error("SECRET is not set"); })() : "dev-secret-change-me");
const KEY = createHash("sha256").update("creds:" + SECRET).digest();

export function encrypt(obj: unknown): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", KEY, iv);
  const data = Buffer.concat([c.update(JSON.stringify(obj), "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}
export function decrypt<T = any>(s: string): T {
  const [iv, tag, data] = s.split(".").map((p) => Buffer.from(p, "base64url"));
  const d = createDecipheriv("aes-256-gcm", KEY, iv);
  d.setAuthTag(tag);
  return JSON.parse(Buffer.concat([d.update(data), d.final()]).toString("utf8"));
}
export const token = (n = 24) => randomBytes(n).toString("base64url");
