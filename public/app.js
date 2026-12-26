// Ablauf im Browser (26.12.2026): 1 Selfie (+ bis zu 2 weitere) → 2 Stil: drei Vorschauen → 3 Paket → Stripe → Fotos.
// Unten auf dem Handy liegt immer der nächste Schritt (Leiste #bar).
(() => {
  const $ = s => document.querySelector(s)
  const $$ = s => [...document.querySelectorAll(s)]
  const ERR = {
    photo: 'Dieses Bild konnten wir nicht öffnen. Bitte wählen Sie ein normales Handyfoto in voller Größe – keinen Screenshot und kein sehr kleines Bild.',
    gone: 'Diese Vorschau ist nicht mehr verfügbar – nach 7 Tagen löschen wir alles. Laden Sie einfach ein neues Selfie hoch.',
    not_ready: 'Bitte warten Sie, bis mindestens eine Vorschau fertig ist.',
    style: 'Bitte tippen Sie oben auf den Stil, den Sie möchten.',
    plan: 'Bitte wählen Sie ein Paket.',
    limit: 'Sie haben heute schon mehrere Vorschauen erstellt. Bitte versuchen Sie es morgen wieder.',
    consent: 'Bitte setzen Sie das Häkchen beim Datenschutz.',
    preview: 'Die Vorschau konnte nicht erstellt werden. Bitte versuchen Sie es mit einem anderen Selfie.',
    payments: 'Die Zahlung ist gerade nicht verfügbar. Bitte versuchen Sie es in ein paar Minuten erneut.',
    net: 'Keine Verbindung. Bitte prüfen Sie Ihr Internet und versuchen Sie es erneut.',
    wave: 'Bitte setzen Sie das Häkchen beim Widerrufsrecht.',
    unpaid: 'Wir konnten die Zahlung noch nicht bestätigen. Bitte laden Sie die Seite in einer Minute neu.',
    rest: 'Ein Foto konnte nicht erstellt werden. Laden Sie die Seite neu – wir versuchen es erneut. Klappt es nicht, schreiben Sie an bewerbungsfoto@profbird.com.',
  }
  const NAMES = { hell: 'Klassisch hell', buero: 'Modernes Büro', dunkel: 'Elegant dunkel' }
  const PLANS = { basis: ['Basis', '9,99 €', '4 Fotos'], komplett: ['Komplett', '14,99 €', '12 Fotos · alle 3 Stile'], pro: ['Pro', '19,99 €', '24 Fotos · alle 3 Stile'] }
  const KEY = 'lb_id'
  const track = (ga, fb, p = {}) => { try { window.gtag?.('event', ga, p) } catch {} try { fb && window.fbq?.('track', fb, p.value ? { value: p.value, currency: 'EUR' } : {}) } catch {} }
  const VAL = { basis: 9.99, komplett: 14.99, pro: 19.99 }
  let file = null, extra = [], id = null, key = null, timer = null, phase = 'form', fav = null, have = {}, polls = 0

  const store = { get: () => { try { return localStorage.getItem(KEY) } catch { return null } }, set: v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch { /* privat */ } } }

  const show = next => {
    if (next === phase) return
    phase = next
    $$('[data-phase]').forEach(el => { el.hidden = el.dataset.phase !== next })
    window.scrollTo({ top: 0 })
    bar()
  }
  const err = (el, msg) => { el.textContent = msg || ''; el.hidden = !msg }
  const flag = label => {
    label.classList.remove('bad'); void label.offsetWidth; label.classList.add('bad')
    label.scrollIntoView({ block: 'center', behavior: 'smooth' })
    label.querySelector('input').addEventListener('change', () => label.classList.remove('bad'), { once: true })
  }

  // Kopfzeile: feine Linie beim Scrollen
  const top = $('#top')
  addEventListener('scroll', () => top.classList.toggle('scrolled', scrollY > 4), { passive: true })

  // ---------- Schritt 1: Selfie ----------
  async function shrink(f) {
    try {
      const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' })
      const s = Math.min(1, 1536 / Math.max(bmp.width, bmp.height))
      const c = document.createElement('canvas')
      c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s)
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
      return await new Promise(r => c.toBlob(b => r(b || f), 'image/jpeg', 0.9))
    } catch { return f }
  }

  // grobe Prüfung im Browser: warnt nur, blockiert nie
  async function quality(f) {
    try {
      const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' })
      const short = Math.min(bmp.width, bmp.height)
      const c = document.createElement('canvas'); c.width = 64; c.height = 64
      const x = c.getContext('2d'); x.drawImage(bmp, 0, 0, 64, 64)
      const d = x.getImageData(0, 0, 64, 64).data
      let sum = 0, dark = 0
      for (let i = 0; i < d.length; i += 4) { const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; sum += y; if (y < 40) dark++ }
      const mean = sum / 4096
      if (short < 500) return ['warn', 'Das Foto ist recht klein. Ein Selfie in voller Größe wird schärfer.']
      if (mean < 70 || dark > 2200) return ['warn', 'Das Foto wirkt dunkel. Am Fenster bei Tageslicht wird das Ergebnis deutlich besser.']
      if (mean > 215) return ['warn', 'Das Foto wirkt sehr hell. Etwas weniger direktes Licht wird besser.']
      return ['ok', 'Sieht gut aus. Sie können starten.']
    } catch { return null }
  }

  $('#file').addEventListener('change', e => {
    const f = e.target.files?.[0]
    if (!f) return
    file = f
    const t = $('#thumb')
    if (t.src) URL.revokeObjectURL(t.src)
    t.src = URL.createObjectURL(f)
    $('#up-empty').hidden = true
    $('#up-chosen').hidden = false
    err($('#form-err'), '')
    const qc = $('#qc'); qc.hidden = true
    quality(f).then(r => { if (!r || file !== f) return; qc.textContent = r[1]; qc.className = `qc ${r[0]}`; qc.hidden = false })
    if (phase !== 'form') show('form')
    // die Karte so zeigen, dass der Knopf sichtbar ist
    requestAnimationFrame(() => $('#form').scrollIntoView({ block: 'start', behavior: 'smooth' }))
    bar()
  })

  $('#extra').addEventListener('change', e => {
    extra = [...(e.target.files || [])].slice(0, 2)
    const th = $('#extra-th')
    th.querySelectorAll('img').forEach(i => URL.revokeObjectURL(i.src))
    th.innerHTML = ''
    for (const f of extra) { const i = document.createElement('img'); i.src = URL.createObjectURL(f); i.alt = 'Weiteres Selfie'; th.append(i) }
    $('#extra-t').textContent = extra.length ? `${extra.length} weitere${extra.length > 1 ? '' : 's'} Selfie${extra.length > 1 ? 's' : ''} – ändern` : '+ 1–2 weitere Selfies (optional)'
  })

  $('#form').addEventListener('submit', async e => {
    e.preventDefault()
    if (!file) { $('#file').click(); return }
    const btn = $('#go'), bgo = $('#bar-go')
    btn.disabled = bgo.disabled = true
    btn.textContent = bgo.textContent = 'Wird hochgeladen …'
    err($('#form-err'), '')
    try {
      const fd = new FormData()
      fd.append('photo', await shrink(file), 'selfie.jpg')
      for (const [i, f] of extra.entries()) fd.append('extra', await shrink(f), `selfie${i + 2}.jpg`)
      fd.append('ok', '1')
      const r = await fetch('/api/start', { method: 'POST', body: fd })
      const d = await r.json()
      if (!d.id) { err($('#form-err'), ERR[d.error] || ERR.preview); return }
      id = d.id
      store.set(id)
      history.replaceState(null, '', `/?id=${id}`)
      have = {}; fav = null; polls = 0
      show('preview'); previews({ previews: [], working: true })
      track('generate_lead', 'Lead')
      check()
    } catch { err($('#form-err'), ERR.net) } finally {
      btn.disabled = bgo.disabled = false
      btn.textContent = bgo.textContent = '3 Vorschauen gratis erstellen'
    }
  })

  // ---------- Status ----------
  async function check() {
    clearTimeout(timer)
    try {
      const r = await fetch(`/api/status?id=${id}${key ? `&k=${key}` : ''}`, { cache: 'no-store' })
      if (r.status === 404) { store.set(null); show('gone'); return }
      const s = await r.json()
      if (s.paid) {
        show('paid'); paint(s)
        if (s.photos.length < s.total && s.working) timer = setTimeout(check, 4000)
      } else if (s.previews.length || s.working) {
        show('preview'); previews(s)
        if (s.working) timer = setTimeout(check, 2500)
      } else {
        store.set(null)
        show('form'); err($('#form-err'), ERR[s.error] || ERR.preview)
        $('#up-empty').hidden = !!file; $('#up-chosen').hidden = !file
      }
    } catch { timer = setTimeout(check, 5000) }
  }

  // ---------- Schritt 2: Stil ----------
  function previews(s) {
    polls++
    for (const p of s.previews) have[p.style] = p.src
    const n = Object.keys(have).length
    if (!fav && n) fav = s.previews[0].style
    for (const b of $$('.thumb')) {
      const st = b.dataset.st
      const ph = b.querySelector('.ph')
      if (have[st] && ph) {
        const img = document.createElement('img')
        img.src = have[st]; img.alt = `Vorschau ${NAMES[st]}`
        ph.replaceWith(img)
      }
      b.disabled = !have[st]
      if (!have[st] && !s.working && ph) ph.style.animation = 'none'
    }
    const done = !s.working
    $('#prog-t').textContent = done
      ? (n === 3 ? 'Fertig – alle 3 Vorschauen sind da.' : `${n} von 3 Vorschauen sind da.`)
      : (n ? `${n} von 3 fertig …` : 'Ihre Vorschauen werden erstellt – etwa eine Minute.')
    $('#prog i').style.setProperty('--p', `${done ? 100 : Math.max(8, Math.min(92, n * 30 + polls * 3))}%`)
    $('#pay').disabled = !n
    if (n) {
      $('#prev-h').textContent = 'Erkennen Sie sich wieder?'
      $('#prev-p').hidden = false; $('#wait-steps').hidden = true; $('#wm').hidden = false
      const me = $('#me'), mi = $('#me-img')
      if (file && !mi.src) mi.src = URL.createObjectURL(file)
      me.hidden = !file
      if (!file) $('#prev-p').textContent = 'Tippen Sie rechts auf einen Stil, um ihn groß zu sehen.'
    }
    $('#retry').hidden = !done || !n
    $('#prog').hidden = done && n === 3
    pick(); bar()
  }
  function pick() {
    for (const b of $$('.thumb')) {
      const on = b.dataset.st === fav
      b.classList.toggle('on', on); b.setAttribute('aria-checked', on)
    }
    const big = $('#big')
    if (fav && have[fav]) {
      if (big.getAttribute('src') !== have[fav]) { big.src = have[fav]; big.alt = `Vorschau ${NAMES[fav]} mit Wasserzeichen` }
      big.hidden = false; $('#bigph').style.display = 'none'
      $('#biglbl').textContent = `Vorschau · ${NAMES[fav]}`
      $('#hint').textContent = $(`.thumb[data-st=${fav}]`).dataset.hint || NAMES[fav]
    } else { big.hidden = true; $('#bigph').style.display = 'block'; $('#biglbl').textContent = '' }
    $('#biglbl').hidden = !$('#biglbl').textContent
    $('[data-d=basis]').textContent = fav ? `4 Fotos im Stil „${NAMES[fav]}“ · 2,50\u00a0€ pro Foto` : '4 Fotos · 1 Stil nach Wahl · 2,50 € pro Foto'
    syncPlan()
  }
  $$('.thumb').forEach(b => b.addEventListener('click', () => { if (!have[b.dataset.st]) return; fav = b.dataset.st; pick(); $('#st3').classList.add('on') }))

  // ---------- Schritt 3: Paket ----------
  const planOf = () => $('#plans input:checked')?.value || 'komplett'
  function syncPlan() {
    $$('#plans .pkg').forEach(l => l.classList.toggle('on', l.querySelector('input').checked))
    const [name, price, desc] = PLANS[planOf()]
    const label = `Weiter zur Zahlung · ${price}`
    if (!$('#pay').dataset.busy) $('#pay').textContent = label
    $('#bar-btn').textContent = Object.keys(have).length ? label : 'Paket wählen ↓'
    $('#bar-plan').textContent = name
    $('#bar-desc').textContent = planOf() === 'basis' && fav ? `4 Fotos · ${NAMES[fav]}` : desc
    const bi = $('#bar-img'); if (fav && have[fav]) bi.src = have[fav]; bi.hidden = !(fav && have[fav])
  }
  $$('#plans input').forEach(r => r.addEventListener('change', () => { syncPlan(); $('#st3').classList.add('on'); err($('#pay-err'), '') }))

  $('#pay').addEventListener('click', async () => {
    try { navigator.sendBeacon('/api/ev', new Blob([JSON.stringify({ e: 'pay_click', plan: planOf() })], { type: 'application/json' })) } catch {}
    if (!$('#wave').checked) { err($('#pay-err'), ERR.wave); flag($('#wave-l')); return }
    const btn = $('#pay')
    btn.disabled = true; btn.dataset.busy = '1'; btn.textContent = 'Einen Moment …'
    err($('#pay-err'), '')
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, ok: true, plan: planOf(), style: fav }) })
      const d = await r.json()
      if (d.url) { track('begin_checkout', 'InitiateCheckout', { value: VAL[planOf()], currency: 'EUR', items: [{ item_name: planOf() }] }); setTimeout(() => { location.href = d.url }, 250); return }
      err($('#pay-err'), ERR[d.error] || ERR.payments)
    } catch { err($('#pay-err'), ERR.net) } finally { btn.disabled = false; delete btn.dataset.busy; syncPlan() }
  })
  $('#bar-btn').addEventListener('click', () => { if (vis.pkgs || !Object.keys(have).length) $('#pay').click(); else $('#pkgs').scrollIntoView({ block: 'start', behavior: 'smooth' }) })
  $('#retry-b').addEventListener('click', () => { store.set(null); history.replaceState(null, '', '/'); clearTimeout(timer); show('form'); $('#up-empty').hidden = !!file; $('#up-chosen').hidden = !file; requestAnimationFrame(() => { $('#form').scrollIntoView({ block: 'start' }); if (file) $('#extra').click(); else $('#file').click() }) })
  $('#again').addEventListener('click', () => { store.set(null); location.href = '/' })

  // ---------- nach der Zahlung ----------
  function paint(s) {
    const done = s.photos.length >= s.total
    $('#done-h').textContent = done ? 'Ihre Bewerbungsfotos sind fertig.' : 'Danke! Ihre Fotos werden erstellt …'
    $('#done-lead').textContent = done
      ? 'Laden Sie Ihre Fotos jetzt herunter – am einfachsten alle auf einmal als ZIP.'
      : `${s.photos.length} von ${s.total} fertig. Das dauert nur wenige Minuten. Bitte lassen Sie diese Seite offen.`
    if (s.until) $('#until').textContent = `Verfügbar bis ${new Date(s.until).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}.`
    $('#zipp').hidden = !s.photos.length
    $('#zip').href = `/api/zip/${id}?k=${key}`
    $('#zip').textContent = done ? 'Alle Fotos herunterladen (ZIP)' : `${s.photos.length} fertige Fotos herunterladen (ZIP)`
    const grid = $('#grid')
    grid.innerHTML = ''
    let last = null
    const multi = s.plan !== 'basis'
    for (let i = 0; i < s.total; i++) {
      const ph = s.photos[i]
      if (ph && multi && ph.style !== last) {
        last = ph.style
        const h = document.createElement('h2'); h.className = 'grp'; h.textContent = ph.name; grid.append(h)
      }
      const fig = document.createElement('figure')
      fig.className = 'photo'; fig.style.margin = '0'
      if (ph) {
        const img = document.createElement('img'); img.src = ph.src; img.alt = `Bewerbungsfoto ${i + 1} (${ph.name})`; img.loading = 'lazy'
        const dls = document.createElement('div'); dls.className = 'dls'
        for (const [q, t, main] of [['fmt=jpg', 'Original', 1], ['crop=cv', 'Lebenslauf 35 × 45'], ['crop=sq', 'LinkedIn & Xing']]) {
          const a = document.createElement('a'); a.className = main ? 'dl main' : 'dl'; a.href = `${ph.src}&${q}&dl=1`; a.setAttribute('download', ''); a.textContent = t; dls.append(a)
        }
        fig.append(img, dls)
      } else { const w = document.createElement('span'); w.className = 'ph'; w.style.display = 'block'; w.style.aspectRatio = '2 / 3'; w.style.borderRadius = '12px'; fig.append(w) }
      grid.append(fig)
    }
    err($('#paid-err'), s.error === 'rest' && !s.working ? ERR.rest : '')
  }

  // ---------- Leiste unten (Handy): immer der nächste Schritt ----------
  const vis = { form: true, go: false, pay: false, pkgs: false }
  const io = new IntersectionObserver(es => es.forEach(e => { vis[e.target.dataset.io] = e.isIntersecting }) || bar(), { threshold: 0.4 })
  $('#form').dataset.io = 'form'; $('#go').dataset.io = 'go'; $('#pay').dataset.io = 'pay'; $('#pkgs').dataset.io = 'pkgs'
  ;[$('#form'), $('#go'), $('#pay'), $('#pkgs')].forEach(el => io.observe(el))
  function bar() {
    const b = $('#bar')
    let mode = null
    if (phase === 'form') mode = file ? (vis.go ? null : 'go') : (vis.form ? null : 'pick')
    else if (phase === 'preview') mode = !Object.keys(have).length ? 'wait' : vis.pay ? null : 'pay'
    $('#bar-pick').hidden = mode !== 'pick'
    $('#bar-go').hidden = mode !== 'go'
    $('#bar-pay').hidden = mode !== 'pay'
    $('#bar-wait').hidden = mode !== 'wait'
    b.classList.toggle('on', !!mode)
    b.setAttribute('aria-hidden', mode ? 'false' : 'true')
  }

  // ---------- Start: Rückkehr von Stripe, gespeicherter Link oder offene Vorschau ----------
  const q = new URLSearchParams(location.search)
  const qid = q.get('id')
  if (qid && /^[a-f0-9]{24}$/.test(qid)) {
    id = qid
    const s = q.get('s')
    if (s) {
      show('paid')
      fetch('/api/claim', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, s }) })
        .then(r => r.json())
        .then(d => {
          if (d.key) {
            key = d.key
            const once = `lb_buy_${id}`
            try { if (!localStorage.getItem(once)) { localStorage.setItem(once, '1'); track('purchase', 'Purchase', { value: VAL[d.plan] || 14.99, currency: 'EUR', transaction_id: id }) } } catch {}
          } else err($('#paid-err'), ERR.unpaid)
          check()
        })
        .catch(() => check())
    } else check()
  } else {
    const saved = store.get()
    if (saved && /^[a-f0-9]{24}$/.test(saved)) {
      $('#resume').hidden = false
      $('#resume-a').href = `/?id=${saved}`
    }
  }
  bar()
})()
