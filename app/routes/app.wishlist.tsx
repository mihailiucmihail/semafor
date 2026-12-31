import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useRevalidator } from "@remix-run/react";
import { Page, Layout, Card, BlockStack, InlineGrid, InlineStack, Text, Badge, Box, Button, Link, Thumbnail } from "@shopify/polaris";
import { ImageIcon } from "@shopify/polaris-icons";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import { ensureShop } from "../semafor/shop.server";
import { hasWishlist, wishReport } from "../semafor/wish.server";

// Favourites (Russian, the owner's language): which products visitors keep with the heart, and who keeps them.
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session, admin } = await authenticate.admin(request);
  if (!hasWishlist(session.shop)) throw new Response("Not found", { status: 404 });
  const shop = await ensureShop(session.shop, session.accessToken ?? "");
  return wishReport(admin as any, shop.id);
};

const when = (s: string) => new Date(s).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" });
const land = (c: string | null) => { if (!c) return "—"; try { return new Intl.DisplayNames(["ru"], { type: "region" }).of(c) || c; } catch { return c; } };
const Head = ({ cols }: { cols: string[] }) => <thead><tr>{cols.map((c, i) => <th key={c + i} style={{ textAlign: "left", padding: "10px 12px", fontSize: 13, fontWeight: 600, color: "#616161", whiteSpace: "nowrap", borderBottom: "1px solid #e3e3e3" }}>{c}</th>)}</tr></thead>;
const td: React.CSSProperties = { padding: "10px 12px", borderBottom: "1px solid #f1f1f1", verticalAlign: "middle" };

export default function Wishlist() {
  const d = useLoaderData<typeof loader>();
  const again = useRevalidator();
  const of = new Map(d.products.map((p) => [p.handle, p]));
  return (
    <Page>
      <TitleBar title="Избранное" />
      <Layout>
        <Layout.Section>
          <BlockStack gap="500">
            <InlineStack align="space-between" blockAlign="center" gap="300">
              <BlockStack gap="100">
                <Text as="h1" variant="headingXl">Избранное</Text>
                <Text as="p" tone="subdued">Что посетители сохраняют сердечком на сайте</Text>
              </BlockStack>
              <Button onClick={() => again.revalidate()} loading={again.state !== "idle"}>Обновить</Button>
            </InlineStack>
            <InlineGrid columns={2} gap="300">
              <Card><Text as="p" tone="subdued">Сердечек сейчас</Text><Text as="p" variant="headingXl">{d.hearts}</Text></Card>
              <Card><Text as="p" tone="subdued">Людей с избранным</Text><Text as="p" variant="headingXl">{d.visitors}</Text></Card>
            </InlineGrid>

            <Card padding="0">
              <Box padding="400"><Text as="h2" variant="headingMd">Товары</Text></Box>
              {!d.products.length ? <Box padding="400" paddingBlockStart="0"><Text as="p" tone="subdued">Пока никто ничего не сохранил. Новые сердечки появятся здесь сразу.</Text></Box> : (
                <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <Head cols={["", "Товар", "Сохранили", "Убрали", "Последнее"]} />
                  <tbody>{d.products.map((p) => (
                    <tr key={p.handle}>
                      <td style={{ ...td, width: 56 }}><Thumbnail size="small" source={p.image || ImageIcon} alt="" /></td>
                      <td style={td}><InlineStack gap="200">{p.adminId ? <Link url={`shopify:admin/products/${p.adminId}`} removeUnderline>{p.title}</Link> : <Text as="span">{p.title}</Text>}{p.status && p.status !== "ACTIVE" && <Badge>не на сайте</Badge>}</InlineStack></td>
                      <td style={td}><Text as="span" fontWeight="semibold">{p.now}</Text></td>
                      <td style={td}>{p.removed || "—"}</td>
                      <td style={{ ...td, whiteSpace: "nowrap" }}>{when(p.last)}</td>
                    </tr>))}</tbody>
                </table></div>)}
            </Card>

            {!!d.people.length && (
              <Card padding="0">
                <Box padding="400"><Text as="h2" variant="headingMd">Кто сохранил</Text></Box>
                <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <Head cols={["Посетитель", "Страна", "Откуда пришёл", "Что сохранил", "Когда"]} />
                  <tbody>{d.people.map((x) => (
                    <tr key={x.dev}>
                      <td style={td}><BlockStack gap="050">
                        {x.hasClient ? <Link url={`/app/client/${x.dev}`} removeUnderline>{x.name || x.email || `Посетитель ${x.dev.slice(0, 6)}`}</Link> : <Text as="span">{x.name || x.email || `Посетитель ${x.dev.slice(0, 6)}`}</Text>}
                        {x.name && x.email && <Text as="span" variant="bodySm" tone="subdued">{x.email}</Text>}
                        {x.ordered && <Box><Badge tone="success">Есть заказ</Badge></Box>}
                      </BlockStack></td>
                      <td style={td}>{land(x.country)}</td>
                      <td style={td}>{x.source || "—"}</td>
                      <td style={td}>{x.items.map((h) => of.get(h)?.title || h).join(", ")}</td>
                      <td style={{ ...td, whiteSpace: "nowrap" }}>{when(x.last)}</td>
                    </tr>))}</tbody>
                </table></div>
              </Card>)}

            <Text as="p" tone="subdued" variant="bodySm">Имя или почта видны, только если человек сам оставил их в корзине, при заказе или в форме подписки. Кто не принял cookies там, где сайт спрашивает согласие, в список не попадает.</Text>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
