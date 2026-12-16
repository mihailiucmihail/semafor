import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import db from "~/lib/db.server";
import { requireAccount } from "~/lib/auth.server";
import { visitors } from "~/lib/stats.server";
import { STEPS, STEP_RO } from "~/lib/steps";
import { Level, fmtDate, money } from "~/components";

export const meta: MetaFunction = () => [{ title: "Panou — Semafor" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const a = await requireAccount(request);
  const since = new Date(Date.now() - 30 * 86400e3);
  const stores = await db.store.findMany({ where: { accountId: a.id }, select: { id: true, name: true, platform: true, lastSyncAt: true, lastError: true, active: true } });
  const [byLevel, redSum, flagged, listSize, netSize, v] = await Promise.all([
    db.orderCheck.groupBy({ by: ["level"], where: { accountId: a.id, orderedAt: { gte: since } }, _count: true }),
    db.orderCheck.aggregate({ where: { accountId: a.id, orderedAt: { gte: since }, level: "red" }, _sum: { total: true } }),
    db.orderCheck.findMany({ where: { accountId: a.id, level: { in: ["red", "yellow"] } }, orderBy: { orderedAt: "desc" }, take: 8 }),
    db.blockEntry.count({ where: { accountId: a.id } }),
    db.networkReport.groupBy({ by: ["hash"], where: { expiresAt: { gt: new Date() } } }).then((r) => r.length),
    visitors(stores.map((s) => s.id), new Date(Date.now() - 7 * 86400e3)),
  ]);
  const c = Object.fromEntries(byLevel.map((x) => [x.level, x._count]));
  return json({ stores, c, redSum: redSum._sum.total ?? 0, flagged, listSize, netSize, funnel: v.funnel, visitors: v.total });
}

export default function Dashboard() {
  const d = useLoaderData<typeof loader>();
  const total = (d.c.red || 0) + (d.c.yellow || 0) + (d.c.green || 0);
  if (!d.stores.length) return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1>Bun venit în Semafor</h1>
      <p className="mute">Primul pas: conectează magazinul. Ai nevoie de o cheie API din administrarea magazinului (Gomag, MerchantPro, WooCommerce sau Shopify).</p>
      <Link className="btn" to="/app/stores">Conectează magazinul</Link>
    </div>
  );
  return (
    <>
      <div className="head"><div><h1>Panou</h1><div className="mute">Ultimele 30 de zile</div></div></div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="card kpi"><span className="mute small">Comenzi verificate</span><b>{total}</b></div>
        <div className="card kpi"><span className="mute small">Roșii</span><b style={{ color: "var(--red)" }}>{d.c.red || 0}</b><span className="small mute">{money(d.redSum, "")} în comenzi roșii</span></div>
        <div className="card kpi"><span className="mute small">Galbene</span><b style={{ color: "var(--yel)" }}>{d.c.yellow || 0}</b></div>
        <div className="card kpi"><span className="mute small">Lista ta / rețeaua</span><b>{d.listSize}</b><span className="small mute">{d.netSize} clienți raportați în rețea</span></div>
      </div>
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="card">
          <div className="row"><h2>De verificat</h2><Link className="right small" to="/app/orders?level=flagged">Toate</Link></div>
          {d.flagged.length ? <table><tbody>{d.flagged.map((o) => { const cu: any = o.customer; return (
            <tr key={o.id}><td><b>{o.orderName}</b><div className="small mute">{fmtDate(o.orderedAt)}</div></td><td className="small">{cu?.name}<div className="mute">{cu?.phone}</div></td><td><Level level={o.level} /></td></tr>); })}</tbody></table>
            : <p className="mute">Nicio comandă roșie sau galbenă. 👌</p>}
        </div>
        <div className="grid">
          <div className="card">
            <div className="row"><h2>Vizitatori, 7 zile</h2><Link className="right small" to="/app/stats">Statistică</Link></div>
            {d.visitors ? <div className="funnel">{STEPS.map((s) => <div key={s} className="row small" style={{ flexWrap: "nowrap" }}><span style={{ width: 150 }}>{STEP_RO[s]}</span><b>{d.funnel[s] || 0}</b></div>)}</div>
              : <p className="mute small">Pune codul de statistică pe site (Magazine → «Codul pentru statistică»).</p>}
          </div>
          <div className="card">
            <h2>Magazine</h2>
            {d.stores.map((s) => <div key={s.id} className="small" style={{ marginBottom: 6 }}><b>{s.name}</b> · {s.active ? (s.lastError ? <span style={{ color: "var(--red)" }}>eroare la sincronizare</span> : `sincronizat ${s.lastSyncAt ? fmtDate(s.lastSyncAt) : "—"}`) : "oprit"}</div>)}
          </div>
        </div>
      </div>
    </>
  );
}
