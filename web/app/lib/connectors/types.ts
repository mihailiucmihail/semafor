export interface NormAddress {
  firstName?: string | null; lastName?: string | null; phone?: string | null;
  address1?: string | null; address2?: string | null; city?: string | null; zip?: string | null; country?: string | null;
}
/** One order, the same shape whatever the platform. */
export interface NormOrder {
  id: string;            // platform id (used to write the note / tag back)
  name: string;          // number shown to the merchant
  createdAt: Date;
  email?: string | null;
  phone?: string | null;
  total?: number | null;
  currency?: string | null;
  status?: string | null;
  payment?: string | null;
  shipping?: NormAddress | null;
  billing?: NormAddress | null;
  ip?: string | null;
}
export interface Connector {
  /** Orders created at or after `since`, oldest first; at most `max`. */
  fetchOrders(since: Date, max: number): Promise<NormOrder[]>;
  /** Writes the Semafor verdict on the order in the shop (note / tag). Throws when the platform refuses. */
  mark?(order: NormOrder, text: string, level: "red" | "yellow"): Promise<void>;
  /** Cheap call to check the keys work; returns the shop name when it can. */
  test(): Promise<string>;
}
export type Platform = "gomag" | "merchantpro" | "woocommerce" | "shopify";
export const PLATFORMS: Record<Platform, { label: string; fields: { key: string; label: string; help: string; secret?: boolean }[]; marks: string }> = {
  gomag: {
    label: "Gomag",
    fields: [
      { key: "apiKey", label: "Cheie API (Apikey)", help: "Gomag → Setări → API → Generează cheie", secret: true },
    ],
    marks: "notă pe comandă",
  },
  merchantpro: {
    label: "MerchantPro",
    fields: [
      { key: "apiKey", label: "API key", help: "MerchantPro → Setări → API si webhook-uri → Adauga API Key; drepturi: comenzi — citire și scriere (pentru eticheta Semafor)" },
      { key: "apiSecret", label: "API secret", help: "Se afișează o singură dată, la crearea cheii", secret: true },
    ],
    marks: "etichetă pe comandă",
  },
  woocommerce: {
    label: "WooCommerce",
    fields: [
      { key: "key", label: "Consumer key (ck_…)", help: "WooCommerce → Setări → Avansat → REST API → Adaugă cheie (Citire/Scriere)" },
      { key: "secret", label: "Consumer secret (cs_…)", help: "", secret: true },
    ],
    marks: "notă privată pe comandă",
  },
  shopify: {
    label: "Shopify",
    fields: [
      { key: "token", label: "Admin API access token (shpat_…)", help: "Shopify → Setări → Aplicații → Dezvoltă aplicații → aplicație nouă cu read_orders, write_orders", secret: true },
      { key: "domain", label: "Domeniu myshopify", help: "ex. magazin.myshopify.com" },
    ],
    marks: "etichetă pe comandă",
  },
};
