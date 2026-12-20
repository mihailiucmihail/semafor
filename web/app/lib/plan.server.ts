// Free start: the first FREE_ORDERS orders of an account are checked for free, then Semafor stops checking new orders until a paid plan is active.
// The owner's own accounts (ALLOW_EMAILS / UNLIMITED_EMAILS) are never limited.
import db from "./db.server";

export const FREE_ORDERS = 50;

const unlimited = (email: string) =>
  (process.env.UNLIMITED_EMAILS || process.env.ALLOW_EMAILS || "").toLowerCase().split(/[\s,;]+/).filter(Boolean).includes(email.toLowerCase());

export type Quota = { paid: boolean; used: number; left: number; limit: number };

export async function quota(account: { id: string; email: string; paidUntil: Date | null }): Promise<Quota> {
  const paid = unlimited(account.email) || (!!account.paidUntil && account.paidUntil > new Date());
  const used = await db.orderCheck.count({ where: { accountId: account.id } });
  return { paid, used, limit: FREE_ORDERS, left: paid ? Infinity : Math.max(0, FREE_ORDERS - used) };
}

/** One e-mail when the free orders run out (kept in settings.limitMailed). */
export async function limitReached(account: { id: string; email: string; settings: unknown }) {
  const s: any = account.settings && typeof account.settings === "object" ? account.settings : {};
  if (s.limitMailed) return;
  await db.account.update({ where: { id: account.id }, data: { settings: { ...s, limitMailed: new Date().toISOString() } } });
  const key = process.env.RESEND_API_KEY;
  const to = s.alertEmail || account.email;
  if (!key || !to) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || "Semafor <alerte@semafor.app>", to: [to],
      subject: `Semafor: cele ${FREE_ORDERS} de comenzi gratuite s-au terminat`,
      text: `Semafor a verificat gratuit primele ${FREE_ORDERS} de comenzi ale magazinului tău.\n\nComenzile noi nu mai sunt verificate până activezi un abonament. Lista neagră și istoricul rămân.\n\n${process.env.APP_URL || ""}/app`,
    }),
  }).catch(() => {});
}
