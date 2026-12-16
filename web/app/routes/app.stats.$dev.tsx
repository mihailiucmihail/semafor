import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import db from "~/lib/db.server";
import { requireAccount } from "~/lib/auth.server";
import { STEP_RO, STEP_ICON, sourceOf } from "~/lib/steps";
import { Level, fmtDate, fmtTime } from "~/components";

export const meta: MetaFunction = () => [{ title: "Traseul vizitatorului — Semafor" }];

export async function loader({ request, params }: LoaderFunctionArgs) {
  const a = await requireAccount(request);
  const stores = await db.store.findMany({ where: { accountId: a.id }, select: { id: true } });
  const ids = stores.map((s) => s.id);
  const dev = String(params.dev);
  const [events, orders] = await Promise.all([
    db.visitEvent.findMany({ where: { storeId: { in: ids }, deviceId: dev }, orderBy: { createdAt: "asc" }, take: 2000 }),
    db.orderCheck.findMany({ where: { storeId: { in: ids }, deviceId: dev }, orderBy: { orderedAt: "asc" } }),
  ]);
  if (!events.length && !orders.length) throw new Response("not found", { status: 404 });
  return json({ events, orders, dev });
}

export default function Visitor() {
  const { events, orders, dev } = useLoaderData<typeof loader>();
  const contact: any = {};
  for (const e of events) if (e.event === "contact") Object.assign(contact, e.data);
  const days = new Map<string, typeof events>();
  for (const e of events) { const k = new Date(e.createdAt).toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Bucharest" }); days.set(k, [...(days.get(k) || []), e]); }
  const first = events[0];
  return (
    <>
      <div className="head"><div><Link to="/app/stats" className="small mute">← Statistică</Link><h1>{contact.name || contact.email || contact.phone || "Vizitator " + dev.slice(0, 6)}</h1>
        <div className="mute">{[contact.email, contact.phone].filter(Boolean).join(" · ")}{first ? ` · prima vizită ${fmtDate(first.createdAt)} · sursa: ${sourceOf(first.utm, first.referrer)}` : ""}</div></div></div>
      {orders.length > 0 && <div className="card" style={{ marginBottom: 14 }}>{orders.map((o) => <div key={o.id} className="row"><b>Comanda {o.orderName}</b> <span className="mute small">{fmtDate(o.orderedAt)}</span> <Level level={o.level} /></div>)}</div>}
      {[...days].map(([day, list]) => (
        <div className="card" key={day} style={{ marginBottom: 14 }}>
          <h2 style={{ textTransform: "capitalize" }}>{day}</h2>
          <ul className="tl">
            {list.map((e) => { const d: any = e.data || {}; return (
              <li key={e.id}>
                <span className="small mute">{fmtTime(e.createdAt)}</span>
                <span className="ev">{STEP_ICON[e.event] || "•"}</span>
                <span><b className="small">{STEP_RO[e.event] || e.event}</b>{" "}
                  {e.event === "leave" ? <span className="small mute">după {d.seconds}s pe pagină, derulat {d.scroll}%</span>
                    : e.event === "contact" ? <span className="small">{d.email || d.phone || d.name}</span>
                    : e.event === "add_to_cart" ? <span className="small">{d.name || d.label}{d.price ? ` · ${d.price} ${d.cur || ""}` : ""}</span>
                    : <a className="small mute" href={e.url || "#"} target="_blank" rel="noreferrer">{e.title || e.url}</a>}
                  {e.utm && <span className="small mute"> · {sourceOf(e.utm, e.referrer)}</span>}
                </span>
              </li>); })}
          </ul>
        </div>
      ))}
    </>
  );
}
