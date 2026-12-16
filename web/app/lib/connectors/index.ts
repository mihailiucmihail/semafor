import { decrypt } from "../secret.server";
import type { Connector, Platform } from "./types";
import { gomag } from "./gomag";
import { merchantpro } from "./merchantpro";
import { woocommerce } from "./woocommerce";
import { shopify } from "./shopify";

export function connectorFor(store: { platform: string; url: string; creds: string }): Connector {
  const c = decrypt(store.creds);
  switch (store.platform as Platform) {
    case "gomag": return gomag(store.url, c);
    case "merchantpro": return merchantpro(store.url, c);
    case "woocommerce": return woocommerce(store.url, c);
    case "shopify": return shopify(store.url, c);
  }
  throw new Error("Platformă necunoscută: " + store.platform);
}
export function connectorFromInput(platform: Platform, url: string, c: any): Connector {
  switch (platform) {
    case "gomag": return gomag(url, c);
    case "merchantpro": return merchantpro(url, c);
    case "woocommerce": return woocommerce(url, c);
    case "shopify": return shopify(url, c);
  }
}
