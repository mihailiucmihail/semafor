export class ApiError extends Error { constructor(public status: number, msg: string) { super(msg); } }
export async function call(url: string, init: RequestInit & { timeout?: number } = {}): Promise<any> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), init.timeout ?? 25000);
  try {
    const r = await fetch(url, { ...init, signal: ctl.signal, headers: { "User-Agent": "Semafor/1.0 (+semafor)", Accept: "application/json", ...(init.headers || {}) } });
    const text = await r.text();
    let body: any = text;
    try { body = text ? JSON.parse(text) : null; } catch { /* not json */ }
    if (!r.ok) {
      const m = typeof body === "object" && body ? (body.message || body.error || body.errors && JSON.stringify(body.errors)) : String(text).slice(0, 200);
      throw new ApiError(r.status, `${r.status} ${m || r.statusText}`);
    }
    return body;
  } finally { clearTimeout(t); }
}
export const ymd = (d: Date) => d.toISOString().slice(0, 10);
export const num = (v: unknown) => { const n = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : null; };
export const origin = (u: string) => { const x = new URL(/^https?:/.test(u) ? u : "https://" + u); return x.origin; };
