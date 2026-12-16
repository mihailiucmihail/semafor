import type { LoaderFunctionArgs } from "@remix-run/node";
import { trackerJs } from "~/lib/tracker";

export async function loader({ request }: LoaderFunctionArgs) {
  const u = new URL(request.url);
  const key = (u.searchParams.get("k") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  const base = process.env.APP_URL || u.origin;
  return new Response(trackerJs(`${base}/api/t`, key), { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=600", "Access-Control-Allow-Origin": "*" } });
}
