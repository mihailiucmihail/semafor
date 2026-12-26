// Bewerbungsfoto – KI-Bewerbungsfotos aus einem Selfie (Railway). Drei kostenlose Vorschauen mit Wasserzeichen (eine pro Stil),
// dann ein Paket über Stripe (Konto MG Store): Basis, Komplett oder Pro (lib/gen.js PLANS). Siehe README.md.
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { crc32 } from 'node:zlib'
import { Hono } from 'hono'
import Stripe from 'stripe'
import { PLANS, PREVIEW_QUALITY, PRICE, STYLES, normalize, portrait, toJpeg, cropJpeg, watermark } from './lib/gen.js'
import { home, legal, statsPage } from './lib/pages.js'
import { count, days, isBot } from './lib/stats.js'
import { createHash, timingSafeEqual } from 'node:crypto'
import { ID, getFile, hasFile, hashIp, newId, newKey, patchMeta, prune, putFile, readMeta, takePreview, writeMeta } from './lib/store.js'

const app = new Hono()
let stripeClient = null
const stripe = () => {
  const k = (process.env.STRIPE_SECRET_KEY || '').trim()
  if (!/^(sk|rk)_(test|live)_/.test(k)) throw new Error('STRIPE_KEY_MISSING')
  return (stripeClient ??= new Stripe(k))
}
const originOf = c => process.env.PUBLIC_URL || `${c.req.header('x-forwarded-proto') || 'https'}://${c.req.header('x-forwarded-host') || c.req.header('host')}`
const ipOf = c => (c.req.header('x-forwarded-for') || '').split(',')[0].trim() || c.req.header('x-real-ip') || 'unknown'

// ---- Arbeit im Hintergrund (der Server läuft dauerhaft) ----
const running = new Set()
const SIDS = Object.keys(STYLES)
const selfiesOf = async (id, meta) => (await Promise.all(Array.from({ length: meta.selfies || 1 }, (_, i) => getFile(id, i ? `in${i + 1}.jpg` : 'in.jpg')))).filter(Boolean)

/** führt Aufgaben mit höchstens n gleichzeitig aus (OpenAI-Ratenlimit) */
async function pool(tasks, n) {
  const out = []
  let i = 0
  await Promise.all(Array.from({ length: Math.min(n, tasks.length) }, async () => {
    while (i < tasks.length) { const k = i++; out[k] = await tasks[k]().then(v => ({ ok: true, v }), e => ({ ok: false, e })) }
  }))
  return out
}

// Vorschau: ein Foto pro Stil, gleichzeitig; jedes erscheint auf der Seite, sobald es fertig ist (Datei w-<stil>.jpg)
async function runPreview(id) {
  if (running.has(`p${id}`)) return
  running.add(`p${id}`)
  try {
    const meta = await readMeta(id)
    if (!meta) return
    const selfies = await selfiesOf(id, meta)
    const todo = []
    for (const s of SIDS) if (!(await hasFile(id, `w-${s}.jpg`))) todo.push(s)
    const res = await pool(todo.map(s => async () => putFile(id, `w-${s}.jpg`, await watermark(await portrait(selfies, s, 0, PREVIEW_QUALITY)))), 3)
    res.forEach((r, k) => { if (!r.ok) console.error('[preview]', id, todo[k], r.e?.message ?? r.e) })
    let any = false
    for (const s of SIDS) if (await hasFile(id, `w-${s}.jpg`)) any = true
    await patchMeta(id, { working: null, error: any ? null : 'preview' })
    count(any ? 'preview_ok' : 'preview_fail')
  } catch (e) {
    console.error('[preview]', id, e?.message ?? e)
    await patchMeta(id, { working: null, error: 'preview' })
  } finally { running.delete(`p${id}`) }
}

