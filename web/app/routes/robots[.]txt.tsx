import type { LoaderFunctionArgs } from "@remix-run/node";
import { origin } from "~/lib/landing/route.server";

export function loader({ request }: LoaderFunctionArgs) {
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${origin(request)}/sitemap.xml\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
