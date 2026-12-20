import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Form, useActionData, useLoaderData, useNavigation } from "@remix-run/react";
import { useState } from "react";
import db from "~/lib/db.server";
import { quota } from "~/lib/plan.server";
import { requireAccount } from "~/lib/auth.server";
import { encrypt, token } from "~/lib/secret.server";
import { PLATFORMS, type Platform } from "~/lib/connectors/types";
import { connectorFromInput, scriptOnly } from "~/lib/connectors";
import { syncStore } from "~/lib/sync.server";
import { origin } from "~/lib/connectors/http";
import { fmtDate } from "~/components";

export const meta: MetaFunction = () => [{ title: "Magazine — Semafor" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const a = await requireAccount(request);
  const rows = await db.store.findMany({ where: { accountId: a.id }, orderBy: { createdAt: "asc" }, select: { id: true, platform: true, name: true, url: true, creds: true, trackKey: true, active: true, markOrders: true, lastSyncAt: true, lastError: true, createdAt: true, _count: { select: { checks: true, events: true } } } });
  const stores = rows.map(({ creds, ...r }) => ({ ...r, viaScript: scriptOnly({ creds }) }));
  const base = process.env.APP_URL || new URL(request.url).origin;
  return json({ stores, base });
}

export async function action({ request }: ActionFunctionArgs) {
  const a = await requireAccount(request);
  const f = await request.formData();
  const intent = String(f.get("intent"));
  const own = async () => { const id = String(f.get("id")); const s = await db.store.findFirst({ where: { id, accountId: a.id } }); if (!s) throw new Response("not found", { status: 404 }); return s; };
  if (intent === "add") {
    const q = await quota(a);
    if ((await db.store.count({ where: { accountId: a.id } })) >= q.stores)
      return json({ error: q.stores === 0 ? "Perioada gratuită s-a încheiat. Activează un abonament în pagina Abonament." : q.stores >= 5 ? "Poți conecta până la 5 magazine." : "Planul Start include un magazin. Pentru mai multe (până la 5), treci la Pro în pagina Abonament." }, { status: 400 });
    const platform = String(f.get("platform")) as Platform;
    if (!PLATFORMS[platform]) return json({ error: "Alege platforma." }, { status: 400 });
    let url = String(f.get("url") || "").trim();
    const viaScript = f.get("mode") === "script";
    const creds: Record<string, string> = {};
    if (!viaScript) for (const fl of PLATFORMS[platform].fields) creds[fl.key] = String(f.get(fl.key) || "").trim();
    if (platform === "shopify" && !url) url = "https://" + creds.domain;
    try { url = origin(url); } catch { return json({ error: "Adresa magazinului nu e validă." }, { status: 400 }); }
    if (!viaScript && Object.values(creds).some((v) => !v)) return json({ error: "Completează toate câmpurile cheii API." }, { status: 400 });
    let name = String(f.get("name") || "").trim();
    if (!viaScript) {
      try { const n = await connectorFromInput(platform, url, creds).test(); name ||= n; }
      catch (e: any) { return json({ error: `Magazinul nu a răspuns cu aceste chei: ${String(e?.message || e).slice(0, 200)}` }, { status: 400 }); }
    }
    const s = await db.store.create({ data: { accountId: a.id, platform, name: name || new URL(url).host, url, creds: encrypt(creds), trackKey: token(16), markOrders: !viaScript } });
    if (viaScript) return json({ ok: `Magazinul ${s.name} e adăugat. Pune codul de mai jos pe site: comenzile se verifică pe pagina de mulțumire și primești e-mail la cele roșii și galbene.` });
    syncStore(s.id).catch(() => {});
    return json({ ok: `Magazinul ${s.name} e conectat. Verific comenzile din ultimele 30 de zile…` });
  }
  if (intent === "sync") { const s = await own(); try { const r = await syncStore(s.id); return json({ ok: `Sincronizat: ${r.fetched} comenzi citite.` }); } catch (e: any) { return json({ error: String(e?.message || e) }); } }
  if (intent === "toggle") { const s = await own(); await db.store.update({ where: { id: s.id }, data: { active: !s.active } }); return json({ ok: s.active ? "Magazin oprit." : "Magazin pornit." }); }
  if (intent === "mark") { const s = await own(); await db.store.update({ where: { id: s.id }, data: { markOrders: !s.markOrders } }); return json({ ok: "Salvat." }); }
  if (intent === "delete") { const s = await own(); await db.store.delete({ where: { id: s.id } }); return json({ ok: "Magazin deconectat." }); }
  return json({ error: "?" }, { status: 400 });
}

export default function Stores() {
  const { stores, base } = useLoaderData<typeof loader>();
  const d = useActionData<typeof action>() as any;
  const busy = useNavigation().state !== "idle";
  const [p, setP] = useState<Platform>("gomag");
  const [mode, setMode] = useState<"api" | "script">("script");
  const SCRIPT_OK = p === "gomag" || p === "merchantpro";   // platforms that can work with the site code alone
  const noKey = SCRIPT_OK && mode === "script";
  const P = PLATFORMS[p];
  return (
    <>
      <div className="head"><div><h1>Magazine</h1><div className="mute">Conectează magazinul cu o cheie API (comenzile se verifică la fiecare 5 minute) sau, pe Gomag și MerchantPro fără API, doar cu codul de pe site.</div></div></div>
      {d?.error && <div className="err">{d.error}</div>}
      {d?.ok && <div className="ok">{d.ok}</div>}
      <div className="grid" style={{ gap: 14 }}>
        {stores.map((s) => (
          <div className="card" key={s.id}>
            <div className="row">
              <div><b>{s.name}</b> <span className="pill gray">{PLATFORMS[s.platform as Platform]?.label ?? s.platform}</span> {!s.active && <span className="pill red">oprit</span>}
                <div className="small mute">{s.url} · {s._count.checks} comenzi verificate · {s._count.events} evenimente · ultima sincronizare {s.lastSyncAt ? fmtDate(s.lastSyncAt) : "—"}</div>
                {s.lastError && <div className="small" style={{ color: "var(--red)" }}>Eroare: {s.lastError}</div>}
              </div>
              <Form method="post" className="row right">
                <input type="hidden" name="id" value={s.id} />
                {!s.viaScript && <button className="btn ghost" name="intent" value="sync" disabled={busy}>Sincronizează acum</button>}
                <button className="btn ghost" name="intent" value="toggle" disabled={busy}>{s.active ? "Oprește" : "Pornește"}</button>
                <button className="btn danger" name="intent" value="delete" disabled={busy} onClick={(e) => { if (!confirm("Deconectezi magazinul? Comenzile verificate și statistica lui se șterg.")) e.preventDefault(); }}>Deconectează</button>
              </Form>
            </div>
            {s.viaScript ? <p className="small" style={{ marginTop: 10 }}>Fără cheie API: comenzile se verifică prin codul de pe site (pagina de mulțumire), iar la cele roșii și galbene primești e-mail. Nota pe comandă în magazin nu se poate scrie fără API.</p> :
            <Form method="post" className="row small" style={{ marginTop: 10 }}>
              <input type="hidden" name="id" value={s.id} />
              <span>Comenzile roșii și galbene primesc {PLATFORMS[s.platform as Platform]?.marks} în magazin: <b>{s.markOrders ? "da" : "nu"}</b></span>
              <button className="btn ghost" style={{ padding: "4px 10px", fontSize: 12 }} name="intent" value="mark">{s.markOrders ? "Oprește" : "Pornește"}</button>
            </Form>}
            <details style={{ marginTop: 12 }} open={s.viaScript && !s._count.events}>
              <summary>{s.viaScript ? "Codul pentru site (obligatoriu: fără el nu se verifică nimic)" : "Codul pentru statistică (se pune o singură dată pe site)"}</summary>
              {s.platform === "gomag" || (s.platform === "merchantpro" && s.viaScript) ? <ol className="small mute" style={{ paddingLeft: 18 }}>
                <li>În Google Tag Manager (tagmanager.google.com) fă un container Web pentru magazin.</li>
                <li>Tag nou → «Custom HTML» → lipește codul de mai jos → declanșator «All Pages» → Save → Submit → Publish.</li>
                {s.platform === "gomag" ? <li>În Gomag → Aplicații → «Tag Manager»: scrie codul containerului (GTM-…), pornește «Trimite datele clientilor», Salvează, Activează. Pe site apare în 1–2 minute.</li>
                  : <li>În MerchantPro pune containerul Google Tag Manager (GTM-…) pe site, din aplicația sau câmpul de cod al magazinului. Dacă tema are un câmp pentru cod propriu în &lt;head&gt;, codul de mai jos poate merge direct acolo, fără Tag Manager.</li>}
              </ol> :
              <p className="small mute">Lipește-l în câmpul pentru cod propriu din header / footer ({s.platform === "merchantpro" ? "MerchantPro → câmpul de cod propriu al temei, în <head>, sau prin Google Tag Manager" : s.platform === "woocommerce" ? "WordPress → un plugin de tip «Insert Headers and Footers» → Header" : "Shopify → Magazin online → Teme → Editează codul → theme.liquid, înainte de </head>"}). Arată în «Statistică» fiecare vizitator: ce a văzut, ce a pus în coș, unde a plecat.</p>}
              <pre>{`<script async src="${base}/t.js?k=${s.trackKey}"></script>`}</pre>
              {s.platform === "gomag" && <p className="small mute">Prin Tag Manager codul merge pe orice abonament Gomag; comanda se citește din evenimentul de cumpărare al Gomag (numărul, e-mailul, telefonul).</p>}
              {s.platform === "merchantpro" && s.viaScript && <p className="small mute">Comanda se citește pe pagina de mulțumire: din evenimentul de cumpărare al magazinului, dacă există, altfel din ce a scris clientul în formularul de comandă.</p>}
            </details>
          </div>
        ))}
        <div className="card">
          <h2>Conectează un magazin</h2>
          <Form method="post">
            <input type="hidden" name="intent" value="add" />
            <div className="grid g2">
              <div className="field"><label>Platformă</label>
                <select name="platform" value={p} onChange={(e) => setP(e.target.value as Platform)}>
                  {Object.entries(PLATFORMS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select></div>
              <div className="field"><label>Adresa magazinului</label><input name="url" placeholder="https://magazinul-meu.ro" required={p !== "shopify"} /></div>
              {SCRIPT_OK && <div className="field"><label>Conectare</label>
                <select name="mode" value={mode} onChange={(e) => setMode(e.target.value as "api" | "script")}>
                  <option value="script">{p === "gomag" ? "Fără cheie API — doar cod pe site (orice abonament Gomag)" : "Fără cheie API — doar cod pe site"}</option>
                  <option value="api">{p === "gomag" ? "Cu cheie API (abonament Elite sau Enterprise)" : "Cu cheie API (Setări → API si webhook-uri)"}</option>
                </select><div className="help">{p === "gomag" ? "API-ul Gomag există doar pe Elite și Enterprise." : "Cheia API MerchantPro cere un abonament activ. Cu ea, comenzile roșii și galbene primesc o notă și în magazin."}</div></div>}
              {!noKey && P.fields.map((fl) => (
                <div className="field" key={p + fl.key}><label>{fl.label}</label><input name={fl.key} type={fl.secret ? "password" : "text"} autoComplete="off" required />{fl.help && <div className="help">{fl.help}</div>}</div>
              ))}
              <div className="field"><label>Nume (opțional)</label><input name="name" placeholder="se ia din magazin" /></div>
            </div>
            <button className="btn" disabled={busy}>{busy ? "Verific…" : noKey ? "Adaugă magazinul" : "Conectează"}</button>
            <p className="small mute" style={{ marginBottom: 0 }}>{noKey ? "Primești un cod de pus pe site. El citește e-mailul și telefonul din formularul de comandă și verifică clientul la plasarea comenzii." : <>Cheile se păstrează criptate. Semafor citește doar comenzile și scrie {P.marks} la comenzile roșii și galbene.</>}</p>
          </Form>
        </div>
      </div>
    </>
  );
}
