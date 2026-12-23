import { Links, Meta, Outlet, Scripts, ScrollRestoration, useMatches } from "@remix-run/react";
import type { LinksFunction } from "@remix-run/node";
import styles from "./styles.css?url";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: styles },
  { rel: "icon", href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='9' y='1' width='14' height='30' rx='7' fill='%23111'/%3E%3Ccircle cx='16' cy='8' r='4' fill='%23e5484d'/%3E%3Ccircle cx='16' cy='16' r='4' fill='%23f5a524'/%3E%3Ccircle cx='16' cy='24' r='4' fill='%2330a46c'/%3E%3C/svg%3E" },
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
