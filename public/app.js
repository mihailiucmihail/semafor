// Ablauf im Browser (26.12.2026): 1 Selfie (+ bis zu 2 weitere) → 2 Stil: drei Vorschauen → 3 Paket → Stripe → Fotos.
// Unten auf dem Handy liegt immer der nächste Schritt (Leiste #bar).
(() => {
  const $ = s => document.querySelector(s)
  const $$ = s => [...document.querySelectorAll(s)]
  const ERR = {
    photo: 'Dieses Bild können wir nicht verwenden. Bitte wählen Sie ein Foto aus Ihrer Galerie (max. 4 MB).',
    limit: 'Sie haben heute schon mehrere Vorschauen erstellt. Bitte versuchen Sie es morgen wieder.',
    consent: 'Bitte setzen Sie das Häkchen beim Datenschutz.',
    preview: 'Die Vorschau konnte nicht erstellt werden. Bitte versuchen Sie es mit einem anderen Selfie.',
    payments: 'Die Zahlung ist gerade nicht verfügbar. Bitte versuchen Sie es in ein paar Minuten erneut.',
    net: 'Keine Verbindung. Bitte prüfen Sie Ihr Internet und versuchen Sie es erneut.',
    wave: 'Bitte setzen Sie das Häkchen beim Widerrufsrecht.',
    unpaid: 'Wir konnten die Zahlung noch nicht bestätigen. Bitte laden Sie die Seite in einer Minute neu.',
    rest: 'Ein Foto konnte nicht erstellt werden. Laden Sie die Seite neu – wir versuchen es erneut.',
  }
  const NAMES = { hell: 'Klassisch hell', buero: 'Modernes Büro', dunkel: 'Elegant dunkel' }
  const PLANS = { basis: ['Basis', '9,99 €', '4 Fotos'], komplett: ['Komplett', '14,99 €', '12 Fotos · alle 3 Stile'], pro: ['Pro', '19,99 €', '24 Fotos · alle 3 Stile'] }
  const KEY = 'lb_id'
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
    $('#extra-t').textContent = extra.length ? `${extra.length} weitere${extra.length > 1 ? '' : 's'} Selfie${extra.length > 1 ? 's' : ''} – ändern` : '+ 1–2 weitere Selfies hinzufügen (optional)'
  })

  $('#form').addEventListener('submit', async e => {
    e.preventDefault()
    if (!file) { $('#file').click(); return }
    if (!$('#ok').checked) { err($('#form-err'), ERR.consent); flag($('#ok-l')); return }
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
    pick()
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
    } else { big.hidden = true; $('#bigph').style.display = 'block'; $('#biglbl').textContent = '' }
    $('[data-d=basis]').textContent = fav ? `4 Fotos im Stil „${NAMES[fav]}“ · 2,50 € pro Foto` : '4 Fotos · 1 Stil nach Wahl · 2,50 € pro Foto'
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
    $('#bar-btn').textContent = label
    $('#bar-plan').textContent = name
    $('#bar-desc').textContent = planOf() === 'basis' && fav ? `4 Fotos · ${NAMES[fav]}` : desc
    const bi = $('#bar-img'); if (fav && have[fav]) bi.src = have[fav]; bi.hidden = !(fav && have[fav])
  }
  $$('#plans input').forEach(r => r.addEventListener('change', () => { syncPlan(); $('#st3').classList.add('on'); err($('#pay-err'), '') }))

  $('#pay').addEventListener('click', async () => {
    if (!$('#wave').checked) { err($('#pay-err'), ERR.wave); flag($('#wave-l')); return }
    const btn = $('#pay')
    btn.disabled = true; btn.dataset.busy = '1'; btn.textContent = 'Einen Moment …'
    err($('#pay-err'), '')
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, ok: true, plan: planOf(), style: fav }) })
      const d = await r.json()
      if (d.url) { location.href = d.url; return }
      err($('#pay-err'), ERR[d.error] || ERR.payments)
    } catch { err($('#pay-err'), ERR.net) } finally { btn.disabled = false; delete btn.dataset.busy; syncPlan() }
  })
  $('#bar-btn').addEventListener('click', () => $('#pay').click())
  $('#again').addEventListener('click', () => { store.set(null); location.href = '/' })

  // ---------- nach der Zahlung ----------
  function paint(s) {
    const done = s.photos.length >= s.total
    $('#done-h').textContent = done ? 'Ihre Bewerbungsfotos sind fertig.' : 'Danke! Ihre Fotos werden erstellt …'
    $('#done-lead').textContent = done
      ? 'Laden Sie Ihre Fotos jetzt herunter. Sie bleiben 7 Tage unter dieser Adresse verfügbar.'
      : `${s.photos.length} von ${s.total} fertig. Das dauert ein bis zwei Minuten. Bitte lassen Sie diese Seite geöffnet.`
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
        for (const [q, t, main] of [['fmt=jpg', 'Herunterladen', 1], ['crop=cv', 'Lebenslauf 35 × 45'], ['crop=sq', 'Quadratisch']]) {
          const a = document.createElement('a'); a.className = main ? 'dl main' : 'dl'; a.href = `${ph.src}&${q}&dl=1`; a.setAttribute('download', ''); a.textContent = t; dls.append(a)
        }
        fig.append(img, dls)
      } else { const w = document.createElement('span'); w.className = 'ph'; w.style.display = 'block'; w.style.aspectRatio = '2 / 3'; w.style.borderRadius = '12px'; fig.append(w) }
      grid.append(fig)
    }
    err($('#paid-err'), s.error === 'rest' && !s.working ? ERR.rest : '')
  }

  // ---------- Leiste unten (Handy): immer der nächste Schritt ----------
  const vis = { form: true, go: false, pay: false }
  const io = new IntersectionObserver(es => es.forEach(e => { vis[e.target.dataset.io] = e.isIntersecting }) || bar(), { threshold: 0.4 })
  $('#form').dataset.io = 'form'; $('#go').dataset.io = 'go'; $('#pay').dataset.io = 'pay'
  ;[$('#form'), $('#go'), $('#pay')].forEach(el => io.observe(el))
  function bar() {
    const b = $('#bar')
    let mode = null
    if (phase === 'form') mode = file ? (vis.go ? null : 'go') : (vis.form ? null : 'pick')
    else if (phase === 'preview') mode = vis.pay ? null : 'pay'
    $('#bar-pick').hidden = mode !== 'pick'
    $('#bar-go').hidden = mode !== 'go'
    $('#bar-pay').hidden = mode !== 'pay'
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
        .then(d => { if (d.key) key = d.key; else err($('#paid-err'), ERR.unpaid); check() })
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
