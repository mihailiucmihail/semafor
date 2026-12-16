import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Form, useActionData, useLoaderData, useNavigation, useSearchParams } from "@remix-run/react";
import db from "~/lib/db.server";
import { requireAccount } from "~/lib/auth.server";
import { createEntry, deleteEntry, findExisting } from "~/lib/entries.server";
import { recheckAccount } from "~/lib/sync.server";
import { REASONS, type Reason } from "../../core/reasons";
import { REASON_RO, KIND_RO } from "~/lib/settings";
import { fmtDate } from "~/components";

export const meta: MetaFunction = () => [{ title: "Listă neagră — Semafor" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const a = await requireAccount(request);
  const q = (new URL(request.url).searchParams.get("q") || "").trim();
  const where: any = { accountId: a.id };
  if (q) where.OR = [{ note: { contains: q, mode: "insensitive" } }, { orderRef: { contains: q } }, { identifiers: { some: { raw: { contains: q, mode: "insensitive" } } } }];
  const [entries, total] = await Promise.all([
    db.blockEntry.findMany({ where, include: { identifiers: { select: { kind: true, raw: true } } }, orderBy: { createdAt: "desc" }, take: 200 }),
    db.blockEntry.count({ where: { accountId: a.id } }),
  ]);
  return json({ entries, total, q });
}

const pick = (f: FormData, k: string) => String(f.get(k) || "").trim() || undefined;

export async function action({ request }: ActionFunctionArgs) {
  const a = await requireAccount(request);
  const f = await request.formData();
  const intent = String(f.get("intent"));
  if (intent === "delete") { await deleteEntry(a.id, String(f.get("id")), a.email); recheckAccount(a.id).catch(() => {}); return json({ ok: "Șters din listă." }); }
  if (intent === "add") {
    const input = { email: pick(f, "email"), phone: pick(f, "phone"), firstName: pick(f, "firstName"), lastName: pick(f, "lastName"), address1: pick(f, "address1"), city: pick(f, "city"), reason: (pick(f, "reason") || "other") as Reason, note: pick(f, "note"), orderRef: pick(f, "orderRef"), source: (pick(f, "source") as any) || "manual" };
    if (!f.get("force")) {
      const ex = await findExisting(a.id, input, a.country);
      if (ex.length) return json({ error: "Clientul e deja pe listă (același e-mail, telefon sau nume + adresă). Apasă din nou «Adaugă» ca să-l adaugi oricum.", force: true, values: Object.fromEntries(f) });
    }
    try { await createEntry(a, input, a.email); } catch (e: any) { return json({ error: e.message, values: Object.fromEntries(f) }); }
    recheckAccount(a.id).catch(() => {});
    return json({ ok: "Adăugat pe lista neagră." });
  }
  if (intent === "import") {
    const file = f.get("file");
    const text = typeof file === "string" ? file : file ? await (file as File).text() : "";
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) return json({ error: "Fișierul e gol." });
    const sep = (lines[0].match(/;/g)?.length ?? 0) > (lines[0].match(/,/g)?.length ?? 0) ? ";" : ",";
    const cols = lines[0].toLowerCase().split(sep).map((c) => c.replace(/"/g, "").trim());
    const col = (names: string[]) => cols.findIndex((c) => names.some((n) => c.includes(n)));
    const ix = { email: col(["mail"]), phone: col(["phone", "telefon", "tel"]), first: col(["prenume", "first"]), last: col(["last", "nume"]), name: col(["name", "client"]), address: col(["adres", "address", "strada"]), city: col(["oras", "oraș", "city", "localitate"]), reason: col(["motiv", "reason"]), note: col(["note", "notă", "nota", "obs"]) };
    let ok = 0, bad = 0;
    for (const line of lines.slice(1)) {
      const c = line.split(sep).map((x) => x.replace(/^"|"$/g, "").trim());
      const g = (i: number) => (i >= 0 ? c[i] || undefined : undefined);
      let first = g(ix.first), last = ix.last !== ix.first ? g(ix.last) : undefined;
      if (!first && !last && g(ix.name)) { const p = g(ix.name)!.split(/\s+/); first = p.slice(0, -1).join(" ") || p[0]; last = p.length > 1 ? p[p.length - 1] : undefined; }
      const r = (g(ix.reason) || "").toLowerCase();
      const reason: Reason = /refuz|neridicat/.test(r) ? "refuz_colet" : /charge/.test(r) ? "chargeback" : /frau/.test(r) ? "return_fraud" : /retur/.test(r) ? "return_no_reason" : /abuz|abuse/.test(r) ? "abuse" : "refuz_colet";
      try { await createEntry(a, { email: g(ix.email), phone: g(ix.phone), firstName: first, lastName: last, address1: g(ix.address), city: g(ix.city), reason, note: g(ix.note), source: "import" }, a.email); ok++; } catch { bad++; }
    }
    recheckAccount(a.id).catch(() => {});
    return json({ ok: `Importat: ${ok}. Sărite (fără e-mail, telefon sau adresă): ${bad}.` });
  }
  return json({ error: "?" }, { status: 400 });
}

export default function Blacklist() {
  const { entries, total, q } = useLoaderData<typeof loader>();
  const d = useActionData<typeof action>() as any;
  const busy = useNavigation().state !== "idle";
  const [sp] = useSearchParams();
  const v = d?.values || Object.fromEntries(sp);
  return (
    <>
      <div className="head"><div><h1>Listă neagră</h1><div className="mute">{total} clienți. Fiecare comandă nouă se verifică după e-mail, telefon și nume + adresă.</div></div>
        <Form method="get" className="row"><input name="q" defaultValue={q} placeholder="Caută e-mail, telefon, nume…" style={{ width: 260 }} /><button className="btn ghost">Caută</button></Form></div>
      {d?.error && <div className="err">{d.error}</div>}
      {d?.ok && <div className="ok">{d.ok}</div>}
      <div className="grid g2" style={{ alignItems: "start", gridTemplateColumns: "1.6fr 1fr" }}>
        <div className="card" style={{ padding: 6 }}>
          <table><thead><tr><th>Client</th><th>Motiv</th><th className="hide-m">Adăugat</th><th></th></tr></thead><tbody>
            {entries.map((e) => (
              <tr key={e.id}>
                <td>{e.identifiers.filter((i) => i.kind !== "name_address").map((i, k) => <div key={k}><span className="mute small">{KIND_RO[i.kind]}:</span> {i.raw}</div>)}{e.note && <div className="small mute">„{e.note}”</div>}</td>
                <td><span className="pill red">{REASON_RO[e.reason]}</span>{e.shared && <div className="small mute" style={{ marginTop: 4 }}>în rețea</div>}{e.orderRef && <div className="small mute">comanda {e.orderRef}</div>}</td>
                <td className="hide-m small mute">{fmtDate(e.createdAt)}</td>
                <td><Form method="post"><input type="hidden" name="id" value={e.id} /><button className="btn danger" style={{ padding: "4px 9px", fontSize: 12 }} name="intent" value="delete" onClick={(ev) => { if (!confirm("Ștergi clientul din listă?")) ev.preventDefault(); }}>Șterge</button></Form></td>
              </tr>
            ))}
            {!entries.length && <tr><td colSpan={4} className="mute" style={{ padding: 24 }}>{q ? "Nimic găsit." : "Lista e goală. Adaugă primul client sau importă un fișier CSV."}</td></tr>}
          </tbody></table>
        </div>
        <div className="grid">
          <div className="card">
            <h2>Adaugă un client</h2>
            <Form method="post" key={d?.ok}>
              <input type="hidden" name="intent" value="add" />
              {d?.force && <input type="hidden" name="force" value="1" />}
              <input type="hidden" name="source" value={v.source || "manual"} />
              <div className="field"><label>E-mail</label><input name="email" type="text" defaultValue={v.email} /></div>
              <div className="field"><label>Telefon</label><input name="phone" defaultValue={v.phone} /></div>
              <div className="grid g2" style={{ gap: 10 }}>
                <div className="field"><label>Prenume</label><input name="firstName" defaultValue={v.firstName} /></div>
                <div className="field"><label>Nume</label><input name="lastName" defaultValue={v.lastName} /></div>
              </div>
              <div className="field"><label>Adresă</label><input name="address1" defaultValue={v.address1} placeholder="Str. Exemplu 12, bl. A, ap. 3" /></div>
              <div className="field"><label>Oraș</label><input name="city" defaultValue={v.city} /></div>
              <div className="field"><label>Motiv</label><select name="reason" defaultValue={v.reason || "refuz_colet"}>{REASONS.map((r) => <option key={r} value={r}>{REASON_RO[r]}</option>)}</select></div>
              <div className="field"><label>Nr. comandă</label><input name="orderRef" defaultValue={v.orderRef} /></div>
              <div className="field"><label>Notă</label><input name="note" defaultValue={v.note} /></div>
              <button className="btn" disabled={busy}>Adaugă</button>
            </Form>
          </div>
          <div className="card">
            <h2>Import CSV</h2>
            <p className="small mute">Coloane recunoscute: email, telefon, prenume, nume, adresă, oraș, motiv, notă (separate prin virgulă sau punct și virgulă).</p>
            <Form method="post" encType="multipart/form-data"><input type="hidden" name="intent" value="import" /><input type="file" name="file" accept=".csv,text/csv" required /><button className="btn ghost" style={{ marginTop: 10 }} disabled={busy}>Importă</button></Form>
          </div>
        </div>
      </div>
    </>
  );
}
