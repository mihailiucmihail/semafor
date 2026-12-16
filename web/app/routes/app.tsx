import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Form, NavLink, Outlet, useLoaderData } from "@remix-run/react";
import { requireAccount } from "~/lib/auth.server";
import { startSync } from "~/lib/sync.server";
import { Light } from "~/components";

export async function loader({ request }: LoaderFunctionArgs) {
  startSync();
  const a = await requireAccount(request);
  return json({ email: a.email, name: a.name });
}
const NAV: [string, string][] = [["/app", "Panou"], ["/app/orders", "Comenzi"], ["/app/blacklist", "Listă neagră"], ["/app/stats", "Statistică"], ["/app/network", "Rețea"], ["/app/stores", "Magazine"], ["/app/settings", "Setări"]];
export default function AppLayout() {
  const d = useLoaderData<typeof loader>();
  return (
    <div className="shell">
      <nav className="side">
        <div className="brand"><Light /> Semafor</div>
        {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === "/app"} className={({ isActive }) => (isActive ? "on" : "")}>{label}</NavLink>)}
        <div className="foot">
          <div>{d.name || d.email}</div>
          <Form method="post" action="/logout"><button className="btn ghost" style={{ marginTop: 8, padding: "5px 10px", fontSize: 13 }}>Ieșire</button></Form>
        </div>
      </nav>
      <main><Outlet /></main>
    </div>
  );
}