/** Dateien des Pakets in fester Reihenfolge: r-<stil>-<n>.webp */
function planFiles(paid) {
  const plan = PLANS[paid.plan] || PLANS.basis
  const styles = plan.allStyles ? SIDS : [STYLES[paid.style] ? paid.style : SIDS[0]]
  const files = []
  for (let v = 0; v < plan.perStyle; v++) for (const s of styles) files.push({ style: s, v, name: `r-${s}-${v}` })
  return files
}

async function runRest(id) {
  if (running.has(`r${id}`)) return
  running.add(`r${id}`)
  try {
    const meta = await readMeta(id)
    if (!meta?.paid) return
    const selfies = await selfiesOf(id, meta)
    const files = planFiles(meta.paid)
    const missing = []
    for (const f of files) if (!(await hasFile(id, `${f.name}.webp`))) missing.push(f)
    const res = await pool(missing.map(f => async () => putFile(id, `${f.name}.webp`, await portrait(selfies, f.style, f.v, 'high'))), 4)
    res.forEach((r, k) => { if (!r.ok) console.error('[rest]', id, missing[k].name, r.e?.message ?? r.e) })
    await patchMeta(id, { working: null, error: res.some(r => !r.ok) ? 'rest' : null })
  } catch (e) {
    console.error('[rest]', id, e?.message ?? e)
    await patchMeta(id, { working: null, error: 'rest' })
  } finally { running.delete(`r${id}`) }
}

// ---- Seiten ----
app.get('/healthz', c => c.text('ok'))
app.get('/', c => {
  const q = c.req.query()
  if (!q.id && !isBot(c.req.header('user-agent'))) count('visit', { src: q.utm_source || q.fbclid ? (q.utm_source || 'facebook') : (c.req.header('referer') ? 'ref' : 'direct') })
  return c.html(home(originOf(c)))
})
// Statistik für den Inhaber: /stats?k=<Schlüssel> (nur der SHA-256 des Schlüssels steht im Code)
const STATS_HASH = 'c273ac6b54a1c6e0b36f7920434206e3f9a15b4a2d53cf7238d5ea7e553a56b5'
const okKey = k => { const a = createHash('sha256').update(String(k || '')).digest(); const b = Buffer.from(STATS_HASH, 'hex'); return a.length === b.length && timingSafeEqual(a, b) }
app.get('/stats', async c => {
  if (!okKey(c.req.query('k'))) return c.notFound()
  const orders = []
  try {
    const { readdir } = await import('node:fs/promises')
    const { join } = await import('node:path')
    const { DATA } = await import('./lib/store.js')
    for (const id of await readdir(join(DATA, 'orders'))) {
      const m = await readMeta(id); if (!m || m.v !== 2) continue
      let pv = 0; for (const st of SIDS) if (await hasFile(id, `w-${st}.jpg`)) pv++
      orders.push({ id, created: m.created, selfies: m.selfies, previews: pv, error: m.error, paid: m.paid ? { plan: m.paid.plan, at: m.paid.at } : null })
    }
  } catch { /* keine Bestellungen */ }
  orders.sort((a, b) => (b.created || '').localeCompare(a.created || ''))
  c.header('cache-control', 'no-store')
  return c.html(statsPage(await days(30), orders.slice(0, 50)))
})
// Ereignisse aus dem Browser (nur pay_click)
app.post('/api/ev', async c => {
  const b = await c.req.json().catch(() => ({}))
  if (b.e === 'pay_click' && !isBot(c.req.header('user-agent'))) count('pay_click', { plan: PLANS[b.plan] ? b.plan : '' })
  return c.body(null, 204)
})
for (const doc of ['impressum', 'datenschutz', 'agb']) app.get(`/${doc}`, c => c.html(legal(doc, originOf(c))))
app.get('/robots.txt', c => c.text(`User-agent: *\nAllow: /\nSitemap: ${originOf(c)}/sitemap.xml\n`))
app.get('/sitemap.xml', c => {
  const o = originOf(c)
  const urls = ['/', '/impressum', '/datenschutz', '/agb'].map(p => `<url><loc>${o}${p}</loc></url>`).join('')
  return c.body(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, 200, { 'content-type': 'application/xml' })
})
app.use('/fonts/*', serveStatic({ root: './public', onFound: (_p, c) => c.header('cache-control', 'public, max-age=31536000, immutable') }))
app.use('/*', serveStatic({ root: './public' }))

