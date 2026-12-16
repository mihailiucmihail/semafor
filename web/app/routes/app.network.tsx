import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import db from "~/lib/db.server";
import { requireAccount } from "~/lib/auth.server";
import { accountRef } from "~/lib/entries.server";
import { settingsOf, REASON_RO } from "~/lib/settings";
import { Level, fmtDate } from "~/components";

export const meta: MetaFunction = () => [{ title: "Rețea — Semafor" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const a = await requireAccount(request);
  const now = new Date();
  const [people, shops, mine, byReason, hits] = await Promise.all([
    db.networkReport.groupBy({ by: ["hash"], where: { expiresAt: { gt: now } } }).then((r) => r.length),
    db.networkReport.groupBy({ by: ["accountRef"], where: { expiresAt: { gt: now } } }).then((r) => r.length),
    db.networkReport.count({ where: { accountRef: accountRef(a.id), expiresAt: { gt: now } } }),
    db.networkReport.groupBy({ by: ["reason"], where: { expiresAt: { gt: now } }, _count: true }),
    db.orderCheck.findMany({ where: { accountId: a.id, networkShops: { gt: 0 } }, orderBy: { orderedAt: "desc" }, take: 50 }),
  ]);
  return json({ people, shops, mine, byReason, hits, s: settingsOf(a.settings) });
}

export default function Network() {
  const d = useLoaderData<typeof loader>();
  return (
    <>
      <div className="head"><div><h1>Rețea</h1><div className="mute">Magazinele Semafor își spun unele altora cine refuză coletele. Se trimit doar amprente criptate (hash), niciodată e-mailul, telefonul sau adresa.</div></div></div>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <div className="card kpi"><span className="small mute">Date raportate în rețea</span><b>{d.people}</b></div>
        <div className="card kpi"><span className="small mute">Magazine care raportează</span><b>{d.shops}</b></div>
        <div className="card kpi"><span className="small mute">Trimise de tine</span><b>{d.mine}</b><span className="small mute">{d.s.network.share ? "trimiți în rețea" : "nu trimiți"} · <Link to="/app/settings">schimbă</Link></span></div>
      </div>
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="card"><h2>Motive în rețea</h2>{d.byReason.map((r) => <div key={r.reason} className="row small" style={{ marginBottom: 6 }}><span>{REASON_RO[r.reason]}</span><b className="right">{r._count}</b></div>)}{!d.byReason.length && <p className="mute small">Rețeaua e încă goală.</p>}</div>
        <div className="card"><h2>Comenzile tale găsite în rețea</h2>
          {d.hits.length ? <table><tbody>{d.hits.map((o) => <tr key={o.id}><td><b>{o.orderName}</b><div className="small mute">{fmtDate(o.orderedAt)}</div></td><td className="small">{(o.customer as any)?.name}</td><td><Level level={o.level} /><div className="small mute">{o.networkShops} magazine</div></td></tr>)}</tbody></table> : <p className="mute small">Niciuna încă.</p>}
        </div>
      </div>
    </>
  );
}
