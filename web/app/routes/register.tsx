import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { Form, Link, useActionData, useNavigation } from "@remix-run/react";
import db from "~/lib/db.server";
import { currentAccount, hashPassword, startSession } from "~/lib/auth.server";
import { Light } from "~/components";

export const meta: MetaFunction = () => [{ title: "Cont nou — Semafor" }];
export async function loader({ request }: LoaderFunctionArgs) {
  if (await currentAccount(request)) throw redirect("/app");
  return null;
}
export async function action({ request }: ActionFunctionArgs) {
  const f = await request.formData();
  const email = String(f.get("email") || "").trim().toLowerCase();
  const password = String(f.get("password") || "");
  const name = String(f.get("name") || "").trim() || null;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "E-mail invalid." }, { status: 400 });
  if (password.length < 8) return json({ error: "Parola trebuie să aibă cel puțin 8 caractere." }, { status: 400 });
  if (process.env.REGISTER === "closed" && !(process.env.ALLOW_EMAILS || "").split(",").includes(email)) return json({ error: "Înregistrarea este deocamdată închisă." }, { status: 403 });
  if (await db.account.findUnique({ where: { email } })) return json({ error: "Există deja un cont cu acest e-mail." }, { status: 400 });
  const a = await db.account.create({ data: { email, name, passHash: hashPassword(password), country: String(f.get("country") || "RO") } });
  return redirect("/app/stores", { headers: { "Set-Cookie": await startSession(a.id) } });
}
export default function Register() {
  const d = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  return (
    <div className="auth"><div className="card">
      <div className="brand" style={{ padding: 0, marginBottom: 14 }}><Light /> Semafor</div>
      <h1>Cont nou</h1>
      <Form method="post" style={{ marginTop: 16 }}>
        {d?.error && <div className="err">{d.error}</div>}
        <div className="field"><label>Firma / magazinul</label><input name="name" autoComplete="organization" /></div>
        <div className="field"><label>E-mail</label><input name="email" type="email" required autoComplete="email" /></div>
        <div className="field"><label>Parolă</label><input name="password" type="password" required minLength={8} autoComplete="new-password" /></div>
        <div className="field"><label>Țara magazinului</label><select name="country" defaultValue="RO"><option value="RO">România</option><option value="MD">Moldova</option><option value="BG">Bulgaria</option><option value="HU">Ungaria</option></select></div>
        <button className="btn" disabled={busy} style={{ width: "100%", justifyContent: "center" }}>Creează cont</button>
      </Form>
      <p className="small mute" style={{ marginTop: 14 }}>Ai deja cont? <Link to="/login">Intră</Link></p>
    </div></div>
  );
}
