import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { Form, Link, useActionData, useNavigation } from "@remix-run/react";
import db from "~/lib/db.server";
import { checkPassword, currentAccount, startSession } from "~/lib/auth.server";
import { Light } from "~/components";

export const meta: MetaFunction = () => [{ title: "Intră în cont — Semafor" }];
export async function loader({ request }: LoaderFunctionArgs) {
  if (await currentAccount(request)) throw redirect("/app");
  return null;
}
export async function action({ request }: ActionFunctionArgs) {
  const f = await request.formData();
  const email = String(f.get("email") || "").trim().toLowerCase();
  const a = await db.account.findUnique({ where: { email } });
  if (!a || !checkPassword(String(f.get("password") || ""), a.passHash)) return json({ error: "E-mail sau parolă greșită." }, { status: 400 });
  return redirect("/app", { headers: { "Set-Cookie": await startSession(a.id) } });
}
export default function Login() {
  const d = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  return (
    <div className="auth"><div className="card">
      <div className="brand" style={{ padding: 0, marginBottom: 14 }}><Light /> Semafor</div>
      <h1>Intră în cont</h1>
      <Form method="post" style={{ marginTop: 16 }}>
        {d?.error && <div className="err">{d.error}</div>}
        <div className="field"><label>E-mail</label><input name="email" type="email" required autoComplete="email" /></div>
        <div className="field"><label>Parolă</label><input name="password" type="password" required autoComplete="current-password" /></div>
        <button className="btn" disabled={busy} style={{ width: "100%", justifyContent: "center" }}>Intră</button>
      </Form>
      <p className="small mute" style={{ marginTop: 14 }}>Nu ai cont? <Link to="/register">Creează unul</Link></p>
    </div></div>
  );
}
