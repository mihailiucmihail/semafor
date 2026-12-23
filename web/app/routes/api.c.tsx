import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { codCheck } from "~/lib/cod.server";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Cache-Control": "no-store" };
const out = (h: 0 | 1) => new Response(JSON.stringify({ h }), { headers: { ...cors, "Content-Type": "application/json" } });

export const loader = (_: LoaderFunctionArgs) => out(0);

export async function action({ request }: ActionFunctionArgs) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  let b: any;
  try { b = JSON.parse((await request.text()).slice(0, 4000)); } catch { return out(0); }
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  try { return out((await codCheck(b, ip)).h); } catch (e: any) { console.error("[cod]", e?.message); return out(0); }
}
