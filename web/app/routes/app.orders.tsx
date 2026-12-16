import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Link, useLoaderData, useSearchParams } from "@remix-run/react";
import db from "~/lib/db.server";
import { requireAccount } from "~/lib/auth.server";
import { REASON_RO, KIND_RO } from "~/lib/settings";
import { Level, fmtDate, money } from "~/components";

export const meta: MetaFunction = () => [{ title: "Comenzi — Semafor" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const a = await requireAccount(request);
  const u = new URL(request.url);
  const level = u.searchParams.get("level");
  const store = u.searchParams.get("store");
  const where: any = { accountId: a.id };
  if (level === "flagged") where.level = { in: ["red", "yellow"] }; else if (level) where.level = level;
  if (store) where.storeId = store;
  const [orders, stores, counts] = await Promise.all([
    db.orderCheck.findMany({ where, orderBy: { orderedAt: "desc" }, take: 300, include: { store: { select: { name: true } } } }),
    db.store.findMany({ where: { accountId: a.id }, select: { id: true, name: true } }),
    db.orderCheck.groupBy({ by: ["level"], where: { accountId: a.id, ...(store ? { storeId: store } : {}) }, _count: true }),
  ]);
  return json({ orders, stores, counts: Object.fromEntries(counts.map((c) => [c.level, c._count])) });
}

export default function Orders() {
  const { orders, stores, counts } = useLoaderData<typeof loader>();
  const [sp] = useSearchParams();
  const cur = sp.get("level") || "";
  const link = (k: string, v: string) => { const p = new URLSearchParams(sp); if (v) p.set(k, v); else p.delete(k); return "?" + p.toString(); };
  const all = (counts.red || 0) + (counts.yellow || 0) + (counts.green || 0);
  return (
    <>
      <div className="head"><div><h1>Comenzi</h1><div className="mute">Fiecare comandă venită din magazin, cu semaforul ei.</div></div>
        {stores.length > 1 && <div className="tabs">{[{ id: "", name: "Toate magazinele" }, ...stores].map((s) => <Link key={s.id} to={link("store", s.id)} className={(sp.get("store") || "") === s.id ? "on" : ""}>{s.name}</Link>)}</div>}
      </div>
      <div className="tabs">
        {[["", `Toate (${all})`], ["flagged", `De verificat (${(counts.red || 0) + (counts.yellow || 0)})`], ["red", `Roșii (${counts.red || 0})`], ["yellow", `Galbene (${counts.yellow || 0})`], ["green", `Verzi (${counts.green || 0})`]].map(([k, l]) => <Link key={k} to={link("level", k)} className={cur === k ? "on" : ""}>{l}</Link>)}
      </div>
      <div className="card" style={{ padding: 6 }}>
        <table><thead><tr><th>Comanda</th><th>Client</th><th>Semafor</th><th className="hide-m">Total</th><th></th></tr></thead><tbody>
          {orders.map((o) => { const c: any = o.customer || {}; const m: any[] = (o.matched as any[]) || []; const [first, ...rest] = String(c.name || "").split(" ");
            const add = new URLSearchParams({ email: c.email || "", phone: c.phone || "", firstName: first || "", lastName: rest.join(" "), address1: c.address || "", city: c.city || "", orderRef: o.orderName, source: "order" });
            return (
              <tr key={o.id}>
                <td><b>{o.orderName}</b><div className="small mute">{fmtDate(o.orderedAt)}{stores.length > 1 ? ` · ${o.store.name}` : ""}</div>{o.payment && <div className="small mute">{o.payment}</div>}</td>
                <td>{c.name}<div className="small mute">{[c.email, c.phone].filter(Boolean).join(" · ")}</div><div className="small mute">{[c.address, c.city].filter(Boolean).join(", ")}</div></td>
                <td><Level level={o.level} />
                  {m.length > 0 && <div className="small" style={{ marginTop: 4 }}>{[...new Map(m.map((x) => [x.kind + x.raw, x])).values()].map((x, k) => <div key={k}>{KIND_RO[x.kind]}: {x.raw} <span className="mute">({REASON_RO[x.reason]})</span></div>)}</div>}
                  {o.networkShops > 0 && <div className="small mute">Rețea: {o.networkShops} {o.networkShops === 1 ? "magazin" : "magazine"}</div>}
                  {o.level !== "green" && <div className="small mute">{o.marked ? "✓ marcată în magazin" : o.markError ? `nemarcată: ${o.markError.slice(0, 80)}` : ""}</div>}
                </td>
                <td className="hide-m">{money(o.total, o.currency)}</td>
                <td className="small">{o.deviceId && <div><Link to={`/app/stats/${o.deviceId}`}>Traseul clientului</Link></div>}<Link to={`/app/blacklist?${add}`}>Pe lista neagră</Link></td>
              </tr>
            ); })}
          {!orders.length && <tr><td colSpan={5} className="mute" style={{ padding: 24 }}>Nicio comandă încă. <Link to="/app/stores">Conectează un magazin</Link>.</td></tr>}
        </tbody></table>
      </div>
    </>
  );
}
