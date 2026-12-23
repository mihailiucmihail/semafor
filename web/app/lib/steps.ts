// Shared by the statistics pages (client + server).
export const STEPS = ["view", "product", "add_to_cart", "checkout", "contact", "order"] as const;
export const STEP_RO: Record<string, string> = { view: "Vizită", product: "A văzut produs", add_to_cart: "A pus în coș", cart: "Coș", checkout: "Finalizare comandă", contact: "A scris datele", order: "Comandă", leave: "A plecat", cod_hidden: "Ramburs ascuns" };
export const STEP_ICON: Record<string, string> = { view: "👁", product: "👜", add_to_cart: "🛒", cart: "🧺", checkout: "💳", contact: "✍️", order: "✅", leave: "🚪", cod_hidden: "🚫" };

export function sourceOf(utm: any, ref: string | null) {
  if (utm?.utm_source) return [utm.utm_source, utm.utm_campaign].filter(Boolean).join(" · ");
  if (utm?.fbclid) return "Facebook / Instagram (reclamă)";
  if (utm?.gclid) return "Google Ads";
  if (!ref) return "Direct";
  try { const h = new URL(ref).hostname.replace(/^www\./, ""); return /google\./.test(h) ? "Google" : /facebook|instagram|fb\./.test(h) ? "Facebook / Instagram" : /tiktok/.test(h) ? "TikTok" : h; } catch { return "Direct"; }
}