// ---- API ----
const okSize = f => f instanceof File && f.size >= 10_000 && f.size <= 4_000_000

app.post('/api/start', async c => {
  const body = await c.req.parseBody({ all: true }).catch(() => ({}))
  const file = Array.isArray(body.photo) ? body.photo[0] : body.photo
  const extra = [body.extra].flat().filter(okSize).slice(0, 2)
  if (!okSize(file)) return c.json({ error: 'photo' }, 400)
  if (String(body.ok) !== '1') return c.json({ error: 'consent' }, 400)
  if (!(await takePreview(hashIp(ipOf(c))))) return c.json({ error: 'limit' }, 429)
  const ins = []
  try {
    ins.push(await normalize(Buffer.from(await file.arrayBuffer())))
    for (const f of extra) { try { ins.push(await normalize(Buffer.from(await f.arrayBuffer()))) } catch { /* ein unlesbares Zusatz-Selfie überspringen */ } }
  } catch { return c.json({ error: 'photo' }, 400) }
  const id = newId()
  for (let i = 0; i < ins.length; i++) await putFile(id, i ? `in${i + 1}.jpg` : 'in.jpg', ins[i])
  await writeMeta({ id, v: 2, created: new Date().toISOString(), selfies: ins.length, working: 'preview', error: null })
  runPreview(id)
  count('upload')
  return c.json({ id })
})

app.get('/api/status', async c => {
  const id = c.req.query('id') || ''
  const k = c.req.query('k') || ''
  if (!ID.test(id)) return c.json({ error: 'id' }, 400)
  const meta = await readMeta(id)
  if (!meta || meta.v !== 2) return c.json({ error: 'gone' }, 404)
  const paid = Boolean(meta.paid && k && meta.paid.key === k)
  const previews = []
  for (const s of SIDS) if (await hasFile(id, `w-${s}.jpg`)) previews.push({ style: s, name: STYLES[s].name, src: `/api/img/${id}/w-${s}` })
  const photos = []
  let total = 0
  if (paid) {
    // auf der Seite nach Stil gruppiert (erstellt werden sie abwechselnd, damit jeder Stil früh Fotos hat)
    const files = planFiles(meta.paid).sort((x, y) => SIDS.indexOf(x.style) - SIDS.indexOf(y.style) || x.v - y.v)
    total = files.length
    for (const f of files) if (await hasFile(id, `${f.name}.webp`)) photos.push({ style: f.style, name: STYLES[f.style].name, src: `/api/img/${id}/${f.name}?k=${k}` })
  }
  c.header('cache-control', 'no-store')
  const until = new Date(Date.parse(meta.created) + 7 * 864e5).toISOString()
  return c.json({ previews, working: Boolean(meta.working), error: meta.error || null, paid, plan: paid ? meta.paid.plan : null, photos, total, until })
})

const IMG = /^(w-(hell|buero|dunkel)|r-(hell|buero|dunkel)-[0-7])$/
app.get('/api/img/:id/:name', async c => {
  const { id, name } = c.req.param()
  if (!ID.test(id) || !IMG.test(name)) return c.notFound()
  const full = name.startsWith('r')
  if (full) {
    const meta = await readMeta(id)
    if (!meta?.paid || meta.paid.key !== c.req.query('k')) return c.text('forbidden', 403)
  }
  const file = await getFile(id, full ? `${name}.webp` : `${name}.jpg`)
  if (!file) return c.notFound()
  const crop = full && ['cv', 'sq'].includes(c.req.query('crop')) ? c.req.query('crop') : ''
  const jpg = full && (c.req.query('fmt') === 'jpg' || !!crop)
  const out = crop ? await cropJpeg(file, crop) : jpg ? await toJpeg(file) : file
  const headers = { 'content-type': !full || jpg ? 'image/jpeg' : 'image/webp', 'cache-control': 'private, max-age=3600' }
  if (full && c.req.query('dl') === '1') {
    const [, st, n] = name.split('-')
    headers['content-disposition'] = `attachment; filename="Bewerbungsfoto-${st}-${Number(n) + 1}${crop === 'cv' ? '-Lebenslauf' : crop === 'sq' ? '-quadratisch' : ''}.${jpg ? 'jpg' : 'webp'}"`
  }
  return c.body(out, 200, headers)
})

