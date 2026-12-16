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
- Network: hashes only (`NetworkReport`), one vote per account.

## Run locally
```
ln -s ../core core          # once
npm install
DATABASE_URL=postgresql://… SECRET=… npm run setup && npm run build && npm start
npm test
```

## Railway (new service in the Semafor project)
- Source: this repo, **root directory = repo root**, config file `web/railway.json` (Dockerfile `web/Dockerfile`, watch `web/**`, `core/**`).
- New Postgres database for the service → `DATABASE_URL`.
- Variables: `SECRET` (long random, never change: it hashes the lists and encrypts the API keys), `APP_URL` (public URL), optional `RESEND_API_KEY` + `MAIL_FROM` (alerts), `REGISTER=closed` + `ALLOW_EMAILS=a@b.ro,…` while testing.
