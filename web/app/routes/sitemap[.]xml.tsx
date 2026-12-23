import type { LoaderFunctionArgs } from "@remix-run/node";
import { LANGS } from "~/lib/landing/i18n";
import { origin } from "~/lib/landing/route.server";

export function loader({ request }: LoaderFunctionArgs) {
  const b = origin(request);
  const alt = [...LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${b}/${l}"/>`), `<xhtml:link rel="alternate" hreflang="x-default" href="${b}/"/>`].join("");
  const urls = ["/", ...LANGS.map((l) => `/${l}`)].map((p) => `<url><loc>${b}${p}</loc>${alt}</url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
