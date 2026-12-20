import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Form, NavLink, Outlet, useLoaderData } from "@remix-run/react";
import { requireAccount } from "~/lib/auth.server";
import { startSync } from "~/lib/sync.server";
import { Light } from "~/components";
import { quota } from "~/lib/plan.server";

export async function loader({ request }: LoaderFunctionArgs) {
  startSync();
  const a = await requireAccount(request);
  const q = await quota(a);
  return json({ email: a.email, name: a.name, plan: { paid: q.paid, used: q.used, limit: q.limit } });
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
      <main>
        {!d.plan.paid && (
          <div className={`plan-bar${d.plan.used >= d.plan.limit ? " out" : ""}`}>
            {d.plan.used >= d.plan.limit
              ? <>Cele {d.plan.limit} de comenzi gratuite s-au terminat. Comenzile noi nu mai sunt verificate până activezi un abonament.</>
              : <>Perioadă gratuită: {d.plan.used} din {d.plan.limit} comenzi verificate.</>}
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
