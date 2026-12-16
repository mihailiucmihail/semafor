// E-mail + password accounts, session cookie.
import { redirect } from "@remix-run/node";
import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
import db from "./db.server";
import { token } from "./secret.server";

const COOKIE = "smf_s";
const DAYS = 30;

export function hashPassword(p: string) {
  const salt = randomBytes(16);
  return `s1$${salt.toString("base64url")}$${scryptSync(p, salt, 64).toString("base64url")}`;
}
export function checkPassword(p: string, stored: string) {
  const [, salt, h] = stored.split("$");
  if (!salt || !h) return false;
  const a = scryptSync(p, Buffer.from(salt, "base64url"), 64);
  const b = Buffer.from(h, "base64url");
  return a.length === b.length && timingSafeEqual(a, b);
}

function readCookie(req: Request) {
  const m = (req.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}
const secure = () => process.env.NODE_ENV === "production" ? "; Secure" : "";

export async function startSession(accountId: string) {
  const id = token(32);
  await db.session.create({ data: { id, accountId, expiresAt: new Date(Date.now() + DAYS * 86400e3) } });
  return `${COOKIE}=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DAYS * 86400}${secure()}`;
}
export async function endSession(req: Request) {
  const id = readCookie(req);
  if (id) await db.session.deleteMany({ where: { id } });
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure()}`;
}
export async function currentAccount(req: Request) {
  const id = readCookie(req);
  if (!id) return null;
  const s = await db.session.findUnique({ where: { id }, include: { account: true } });
  if (!s || s.expiresAt < new Date()) return null;
  return s.account;
}
export async function requireAccount(req: Request) {
  const a = await currentAccount(req);
  if (!a) throw redirect("/login");
  return a;
}
