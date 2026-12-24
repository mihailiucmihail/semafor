// Bewerbungsfoto – KI-Bewerbungsfotos aus einem Selfie (Railway). Eine kostenlose Vorschau mit Wasserzeichen,
// dann 4 Fotos für 9,99 € über Stripe (Konto MG Store). Siehe README.md.
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import Stripe from 'stripe'
import { PRICE, STYLES, normalize, portrait, toJpeg, cropJpeg, watermark } from './lib/gen.js'
import { home, legal } from './lib/pages.js'
import { ID, getFile, hashIp, newId, newKey, patchMeta, prune, putFile, readMeta, takePreview, writeMeta } from './lib/store.js'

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
async function runPreview(id) {
  if (running.has(`p${id}`)) return
  running.add(`p${id}`)
  try {
    const meta = await readMeta(id)
    if (!meta || meta.done > 0) return
    const selfie = await getFile(id, 'in.jpg')
    const full = await portrait(selfie, meta.style, 0)
    await putFile(id, 'r0.webp', full)
    await putFile(id, 'w0.jpg', await watermark(full))
    await patchMeta(id, { done: 1, working: null, error: null })
  } catch (e) {
    console.error('[preview]', id, e?.message ?? e)
    await patchMeta(id, { working: null, error: 'preview' })
  } finally { running.delete(`p${id}`) }
}

async function runRest(id) {
  if (running.has(`r${id}`)) return
  running.add(`r${id}`)
  try {
    const meta = await readMeta(id)
    if (!meta?.paid) return
    const selfie = await getFile(id, 'in.jpg')
    const missing = []
    for (let v = 0; v < PRICE.count; v++) if (!(await getFile(id, `r${v}.webp`))) missing.push(v)
    const made = await Promise.allSettled(missing.map(async v => putFile(id, `r${v}.webp`, await portrait(selfie, meta.style, v))))
    let done = 0
    for (let v = 0; v < PRICE.count; v++) if (await getFile(id, `r${v}.webp`)) done = v + 1; else break
    const failed = made.some(m => m.status === 'rejected')
    await patchMeta(id, { done, working: null, error: failed ? 'rest' : null })
  } catch (e) {
    console.error('[rest]', id, e?.message ?? e)
    await patchMeta(id, { working: null, error: 'rest' })
  } finally { running.delete(`r${id}`) }
}

// ---- Seiten ----
app.get('/healthz', c => c.text('ok'))
app.get('/', c => c.html(home(originOf(c))))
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
app.post('/api/start', async c => {
  const body = await c.req.parseBody().catch(() => ({}))
  const file = body.photo
  const style = String(body.style || 'hell')
  if (!(file instanceof File) || file.size < 10_000 || file.size > 4_000_000) return c.json({ error: 'photo' }, 400)
  if (!STYLES[style]) return c.json({ error: 'style' }, 400)
  if (String(body.ok) !== '1') return c.json({ error: 'consent' }, 400)
  if (!(await takePreview(hashIp(ipOf(c))))) return c.json({ error: 'limit' }, 429)
  let selfie
  try { selfie = await normalize(Buffer.from(await file.arrayBuffer())) } catch { return c.json({ error: 'photo' }, 400) }
  const id = newId()
  await putFile(id, 'in.jpg', selfie)
  await writeMeta({ id, created: new Date().toISOString(), style, done: 0, working: 'preview', error: null })
  runPreview(id)
  return c.json({ id })
})

app.get('/api/status', async c => {
  const id = c.req.query('id') || ''
  const k = c.req.query('k') || ''
  if (!ID.test(id)) return c.json({ error: 'id' }, 400)
  const meta = await readMeta(id)
  if (!meta) return c.json({ error: 'gone' }, 404)
  const paid = Boolean(meta.paid && k && meta.paid.key === k)
  c.header('cache-control', 'no-store')
  return c.json({
    style: meta.style,
    preview: meta.done > 0 ? `/api/img/${id}/w0` : null,
    working: Boolean(meta.working),
    error: meta.error || null,
    paid,
    photos: paid ? Array.from({ length: meta.done }, (_, i) => `/api/img/${id}/r${i}?k=${k}`) : [],
    total: PRICE.count,
  })
})

