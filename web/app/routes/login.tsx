import type { ActionFunctionArgs, LinksFunction, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { Form, Link, useActionData, useLoaderData, useNavigation } from "@remix-run/react";
import db from "~/lib/db.server";
import { checkPassword, currentAccount, startSession } from "~/lib/auth.server";
import { AUTH } from "~/lib/landing/auth-i18n";
import { AuthShell, Field, Password } from "~/lib/landing/AuthShell";
import { pickLang } from "~/lib/landing/geo.server";
import { isLang } from "~/lib/landing/i18n";
import font from "@fontsource-variable/commissioner/wght.css?url";
import css from "~/lib/landing/landing.css?url";

export const links: LinksFunction = () => [{ rel: "stylesheet", href: font }, { rel: "stylesheet", href: css }];
export const meta: MetaFunction<typeof loader> = ({ data }) => [{ title: `${data ? AUTH[data.lang].login : "Intră în cont"} — Semafor` }];

export async function loader({ request }: LoaderFunctionArgs) {
  if (await currentAccount(request)) throw redirect("/app");
  const q = new URL(request.url).searchParams.get("lang") || undefined;
  return json({ lang: isLang(q) ? q : pickLang(request) });
}
export async function action({ request }: ActionFunctionArgs) {
  const f = await request.formData();
  const l = String(f.get("lang") || "");
  const email = String(f.get("email") || "").trim().toLowerCase();
  const a = await db.account.findUnique({ where: { email } });
  if (!a || !checkPassword(String(f.get("password") || ""), a.passHash)) return json({ error: AUTH[isLang(l) ? l : "ro"].e.wrong }, { status: 400 });
  return redirect("/app", { headers: { "Set-Cookie": await startSession(a.id) } });
}
export default function Login() {
  const { lang } = useLoaderData<typeof loader>();
  const d = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  const t = AUTH[lang];
  return (
    <AuthShell lang={lang} title={t.login}>
      <Form method="post">
        <input type="hidden" name="lang" value={lang} />
        {d?.error && <div className="sm-auth-err" role="alert">{d.error}</div>}
        <Field id="l-email" label={t.email}><input id="l-email" name="email" type="email" required autoComplete="email" /></Field>
        <Field id="l-pass" label={t.password}><Password id="l-pass" auto="current-password" show={t.show} hide={t.hide} /></Field>
        <button className="sm-btn sm-auth-btn" disabled={busy}>{t.enter}</button>
      </Form>
      <p className="sm-auth-alt">{t.noAcc} <Link to={`/register?lang=${lang}`}>{t.createOne}</Link></p>
    </AuthShell>
  );
}
