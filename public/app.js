// Ablauf im Browser: Selfie (+ bis zu 2 weitere) → drei Vorschauen (Status abfragen) → Paket wählen → Stripe → Fotos.
(() => {
  const $ = s => document.querySelector(s)
  const ERR = {
    photo: 'Dieses Bild können wir nicht verwenden. Bitte laden Sie ein JPG- oder PNG-Foto hoch (max. 4 MB).',
    limit: 'Sie haben heute schon mehrere Vorschauen erstellt. Bitte versuchen Sie es morgen wieder.',
    consent: 'Bitte bestätigen Sie die Datenschutzhinweise.',
    preview: 'Die Vorschau konnte nicht erstellt werden. Bitte versuchen Sie es mit einem anderen Selfie.',
    style: 'Bitte tippen Sie auf Ihren Lieblingsstil.',
    payments: 'Die Zahlung ist gerade nicht verfügbar. Bitte versuchen Sie es in ein paar Minuten erneut.',
    net: 'Keine Verbindung. Bitte prüfen Sie Ihr Internet und versuchen Sie es erneut.',
    nofile: 'Bitte wählen Sie zuerst ein Selfie aus.',
    wave: 'Bitte bestätigen Sie den Hinweis zum Widerrufsrecht.',
    unpaid: 'Wir konnten die Zahlung noch nicht bestätigen. Bitte laden Sie die Seite in einer Minute neu.',
    rest: 'Ein Foto konnte nicht erstellt werden. Laden Sie die Seite neu – wir versuchen es erneut.',
  }
  const NAMES = { hell: 'Klassisch hell', buero: 'Modernes Büro', dunkel: 'Elegant dunkel' }
  const PLANS = { basis: '9,99 €', komplett: '14,99 €', pro: '19,99 €' }
  let file = null, extra = [], id = null, key = null, timer = null, phase = null, fav = null

  const show = next => {
    if (next === phase) return
    phase = next
    document.querySelectorAll('[data-phase]').forEach(el => { el.hidden = el.dataset.phase !== next })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const err = (phase, msg) => {
    const el = document.querySelector(`[data-phase="${phase}"] .bf-err`)
    if (!el) return
    el.textContent = msg || ''
    el.hidden = !msg
  }

  // Vorher/Nachher-Regler: Ziehen, Tippen, Pfeiltasten; einmal kurz zeigen, dass er sich bewegt
  const cmp = document.getElementById('compare')
  if (cmp) {
    const range = cmp.querySelector('.px-range')
    const set = v => { cmp.style.setProperty('--pos', `${v}%`); range.value = v }
    range.addEventListener('input', () => set(range.value))
    const fromX = x => { const r = cmp.getBoundingClientRect(); set(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100))) }
    cmp.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') fromX(e.clientX) })
    cmp.addEventListener('pointerdown', e => fromX(e.clientX))
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let t0 = null, touched = false
      cmp.addEventListener('pointerenter', () => { touched = true }, { once: true })
      const keys = [[0, 50], [700, 18], [1500, 82], [2200, 50]]
      const step = ts => {
        if (touched) return
        t0 ??= ts
        const t = ts - t0
        const i = keys.findIndex(k => k[0] > t)
        if (i === -1) { set(50); return }
        const [a, va] = keys[i - 1], [b, vb] = keys[i]
        const p = (t - a) / (b - a), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2
        set(va + (vb - va) * e)
        requestAnimationFrame(step)
      }
      setTimeout(() => requestAnimationFrame(step), 600)
    }
  }

  // weitere Selfies (optional, höchstens 2)
  $('#extra').addEventListener('change', e => {
    extra = [...(e.target.files || [])].slice(0, 2)
    const th = $('#extra-th')
    th.querySelectorAll('img').forEach(i => URL.revokeObjectURL(i.src))
    th.innerHTML = ''
    for (const f of extra) { const i = document.createElement('img'); i.src = URL.createObjectURL(f); i.alt = 'Weiteres Selfie'; th.append(i) }
    th.hidden = !extra.length
    $('#extra-t').textContent = extra.length ? `${extra.length} weitere${extra.length > 1 ? '' : 's'} Selfie${extra.length > 1 ? 's' : ''} gewählt – ändern` : 'Weitere Selfies hinzufügen'
  })

  // Paket wählen: Rahmen, Preis im Knopf
  const planOf = () => document.querySelector('#plans input:checked')?.value || 'komplett'
  const syncPlan = () => {
    document.querySelectorAll('#plans .bf-plan').forEach(l => l.classList.toggle('on', l.querySelector('input').checked))
    $('#pay').textContent = `Jetzt für ${PLANS[planOf()]} freischalten`
    document.querySelectorAll('.bf-plan-fav').forEach(el => { el.textContent = fav ? `im Stil „${NAMES[fav]}“` : 'im Stil Ihrer Wahl' })
  }
  document.querySelectorAll('#plans input').forEach(r => r.addEventListener('change', () => { syncPlan(); err('preview', '') }))

  // Selfie wählen
  $('#file').addEventListener('change', e => {
    file = e.target.files?.[0] ?? null
    err('form', '')
    const t = $('#thumb')
    if (t.src) URL.revokeObjectURL(t.src)
    t.hidden = !file
    $('.bf-drop-change').hidden = !file
    $('#drop').classList.toggle('has', Boolean(file))
    if (file) t.src = URL.createObjectURL(file)
  })

  // verkleinert das Selfie im Browser (max. 1536 px), damit der Upload auch mobil schnell geht
  async function shrink(f) {
    try {
      const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' })
      const s = Math.min(1, 1536 / Math.max(bmp.width, bmp.height))
      const c = document.createElement('canvas')
      c.width = Math.round(bmp.width * s)
      c.height = Math.round(bmp.height * s)
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
      return await new Promise(r => c.toBlob(b => r(b || f), 'image/jpeg', 0.9))
    } catch { return f }
  }

  async function check() {
    clearTimeout(timer)
    try {
      const r = await fetch(`/api/status?id=${id}${key ? `&k=${key}` : ''}`, { cache: 'no-store' })
      if (r.status === 404) { show('gone'); return }
      const s = await r.json()
      if (s.paid) {
        show('paid'); paint(s)
        if (s.photos.length < s.total && s.working) timer = setTimeout(check, 4000)
      } else if (s.previews?.length) {
        show('preview'); previews(s)
        if (s.working) timer = setTimeout(check, 3000)
      } else if (s.error) {
        show('form'); err('form', ERR[s.error] || ERR.preview)
      } else {
        show('making')
        timer = setTimeout(check, 3000)
      }
    } catch { timer = setTimeout(check, 5000) }
  }

  // drei Vorschauen: fertige als Bild, laufende als Platzhalter; Antippen wählt den Lieblingsstil
  function previews(s) {
    const have = Object.fromEntries(s.previews.map(p => [p.style, p.src]))
    if (!fav || !have[fav]) fav = s.previews[0].style
    const box = $('#prevs')
    for (const st of Object.keys(NAMES)) {
      let fig = box.querySelector(`[data-st="${st}"]`)
      if (!fig) {
        fig = document.createElement('label')
        fig.className = 'bf-prev'
        fig.dataset.st = st
        fig.innerHTML = `<input type="radio" name="fav" value="${st}"><span class="ph"></span><span class="cap"><span>${NAMES[st]}</span><span class="fav">Favorit</span></span>`
        fig.querySelector('input').addEventListener('change', () => { fav = st; mark(); err('preview', '') })
        box.append(fig)
      }
      const ph = fig.querySelector('.ph')
      if (have[st] && ph) {
        const img = document.createElement('img')
        img.src = have[st]
        img.alt = `Vorschau ${NAMES[st]} mit Wasserzeichen`
        ph.replaceWith(img)
      }
      const input = fig.querySelector('input')
      input.disabled = !have[st]
      fig.classList.toggle('fail', !have[st] && !s.working)
      if (!have[st] && !s.working && ph) ph.style.animation = 'none'
    }
    $('#prev-note').hidden = !(s.working && s.previews.length < 3)
    mark()
  }
  const mark = () => {
    document.querySelectorAll('.bf-prev').forEach(f => {
      const on = f.dataset.st === fav
      f.classList.toggle('on', on)
      f.querySelector('input').checked = on
    })
    syncPlan()
  }

  function paint(s) {
    const done = s.photos.length >= s.total
    $('#bf-done-h').textContent = done ? 'Ihre Bewerbungsfotos sind fertig.' : 'Danke! Ihre Fotos werden erstellt …'
    $('#done-lead').textContent = done
      ? 'Laden Sie Ihre Fotos jetzt herunter. Sie bleiben 7 Tage unter dieser Adresse verfügbar.'
      : 'Das dauert ein bis zwei Minuten. Bitte lassen Sie diese Seite geöffnet. Die fertigen Fotos erscheinen hier.'
    const grid = $('#grid')
    grid.innerHTML = ''
    let last = null
    const multi = new Set(s.photos.map(p => p.style)).size > 1 || s.plan !== 'basis'
    for (let i = 0; i < s.total; i++) {
      const ph = s.photos[i]
      const src = ph?.src
      if (ph && multi && ph.style !== last) {
        last = ph.style
        const h = document.createElement('h2')
        h.className = 'bf-grp'
        h.textContent = ph.name
        grid.append(h)
      }
      if (src) {
        const fig = document.createElement('figure')
        fig.className = 'bf-frame'
        const img = document.createElement('img')
        img.src = src
        img.alt = `Bewerbungsfoto ${i + 1} (${ph.name})`
        img.loading = 'lazy'
        const links = document.createElement('div')
        links.className = 'bf-dls'
        for (const [q, t] of [['fmt=jpg', 'Original 2:3'], ['crop=cv', 'Lebenslauf'], ['crop=sq', 'Quadratisch']]) {
          const a = document.createElement('a')
          a.className = 'bf-dl'
          a.href = `${src}&${q}&dl=1`
          a.setAttribute('download', '')
          a.textContent = t
          links.append(a)
        }
        fig.append(img, links)
        grid.append(fig)
      } else {
        const d = document.createElement('div')
        d.className = 'bf-frame bf-frame-wait'
        d.append(document.createElement('span'))
        grid.append(d)
      }
    }
    err('paid', s.error === 'rest' && !s.working ? ERR.rest : '')
  }

  $('#form').addEventListener('submit', async e => {
    e.preventDefault()
    if (!file) { err('form', ERR.nofile); return }
    if (!$('#ok').checked) { err('form', ERR.consent); return }
    const btn = $('#form .bf-btn')
    btn.disabled = true; btn.textContent = 'Wird hochgeladen …'
    err('form', '')
    try {
      const fd = new FormData()
      fd.append('photo', await shrink(file), 'selfie.jpg')
      for (const [i, f] of extra.entries()) fd.append('extra', await shrink(f), `selfie${i + 2}.jpg`)
      fd.append('ok', '1')
      const r = await fetch('/api/start', { method: 'POST', body: fd })
      const d = await r.json()
      if (!d.id) { err('form', ERR[d.error] || ERR.preview); return }
      id = d.id
      history.replaceState(null, '', `/?id=${id}`)
      show('making')
      check()
    } catch { err('form', ERR.net) } finally { btn.disabled = false; btn.textContent = 'Kostenlose Vorschau erstellen' }
  })

  $('#pay').addEventListener('click', async () => {
    if (planOf() === 'basis' && !fav) { err('preview', ERR.style); return }
    if (!$('#wave').checked) { err('preview', ERR.wave); return }
    const btn = $('#pay')
    const label = btn.textContent
    btn.disabled = true; btn.textContent = 'Einen Moment …'
    err('preview', '')
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, ok: true, plan: planOf(), style: fav }) })
      const d = await r.json()
      if (d.url) { location.href = d.url; return }
      err('preview', ERR[d.error] || ERR.payments)
    } catch { err('preview', ERR.net) } finally { btn.disabled = false; btn.textContent = label; syncPlan() }
  })

  $('#again').addEventListener('click', () => { location.href = '/' })

  // Rückkehr von Stripe (?s=) oder ein gespeicherter Link
  const q = new URLSearchParams(location.search)
  const qid = q.get('id')
  if (qid && /^[a-f0-9]{24}$/.test(qid)) {
    id = qid
    const s = q.get('s')
    if (s) {
      show('paid')
      fetch('/api/claim', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, s }) })
        .then(r => r.json())
        .then(d => { if (d.key) key = d.key; else err('paid', ERR.unpaid); check() })
        .catch(() => check())
    } else check()
  }
})()

