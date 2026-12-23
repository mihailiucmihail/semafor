import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Form, useActionData, useLoaderData } from "@remix-run/react";
import db from "~/lib/db.server";
import { requireAccount, checkPassword, hashPassword } from "~/lib/auth.server";
import { settingsOf, REASON_RO } from "~/lib/settings";
import { REASONS, type Reason } from "../../core/reasons";

export const meta: MetaFunction = () => [{ title: "Setări — Semafor" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const a = await requireAccount(request);
  return json({ s: settingsOf(a.settings), email: a.email, name: a.name, country: a.country });
}
export async function action({ request }: ActionFunctionArgs) {
  const a = await requireAccount(request);
  const f = await request.formData();
  if (f.get("intent") === "password") {
    if (!checkPassword(String(f.get("old") || ""), a.passHash)) return json({ error: "Parola actuală e greșită." });
    const n = String(f.get("new") || ""); if (n.length < 8) return json({ error: "Parola nouă: cel puțin 8 caractere." });
    await db.account.update({ where: { id: a.id }, data: { passHash: hashPassword(n) } });
    return json({ ok: "Parola a fost schimbată." });
  }
  const s = settingsOf(a.settings);
  s.network.share = f.get("share") === "on";
  s.network.reasons = REASONS.filter((r) => f.get("r_" + r) === "on") as Reason[];
  s.network.yellow = Math.max(1, Number(f.get("nyellow")) || 1);
  s.network.red = Math.max(s.network.yellow, Number(f.get("nred")) || 3);
  s.alertOn = (["red", "yellow", "off"].includes(String(f.get("alertOn"))) ? f.get("alertOn") : "red") as any;
  s.alertEmail = String(f.get("alertEmail") || "").trim() || null;
  s.hideCod = (["red", "yellow", "off"].includes(String(f.get("hideCod"))) ? f.get("hideCod") : "red") as any;
  await db.account.update({ where: { id: a.id }, data: { settings: s as any, name: String(f.get("name") || "").trim() || null, country: String(f.get("country") || a.country) } });
  return json({ ok: "Setările au fost salvate." });
}

export default function Settings() {
  const { s, email, name, country } = useLoaderData<typeof loader>();
  const d = useActionData<typeof action>() as any;
  return (
    <>
      <div className="head"><div><h1>Setări</h1></div></div>
      {d?.error && <div className="err">{d.error}</div>}
      {d?.ok && <div className="ok">{d.ok}</div>}
      <div className="grid g2" style={{ alignItems: "start" }}>
        <Form method="post" className="card">
          <h2>Cont</h2>
          <div className="field"><label>Firma</label><input name="name" defaultValue={name ?? ""} /></div>
          <div className="field"><label>Țara (pentru telefoane fără prefix)</label><select name="country" defaultValue={country}><option value="RO">România</option><option value="MD">Moldova</option><option value="BG">Bulgaria</option><option value="HU">Ungaria</option><option value="GR">Grecia</option><option value="CY">Cipru</option><option value="CZ">Cehia</option><option value="SK">Slovacia</option><option value="PL">Polonia</option><option value="HR">Croația</option><option value="RS">Serbia</option><option value="SI">Slovenia</option></select></div>
          <h2 style={{ marginTop: 18 }}>Rețea</h2>
          <div className="field"><label><input type="checkbox" name="share" defaultChecked={s.network.share} style={{ width: "auto", marginRight: 8 }} />Trimit clienții mei în rețea (doar amprente criptate)</label></div>
          <div className="field"><label>Motive trimise în rețea</label>{REASONS.map((r) => <label key={r} style={{ fontWeight: 400 }}><input type="checkbox" name={"r_" + r} defaultChecked={s.network.reasons.includes(r)} style={{ width: "auto", marginRight: 8 }} />{REASON_RO[r]}</label>)}</div>
          <div className="grid g2" style={{ gap: 10 }}>
            <div className="field"><label>Galben de la … magazine</label><input name="nyellow" type="number" min={1} defaultValue={s.network.yellow} /></div>
            <div className="field"><label>Roșu de la … magazine</label><input name="nred" type="number" min={1} defaultValue={s.network.red} /></div>
          </div>
          <h2 style={{ marginTop: 18 }}>Plata ramburs</h2>
          <div className="field"><select name="hideCod" defaultValue={s.hideCod}><option value="red">Ascunde rambursul clienților roșii</option><option value="yellow">Ascunde rambursul clienților roșii și galbeni</option><option value="off">Nu ascunde rambursul</option></select>
            <div className="help">Prin codul de pe site, fără cheie API: când clientul scrie e-mailul sau telefonul în formularul de comandă, Semafor îl verifică, iar dacă e pe listă, opțiunea de plată la livrare dispare și rămâne plata cu cardul. Dacă magazinul nu are altă metodă de plată, rambursul rămâne.</div></div>
          <h2 style={{ marginTop: 18 }}>Alerte pe e-mail</h2>
          <div className="field"><select name="alertOn" defaultValue={s.alertOn}><option value="red">Doar comenzile roșii</option><option value="yellow">Roșii și galbene</option><option value="off">Fără e-mailuri</option></select></div>
          <div className="field"><label>Trimite la</label><input name="alertEmail" type="email" defaultValue={s.alertEmail ?? ""} placeholder={email} /></div>
          <button className="btn">Salvează</button>
        </Form>
        <Form method="post" className="card">
          <input type="hidden" name="intent" value="password" />
          <h2>Parolă</h2>
          <div className="field"><label>Parola actuală</label><input name="old" type="password" autoComplete="current-password" /></div>
          <div className="field"><label>Parola nouă</label><input name="new" type="password" autoComplete="new-password" minLength={8} /></div>
          <button className="btn ghost">Schimbă parola</button>
        </Form>
      </div>
    </>
  );
}
