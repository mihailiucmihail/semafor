import { Links, Meta, Outlet, Scripts, ScrollRestoration, useMatches } from "@remix-run/react";
import type { LinksFunction } from "@remix-run/node";
import styles from "./styles.css?url";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: styles },
  { rel: "icon", href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3CclipPath id='c'%3E%3Ccircle cx='50' cy='50' r='50'/%3E%3C/clipPath%3E%3Cg clip-path='url(%23c)'%3E%3Crect width='100' height='32' fill='%23E0483D'/%3E%3Crect y='35' width='100' height='30' fill='%23F2A33A'/%3E%3Crect y='68' width='100' height='32' fill='%2323B26D'/%3E%3C/g%3E%3C/svg%3E" },
];

export default function App() {
  const lang = useMatches().map((m) => (m.data as { lang?: string } | undefined)?.lang).find(Boolean) ?? "ro";
  return (
    <html lang={lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
