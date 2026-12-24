// Ablauf im Browser: Selfie → Vorschau (Status abfragen) → Stripe → 4 Fotos.
(() => {
  const $ = s => document.querySelector(s)
  const ERR = {
    photo: 'Dieses Bild können wir nicht verwenden. Bitte laden Sie ein JPG- oder PNG-Foto hoch (max. 4 MB).',
    limit: 'Sie haben heute schon mehrere Vorschauen erstellt. Bitte versuchen Sie es morgen wieder.',
    consent: 'Bitte bestätigen Sie die Datenschutzhinweise.',
    preview: 'Die Vorschau konnte nicht erstellt werden. Bitte versuchen Sie es mit einem anderen Selfie.',
    payments: 'Die Zahlung ist gerade nicht verfügbar. Bitte versuchen Sie es in ein paar Minuten erneut.',
    net: 'Keine Verbindung. Bitte prüfen Sie Ihr Internet und versuchen Sie es erneut.',
    nofile: 'Bitte wählen Sie zuerst ein Selfie aus.',
    wave: 'Bitte bestätigen Sie den Hinweis zum Widerrufsrecht.',
    unpaid: 'Wir konnten die Zahlung noch nicht bestätigen. Bitte laden Sie die Seite in einer Minute neu.',
    rest: 'Ein Foto konnte nicht erstellt werden. Laden Sie die Seite neu – wir versuchen es erneut.',
  }
  let file = null, id = null, key = null, timer = null

  const show = phase => {
    document.querySelectorAll('[data-phase]').forEach(el => { el.hidden = el.dataset.phase !== phase })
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

  // Stil-Auswahl hervorheben
  document.querySelectorAll('.bf-style input').forEach(r => r.addEventListener('change', () => {
    document.querySelectorAll('.bf-style').forEach(l => l.classList.toggle('on', l.querySelector('input').checked))
  }))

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
      } else if (s.preview) {
        $('#preview').src = s.preview
        show('preview')
      } else if (s.error) {
        show('form'); err('form', ERR[s.error] || ERR.preview)
      } else {
        show('making')
        timer = setTimeout(check, 3000)
      }
    } catch { timer = setTimeout(check, 5000) }
  }

  function paint(s) {
    const done = s.photos.length >= s.total
    $('#bf-done-h').textContent = done ? 'Ihre Bewerbungsfotos sind fertig.' : 'Danke! Ihre Fotos werden erstellt …'
    $('#done-lead').textContent = done
      ? 'Laden Sie Ihre Fotos jetzt herunter. Sie bleiben 7 Tage unter dieser Adresse verfügbar.'
      : 'Das dauert ein bis zwei Minuten. Bitte lassen Sie diese Seite geöffnet. Die fertigen Fotos erscheinen hier.'
    const grid = $('#grid')
    grid.innerHTML = ''
    for (let i = 0; i < s.total; i++) {
      const src = s.photos[i]
      if (src) {
        const fig = document.createElement('figure')
        fig.className = 'bf-frame'
        const img = document.createElement('img')
        img.src = src
        img.alt = `Bewerbungsfoto ${i + 1}`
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
      fd.append('style', document.querySelector('.bf-style input:checked')?.value || 'hell')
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
    if (!$('#wave').checked) { err('preview', ERR.wave); return }
    const btn = $('#pay')
    const label = btn.textContent
    btn.disabled = true; btn.textContent = 'Einen Moment …'
    err('preview', '')
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, ok: true }) })
      const d = await r.json()
      if (d.url) { location.href = d.url; return }
      err('preview', ERR[d.error] || ERR.payments)
    } catch { err('preview', ERR.net) } finally { btn.disabled = false; btn.textContent = label }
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
