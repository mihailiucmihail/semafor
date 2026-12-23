import type { ActionFunctionArgs, LinksFunction, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { Form, Link, useActionData, useLoaderData, useNavigation } from "@remix-run/react";
import db from "~/lib/db.server";
import { currentAccount, hashPassword, startSession } from "~/lib/auth.server";
import { AUTH, STORE_COUNTRIES } from "~/lib/landing/auth-i18n";
import { AuthShell, Field, Password } from "~/lib/landing/AuthShell";
import { clientIp, countryOf, pickLang } from "~/lib/landing/geo.server";
import { isLang } from "~/lib/landing/i18n";
import font from "@fontsource-variable/commissioner/wght.css?url";
import css from "~/lib/landing/landing.css?url";

export const links: LinksFunction = () => [{ rel: "stylesheet", href: font }, { rel: "stylesheet", href: css }];
export const meta: MetaFunction<typeof loader> = ({ data }) => [{ title: `${data ? AUTH[data.lang].reg : "Cont nou"} — Semafor` }];

export async function loader({ request }: LoaderFunctionArgs) {
  if (await currentAccount(request)) throw redirect("/app");
  const u = new URL(request.url);
  const q = u.searchParams.get("lang") || undefined;
  const lang = isLang(q) ? q : pickLang(request);
  const cc = countryOf(clientIp(request));
  const countries = [...STORE_COUNTRIES] as string[];
  const byLang: Record<string, string> = { ro: "RO", bg: "BG", el: "GR", hu: "HU", cs: "CZ", sk: "SK", pl: "PL", hr: "HR" };
  const country = cc && countries.includes(cc) ? cc : byLang[lang] ?? "RO";
  const plan = u.searchParams.get("plan");
  return json({ lang, country, countries, plan: plan === "start" || plan === "pro" ? plan : null });
}

export async function action({ request }: ActionFunctionArgs) {
  const f = await request.formData();
  const l = String(f.get("lang") || "");
  const e = AUTH[isLang(l) ? l : "ro"].e;
  const email = String(f.get("email") || "").trim().toLowerCase();
  const password = String(f.get("password") || "");
  const name = String(f.get("name") || "").trim() || null;
  const country = String(f.get("country") || "RO").toUpperCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: e.email }, { status: 400 });
  if (password.length < 8) return json({ error: e.pw }, { status: 400 });
  if (process.env.REGISTER === "closed" && !(process.env.ALLOW_EMAILS || "").split(",").includes(email)) return json({ error: e.closed }, { status: 403 });
  if (await db.account.findUnique({ where: { email } })) return json({ error: e.exists }, { status: 400 });
  const a = await db.account.create({ data: { email, name, passHash: hashPassword(password), country: (STORE_COUNTRIES as readonly string[]).includes(country) ? country : "RO" } });
  return redirect("/app/stores", { headers: { "Set-Cookie": await startSession(a.id) } });
}

export default function Register() {
  const { lang, country, countries, plan } = useLoaderData<typeof loader>();
  const d = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  const t = AUTH[lang];
  let names: Intl.DisplayNames | null = null;
  try { names = new Intl.DisplayNames([lang], { type: "region" }); } catch { names = null; }
  return (
    <AuthShell lang={lang} title={t.reg}>
      <p className="sm-auth-note">{t.trial}{plan && <> {t.plan}: <b>{plan === "pro" ? "Pro" : "Start"}</b>.</>}</p>
      <Form method="post">
        <input type="hidden" name="lang" value={lang} />
        {d?.error && <div className="sm-auth-err" role="alert">{d.error}</div>}
        <Field id="r-name" label={t.company} note={t.optional}><input id="r-name" name="name" autoComplete="organization" /></Field>
        <Field id="r-email" label={t.email}><input id="r-email" name="email" type="email" required autoComplete="email" /></Field>
        <Field id="r-pass" label={t.password}><Password id="r-pass" auto="new-password" show={t.show} hide={t.hide} /></Field>
        <Field id="r-country" label={t.country}>
          <select id="r-country" name="country" defaultValue={country}>
            {countries.map((c) => <option key={c} value={c}>{names?.of(c) ?? c}</option>)}
          </select>
        </Field>
        <button className="sm-btn sm-auth-btn" disabled={busy}>{t.create}</button>
      </Form>
      <p className="sm-auth-alt">{t.have} <Link to={`/login?lang=${lang}`}>{t.enter}</Link></p>
    </AuthShell>
  );
}
