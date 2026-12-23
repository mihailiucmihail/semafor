import type { Reason } from "../../core/reasons";
export interface AccountSettings {
  thresholds: { block: number; warn: number };
  network: { share: boolean; yellow: number; red: number; reasons: Reason[] };
  alertEmail: string | null;
  alertOn: "red" | "yellow" | "off";
  /** Cash on delivery hidden on the shop's checkout by the site script, for buyers at this level or worse. */
  hideCod: "red" | "yellow" | "off";
}
export const DEFAULTS: AccountSettings = {
  thresholds: { block: 100, warn: 40 },
  network: { share: true, yellow: 1, red: 3, reasons: ["refuz_colet", "chargeback", "return_fraud", "abuse"] },
  alertEmail: null,
  alertOn: "red",
  hideCod: "red",
};
export function settingsOf(raw: unknown): AccountSettings {
  const s = (raw && typeof raw === "object" ? raw : {}) as Partial<AccountSettings>;
  return {
    thresholds: { ...DEFAULTS.thresholds, ...(s.thresholds || {}) },
    network: { ...DEFAULTS.network, ...(s.network || {}) },
    alertEmail: s.alertEmail ?? null,
    alertOn: s.alertOn ?? DEFAULTS.alertOn,
    hideCod: s.hideCod === "yellow" || s.hideCod === "off" ? s.hideCod : "red",
  };
}
export const REASON_RO: Record<string, string> = {
  refuz_colet: "Colet refuzat", return_no_reason: "Retur fără motiv", chargeback: "Chargeback",
  return_fraud: "Retur fraudulos", abuse: "Comportament abuziv", other: "Alt motiv",
};
export const KIND_RO: Record<string, string> = {
  email: "E-mail", phone: "Telefon", name: "Nume", address: "Adresă", name_address: "Nume + adresă", device: "Dispozitiv",
};
