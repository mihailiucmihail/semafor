import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Form, Link, NavLink, Outlet, useLoaderData } from "@remix-run/react";
import { requireAccount } from "~/lib/auth.server";
import { startSync } from "~/lib/sync.server";
import { Light } from "~/components";
import { quota } from "~/lib/plan.server";

export async function loader({ request }: LoaderFunctionArgs) {
  startSync();
  const a = await requireAccount(request);
  const q = await quota(a);
  return json({ email: a.email, name: a.name, plan: { owner: q.owner, paid: q.paid, monthly: q.monthly, used: q.used, out: q.left <= 0, limit: Number.isFinite(q.limit) ? q.limit : 0 } });
}
const NAV: [string, string][] = [["/app", "Panou"], ["/app/orders", "Comenzi"], ["/app/blacklist", "Listă neagră"], ["/app/stats", "Statistică"], ["/app/network", "Rețea"], ["/app/stores", "Magazine"], ["/app/settings", "Setări"], ["/app/billing", "Abonament"]];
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
        {!d.plan.owner && (!d.plan.paid || d.plan.out) && (
          <div className={`plan-bar${d.plan.out ? " out" : ""}`}>
            {d.plan.monthly
              ? <>Ai atins limita de {d.plan.limit} de comenzi pe lună. <Link to="/app/billing">Treci la Pro</Link> pentru comenzi nelimitate.</>
              : d.plan.out
              ? <>Cele {d.plan.limit} de comenzi gratuite s-au terminat. Comenzile noi nu mai sunt verificate. <Link to="/app/billing">Activează abonamentul</Link></>
              : <>Perioadă gratuită: {d.plan.used} din {d.plan.limit} comenzi verificate. <Link to="/app/billing">Planuri</Link></>}
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
