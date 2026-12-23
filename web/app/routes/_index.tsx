import type { HeadersFunction, LinksFunction, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { currentAccount } from "~/lib/auth.server";
import { Landing } from "~/lib/landing/Landing";
import { pickLang } from "~/lib/landing/geo.server";
import { origin } from "~/lib/landing/route.server";
import { landingMeta } from "~/lib/landing/meta";
import font from "@fontsource-variable/commissioner/wght.css?url";
import css from "~/lib/landing/landing.css?url";

export const links: LinksFunction = () => [{ rel: "stylesheet", href: font }, { rel: "stylesheet", href: css }];

export async function loader({ request }: LoaderFunctionArgs) {
  if (await currentAccount(request)) throw redirect("/app");
  // The page language follows the visitor (chosen language → country → browser); the URL stays "/".
  return json({ lang: pickLang(request), base: origin(request) }, { headers: { Vary: "Cookie, Accept-Language, X-Forwarded-For", "Cache-Control": "private, max-age=0" } });
}
export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders;
export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? landingMeta(data.lang, data.base, "/") : []);

export default function Index() {
  const { lang } = useLoaderData<typeof loader>();
  return <Landing lang={lang} />;
}
