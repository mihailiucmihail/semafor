// Statistik ohne Cookies (26.12.2026): Zähler pro Tag in DATA_DIR/stats/<tag>.json. Wird nicht mit den Bestellungen gelöscht.
// Ereignisse: visit (Startseite aufgerufen), upload (Selfie hochgeladen), preview_ok / preview_fail (Vorschauen fertig),
// pay_click (Knopf „Weiter zur Zahlung“ angetippt), checkout (zur Stripe-Seite weitergeleitet), paid (Zahlung bestätigt).
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { DATA } from './store.js'

const DIR = join(DATA, 'stats')
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|curl|wget|python|monitor|uptime/i
export const isBot = ua => !ua || BOT.test(ua)
export const EVENTS = ['visit', 'upload', 'preview_ok', 'preview_fail', 'pay_click', 'checkout', 'paid']

let chain = Promise.resolve()
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })

/** zählt ein Ereignis; extra: { plan, cents, src } */
export function count(ev, extra = {}) {
  chain = chain.then(async () => {
    await mkdir(DIR, { recursive: true })
    const file = join(DIR, `${today()}.json`)
    let d = {}
    try { d = JSON.parse(await readFile(file, 'utf8')) } catch { /* neuer Tag */ }
    d[ev] = (d[ev] || 0) + 1
    if (extra.plan) d[`${ev}:${extra.plan}`] = (d[`${ev}:${extra.plan}`] || 0) + 1
    if (extra.cents) d.revenue = (d.revenue || 0) + extra.cents
    if (extra.src) d[`src:${extra.src}`] = (d[`src:${extra.src}`] || 0) + 1
    await writeFile(file, JSON.stringify(d))
  }).catch(e => console.error('[stats]', e?.message ?? e))
  return chain
}

export async function days(n = 30) {
  let files = []
  try { files = (await readdir(DIR)).filter(f => f.endsWith('.json')).sort().slice(-n) } catch { return [] }
  const out = []
  for (const f of files) { try { out.push({ day: f.slice(0, 10), ...JSON.parse(await readFile(join(DIR, f), 'utf8')) }) } catch { /* kaputt */ } }
  return out.reverse()
}