/** einfaches ZIP ohne Kompression (JPEG ist schon komprimiert) */
function zipOf(entries) {
  const parts = [], dir = []
  let off = 0
  for (const { name, data } of entries) {
    const n = Buffer.from(name), crc = crc32(data)
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26)
    const d = Buffer.alloc(46); d.writeUInt32LE(0x02014b50, 0); d.writeUInt16LE(20, 4); d.writeUInt16LE(20, 6); d.writeUInt16LE(0x0800, 8); d.writeUInt16LE(0x21, 14); d.writeUInt32LE(crc, 16); d.writeUInt32LE(data.length, 20); d.writeUInt32LE(data.length, 24); d.writeUInt16LE(n.length, 28); d.writeUInt32LE(off, 42)
    parts.push(h, n, data); dir.push(d, n); off += 30 + n.length + data.length
  }
  const cd = Buffer.concat(dir), e = Buffer.alloc(22)
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(entries.length, 8); e.writeUInt16LE(entries.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16)
  return Buffer.concat([...parts, cd, e])
}

// alle fertigen Fotos des Pakets, jedes in 3 Formaten, als ein ZIP
app.get('/api/zip/:id', async c => {
  const id = c.req.param('id')
  if (!ID.test(id)) return c.notFound()
  const meta = await readMeta(id)
  if (!meta?.paid || meta.paid.key !== c.req.query('k')) return c.text('forbidden', 403)
  const entries = []
  const files = planFiles(meta.paid).sort((x, y) => SIDS.indexOf(x.style) - SIDS.indexOf(y.style) || x.v - y.v)
  for (const f of files) {
    const file = await getFile(id, `${f.name}.webp`)
    if (!file) continue
    const base = `Bewerbungsfoto-${f.style}-${f.v + 1}`
    entries.push({ name: `Original/${base}.jpg`, data: await toJpeg(file) })
    entries.push({ name: `Lebenslauf-35x45/${base}-Lebenslauf.jpg`, data: await cropJpeg(file, 'cv') })
    entries.push({ name: `LinkedIn-Xing/${base}-quadratisch.jpg`, data: await cropJpeg(file, 'sq') })
  }
  if (!entries.length) return c.notFound()
  return c.body(zipOf(entries), 200, { 'content-type': 'application/zip', 'content-disposition': 'attachment; filename="Bewerbungsfotos.zip"', 'cache-control': 'private, no-store' })
})

