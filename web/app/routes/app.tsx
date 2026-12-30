import type { LinksFunction, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Form, Link, NavLink, Outlet, useLoaderData } from "@remix-run/react";
import { requireAccount } from "~/lib/auth.server";
import { startSync } from "~/lib/sync.server";
import { Mark } from "~/lib/landing/Landing";
import font from "@fontsource-variable/commissioner/wght.css?url";
import { quota } from "~/lib/plan.server";

export const links: LinksFunction = () => [{ rel: "stylesheet", href: font }];

export async function loader({ request }: LoaderFunctionArgs) {
  startSync();
  const a = await requireAccount(request);
  const q = await quota(a);
  return json({ email: a.email, name: a.name, plan: { owner: q.owner, paid: q.paid, trial: q.trial, monthly: q.monthly, out: q.left <= 0, limit: Number.isFinite(q.limit) ? q.limit : 0, days: q.trialEnds ? Math.max(0, Math.ceil((+q.trialEnds - Date.now()) / 86400e3)) : 0 } });
}
const ICON: Record<string, string> = {
  "/app": "M3 9.5 10 4l7 5.5V16a1 1 0 0 1-1 1h-3.5v-5h-5v5H4a1 1 0 0 1-1-1z",
  "/app/orders": "M3.5 6.5 10 3l6.5 3.5v7L10 17l-6.5-3.5zM3.5 6.5 10 10l6.5-3.5M10 10v7",
  "/app/blacklist": "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM5 5l10 10",
  "/app/stats": "M4 16V10M10 16V4M16 16v-8",
  "/app/network": "M10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4 3.5v0M16 3.5v0M4 16.5v0M16 16.5v0M8.6 8.6 4 3.5M11.4 8.6 16 3.5M8.6 11.4 4 16.5M11.4 11.4 16 16.5",
  "/app/stores": "M3.5 8 5 3.5h10L16.5 8M3.5 8h13M4.5 8v8.5h11V8M8 16.5V12h4v4.5",
  "/app/settings": "M3 6h8M15 6h2M13 4v4M3 14h2M9 14h8M7 12v4",
  "/app/billing": "M3 5h14v10H3zM3 8.5h14",
};
const NAV: [string, string][] = [["/app", "Panou"], ["/app/orders", "Comenzi"], ["/app/blacklist", "Listă neagră"], ["/app/stats", "Statistică"], ["/app/network", "Rețea"], ["/app/stores", "Magazine"], ["/app/settings", "Setări"], ["/app/billing", "Abonament"]];
export default function AppLayout() {
  const d = useLoaderData<typeof loader>();
  return (
    <div className="shell">
      <nav className="side">
        <div className="brand"><Mark size={30} /><span>Semafor</span></div>
        {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === "/app"} className={({ isActive }) => (isActive ? "on" : "")}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[to]} /></svg>{label}</NavLink>)}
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
              ? <>Perioada gratuită s-a încheiat. Comenzile noi nu mai sunt verificate. <Link to="/app/billing">Activează abonamentul</Link></>
              : <>Perioadă gratuită: {d.plan.days === 1 ? "încă o zi" : `încă ${d.plan.days} zile`}. <Link to="/app/billing">Planuri</Link></>}
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
