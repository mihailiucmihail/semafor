import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { Form, useActionData, useLoaderData, useNavigation } from "@remix-run/react";
import { requireAccount } from "~/lib/auth.server";
import { quota } from "~/lib/plan.server";
import { TRIAL_DAYS, PLANS, type PlanKey } from "~/lib/plans";
import { checkoutUrl, portalUrl, stripeOn } from "~/lib/stripe.server";

export const meta: MetaFunction = () => [{ title: "Abonament — Semafor" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const a = await requireAccount(request);
  const q = await quota(a);
  return json({
    q: { ...q, left: Number.isFinite(q.left) ? q.left : null, limit: Number.isFinite(q.limit) ? q.limit : null, stores: Number.isFinite(q.stores) ? q.stores : null },
    paidUntil: a.paidUntil, hasCustomer: !!a.stripeCustomer, on: stripeOn(),
    ok: new URL(request.url).searchParams.get("ok") === "1",
  });
}

export async function action({ request }: ActionFunctionArgs) {
  const a = await requireAccount(request);
  const f = await request.formData();
  try {
    if (f.get("intent") === "portal") {
      if (!a.stripeCustomer) return json({ error: "Nu ai încă un abonament." });
      return redirect(await portalUrl(a.stripeCustomer));
    }
    const plan = String(f.get("plan")) as PlanKey;
    if (!PLANS[plan]) return json({ error: "Alege planul." });
    const q = await quota(a);
    if (q.paid && !q.owner) return redirect(await portalUrl(a.stripeCustomer!));   // already paying: change the plan in Stripe's page
    return redirect(await checkoutUrl(a, plan));
  } catch (e: any) { return json({ error: String(e?.message || e).slice(0, 300) }); }
}

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("ro-RO") : "");

export default function Billing() {
  const d = useLoaderData<typeof loader>();
  const r = useActionData<typeof action>() as any;
  const busy = useNavigation().state !== "idle";
  const q = d.q;
  return (
    <>
      <div className="head"><div><h1>Abonament</h1><div className="mute">Primele {TRIAL_DAYS} zile sunt gratuite, cu tot ce are Pro. Apoi alegi un plan; îl poți opri oricând.</div></div></div>
      {d.ok && <div className="ok" style={{ marginBottom: 14 }}>Mulțumim! Abonamentul se activează în câteva secunde; comenzile care așteptau vor fi verificate.</div>}
      {r?.error && <div className="err" style={{ marginBottom: 14 }}>{r.error}</div>}
      <div className="card" style={{ marginBottom: 14 }}>
        {q.owner ? <b>Cont fără limită.</b>
          : q.paid ? <>
              <b>Planul {PLANS[q.plan as PlanKey].name}</b> · plătit până la {fmt(d.paidUntil as any)}
              <div className="small mute">Luna aceasta: {q.used}{q.limit ? ` din ${q.limit}` : ""} comenzi verificate.</div>
            </>
          : q.trial ? <><b>Perioadă gratuită</b> până la {fmt(q.trialEnds as any)}.</>
          : <>
              <b>Perioada gratuită s-a încheiat</b> pe {fmt(q.trialEnds as any)}.
              <div className="small" style={{ color: "var(--red)" }}>Comenzile noi nu mai sunt verificate până activezi un plan.</div>
            </>}
        {d.hasCustomer && <Form method="post" style={{ marginTop: 10 }}><button className="btn ghost" name="intent" value="portal" disabled={busy}>Card, facturi, anulare</button></Form>}
      </div>
      <div className="grid g2" style={{ alignItems: "stretch" }}>
        {(Object.keys(PLANS) as PlanKey[]).map((k) => {
          const P = PLANS[k];
          const cur = q.paid && !q.owner && q.plan === k;
          return (
            <div key={k} className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h2 style={{ margin: 0 }}>{P.name}</h2>
              <div><b style={{ fontSize: 28 }}>{P.lei} lei</b> <span className="mute">/ lună</span></div>
              <ul style={{ margin: 0, paddingLeft: 18 }}>{P.text.map((t) => <li key={t} className="small">{t}</li>)}</ul>
              <Form method="post" style={{ marginTop: "auto" }}>
                <input type="hidden" name="plan" value={k} />
                <button className="btn" disabled={busy || cur || q.owner || !d.on}>{cur ? "Planul tău" : q.paid && !q.owner ? `Treci la ${P.name}` : `Alege ${P.name}`}</button>
              </Form>
            </div>
          );
        })}
      </div>
      {!d.on && !q.owner && <p className="small mute">Plata online pornește în curând.</p>}
      <p className="small mute">Plata se face prin Stripe, cu cardul. Abonamentul se reînnoiește lunar; îl anulezi oricând, rămâne activ până la sfârșitul lunii plătite.</p>
    </>
  );
}
