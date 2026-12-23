# Semafor Web — standalone blacklist for any shop platform

Separate site (not a Shopify app): merchants log in with e-mail + password and connect their stores by API key.

| Platform | Orders | Mark on red / yellow |
|---|---|---|
| Gomag | `api.gomag.ro/api/v1/order/read/json` (Apikey + ApiShop) | order note |
| MerchantPro | `{shop}/api/v2/orders` (Basic key:secret) | tag «Semafor ROȘU / GALBEN» |
| WooCommerce | `/wp-json/wc/v3/orders` (ck / cs) | private order note |
| Shopify | Admin GraphQL, custom-app token | tag «Semafor 🔴 / 🟡» |

- Orders are polled every 5 minutes (`app/lib/sync.server.ts`); a new store checks its last 30 days but only orders placed after it was connected get a note / tag / e-mail alert.
- Matching core (normalisation, HMAC, scoring, network light) is the repo's `/core`, shared with the Shopify app.
- «Statistică»: `<script async src="$APP_URL/t.js?k=<trackKey>">` on the shop → `/api/t` → `VisitEvent` (views, product, add to cart, checkout, contact fields, order page, leave). Orders are linked to the visitor by e-mail / phone typed in the checkout.
- Cash on delivery hidden without an API key (23.12.2026, the owner: «можно просто кодом»): the same site script, when the buyer types the e-mail or phone in the checkout and again at the order button (`Trimite / Finalizează comanda`), asks `POST /api/c` (`app/lib/cod.server.ts`); the answer is only `{h:1}` (hide) or `{h:0}`. A COD radio (ramburs, plata la livrare, cash on delivery…) in a payment group is hidden and disabled, another payment method is selected; if the shop has no other payment method, nothing is hidden. Remembered for the browser session; a MutationObserver re-hides after the checkout re-renders. Level from «Setări → Plata ramburs» (`hideCod`: red by default, red+yellow, off). 20 checks a minute per IP, 300 per store, so the list can't be probed. Each hide is a `cod_hidden` visit event («Ramburs ascuns» in «Statistică»). Client-side only: a red buyer who gets an order through anyway is still checked on the thank-you page and alerted.
- Network: hashes only (`NetworkReport`), one vote per account.

## Run locally
```
ln -s ../core core          # once
npm install
DATABASE_URL=postgresql://… SECRET=… npm run setup && npm run build && npm start
npm test
```

## Railway (service `semafor-web` in the Semafor project)
- Deploys from the branch **`deploy/semafor-web`** = `feat/standalone-web` + the root `railway.json` removed. Railway always applies a root `railway.json` (the Shopify app's, root `Dockerfile`) over the service settings, so it must not exist on the branch this service builds. Update it with `git checkout deploy/semafor-web && git merge feat/standalone-web && git push`. Never merge `deploy/semafor-web` into `main`: the Shopify app needs its `railway.json`.
- Service settings: Dockerfile `/web/Dockerfile` (+ variable `RAILWAY_DOCKERFILE_PATH=web/Dockerfile`), watch `/web/**`, `/core/**`. `web/Dockerfile.dockerignore` replaces the root `.dockerignore` (which excludes `web/`).
- Alert e-mails: `RESEND_API_KEY=${{semafor.RESEND_API_KEY}}` and `MAIL_FROM=Semafor <alerts@${{semafor.SEMAFOR_MAIL_DOMAIN}}>` (references to the Shopify service, no key copied). Set variables with the field filled directly: typed `$` / `{` outside a field are Railway canvas shortcuts (they stage a new function service).
- Gomag without API: the script goes through Google Tag Manager (Gomag app «Tag Manager», «Trimite datele clientilor» on); the order comes from the dataLayer `purchase` event and the buyer from the separate `user_data` entry. Gomag caches some pages (home, product) with an empty GTM id for a while; cart and checkout are live.
- New Postgres database for the service → `DATABASE_URL`.
- Variables: `SECRET` (long random, never change: it hashes the lists and encrypts the API keys), `APP_URL` (public URL), optional `RESEND_API_KEY` + `MAIL_FROM` (alerts), `REGISTER=closed` + `ALLOW_EMAILS=a@b.ro,…` while testing.

## Plans and payment (20.12.2026)
- 14 days free from the account's creation with everything Pro has (20.12.2026, the owner; was "first 50 orders"), then Start 49 lei/month (1 000 orders a month, 1 store) or Pro 99 lei/month (unlimited, 5 stores): `app/lib/plans.ts`, `plan.server.ts`. Past the limit no new order is checked; `syncedUntil` stays, so the waiting orders are checked after payment. One e-mail when the limit is reached. Accounts in `ALLOW_EMAILS` / `UNLIMITED_EMAILS` are unlimited.
- Stripe Checkout (subscription, RON) and the customer portal: `stripe.server.ts`, page `/app/billing`, webhook `/api/stripe`. Needs only `STRIPE_SECRET_KEY` in Railway (put by the owner); the webhook endpoint and its secret are created on first use and kept in `Kv` (`stripe_whsec`). Changing the Stripe account: delete the Kv rows `stripe_whsec` and `stripe_portal`. Runs on the ProfBird Stripe account (20.12.2026, the owner): every Semafor session and subscription carries `metadata.purpose = "semafor"`, the webhook ignores everything else, and ProfBird ignores these (no `siteId`).
