// Free start: the first FREE_ORDERS orders of an account are checked for free; then Semafor stops checking new orders
// until a paid plan is active (Start: PLANS.start.orders a calendar month; Pro: unlimited).
// The owner's own accounts (ALLOW_EMAILS / UNLIMITED_EMAILS) are never limited.
import db from "./db.server";
import { FREE_ORDERS, FREE_STORES, PLANS, type PlanKey } from "./plans";
export { FREE_ORDERS } from "./plans";

const unlimited = (email: string) =>
  (process.env.UNLIMITED_EMAILS || process.env.ALLOW_EMAILS || "").toLowerCase().split(/[\s,;]+/).filter(Boolean).includes(email.toLowerCase());

type Acc = { id: string; email: string; paidUntil: Date | null; plan?: string | null };
export type Quota = { owner: boolean; paid: boolean; plan: PlanKey | null; used: number; left: number; limit: number; stores: number; monthly: boolean };

const monthStart = () => { const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)); };

export async function quota(a: Acc): Promise<Quota> {
  if (unlimited(a.email)) return { owner: true, paid: true, plan: "pro", used: 0, left: Infinity, limit: Infinity, stores: Infinity, monthly: false };
  const plan = (a.plan === "pro" || a.plan === "start" ? a.plan : null) as PlanKey | null;
  const paid = !!plan && !!a.paidUntil && a.paidUntil > new Date();
  if (paid) {
    const P = PLANS[plan!];
    const used = await db.orderCheck.count({ where: { accountId: a.id, checkedAt: { gte: monthStart() } } });
    return { owner: false, paid: true, plan, used, limit: P.orders, left: Math.max(0, P.orders - used), stores: P.stores, monthly: true };
  }
  const used = await db.orderCheck.count({ where: { accountId: a.id } });
  return { owner: false, paid: false, plan: null, used, limit: FREE_ORDERS, left: Math.max(0, FREE_ORDERS - used), stores: FREE_STORES, monthly: false };
}

/** One e-mail when the checks run out (the free 50 once; a paid plan's monthly limit once a month). */
export async function limitReached(account: Acc & { settings: unknown }) {
  const q = await quota(account);
  const s: any = account.settings && typeof account.settings === "object" ? account.settings : {};
  const key = q.monthly ? `limit-${monthStart().toISOString().slice(0, 7)}` : "limit-free";
  if (s.limitMailed === key) return;
  await db.account.update({ where: { id: account.id }, data: { settings: { ...s, limitMailed: key } } });
  const api = process.env.RESEND_API_KEY;
  const to = s.alertEmail || account.email;
  if (!api || !to) return;
  const app = process.env.APP_URL || "";
  const text = q.monthly
    ? `Semafor a verificat ${q.limit} de comenzi luna aceasta, cât include planul ${PLANS[q.plan!].name}.\n\nComenzile noi vor fi verificate de la 1 ale lunii viitoare sau imediat după trecerea la planul Pro (comenzi nelimitate).\n\n${app}/app/billing`
    : `Semafor a verificat gratuit primele ${FREE_ORDERS} de comenzi ale magazinului tău.\n\nComenzile noi nu mai sunt verificate până activezi un abonament (de la ${PLANS.start.lei} lei pe lună). Lista neagră și istoricul rămân, iar comenzile care așteaptă vor fi verificate după activare.\n\n${app}/app/billing`;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${api}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || "Semafor <alerte@semafor.app>", to: [to],
      subject: q.monthly ? `Semafor: limita lunară de ${q.limit} de comenzi a fost atinsă` : `Semafor: cele ${FREE_ORDERS} de comenzi gratuite s-au terminat`,
      text,
    }),
  }).catch(() => {});
}
