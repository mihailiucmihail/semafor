import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Link, useLoaderData, useSearchParams } from "@remix-run/react";
import db from "~/lib/db.server";
import { requireAccount } from "~/lib/auth.server";
import { visitors } from "~/lib/stats.server";
import { STEPS, STEP_RO, STEP_ICON } from "~/lib/steps";
import { Level, fmtDate } from "~/components";

export const meta: MetaFunction = () => [{ title: "Statistică — Semafor" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const a = await requireAccount(request);
  const u = new URL(request.url);
  const days = Math.min(90, Math.max(1, Number(u.searchParams.get("days") || 7)));
  const stores = await db.store.findMany({ where: { accountId: a.id }, select: { id: true, name: true } });
  const sel = u.searchParams.get("store");
  const ids = sel ? stores.filter((s) => s.id === sel).map((s) => s.id) : stores.map((s) => s.id);
  const r = await visitors(ids, new Date(Date.now() - days * 86400e3), u.searchParams.get("f") || undefined);
  const hasEvents = ids.length ? !!(await db.visitEvent.findFirst({ where: { storeId: { in: ids } }, select: { id: true } })) : false;
  return json({ ...r, stores, days, hasEvents });
}

const dur = (s: number) => s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min ${s % 60 ? (s % 60) + " s" : ""}` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`;

export default function Stats() {
  const { rows, funnel, total, stores, days, hasEvents } = useLoaderData<typeof loader>();
  const [sp] = useSearchParams();
  const link = (k: string, v: string) => { const p = new URLSearchParams(sp); if (v) p.set(k, v); else p.delete(k); return "?" + p.toString(); };
  const max = Math.max(1, funnel.view || 0);
  const f = sp.get("f") || "";
  return (
    <>
      <div className="head"><div><h1>Statistică</h1><div className="mute">Fiecare vizitator: de unde a venit, ce a văzut, ce a pus în coș și unde a plecat.</div></div>
        <div className="tabs" style={{ marginBottom: 0 }}>{[1, 7, 30].map((d) => <Link key={d} to={link("days", String(d))} className={days === d ? "on" : ""}>{d === 1 ? "Azi" : `${d} zile`}</Link>)}</div>
      </div>
      {stores.length > 1 && <div className="tabs">{[{ id: "", name: "Toate magazinele" }, ...stores].map((s) => <Link key={s.id} to={link("store", s.id)} className={(sp.get("store") || "") === s.id ? "on" : ""}>{s.name}</Link>)}</div>}
      {!hasEvents && <div className="card" style={{ marginBottom: 14 }}>Statistica pornește după ce pui codul Semafor pe site. Îl găsești în <Link to="/app/stores">Magazine</Link> → «Codul pentru statistică».</div>}
      <div className="card" style={{ marginBottom: 14 }}>
        <h2>Pâlnia ({total} vizitatori)</h2>
        <div className="funnel">
          {STEPS.map((s) => <div key={s} className="row" style={{ flexWrap: "nowrap" }}><div style={{ width: 170 }} className="small">{STEP_ICON[s]} {STEP_RO[s]}</div><div className="bar" style={{ width: `${Math.max(4, (100 * (funnel[s] || 0)) / max)}%` }}>{funnel[s] || 0}</div><div className="small mute">{funnel.view ? Math.round((100 * (funnel[s] || 0)) / funnel.view) : 0}%</div></div>)}
        </div>
      </div>
      <div className="tabs">{[["", "Toți"], ["cart", "Au pus în coș, fără comandă"], ["checkout", "Au ajuns la finalizare, fără comandă"], ["contact", "Au lăsat datele, fără comandă"], ["order", "Au comandat"]].map(([k, l]) => <Link key={k} to={link("f", k)} className={f === k ? "on" : ""}>{l}</Link>)}</div>
      <div className="card" style={{ padding: 6 }}>
        <table><thead><tr><th>Vizitator</th><th>Sursa</th><th>Pași</th><th className="hide-m">Pe site</th><th className="hide-m">Ultima pagină</th></tr></thead><tbody>
          {rows.map((v: any) => (
            <tr key={v.deviceId}>
              <td><Link to={`/app/stats/${v.deviceId}`}><b>{v.contact.name || v.contact.email || v.contact.phone || "Anonim " + v.deviceId.slice(0, 5)}</b></Link>
                <div className="small mute">{fmtDate(v.last)}{v.contact.email && v.contact.name ? ` · ${v.contact.email}` : ""}{v.contact.phone ? ` · ${v.contact.phone}` : ""}</div>
                {v.order && <div style={{ marginTop: 4 }}><span className="small">Comanda {v.order.name}</span> <Level level={v.order.level} /></div>}</td>
              <td className="small">{v.source}</td>
              <td style={{ fontSize: 16, letterSpacing: 2, whiteSpace: "nowrap" }} title={v.steps.map((s: string) => STEP_RO[s]).join(" → ")}>{STEPS.filter((s) => v.steps.includes(s)).map((s) => STEP_ICON[s]).join("")}
                {v.products.length > 0 && <div className="small mute" style={{ letterSpacing: 0 }}>{v.products.slice(0, 2).join(", ")}</div>}</td>
              <td className="hide-m small">{v.pages} pagini<br /><span className="mute">{dur(v.seconds)}</span></td>
              <td className="hide-m small mute" style={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis" }}>{v.lastTitle || v.lastUrl}</td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={5} className="mute" style={{ padding: 24 }}>Niciun vizitator în perioada aleasă.</td></tr>}
        </tbody></table>
      </div>
    </>
  );
}