app.get('/api/img/:id/:name', async c => {
  const { id, name } = c.req.param()
  if (!ID.test(id) || !/^(w0|r[0-3])$/.test(name)) return c.notFound()
  if (name.startsWith('r')) {
    const meta = await readMeta(id)
    if (!meta?.paid || meta.paid.key !== c.req.query('k')) return c.text('forbidden', 403)
  }
  const file = await getFile(id, name === 'w0' ? 'w0.jpg' : `${name}.webp`)
  if (!file) return c.notFound()
  const crop = name.startsWith('r') && ['cv', 'sq'].includes(c.req.query('crop')) ? c.req.query('crop') : ''
  const jpg = name.startsWith('r') && (c.req.query('fmt') === 'jpg' || !!crop)
  const out = crop ? await cropJpeg(file, crop) : jpg ? await toJpeg(file) : file
  const headers = { 'content-type': name === 'w0' || jpg ? 'image/jpeg' : 'image/webp', 'cache-control': 'private, max-age=3600' }
  if (c.req.query('dl') === '1') headers['content-disposition'] = `attachment; filename="Bewerbungsfoto-${Number(name.slice(1)) + 1}${crop === 'cv' ? '-Lebenslauf' : crop === 'sq' ? '-quadratisch' : ''}.${jpg ? 'jpg' : 'webp'}"`
  return c.body(out, 200, headers)
})

// Zahlung: der Kunde hat vorher der sofortigen Ausführung zugestimmt (§ 356 Abs. 5 BGB)
app.post('/api/checkout', async c => {
  const body = await c.req.json().catch(() => ({}))
  const id = String(body.id || '')
  if (!ID.test(id)) return c.json({ error: 'id' }, 400)
  if (body.ok !== true) return c.json({ error: 'consent' }, 400)
  const meta = await readMeta(id)
  if (!meta || meta.done < 1) return c.json({ error: 'not_ready' }, 409)
  const origin = originOf(c)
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
          unit_amount: PRICE.cents,
          product_data: { name: `${PRICE.count} KI-Bewerbungsfotos`, description: `Stil: ${STYLES[meta.style].name}. Hochauflösend, ohne Wasserzeichen, sofort zum Download.` },
        },
      }],
      metadata: { purpose: 'foto', foto_id: id },
      payment_intent_data: { metadata: { purpose: 'foto', foto_id: id }, statement_descriptor_suffix: 'BEWERBFOTO' },
      custom_text: { submit: { message: 'Ihre 4 Fotos werden direkt nach der Zahlung erstellt und auf der Seite zum Download bereitgestellt.' } },
      success_url: `${origin}/?id=${id}&s={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?id=${id}`,
    })
  } catch (e) {
    console.error('[checkout]', e?.message ?? e)
    return c.json({ error: 'payments' }, 503)
  }
  return c.json({ url: session.url })
})

// Rückkehr von Stripe: Zahlung prüfen, Download-Schlüssel geben, Fotos 2–4 erstellen (bei jedem Aufruf fortgesetzt)
app.post('/api/claim', async c => {
  const body = await c.req.json().catch(() => ({}))
  const id = String(body.id || '')
  const s = String(body.s || '')
  if (!ID.test(id) || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(s)) return c.json({ error: 'bad' }, 400)
  const meta = await readMeta(id)
  if (!meta) return c.json({ error: 'gone' }, 404)
  if (meta.paid) {
    if (meta.paid.session !== s) return c.json({ error: 'other' }, 403)
    if (meta.done < PRICE.count) { await patchMeta(id, { working: 'rest', error: null }); runRest(id) }
    return c.json({ key: meta.paid.key })
  }
  let session
  try { session = await stripe().checkout.sessions.retrieve(s) } catch (e) { console.error('[claim]', e?.message ?? e); return c.json({ error: 'payments' }, 503) }
  if (session.payment_status !== 'paid' || session.metadata?.foto_id !== id) return c.json({ error: 'unpaid' }, 402)
  const key = newKey()
  await patchMeta(id, { paid: { session: s, key, at: new Date().toISOString(), email: session.customer_details?.email ?? null }, working: 'rest', error: null })
  console.log('[paid]', id, session.amount_total, session.currency)
  runRest(id)
  return c.json({ key })
})

// Aufräumen: alle 6 Stunden Bestellungen älter als 7 Tage löschen
setInterval(() => prune().then(n => n && console.log('[prune]', n)).catch(() => {}), 6 * 3600_000)
prune().catch(() => {})

const port = Number(process.env.PORT || 3000)
serve({ fetch: app.fetch, port }, () => console.log(`bewerbungsfoto on :${port}`))
