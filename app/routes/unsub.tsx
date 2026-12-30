// Public unsubscribe page for Semafor recovery e-mails.
// GET  → confirmation page (link scanners never unsubscribe anyone by just opening it)
// POST → unsubscribe: no more Semafor e-mails + e-mail marketing consent set to UNSUBSCRIBED in Shopify.
//        Also used by mail apps' one-click "Unsubscribe" (List-Unsubscribe-Post).
import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { Form, useActionData, useLoaderData } from "@remix-run/react";
import db from "../db.server";
import { unauthenticated } from "../shopify.server";
import { readUnsubToken, unsubscribe, isOptedOut } from "../semafor/recovery.server";
import { settingsOf } from "../../core/settings";

export const meta: MetaFunction = () => [{ title: "Unsubscribe" }];

const T: Record<string, { q: string; btn: string; done: string; doneSub: string; bad: string }> = {
  ro: { q: "Nu mai vrei să primești e-mailuri de la {shop}?", btn: "Da, dezabonează-mă", done: "Te-ai dezabonat.", doneSub: "Nu vei mai primi e-mailuri promoționale de la {shop}.", bad: "Link invalid sau expirat." },
  de: { q: "Möchtest du keine E-Mails mehr von {shop} erhalten?", btn: "Ja, abmelden", done: "Du wurdest abgemeldet.", doneSub: "Du erhältst keine Werbe-E-Mails mehr von {shop}.", bad: "Ungültiger oder abgelaufener Link." },
  pl: { q: "Nie chcesz już otrzymywać wiadomości od {shop}?", btn: "Tak, wypisz mnie", done: "Zostałaś wypisana.", doneSub: "Nie będziesz już otrzymywać wiadomości promocyjnych od {shop}.", bad: "Nieprawidłowy lub wygasły link." },
  en: { q: "Don't want e-mails from {shop} anymore?", btn: "Yes, unsubscribe me", done: "You're unsubscribed.", doneSub: "You won't receive marketing e-mails from {shop} anymore.", bad: "Invalid or expired link." },
  es: { q: "¿Ya no quieres recibir correos de {shop}?", btn: "Sí, darme de baja", done: "Te has dado de baja.", doneSub: "Ya no recibirás correos promocionales de {shop}.", bad: "Enlace no válido o caducado." },
  fr: { q: "Vous ne souhaitez plus recevoir d’e-mails de {shop} ?", btn: "Oui, me désinscrire", done: "Vous êtes désinscrit(e).", doneSub: "Vous ne recevrez plus d’e-mails promotionnels de {shop}.", bad: "Lien non valide ou expiré." },
  fi: { q: "Etkö halua enää sähköposteja? ({shop})", btn: "Kyllä, peru uutiskirje", done: "Uutiskirje on peruttu.", doneSub: "Et saa enää markkinointiviestejä: {shop}.", bad: "Linkki on virheellinen tai vanhentunut." },
};

/** Name the buyer knows: the store address she used, else the brand / sender name, else the shop name in Shopify; never the technical myshopify address if avoidable. */
async function shopLabel(shop: { domain: string; settings: unknown }, host?: string | null) {
  const h = String(host || "").replace(/^www\./, "");
  if (h && !h.endsWith(".myshopify.com")) return h;
  const r = settingsOf(shop.settings).recovery;
  if (r.brandName || r.fromName) return r.brandName || r.fromName;
  try {
    const { admin } = await unauthenticated.admin(shop.domain);
    const j: any = await (await admin.graphql(`query { shop { name } }`)).json();
    if (j?.data?.shop?.name) return String(j.data.shop.name);
  } catch { /* fall through */ }
  return shop.domain;
}

/** Page language: the e-mail's own (l=…), else the last checkout, else the pop-up subscription, else English. */
async function context(url: string) {
  const sp = new URL(url).searchParams;
  const t = sp.get("t");
  const tok = t ? readUnsubToken(t) : null;
  if (!tok) return null;
  const shop = await db.shop.findUnique({ where: { id: tok.shopId }, select: { id: true, domain: true, settings: true } });
  if (!shop) return null;
  const last = (await db.checkoutAttempt.findFirst({ where: { shopId: shop.id, email: { equals: tok.email, mode: "insensitive" } }, orderBy: { createdAt: "desc" }, select: { locale: true, host: true } })) as any;
  const lead = await db.popupLead.findFirst({ where: { shopId: shop.id, email: tok.email }, orderBy: { createdAt: "desc" }, select: { locale: true } });
  const lang = [sp.get("l"), last?.locale, lead?.locale].map((x) => String(x || "").slice(0, 2).toLowerCase()).find((x) => Object.hasOwn(T, x)) || "en";
  return { tok, shop, lang, name: await shopLabel(shop, last?.host) };
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const ctx = await context(request.url);
  if (!ctx) return { ok: false as const, lang: "en", shop: "", already: false };
  return { ok: true as const, lang: ctx.lang, shop: ctx.name, already: await isOptedOut(ctx.shop.id, ctx.tok.email) };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const ctx = await context(request.url);
  if (!ctx) return new Response("invalid", { status: 400 });
  let admin: any = null;
  try { admin = (await unauthenticated.admin(ctx.shop.domain)).admin; } catch { admin = null; }

  if (new URL(request.url).searchParams.get("test") !== "1") await unsubscribe(admin, ctx.shop.id, ctx.tok.email);
  // one-click from a mail app: plain 200 is enough
  if (!(request.headers.get("accept") || "").includes("text/html") && !(request.headers.get("content-type") || "").includes("form-urlencoded")) return new Response("ok");
  return { done: true };
};

const box: React.CSSProperties = { maxWidth: 440, margin: "12vh auto", padding: "40px 28px", textAlign: "center", fontFamily: "Georgia, 'Times New Roman', serif", color: "#2a1a12", background: "#fffdf9", border: "1px solid #e6ddd1" };
const btn: React.CSSProperties = { marginTop: 22, padding: "13px 26px", background: "#2a1a12", color: "#fff", border: 0, fontFamily: "Arial, sans-serif", fontSize: 13, letterSpacing: ".12em", textTransform: "uppercase", cursor: "pointer" };

export default function Unsub() {
  const d = useLoaderData<typeof loader>();
  const a = useActionData<typeof action>() as any;
  const t = T[d.lang] || T.en;
  const f = (s: string) => s.replace("{shop}", d.shop);
  return (
    <div style={{ background: "#f3eee6", minHeight: "100vh", padding: "1px 16px" }}>
      <div style={box}>
        {!d.ok ? <p>{t.bad}</p>
          : a?.done || d.already ? <><h1 style={{ fontWeight: 400, fontSize: 26, margin: 0 }}>{t.done}</h1><p style={{ fontFamily: "Arial, sans-serif", fontSize: 14, color: "#8a7662" }}>{f(t.doneSub)}</p></>
          : <Form method="post"><h1 style={{ fontWeight: 400, fontSize: 24, margin: 0, lineHeight: 1.3 }}>{f(t.q)}</h1><button type="submit" style={btn}>{t.btn}</button></Form>}
      </div>
    </div>
  );
}
