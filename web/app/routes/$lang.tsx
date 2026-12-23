import type { HeadersFunction, LinksFunction, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { Landing } from "~/lib/landing/Landing";
import { isLang } from "~/lib/landing/i18n";
import { origin } from "~/lib/landing/route.server";
import { landingMeta } from "~/lib/landing/meta";
import font from "@fontsource-variable/commissioner/wght.css?url";
import css from "~/lib/landing/landing.css?url";

export const links: LinksFunction = () => [{ rel: "stylesheet", href: font }, { rel: "stylesheet", href: css }];

export async function loader({ request, params }: LoaderFunctionArgs) {
  const lang = params.lang;
  if (!isLang(lang)) throw new Response("Not found", { status: 404 });
  // Opening a language page remembers the choice for "/" (a year).
  return json({ lang, base: origin(request) }, { headers: { "Set-Cookie": `sl=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure` } });
}
export const headers: HeadersFunction = ({ loaderHeaders }) => ({ "Set-Cookie": loaderHeaders.get("Set-Cookie") ?? "" });
export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? landingMeta(data.lang, data.base, `/${data.lang}`) : []);

export default function LangPage() {
  const { lang } = useLoaderData<typeof loader>();
  return <Landing lang={lang} />;
}
