// HTML der Seiten (Deutsch). Die Startseite enthält alle Zustände; public/app.js schaltet zwischen ihnen um.
// Neu am 26.12.2026 (Inhaber: „nicht verständlich, wo man tippen soll … premium machen“): Upload im ersten Bildschirm,
// keine Attrappen von App-Fenstern mehr, ein Stylesheet (public/site.css), Ablauf in nummerierten Schritten.
import { PLANS, PRICE, STYLES } from './gen.js'

export const SELLER = {
  brand: 'MG Store',
  name: 'Mihailiuc Group SRL',
  address: 'Intrarea Gheorghe Simionescu 19, Ap. B26, 014155 Bukarest, Rumänien',
  boss: 'Mihail Mihailiuc',
  reg: 'J40/3230/2024 (Handelsregister Rumänien, ONRC)',
  vat: 'RO49596845',
  mail: process.env.CONTACT_EMAIL || 'bewerbungsfoto@profbird.com',
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export const BRAND = 'Lichtbild'
const LOGO = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#032F60"/><path d="M13.5 13.5h11.6v4.2h-7.4v7.4h-4.2zM50.5 13.5h-11.6v4.2h7.4v7.4h4.2zM13.5 50.5h11.6v-4.2h-7.4v-7.4h-4.2zM50.5 50.5h-11.6v-4.2h7.4v-7.4h4.2zM23.7 21.3h6.1v15h10.5v6h-16.6z" fill="#fff"/></svg>`
const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>'
const SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/></svg>'

// Garantie (Inhaber, 26.12.2026): wer sich auf keinem Foto wiedererkennt, bekommt das Geld zurück – 7 Tage, solange die Fotos da sind
export const GUARANTEE = 'Geld-zurück-Garantie.'
const GUARANTEE_TX = `Erkennen Sie sich auf keinem Ihrer gekauften Fotos wieder, erstatten wir den vollen Preis. Eine E-Mail an ${SELLER.mail} innerhalb von 7 Tagen nach dem Kauf genügt.`
const perPhoto = p => (p.cents / p.count / 100).toFixed(2).replace('.', ',') + '\u00a0€'
const planLine = p => p.allStyles ? `${p.count} Fotos · je ${p.perStyle} in allen 3 Stilen${p.perStyle > 4 ? ', mehr Outfits und Posen' : ''} · ${perPhoto(p)} pro Foto` : `${p.count} Fotos · 1 Stil nach Wahl · ${perPhoto(p)} pro Foto`

function shell({ title, desc, body, canonical, scripts = '', nav = false, bar = '' }) {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/HankenGrotesk.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{font-family:Hanken;src:url(/fonts/HankenGrotesk.woff2) format("woff2");font-weight:100 900;font-display:swap}</style>
<link rel="stylesheet" href="/site.css?v=4">
<meta name="theme-color" content="#f6f3ee">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1791541971917337');fbq('track','PageView');</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-PLMT4M1HZC"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-PLMT4M1HZC',{allow_google_signals:false,allow_ad_personalization_signals:false});</script>
</head>
<body>
<header class="top" id="top"><div class="wrap top-in">
  <a href="/" class="logo" aria-label="${BRAND} – Startseite">${LOGO}${BRAND}</a>
  ${nav ? `<nav class="nav" aria-label="Hauptmenü" data-phase="form"><a href="#beispiele">Beispiele</a><a href="#so-gehts">So geht's</a><a href="#preise">Preise</a><a href="#fragen">Fragen</a></nav>` : ''}
</div></header>
${body}
<footer class="foot"><div class="wrap foot-in">
  <span>${BRAND} – ein Service von ${SELLER.brand} · ${SELLER.name}</span>
  <nav aria-label="Rechtliches"><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a><a href="/agb">AGB</a></nav>
</div></footer>
${bar}
${scripts}
</body>
</html>`
}

const EXAMPLES = [[7, 'Frau, Ende zwanzig'], [2, 'Mann, Ende dreißig'], [3, 'Frau, Mitte vierzig'], [6, 'Mann, Mitte fünfzig'], [5, 'Frau, Anfang dreißig'], [4, 'Mann, Anfang zwanzig'], [1, 'Frau, Mitte zwanzig'], [8, 'Mann, Anfang vierzig']]
const TIPS = [['g1', 'ok', 'Am Fenster'], ['g2', 'ok', 'Helle Wand'], ['g3', 'ok', 'Im Schatten'], ['x1', 'no', 'Keine Sonnenbrille'], ['x2', 'no', 'Kein Gegenlicht'], ['x3', 'no', 'Nur Sie allein']]
const HINTS = Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [k, s.hint]))
const NAMES = Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [k, s.name]))

export function home(origin) {
  const plans = Object.values(PLANS)
  const body = `
<main>
<section class="hero" data-phase="form" aria-labelledby="h1">
  <div class="wrap hero-in">
    <div class="hero-text">
      <h1 id="h1">Bewerbungsfoto aus Ihrem Selfie.</h1>
      <p class="sub">Ein Handyfoto genügt. Sie sehen sich gratis in 3 Stilen – nach etwa einer Minute. Gefällt es Ihnen, wählen Sie ein Paket ab ${PRICE.label}.</p>
    </div>
    <div class="strip" aria-hidden="true">
      <figure><img src="/img/ex/b5.webp" alt="" width="480" height="640"></figure>
      <figure class="mid"><img src="/img/ex/b7.webp" alt="" width="480" height="640"><span class="inset"><img src="/img/ex/s7.webp" alt=""><i>Selfie</i></span></figure>
      <figure><img src="/img/ex/b2.webp" alt="" width="480" height="640"></figure>
    </div>
    <form class="up" id="form" novalidate aria-label="Selfie hochladen">
      <div class="resume" id="resume" hidden><span>Ihre Vorschauen von vorhin sind noch da.</span><a href="#" id="resume-a">Ansehen →</a></div>
      <div id="up-empty">
        <p class="up-step"><b>1</b>Schritt 1 von 3 · Selfie hochladen</p>
        <label class="btn full" for="file" style="margin-top:12px">${CAM}Selfie hochladen</label>
        <ul class="ticks"><li>Gratis-Vorschau in etwa 1 Minute</li><li>Ohne Anmeldung, kein Abo</li><li>Geld-zurück-Garantie</li></ul>
        <div class="tips" style="margin-top:16px">
          <p><b>So gelingt Ihr Selfie:</b> von vorne, bei Tageslicht, nur Sie im Bild.</p>
          <div class="tips-row">${TIPS.map(([f, k, t]) => `<figure class="${k}"><img src="/img/tips/${f}.webp" alt="${k === 'ok' ? 'Gut' : 'Ungeeignet'}: ${t}" loading="lazy" width="300" height="400"><figcaption>${t}</figcaption></figure>`).join('')}</div>
          <details class="more"><summary>Mehr Tipps</summary><ul>
            <li><b>Von vorne, auf Augenhöhe:</b> Handy gerade vors Gesicht halten, nicht von unten.</li>
            <li><b>Helles Tageslicht von vorne:</b> zum Fenster drehen. Kein Gegenlicht, kein Blitz.</li>
            <li><b>Nur Sie im Bild:</b> Gesicht und Schultern ganz sichtbar, keine Sonnenbrille, kein Hut, kein Filter.</li>
            <li><b>Scharf und nah genug:</b> kein Zoom, kein Screenshot.</li>
            <li><b>So wie im Alltag:</b> Brille, Bart und Frisur wie im Vorstellungsgespräch. Die Kleidung ist egal – das Outfit kommt von uns.</li>
          </ul></details>
        </div>
      </div>
      <input type="file" id="file" accept="image/*">
      <div id="up-chosen" hidden>
        <p class="up-step"><b>1</b>Schritt 1 von 3 · Fast geschafft</p>
        <div class="chosen" style="margin-top:12px">
          <img id="thumb" alt="Ihr ausgewähltes Selfie">
          <div><h3>Ihr Selfie ist da.</h3><p class="qc" id="qc" hidden></p><label for="file" class="link">Anderes Foto wählen</label></div>
        </div>
        <div class="extra-row" style="margin-top:16px"><label for="extra" class="link" id="extra-t">+ 1–2 weitere Selfies (optional)</label><div class="th" id="extra-th"></div></div>
        <input type="file" id="extra" accept="image/*" multiple>
        <p class="extra-hint" style="margin-top:6px">Für mehr Ähnlichkeit: z. B. eins leicht von links, eins leicht von rechts.</p>
        <p class="err" id="form-err" role="alert" hidden></p>
        <button class="btn full" type="submit" id="go" style="margin-top:6px">3 Vorschauen gratis erstellen</button>
      </div>
      <p class="under">Ohne Anmeldung · Vorschau gratis · ab ${PRICE.label} einmalig, kein Abo</p>
        <p class="small mute" style="margin:8px 0 0;text-align:center">Mit dem Klick stimmen Sie zu, dass Ihr Selfie zur Erstellung der Fotos verarbeitet wird (<a href="/datenschutz" target="_blank">Datenschutz</a>). Gelöscht nach 7 Tagen.</p>
    </form>
  </div>
</section>

<section class="sec" id="beispiele" data-phase="form" aria-labelledby="ex-h">
  <div class="wrap">
    <div class="sec-head"><h2 id="ex-h">Vom Selfie zum Bewerbungsfoto.</h2><p>Unten links das Handyfoto, groß das Ergebnis. Gesicht, Haare und Alter bleiben erkennbar – Licht, Kleidung und Hintergrund sind neu.</p></div>
    <div class="ex">${EXAMPLES.map(([n, who]) => `
      <figure><img src="/img/ex/b${n}.webp" alt="Bewerbungsfoto: ${who}" loading="lazy" width="480" height="640"><span class="inset"><img src="/img/ex/s${n}.webp" alt="Selfie: ${who}" loading="lazy"><i>Selfie</i></span></figure>`).join('')}
    </div>
    <p class="note"><span class="swipe">Wischen für mehr →</span> Beispiele: Selfie und Ergebnis zeigen KI-generierte Personen, keine echten Kunden.</p>
  </div>
</section>

<section class="sec" id="so-gehts" data-phase="form" aria-labelledby="how-h">
  <div class="wrap">
    <div class="sec-head"><h2 id="how-h">So geht's.</h2></div>
    <ol class="how">
      <li><div class="pics"><img src="/img/anna-selfie-s.webp" alt="" loading="lazy"></div><div><span class="n">1</span><h3>Selfie hochladen</h3><p>Ein normales Handyfoto reicht. Kein Studio, kein Termin.</p></div></li>
      <li><div class="pics"><img src="/img/anna-hell-s.webp" alt="" loading="lazy"><img src="/img/anna-buero-s.webp" alt="" loading="lazy"><img src="/img/anna-dunkel-s.webp" alt="" loading="lazy"></div><div><span class="n">2</span><h3>Sich gratis in 3 Stilen sehen</h3><p>${Object.values(NAMES).join(', ')} – nach etwa einer Minute, mit Wasserzeichen.</p></div></li>
      <li><div class="pics"><img src="/img/anna-v2-s.webp" alt="" loading="lazy"><img src="/img/anna-v3-s.webp" alt="" loading="lazy"></div><div><span class="n">3</span><h3>Paket wählen, Fotos herunterladen</h3><p>Jedes Foto als Original (1024 × 1536 px), im Lebenslauf-Format 35 × 45 mm und quadratisch für LinkedIn und Xing.</p></div></li>
    </ol>
  </div>
</section>

<section class="sec" id="preise" data-phase="form" aria-labelledby="price-h">
  <div class="wrap" style="max-width:720px">
    <div class="sec-head"><h2 id="price-h">Einmal zahlen. Kein Abo.</h2><p>Sie sehen sich erst kostenlos in allen 3 Stilen und wählen dann. Alle Preise inkl. MwSt. Im Fotostudio kostet ein Bewerbungsfoto meist 50 bis 150 € (Quelle: StepStone) – plus Termin und Anfahrt.</p></div>
    <div class="prices">${plans.map(p => `<div class="prow${p.top ? ' top' : ''}"><b>${p.name}${p.top ? '<span class="tag">Empfohlen</span>' : ''}</b><span class="pr">${p.label}</span><span class="d">${planLine(p)}</span></div>`).join('')}</div>
    <p class="guar">${SHIELD}<span><b>${GUARANTEE}</b> ${GUARANTEE_TX}</span></p>
    <div class="after-prices"><label class="btn" for="file">${CAM}Selfie hochladen</label><span class="small mute">Jedes Foto in 3 Formaten · Karte, Apple Pay oder Google Pay über Stripe</span></div>
  </div>
</section>

<section class="sec faq" id="fragen" data-phase="form" aria-labelledby="faq-h">
  <div class="wrap" style="max-width:720px">
    <div class="sec-head"><h2 id="faq-h">Häufige Fragen</h2></div>
    <details><summary>Sehe ich auf dem Foto noch aus wie ich?</summary><p>Darauf kommt es an. Die KI ändert Licht, Kleidung, Haltung und Hintergrund; Ihr Gesicht soll erkennbar Ihres bleiben. Ob das gelingt, sehen Sie vor dem Kauf in 3 kostenlosen Vorschauen. Mit 1–2 zusätzlichen Selfies werden die Fotos meist noch ähnlicher.</p></details>
    <details><summary>Und wenn ich mich nicht wiedererkenne?</summary><p>Erkennen Sie sich auf keinem Ihrer gekauften Fotos wieder, erstatten wir den vollen Preis. Schreiben Sie uns innerhalb von 7 Tagen nach dem Kauf an ${SELLER.mail}.</p></details>
    <details><summary>Wie lange dauert es?</summary><p>Die 3 Vorschauen sind nach etwa einer Minute da. Nach der Zahlung sind die Fotos Ihres Pakets in wenigen Minuten fertig – direkt auf der Seite zum Download.</p></details>
    <details><summary>Was bekomme ich genau?</summary><p>Je nach Paket 4, 12 oder 24 Fotos ohne Wasserzeichen, jedes in 3 Formaten: Original (2:3, 1024 × 1536 Pixel), Lebenslauf 35 × 45 mm und quadratisch für LinkedIn und Xing. Alle auf einmal als ZIP.</p></details>
    <details><summary>Wie komme ich später an meine Fotos?</summary><p>Über den Link der Download-Seite – speichern Sie ihn als Lesezeichen. Die Fotos sind 7 Tage nach dem Hochladen verfügbar, danach werden sie gelöscht.</p></details>
    <details><summary>Wann wähle ich den Stil?</summary><p>Nach dem Hochladen sehen Sie sich in allen 3 Stilen. Dann tippen Sie auf Ihren Favoriten. Komplett und Pro enthalten ohnehin alle 3 Stile.</p></details>
    <details><summary>Welches Paket passt zu mir?</summary><p>Basis (${PLANS.basis.label}): ${PLANS.basis.count} Fotos in einem Stil – genug für eine Bewerbung. Komplett (${PLANS.komplett.label}): ${PLANS.komplett.count} Fotos in allen 3 Stilen, für Bewerbung, LinkedIn und Xing. Pro (${PLANS.pro.label}): ${PLANS.pro.count} Fotos mit noch mehr Outfits und Posen.</p></details>
    <details><summary>Was passiert mit meinem Selfie?</summary><p>Es wird nur verwendet, um Ihre Fotos zu erstellen – über unseren Hoster Railway und OpenAI (beide USA). Wir veröffentlichen nichts, nutzen Ihr Foto nicht zum Training von KI-Modellen und löschen Selfie und Fotos 7 Tage nach dem Hochladen automatisch.</p></details>
    <details><summary>Darf ich ein KI-Foto für die Bewerbung verwenden?</summary><p>Ja. Entscheidend ist, dass das Foto Sie so zeigt, wie Sie im Vorstellungsgespräch aussehen – wählen Sie eines, auf dem Sie sich klar wiedererkennen. Die Fotos sind KI-generiert. Übrigens: Ein Bewerbungsfoto ist in Deutschland keine Pflicht.</p></details>
  </div>
</section>

<section class="flow" data-phase="preview" hidden aria-labelledby="prev-h">
  <div class="wrap flow-in">
    <div class="flow-main">
      <div class="steps" aria-label="Fortschritt"><span class="done"><b>1</b>Selfie</span><span class="on" id="st2"><b>2</b>Vorschau</span><span id="st3"><b>3</b>Paket</span></div>
      <div class="flow-head"><h1 id="prev-h" style="font-size:clamp(28px,5vw,44px)">Ihre Vorschauen entstehen gerade.</h1><p id="prev-p" hidden>Unten links Ihr Selfie, groß die Vorschau. Tippen Sie rechts auf einen Stil.</p></div>
      <ol class="wait-steps" id="wait-steps"><li>Ihr Selfie ist angekommen. Wir erstellen 3 Vorschauen: ${Object.values(NAMES).join(', ')}.</li><li>Das dauert etwa eine Minute. Bitte lassen Sie diese Seite offen.</li><li>Danach sehen Sie sich an und entscheiden. Bis dahin zahlen Sie nichts.</li></ol>
      <div class="pick-area">
      <div class="big"><img id="big" alt="" hidden><span class="ph" id="bigph" style="display:block"></span><span class="lbl" id="biglbl"></span><span class="inset" id="me" hidden><img id="me-img" alt="Ihr Selfie"><i>Ihr Selfie</i></span></div>
      <div class="thumbs" id="thumbs" role="radiogroup" aria-label="Stil ansehen">${Object.entries(NAMES).map(([k, n]) => `<button type="button" class="thumb" data-st="${k}" data-hint="${esc(HINTS[k])}" role="radio" aria-checked="false" disabled><span class="ph" style="display:block"></span><span>${n}</span></button>`).join('')}</div>
      </div>
      <p class="wm" id="wm" hidden><span id="hint"></span> · Das Wasserzeichen entfällt nach dem Kauf.</p>
      <div class="prog" id="prog"><span id="prog-t">Etwa eine Minute – bitte lassen Sie diese Seite offen.</span><i style="--p:8%"></i></div>
      <p class="retry" id="retry" hidden>Nicht ganz getroffen? <button type="button" class="link" id="retry-b">Mit 1–2 weiteren Selfies neu versuchen</button> – das macht die Fotos meist ähnlicher.</p>
    </div>
    <div class="flow-side">
      <div class="pkgs" id="pkgs">
        <p class="up-step" style="margin-bottom:6px"><b>3</b>Schritt 3 von 3</p>
        <h2>Paket wählen</h2>
        <div class="prices" id="plans">${plans.map(p => `<label class="pkg${p.top ? ' on' : ''}"><input type="radio" name="plan" value="${p.id}"${p.top ? ' checked' : ''}><b>${p.name}${p.top ? '<span class="tag">Empfohlen</span>' : ''}</b><span class="pr">${p.label}</span><span class="d" data-d="${p.id}">${planLine(p)}</span></label>`).join('')}</div>
        <p class="styles-note">Komplett und Pro enthalten alle 3 Stile. Bei Basis bekommen Sie 4 Fotos im Stil, den Sie oben antippen.</p>
        <div class="sample"><p><b>So sieht ein Paket aus</b> (Beispiel, je Stil verschiedene Outfits und Posen):</p><div class="sample-row">${['anna-hell', 'anna-v2', 'anna-v3', 'anna-v4', 'anna-buero', 'anna-dunkel'].map(f => `<img src="/img/${f}-s.webp" alt="" loading="lazy">`).join('')}</div><p class="small mute">Jedes Foto in 3 Formaten: Original (2:3, 1024 × 1536 px), Lebenslauf 35 × 45 mm, quadratisch für LinkedIn und Xing.</p></div>
        <div class="pay-box">
          <p class="guar box">${SHIELD}<span><b>${GUARANTEE}</b> ${GUARANTEE_TX}</span></p>
          <label class="check" id="wave-l"><input type="checkbox" id="wave"><span>Ich verlange ausdrücklich, dass Sie sofort nach der Zahlung – vor Ablauf der Widerrufsfrist – mit der Erstellung meiner Fotos beginnen. Mir ist bekannt, dass ich damit mein Widerrufsrecht verliere. Es gelten die <a href="/agb" target="_blank">AGB</a>.</span></label>
          <p class="err" id="pay-err" role="alert" hidden></p>
          <button class="btn full" id="pay" type="button" disabled>Weiter zur Zahlung · ${PLANS.komplett.label}</button>
          <p class="under">Einmalig, kein Abo · inkl. MwSt. · Karte, Apple Pay, Google Pay über Stripe. Nach der Zahlung kommen Sie automatisch hierher zurück – Ihre Fotos sind in wenigen Minuten fertig.</p>
        </div>
      </div>
      <p class="restart"><button class="link" id="again" type="button">Mit einem anderen Selfie neu beginnen</button></p>
    </div>
  </div>
</section>

<section class="flow" data-phase="paid" hidden aria-live="polite">
  <div class="wrap">
    <div class="steps"><span class="done"><b>1</b>Selfie</span><span class="done"><b>2</b>Vorschau</span><span class="done"><b>3</b>Paket</span></div>
    <div class="flow-head"><h1 id="done-h" style="font-size:clamp(30px,5vw,44px)">Danke! Ihre Fotos werden erstellt …</h1><p id="done-lead">Das dauert nur wenige Minuten. Bitte lassen Sie diese Seite offen.</p></div>
    <div class="save" id="save"><b>Wichtig: Speichern Sie diese Seite als Lesezeichen</b> – nur über diesen Link kommen Sie wieder an Ihre Fotos. <span id="until"></span></div>
    <p id="zipp" hidden style="margin:0 0 18px"><a class="btn" id="zip" href="#">Alle Fotos herunterladen (ZIP)</a></p>
    <p class="small mute" style="margin:-6px 0 16px">Tipp: Für den Lebenslauf das Format 35 × 45, für LinkedIn und Xing das Quadrat. Auf dem iPhone finden Sie Downloads in der Dateien-App.</p>
    <p class="err" id="paid-err" role="alert" hidden></p>
    <div class="grid" id="grid"></div>
  </div>
</section>

<section class="flow" data-phase="gone" hidden>
  <div class="wrap" style="max-width:640px">
    <h1 style="font-size:34px">Diese Fotos sind nicht mehr verfügbar.</h1>
    <p class="mute" style="margin:10px 0 22px">Selfies und Fotos werden nach 7 Tagen gelöscht.</p>
    <a class="btn" href="/">Neues Selfie hochladen</a>
  </div>
</section>
</main>`
  const bar = `<div class="bar" id="bar" aria-hidden="true"><div class="bar-in">
  <label class="btn full" for="file" id="bar-pick">${CAM}Selfie hochladen</label>
  <button class="btn full" type="button" id="bar-wait" disabled hidden>Vorschauen werden erstellt …</button>
  <button class="btn full" type="submit" form="form" id="bar-go" hidden>3 Vorschauen gratis erstellen</button>
  <div id="bar-pay" hidden><div class="bar-sum"><img id="bar-img" alt=""><span><b id="bar-plan">Komplett</b> · <span id="bar-desc">12 Fotos</span></span></div><button class="btn full" type="button" id="bar-btn" style="margin-top:6px">Paket wählen ↓</button></div>
</div></div>`
  return shell({
    title: `Bewerbungsfoto aus dem Selfie – ${PRICE.count} Fotos ab ${PRICE.label} | ${BRAND}`,
    desc: `Laden Sie ein Selfie hoch und erhalten Sie in wenigen Minuten professionelle Bewerbungsfotos mit Studiolicht und Business-Kleidung. 3 kostenlose Vorschauen, dann ${PRICE.count} Fotos ab ${PRICE.label}.`,
    canonical: `${origin}/`,
    nav: true,
    bar,
    body,
    scripts: '<script src="/app.js?v=22" defer></script>',
  })
}

const DOCS = {
  impressum: ['Impressum', () => `
    <p>Angaben gemäß § 5 DDG</p>
    <p><b>${SELLER.brand}</b> – ein Angebot der ${SELLER.name}<br>${SELLER.address}</p>
    <p>Vertreten durch den Geschäftsführer: ${SELLER.boss}</p>
    <p>Handelsregister: ${SELLER.reg}<br>Umsatzsteuer-Identifikationsnummer: ${SELLER.vat}</p>
    <p>E-Mail: <a href="mailto:${SELLER.mail}">${SELLER.mail}</a></p>
    <h2>Verbraucherstreitbeilegung</h2>
    <p>Wir sind nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>`],
  datenschutz: ['Datenschutzerklärung', () => `
    <h2>1. Verantwortlicher</h2>
    <p>${SELLER.name}, ${SELLER.address}. E-Mail: <a href="mailto:${SELLER.mail}">${SELLER.mail}</a></p>
    <h2>2. Welche Daten wir verarbeiten</h2>
    <ul>
      <li><b>Ihr Selfie und die daraus erstellten Fotos</b> – um Ihre Bewerbungsfotos zu erstellen und Ihnen zum Download bereitzustellen (Art. 6 Abs. 1 lit. b DSGVO).</li>
      <li><b>Eine verkürzte, nicht umkehrbare Kennung Ihrer IP-Adresse</b> – um Missbrauch der kostenlosen Vorschau zu begrenzen (Art. 6 Abs. 1 lit. f DSGVO).</li>
      <li><b>Nutzungsstatistik</b> – wir zählen ohne Cookies, wie oft die Seite aufgerufen, ein Selfie hochgeladen und eine Zahlung begonnen wird (nur Zahlen pro Tag, keine Personen).</li>
      <li><b>Google Analytics 4</b> (Google Ireland Ltd.) – Reichweitenmessung mit Cookies; IP-Adressen werden von Google gekürzt, Google-Signale und Werbepersonalisierung sind deaktiviert (Art. 6 Abs. 1 lit. f DSGVO).</li>
      <li><b>Meta-Pixel</b> (Meta Platforms Ireland Ltd.) – misst, ob Besucher aus unserer Werbung auf Instagram eine Vorschau erstellen oder kaufen (Art. 6 Abs. 1 lit. f DSGVO).</li>
      <li><b>Zahlungsdaten</b> – die Zahlung wickelt Stripe ab (Stripe Payments Europe Ltd., Irland). Ihre Kartendaten sehen wir nicht; wir erhalten nur den Zahlungsstatus und Ihre E-Mail-Adresse.</li>
    </ul>
    <p>Wir verwenden Ihr Foto nicht zur Identifizierung, veröffentlichen es nicht und nutzen es nicht zum Training von KI-Modellen.</p>
    <h2>3. Empfänger</h2>
    <ul>
      <li><b>Railway Corporation</b> (USA) – Hosting dieser Website und Speicherung Ihres Selfies und Ihrer Fotos bis zur Löschung.</li>
      <li><b>OpenAI</b> (USA) – erstellt aus Ihrem Selfie die Fotos. Über die API übermittelte Daten werden nach Anbieterangaben nicht zum Training verwendet.</li>
      <li><b>Stripe</b> – Zahlungsabwicklung.</li>
      <li><b>Google</b> und <b>Meta</b> – Reichweiten- und Werbemessung (siehe oben).</li>
    </ul>
    <p>Bei Übermittlungen in die USA stützen wir uns auf den EU-US Data Privacy Framework bzw. auf Standardvertragsklauseln der EU-Kommission.</p>
    <h2>4. Speicherdauer</h2>
    <p>Selfie und Fotos löschen wir automatisch 7 Tage nach dem Hochladen. Rechnungs- und Zahlungsdaten bewahren wir so lange auf, wie es steuerrechtlich vorgeschrieben ist.</p>
    <h2>5. Ihre Rechte</h2>
    <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Schreiben Sie uns dazu an ${SELLER.mail}. Sie können sich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren, z. B. bei der Behörde Ihres Wohnorts oder der rumänischen Behörde ANSPDCP.</p>`],
  agb: ['Allgemeine Geschäftsbedingungen', () => `
    <h2>1. Geltungsbereich</h2>
    <p>Diese AGB gelten für alle Bestellungen über diese Website zwischen Ihnen und der ${SELLER.name} („wir“).</p>
    <h2>2. Leistung</h2>
    <p>Aus einem von Ihnen hochgeladenen Selfie erstellen wir mit Hilfe künstlicher Intelligenz Porträtfotos. Vor dem Kauf erhalten Sie drei kostenlose Vorschauen mit Wasserzeichen, eine pro Stil. Nach der Zahlung erstellen wir die Fotos des gewählten Pakets in hoher Auflösung ohne Wasserzeichen zum Download: Basis – ${PLANS.basis.count} Fotos in einem Stil Ihrer Wahl; Komplett – ${PLANS.komplett.count} Fotos, je ${PLANS.komplett.perStyle} in allen drei Stilen; Pro – ${PLANS.pro.count} Fotos, je ${PLANS.pro.perStyle} in allen drei Stilen. Die Fotos stehen bis 7 Tage nach dem Hochladen des Selfies zum Download bereit. Die Fotos sind KI-generiert. KI-Ergebnisse können variieren; die Vorschauen zeigen Ihnen, wie Ihre Fotos aussehen werden.</p>
    <h2>3. Preis und Zahlung</h2>
    <p>Die Preise betragen inklusive Umsatzsteuer: Basis ${PLANS.basis.label}, Komplett ${PLANS.komplett.label}, Pro ${PLANS.pro.label}. Es handelt sich um eine Einmalzahlung, kein Abonnement. Die Zahlung erfolgt über Stripe.</p>
    <h2>4. Vertragsschluss</h2>
    <p>Mit Klick auf „Weiter zur Zahlung“ gelangen Sie zur Zahlungsseite von Stripe. Mit Klick auf „Bezahlen“ dort und Abschluss der Zahlung geben Sie ein verbindliches Angebot ab, das wir mit der Bereitstellung der Fotos annehmen.</p>
    <h2>5. Widerrufsrecht</h2>
    <p>Verbrauchern steht grundsätzlich ein Widerrufsrecht von 14 Tagen zu. Bei digitalen Inhalten erlischt es, wenn wir mit der Ausführung begonnen haben, nachdem Sie ausdrücklich zugestimmt haben, dass wir vor Ablauf der Widerrufsfrist beginnen, und Sie Ihre Kenntnis davon bestätigt haben, dass Sie dadurch Ihr Widerrufsrecht verlieren (§ 356 Abs. 5 BGB). Diese Zustimmung geben Sie vor der Zahlung ab. Ist ein Foto technisch fehlerhaft, schreiben Sie uns an ${SELLER.mail} – wir finden eine Lösung.</p>
    <h2>5a. Geld-zurück-Garantie</h2>
    <p>Unabhängig vom gesetzlichen Widerrufsrecht gilt: Erkennen Sie sich auf keinem der gekauften Fotos wieder, erstatten wir Ihnen den vollen Kaufpreis. Schreiben Sie uns dazu innerhalb von 7 Tagen nach dem Kauf an ${SELLER.mail}, unter Angabe der Bestellung (Link zu Ihren Fotos oder E-Mail-Adresse der Zahlung). Die Erstattung erfolgt über Stripe auf das ursprüngliche Zahlungsmittel. Ihre gesetzlichen Rechte bleiben unberührt.</p>
    <h2>6. Ihre Pflichten</h2>
    <p>Laden Sie nur Fotos von sich selbst hoch, an denen Sie die Rechte besitzen. Die Fotos dürfen nicht verwendet werden, um sich als eine andere Person auszugeben.</p>
    <h2>7. Nutzungsrechte</h2>
    <p>Sie dürfen die erstellten Fotos privat und beruflich unbegrenzt nutzen, etwa für Bewerbungen, LinkedIn oder Xing.</p>
    <h2>8. Haftung</h2>
    <p>Wir haften unbeschränkt für Vorsatz und grobe Fahrlässigkeit sowie bei Verletzung von Leben, Körper und Gesundheit. Im Übrigen haften wir nur für die Verletzung wesentlicher Vertragspflichten, begrenzt auf den vorhersehbaren Schaden.</p>
    <h2>9. Schlussbestimmungen</h2>
    <p>Es gilt rumänisches Recht. Als Verbraucher behalten Sie den Schutz der zwingenden Vorschriften des Staates, in dem Sie Ihren gewöhnlichen Aufenthalt haben.</p>`],
}

export function legal(doc, origin) {
  const d = DOCS[doc]
  if (!d) return null
  return shell({ title: `${d[0]} – Bewerbungsfoto`, desc: d[0], canonical: `${origin}/${doc}`, body: `<main class="legal"><h1>${d[0]}</h1>${d[1]()}</main>` })
}

/** Statistikseite für den Inhaber (Russisch, nur mit Schlüssel erreichbar) */
export function statsPage(rows, orders) {
  const sum = (list, k) => list.reduce((a, r) => a + (r[k] || 0), 0)
  const pct = (a, b) => b ? `${Math.round(a / b * 100)}%` : '–'
  const eur = c => `${(c / 100).toFixed(2).replace('.', ',')} €`
  const block = (title, list) => {
    const v = k => sum(list, k)
    return `<section class="sc"><h2>${title}</h2><table class="fun">
<tr><td>Зашли на сайт</td><td>${v('visit')}</td><td></td></tr>
<tr><td>Загрузили селфи</td><td>${v('upload')}</td><td>${pct(v('upload'), v('visit'))} от зашедших</td></tr>
<tr><td>Получили превью</td><td>${v('preview_ok')}</td><td>${v('preview_fail') ? `ошибок: ${v('preview_fail')}` : ''}</td></tr>
<tr><td>Нажали «Оплатить»</td><td>${v('pay_click')}</td><td>${pct(v('pay_click'), v('preview_ok'))} от получивших превью</td></tr>
<tr><td>Перешли на страницу оплаты</td><td>${v('checkout')}</td><td>Basis ${v('checkout:basis')} · Komplett ${v('checkout:komplett')} · Pro ${v('checkout:pro')}</td></tr>
<tr><td><b>Оплатили</b></td><td><b>${v('paid')}</b></td><td>${pct(v('paid'), v('checkout'))} от перешедших · <b>${eur(v('revenue'))}</b></td></tr>
</table></section>`
  }
  const d0 = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })
  const last7 = rows.filter(r => r.day > new Date(Date.now() - 7 * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }))
  const daily = rows.map(r => `<tr><td>${r.day}</td><td>${r.visit || 0}</td><td>${r.upload || 0}</td><td>${r.preview_ok || 0}</td><td>${r.pay_click || 0}</td><td>${r.checkout || 0}</td><td>${r.paid || 0}</td><td>${r.revenue ? eur(r.revenue) : ''}</td></tr>`).join('')
  const ord = orders.map(o => `<tr><td>${new Date(o.created).toLocaleString('ru-RU', { timeZone: 'Europe/Bucharest', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td><td>${o.selfies}</td><td>${o.previews}/3${o.error ? ` (${esc(o.error)})` : ''}</td><td>${o.paid ? `✅ ${esc(o.paid.plan)}` : '—'}</td></tr>`).join('')
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Статистика · Lichtbild</title>
<style>body{font:15px/1.45 system-ui,sans-serif;margin:0;padding:20px;background:#f6f3ee;color:#15191e}h1{font-size:22px;margin:0 0 4px}h2{font-size:17px;margin:0 0 8px}.sc{background:#fff;border-radius:14px;padding:14px 16px;margin:14px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}table{border-collapse:collapse;width:100%}td,th{padding:6px 8px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}.fun td:nth-child(2){font-weight:700;font-size:17px;white-space:nowrap}.fun td:nth-child(3){color:#5e625f;font-size:13.5px}.wrap{overflow-x:auto}.mute{color:#5e625f;font-size:13px}</style></head><body>
<h1>Lichtbild · статистика</h1><p class="mute">Время по Германии. «Зашли» — без ботов и без повторных заходов по ссылке на свои превью. Обновите страницу, чтобы увидеть новое.</p>
${block('Сегодня', rows.filter(r => r.day === d0))}
${block('Последние 7 дней', last7)}
${block('Последние 30 дней', rows)}
<section class="sc"><h2>По дням</h2><div class="wrap"><table><tr><th>День</th><th>Зашли</th><th>Селфи</th><th>Превью</th><th>Нажали оплатить</th><th>Stripe</th><th>Оплатили</th><th>Сумма</th></tr>${daily || '<tr><td colspan="8">Пока нет данных</td></tr>'}</table></div></section>
<section class="sc"><h2>Последние заказы (хранятся 7 дней)</h2><div class="wrap"><table><tr><th>Когда</th><th>Селфи</th><th>Превью</th><th>Оплата</th></tr>${ord || '<tr><td colspan="4">Пока нет</td></tr>'}</table></div></section>
</body></html>`
}