// Fenster „Ihre Fotos werden erstellt“: Animation startet, wenn es sichtbar wird
;(() => {
  const els = document.querySelectorAll('[data-anim]')
  if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('go'))
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('go'); io.unobserve(e.target) } }), { threshold: 0.45 })
  els.forEach(e => io.observe(e))
})()

// Vergleich: Stil wechseln
;(() => {
  const box = document.querySelector('.cmpw')
  if (!box) return
  const after = box.querySelector('#cmpRes')
  box.querySelectorAll('.sty button').forEach(b => b.addEventListener('click', () => {
    box.querySelectorAll('.sty button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b) })
    after.style.opacity = '0.15'
    const sel = box.querySelector('#cmpSel'), img = new Image(), img2 = new Image()
    let n = 0
    const done = () => { if (++n < 2) return; after.src = b.dataset.img; if (sel && b.dataset.sel) sel.src = b.dataset.sel; after.style.opacity = '' }
    img.onload = img2.onload = done
    img.src = b.dataset.img; img2.src = b.dataset.sel || b.dataset.img
  }))
})()

// Beispiele: Antippen tauscht Selfie und Bewerbungsfoto
;(() => {
  document.querySelectorAll('.lb-ex figure').forEach(f => {
    const swap = () => {
      const big = f.querySelector(':scope > img'), small = f.querySelector('.sf img'), tag = f.querySelector('.sf i')
      const [bs, ba] = [big.src, big.alt]
      big.src = small.src; big.alt = small.alt; small.src = bs; small.alt = ba
      tag.textContent = f.classList.toggle('flip') ? 'Ergebnis' : 'Selfie'
    }
    f.addEventListener('click', swap)
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); swap() } })
  })
})()
