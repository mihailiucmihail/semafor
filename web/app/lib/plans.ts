// Semafor Web plans (20.12.2026, the owner: first 50 orders free, then Start 49 lei / Pro 99 lei a month).
export const FREE_ORDERS = 50;
export const PLANS = {
  start: { name: "Start", lei: 49, orders: 1000, stores: 1, text: ["Până la 1.000 de comenzi verificate pe lună", "1 magazin", "Rețeaua magazinelor, lista neagră, statistica vizitatorilor", "Alerte pe e-mail"] },
  pro: { name: "Pro", lei: 99, orders: Infinity, stores: 5, text: ["Comenzi nelimitate", "Până la 5 magazine", "Tot ce are Start"] },
} as const;
export type PlanKey = keyof typeof PLANS;
export const FREE_STORES = 1;
