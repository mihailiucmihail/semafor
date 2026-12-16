export function Light() {
  return <span className="light"><i style={{ background: "#e5484d" }} /><i style={{ background: "#f5a524" }} /><i style={{ background: "#30a46c" }} /></span>;
}
const LEVEL_RO: Record<string, string> = { red: "Roșu", yellow: "Galben", green: "Verde" };
export function Level({ level }: { level: string }) {
  return <span className={`pill ${level}`}><span className={`dot ${level}`} />{LEVEL_RO[level] ?? level}</span>;
}
export const fmtDate = (d: string | Date) => new Date(d).toLocaleString("ro-RO", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" });
export const fmtTime = (d: string | Date) => new Date(d).toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" });
export const money = (v: number | null | undefined, c?: string | null) => v == null ? "—" : `${v.toLocaleString("ro-RO", { maximumFractionDigits: 2 })} ${c ?? ""}`.trim();
