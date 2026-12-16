import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { Link } from "@remix-run/react";
import { currentAccount } from "~/lib/auth.server";
import { Light } from "~/components";

export const meta: MetaFunction = () => [{ title: "Semafor — listă neagră pentru magazine online" }, { name: "description", content: "Semafor verifică fiecare comandă din magazinul tău (Gomag, MerchantPro, WooCommerce, Shopify) după lista neagră și rețeaua de magazine." }];

export async function loader({ request }: LoaderFunctionArgs) {
  if (await currentAccount(request)) throw redirect("/app");
  return null;
}
export default function Index() {
  return (
    <div className="auth">
      <div className="card" style={{ maxWidth: 520 }}>
        <div className="brand" style={{ padding: 0, marginBottom: 16 }}><Light /> Semafor</div>
        <h1>Listă neagră pentru orice magazin online</h1>
        <p className="mute">Conectezi magazinul (Gomag, MerchantPro, WooCommerce sau Shopify) cu o cheie API. Semafor verifică fiecare comandă nouă după lista ta neagră și după rețeaua de magazine și o marchează roșu sau galben înainte s-o expediezi.</p>
        <div className="row" style={{ marginTop: 18 }}>
          <Link className="btn" to="/register">Creează cont</Link>
          <Link className="btn ghost" to="/login">Intră în cont</Link>
        </div>
      </div>
    </div>
  );
}