// Zahlung: der Kunde hat vorher der sofortigen Ausführung zugestimmt (§ 356 Abs. 5 BGB)
app.post('/api/checkout', async c => {
  const body = await c.req.json().catch(() => ({}))
  const id = String(body.id || '')
  const plan = PLANS[String(body.plan || '')]
  const style = String(body.style || '')
  if (!ID.test(id)) return c.json({ error: 'id' }, 400)
  if (!plan) return c.json({ error: 'plan' }, 400)
  if (!plan.allStyles && !STYLES[style]) return c.json({ error: 'style' }, 400)
  if (body.ok !== true) return c.json({ error: 'consent' }, 400)
  const meta = await readMeta(id)
  if (!meta || meta.v !== 2) return c.json({ error: 'gone' }, 404)
  let any = false
  for (const s of SIDS) if (await hasFile(id, `w-${s}.jpg`)) any = true
  if (!any) return c.json({ error: 'not_ready' }, 409)
  const origin = originOf(c)
  const what = plan.allStyles ? `Alle 3 Stile (${SIDS.map(s => STYLES[s].name).join(', ')}).` : `Stil: ${STYLES[style].name}.`
  const md = { purpose: 'foto', foto_id: id, plan: plan.id, style: plan.allStyles ? '' : style }
  let session
  try {
    session = await stripe().checkout.sessions.create({
      mode: 'payment',
      locale: 'de',
      client_reference_id: id,
      line_items: [{
        quantity: 1,
        price_data: {
          currency: PRICE.currency,
          unit_amount: plan.cents,
          product_data: { name: `${plan.name}: ${plan.count} KI-Bewerbungsfotos`, description: `${what} 1024 × 1536 Pixel, ohne Wasserzeichen, jedes in 3 Formaten. KI-generiert.` },
        },
      }],
      metadata: md,
      payment_intent_data: { metadata: md, statement_descriptor_suffix: 'BEWERBFOTO' },
      custom_text: { submit: { message: `Sie haben verlangt, dass wir sofort nach der Zahlung mit der Erstellung beginnen; Ihr Widerrufsrecht erlischt damit. Ihre ${plan.count} Fotos stehen danach auf der Seite zum Download bereit.` } },
      success_url: `${origin}/?id=${id}&s={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?id=${id}`,
    })
  } catch (e) {
    console.error('[checkout]', e?.message ?? e)
    return c.json({ error: 'payments' }, 503)
  }
  count('checkout', { plan: plan.id })
  return c.json({ url: session.url })
})

// Rückkehr von Stripe: Zahlung prüfen, Download-Schlüssel geben, Fotos des Pakets erstellen (bei jedem Aufruf fortgesetzt)
app.post('/api/claim', async c => {
  const body = await c.req.json().catch(() => ({}))
  const id = String(body.id || '')
  const s = String(body.s || '')
  if (!ID.test(id) || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(s)) return c.json({ error: 'bad' }, 400)
  const meta = await readMeta(id)
  if (!meta || meta.v !== 2) return c.json({ error: 'gone' }, 404)
  if (meta.paid) {
    if (meta.paid.session !== s) return c.json({ error: 'other' }, 403)
    let missing = false
    for (const f of planFiles(meta.paid)) if (!(await hasFile(id, `${f.name}.webp`))) missing = true
    if (missing) { await patchMeta(id, { working: 'rest', error: null }); runRest(id) }
    return c.json({ key: meta.paid.key, plan: meta.paid.plan })
  }
  let session
  try { session = await stripe().checkout.sessions.retrieve(s) } catch (e) { console.error('[claim]', e?.message ?? e); return c.json({ error: 'payments' }, 503) }
  if (session.payment_status !== 'paid' || session.metadata?.foto_id !== id) return c.json({ error: 'unpaid' }, 402)
  const plan = PLANS[session.metadata?.plan] || PLANS.basis
  const key = newKey()
  await patchMeta(id, { paid: { session: s, key, plan: plan.id, style: session.metadata?.style || null, at: new Date().toISOString(), email: session.customer_details?.email ?? null }, working: 'rest', error: null })
  console.log('[paid]', id, plan.id, session.amount_total, session.currency)
  count('paid', { plan: plan.id, cents: session.amount_total || plan.cents })
  runRest(id)
  return c.json({ key, plan: plan.id })
})

// Aufräumen: alle 6 Stunden Bestellungen älter als 7 Tage löschen
setInterval(() => prune().then(n => n && console.log('[prune]', n)).catch(() => {}), 6 * 3600_000)
prune().catch(() => {})

const port = Number(process.env.PORT || 3000)
serve({ fetch: app.fetch, port }, () => console.log(`bewerbungsfoto on :${port}`))
