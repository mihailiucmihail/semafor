// Speicher auf der Festplatte (Railway-Volume unter DATA_DIR): pro Bestellung ein Ordner mit Selfie, Fotos und meta.json.
import { createHash, randomBytes } from 'node:crypto'
import { access, mkdir, readFile, readdir, rm, writeFile, rename } from 'node:fs/promises'
import { join } from 'node:path'

export const DATA = process.env.DATA_DIR || './data'
const dir = id => join(DATA, 'orders', id)

export const newId = () => randomBytes(12).toString('hex')
export const newKey = () => randomBytes(16).toString('hex')
export const ID = /^[a-f0-9]{24}$/

export async function putFile(id, name, bytes) {
  await mkdir(dir(id), { recursive: true })
  const tmp = join(dir(id), `.${name}.${process.pid}.tmp`)
  await writeFile(tmp, bytes)
  await rename(tmp, join(dir(id), name))
}

export async function getFile(id, name) {
  try { return await readFile(join(dir(id), name)) } catch { return null }
}

export async function hasFile(id, name) {
  try { await access(join(dir(id), name)); return true } catch { return false }
}

export async function readMeta(id) {
  const raw = await getFile(id, 'meta.json')
  if (!raw) return null
  try { return JSON.parse(raw.toString('utf8')) } catch { return null }
}

export const writeMeta = meta => putFile(meta.id, 'meta.json', Buffer.from(JSON.stringify(meta)))

/** liest meta.json neu und schreibt die Änderung darüber (für parallele Arbeiten) */
export async function patchMeta(id, patch) {
  const meta = await readMeta(id)
  if (!meta) return null
  const next = { ...meta, ...patch }
  await writeMeta(next)
  return next
}

export const hashIp = ip => createHash('sha256').update(`foto:${ip}`).digest('hex').slice(0, 16)

/** Grenzen der kostenlosen Vorschau: pro IP und Tag, und insgesamt pro Tag (eine Vorschau = 3 Fotos in Qualität medium ≈ 0,15 $) */
export const PREVIEW_PER_IP = Number(process.env.PREVIEW_PER_IP || 1000)
export const PREVIEW_PER_DAY = Number(process.env.PREVIEW_PER_DAY || 500)
let chain = Promise.resolve()
export function takePreview(ipHash) {
  const run = chain.then(async () => {
    const day = new Date().toISOString().slice(0, 10)
    const file = join(DATA, 'limits', `${day}.json`)
    await mkdir(join(DATA, 'limits'), { recursive: true })
    let c = { total: 0, ips: {} }
    try { c = JSON.parse(await readFile(file, 'utf8')) } catch { /* neuer Tag */ }
    if (c.total >= PREVIEW_PER_DAY || (c.ips[ipHash] ?? 0) >= PREVIEW_PER_IP) return false
    c.total += 1
    c.ips[ipHash] = (c.ips[ipHash] ?? 0) + 1
    await writeFile(file, JSON.stringify(c))
    return true
  })
  chain = run.catch(() => {})
  return run
}

/** löscht Bestellungen, die älter als 7 Tage sind (wie in der Datenschutzerklärung versprochen) */
export async function prune() {
  const limit = Date.now() - 7 * 864e5
  let names = []
  try { names = await readdir(join(DATA, 'orders')) } catch { return 0 }
  let n = 0
  for (const id of names) {
    if (!ID.test(id)) continue
    const meta = await readMeta(id)
    if (meta && Date.parse(meta.created) > limit) continue
    await rm(dir(id), { recursive: true, force: true })
    n++
  }
  try {
    for (const f of await readdir(join(DATA, 'limits'))) if (f < `${new Date(limit).toISOString().slice(0, 10)}.json`) await rm(join(DATA, 'limits', f), { force: true })
  } catch { /* nichts */ }
  return n
}
