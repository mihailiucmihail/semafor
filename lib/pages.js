// HTML der Seiten (Deutsch). Die Startseite enthält alle Zustände; public/app.js schaltet zwischen ihnen um.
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
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#0b7a8c"/><circle cx="16" cy="13" r="5" fill="#fff"/><path d="M6.5 27c1.4-5.2 5.1-8 9.5-8s8.1 2.8 9.5 8z" fill="#fff"/><path d="M23.5 5.5l3 3M26.5 5.5l-3 3" stroke="#bfe6ea" stroke-width="1.6" stroke-linecap="round"/></svg>`
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

function shell({ title, desc, body, canonical, scripts = '', nav = false }) {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/HankenGrotesk.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{font-family:Hanken;src:url(/fonts/HankenGrotesk.woff2) format("woff2");font-weight:100 900;font-display:swap}</style>
<link rel="stylesheet" href="/foto.css?v=6">
<link rel="stylesheet" href="/lb.css?v=9">
<meta name="theme-color" content="#ffffff">
<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1791541971917337');fbq('track','PageView');</script>
</head>
<body class="bf" style="--bf-sans:Hanken;margin:0">
<header class="lb-top"><div class="lb-top-in">
  <a href="/" class="lb-logo" aria-label="${BRAND} – Startseite">${LOGO}${BRAND}</a>
  ${nav ? `<nav class="lb-nav" aria-label="Hauptmenü"><a href="#beispiele">Beispiele</a><a href="#ablauf">So funktioniert's</a><a href="#preis">Preis</a><a href="#faq">Fragen</a></nav>` : ''}
  <a class="lb-btn" href="/#start">Jetzt starten ${ARROW}</a>
</div></header>
${body}
<footer class="bf-foot">
  <span>${BRAND} – ein Service von ${SELLER.brand} · ${SELLER.name}</span>
  <nav aria-label="Rechtliches"><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a><a href="/agb">AGB</a></nav>
</footer>
${scripts}
</body>
</html>`
}

const EXAMPLES = [[1, 'Frau, Mitte zwanzig'], [2, 'Mann, Ende dreißig'], [3, 'Frau, Mitte vierzig'], [4, 'Mann, Anfang zwanzig'], [5, 'Frau, Anfang dreißig'], [6, 'Mann, Mitte fünfzig'], [7, 'Frau, Ende zwanzig'], [8, 'Mann, Anfang vierzig']].slice(0, Number(process.env.EXAMPLE_COUNT || 8))
const COMPARE = [
  ['Kosten', '50–150 € pro Termin', `ab ${PRICE.label} einmalig für ${PRICE.count} Fotos`],
  ['Zeit', 'Termin finden, hinfahren, warten', 'Vorschau in etwa einer Minute'],
  ['Ort', 'Im Studio, zu dessen Öffnungszeiten', 'Zu Hause, mit dem Handy'],
  ['Auswahl', 'Meist ein Outfit, ein Hintergrund', '3 Stile, bis zu 24 Fotos, 3 Formate'],
  ['Risiko', 'Sie zahlen vor dem Ergebnis', 'Erst 3 Vorschauen gratis, dazu Geld-zurück-Garantie'],
]

// Garantie (Inhaber, 26.12.2026): wer sich auf keinem Foto wiedererkennt, bekommt das Geld zurück – 7 Tage, solange die Fotos da sind
export const GUARANTEE = 'Nicht ähnlich? Geld zurück.'
const GUARANTEE_TX = 'Erkennen Sie sich auf keinem Ihrer Fotos wieder, erstatten wir den vollen Preis. Eine E-Mail innerhalb von 7 Tagen genügt.'
const perPhoto = p => (p.cents / p.count / 100).toFixed(2).replace('.', ',') + ' €'

/** die drei Pakete; mit pick=true als Auswahl (Radio) auf der Kaufseite, sonst als Übersicht im Preisbereich */
function plansHtml(pick) {
  return Object.values(PLANS).map(p => {
    const inner = `${p.top ? '<span class="bf-plan-top">Beliebt</span>' : ''}<span class="bf-plan-n">${p.name}</span><span class="bf-plan-p">${p.label}</span><span class="bf-plan-c"><b>${p.count} Fotos</b> · ${p.allStyles ? 'alle 3 Stile' : '1 Stil nach Wahl'}</span><span class="bf-plan-x">${p.allStyles ? (p.perStyle > 4 ? 'je 8 pro Stil, mehr Outfits und Posen' : 'je 4 pro Stil') : '<span class="bf-plan-fav">im Stil Ihrer Wahl</span>'}</span><span class="bf-plan-u">${perPhoto(p)} pro Foto</span>`
    return pick
      ? `<label class="bf-plan${p.top ? ' top on' : ''}"><input type="radio" name="plan" value="${p.id}"${p.top ? ' checked' : ''}>${inner}</label>`
      : `<div class="bf-plan${p.top ? ' top' : ''}">${inner}</div>`
  }).join('')
}

const wallCol = list => `<div class="lb-col">${[...list, ...list].map(n => `<img src="/img/wall/p${n}.webp" alt="" loading="lazy" width="360" height="480">`).join('')}</div>`

export function home(origin) {
  const n = Number(process.env.WALL_COUNT || 18)
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const cols = Array.from({ length: 10 }, (_, c) => [0, 1, 2, 3].map(r => ids[(c * 7 + r * 5) % n]))
  const body = `
<section class="lb-hero" data-phase="form" aria-labelledby="lb-h1">
  <div class="lb-wall" aria-hidden="true">${cols.map(wallCol).join('')}</div>
  <div class="lb-card">
    <span class="lb-badge"><i></i>3 Vorschauen kostenlos · erst sehen, dann zahlen</span>
    <h1 id="lb-h1">Professionelle Bewerbungsfotos ohne Fotostudio.</h1>
    <p class="lb-kicker">Aus einem Selfie – fertig in wenigen Minuten.</p>
    <p class="lb-lead">Studiolicht, Business-Kleidung und ein ruhiger Hintergrund. Ihr Gesicht bleibt Ihr Gesicht – bequem von zu Hause.</p>
    <ul class="lb-checks"><li>Fertig in wenigen Minuten</li><li>Kein Abo</li><li>${PRICE.count} Fotos ab ${PRICE.label}</li></ul>
    <div class="lb-ctas"><a class="lb-btn lg" href="#start">Jetzt starten ${ARROW}</a><a class="lb-btn lg ghost" href="#beispiele">Beispiele ansehen</a></div>
    <div class="lb-hrow" aria-hidden="true"><img src="/img/ex/b1.webp" alt=""><img src="/img/ex/b5.webp" alt=""><img src="/img/ex/b2.webp" alt=""><img src="/img/ex/b6.webp" alt=""></div>
  </div>
</section>

<div class="lb-facts" data-phase="form"><div class="lb-in">
  <div><b>3 Vorschauen</b><span>gratis, eine pro Stil</span></div>
  <div><b>bis 24 Fotos</b><span>in hoher Auflösung</span></div>
  <div><b>3 Formate</b><span>Original, Lebenslauf, quadratisch</span></div>
  <div><b>7 Tage</b><span>dann wird alles gelöscht</span></div>
</div></div>

<section class="lb-sec" data-phase="form" aria-labelledby="use-h">
  <div class="lb-in">
    <div class="lb-head"><h2 id="use-h">Personaler sehen Ihr Foto, bevor sie Sie kennenlernen.</h2><p>Machen Sie diesen ersten Eindruck zu einem guten. Ein Foto für Lebenslauf, Profil und Teamseite – noch heute.</p></div>
    <div class="lb-use">
      <div class="lb-mock lb-prof"><div class="cover"></div><img src="/img/ex/b7.webp" alt=""><div class="b"><p class="t">Lena Hoffmann</p><p class="s">Marketing-Managerin · Hamburg</p><div class="btns"><span>Vernetzen</span><span>Nachricht</span></div></div></div>
      <div class="lb-mock lb-cv"><div class="row"><img src="/img/ex/b7.webp" alt=""><div><p class="t">Lena Hoffmann</p><p class="s">Marketing-Managerin</p><p class="s">Hamburg</p></div></div><h4>BERUFSERFAHRUNG</h4><div class="line">Marketing-Managerin <span>2022 – heute</span></div><ul><li>Kampagnen für 3 Produktlinien</li><li>Team mit 4 Personen</li></ul><div class="line">Junior Marketing <span>2019 – 2022</span></div></div>
      <div class="lb-mock lb-team"><div class="bar"><i></i><i></i><i></i></div><p class="t" style="font-size:16px">Unser Team</p><div class="grid"><figure><img src="/img/ex/b7.webp" alt=""><figcaption>Lena<span>Marketing</span></figcaption></figure><figure><img src="/img/ex/b2.webp" alt=""><figcaption>Jonas<span>Vertrieb</span></figcaption></figure><figure><img src="/img/ex/b6.webp" alt=""><figcaption>Thomas<span>Leitung</span></figcaption></figure></div></div>
      <div class="lb-pill a"><img src="/img/ex/b7.webp" alt="">Neues Profilfoto<span>Lena Hoffmann · gerade eben</span></div>
      <div class="lb-pill b"><img src="/img/ex/b7.webp" alt="">Bewerbung verschickt<span>mit neuem Foto</span></div>
    </div>
  </div>
</section>

<section class="lb-sec sand" id="ablauf" data-phase="form" aria-labelledby="how-h">
  <div class="lb-in">
    <div class="lb-head"><span class="lb-eyebrow">So funktioniert's</span><h2 id="how-h">Vom Selfie zum Bewerbungsfoto in drei Schritten.</h2></div>
    <div class="lb-steps">
      <div class="lb-step"><div class="lb-ui"><div class="uh">Ihr Selfie <b>✓ hochgeladen</b></div><div class="row" style="grid-template-columns:1fr 1.6fr"><img src="/img/anna-selfie.webp" alt=""><ul class="chk"><li>Gesicht erkannt</li><li>Von vorne</li><li>Scharf genug</li><li>Nur eine Person</li></ul></div></div><span class="num">SCHRITT 1</span><h3>Selfie hochladen.</h3><p>Ein normales Handyfoto reicht. Kein Studio, kein Termin, kein Fotograf.</p></div>
      <div class="lb-step"><div class="lb-ui"><div class="uh">3 Vorschauen <b>gratis</b></div><div class="row r3"><img class="sel" src="/img/anna-hell.webp" alt=""><img src="/img/anna-buero.webp" alt=""><img src="/img/anna-dunkel.webp" alt=""></div></div><span class="num">SCHRITT 2</span><h3>Sich in drei Stilen sehen.</h3><p>Gratis-Vorschau in hell, modernem Büro und elegant dunkel – Sie sehen, welcher zu Ihnen passt.</p></div>
      <div class="lb-step"><div class="lb-ui"><div class="uh">${PRICE.count} Fotos fertig <b>JPG</b></div><div class="row r4"><img src="/img/anna-hell.webp" alt=""><img src="/img/anna-v2.webp" alt=""><img src="/img/anna-v3.webp" alt=""><img src="/img/anna-v4.webp" alt=""></div></div><span class="num">SCHRITT 3</span><h3>Paket wählen, Fotos laden.</h3><p>${PLANS.basis.count} Fotos für ${PLANS.basis.label} oder ${PLANS.komplett.count} Fotos in allen Stilen für ${PLANS.komplett.label} – in hoher Auflösung.</p></div>
    </div>
  </div>
</section>

<section class="lb-sec" id="beispiele" data-phase="form" aria-labelledby="ex-h">
  <div class="lb-in">
    <div class="lb-head"><span class="lb-eyebrow">Beispiele</span><h2 id="ex-h">Selfie rein. Bewerbungsfoto raus.</h2><p>Links unten das Handyfoto, groß das Ergebnis. Gesicht, Haare und Alter bleiben, wie sie sind.</p></div>
    <div class="lb-ex">${EXAMPLES.map(([n, who]) => `
      <figure tabindex="0" role="button" aria-label="Selfie und Bewerbungsfoto tauschen"><img src="/img/ex/b${n}.webp" alt="Bewerbungsfoto: ${who}" loading="lazy" width="480" height="640"><span class="sf"><img src="/img/ex/s${n}.webp" alt="Selfie: ${who}" loading="lazy" width="480" height="640"><i>Selfie</i></span></figure>`).join('')}
    </div>
    <p class="px-note">Tippen Sie auf ein Bild, um das Selfie groß zu sehen. Alle Beispiele zeigen KI-generierte Personen.</p>
  </div>
</section>

<section class="lb-sec" data-phase="form" aria-labelledby="feat-h">
  <div class="lb-in">
    <div class="lb-head"><h2 id="feat-h">So entsteht ein Foto, das wirklich nach Ihnen aussieht.</h2><p>Licht, Kleidung und Hintergrund werden neu gestaltet. Ihr Gesicht nicht.</p></div>

    <div class="lb-feat">
      <div class="tx"><h3>Ein Selfie rein. Bis zu 24 Bewerbungsfotos raus.</h3><p>Laden Sie ein Handyfoto hoch. Nach etwa einer Minute sehen Sie sich kostenlos in drei Stilen. Nach dem Kauf entstehen Ihre Fotos in voller Auflösung, mit unterschiedlicher Kleidung und Haltung.</p><ul class="lb-ticks"><li><span><b>3 kostenlose Vorschauen</b> · bezahlt wird erst danach</span></li><li><span><b>Hohe Auflösung</b> · 1024 × 1536 Pixel, als JPG</span></li></ul></div>
      <div class="lb-win" data-anim><div class="wb"><i></i><i></i><i></i><span>Ihre Fotos werden erstellt</span></div>
        <div class="gen"><div class="src"><small>IHR SELFIE</small><img src="/img/anna-selfie.webp" alt="Beispiel-Selfie" loading="lazy"></div>
          <div class="out"><div class="bar"><span></span></div><div class="g4"><img src="/img/anna-hell.webp" alt="" loading="lazy"><img src="/img/anna-v2.webp" alt="" loading="lazy"><img src="/img/anna-v3.webp" alt="" loading="lazy"><img src="/img/anna-v4.webp" alt="" loading="lazy"></div><p class="st"><b>${PRICE.count} von ${PRICE.count} fertig</b><span>JPG · 1024 × 1536</span></p></div></div>
      </div>
    </div>

    <div class="lb-feat rev">
      <div class="tx"><h3>Gesicht bleibt Gesicht.</h3><p>Ziehen Sie den Regler: links das Selfie aus der Küche, rechts das fertige Foto. Tippen Sie auf einen Stil. Die KI ändert Licht, Kleidung, Haltung und Hintergrund – nicht, wer Sie sind.</p><ul class="lb-ticks"><li><span><b>Echt wirkend</b> · wie im Vorstellungsgespräch</span></li><li><span><b>Drei Stile</b> · hell, modernes Büro, elegant dunkel</span></li></ul></div>
      <div class="lb-win"><div class="wb"><i></i><i></i><i></i><span>Vorher · Nachher</span></div>
        <div class="cmpw">
          <div class="px-compare" id="compare" style="--pos:50%">
            <img id="cmpSel" src="/img/anna-cmp-sel-hell.webp" alt="Selfie in der Küche" width="640" height="960">
            <img class="px-after" id="cmpRes" src="/img/anna-hell.webp" alt="Daraus erstelltes Bewerbungsfoto" width="640" height="960">
            <div class="px-handle" aria-hidden="true"><span class="px-knob"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></span></div>
            <span class="px-tag px-tag-l">Selfie</span><span class="px-tag px-tag-r">Bewerbungsfoto</span>
            <input class="px-range" type="range" min="0" max="100" value="50" aria-label="Vorher und nachher vergleichen">
          </div>
          <div class="sty" role="group" aria-label="Stil im Vergleich zeigen"><button type="button" data-img="/img/anna-hell.webp" data-sel="/img/anna-cmp-sel-hell.webp" class="on" aria-pressed="true"><img src="/img/anna-hell.webp" alt="" loading="lazy"><span>Klassisch hell</span></button><button type="button" data-img="/img/anna-buero.webp" data-sel="/img/anna-cmp-sel-buero.webp" aria-pressed="false"><img src="/img/anna-buero.webp" alt="" loading="lazy"><span>Modernes Büro</span></button><button type="button" data-img="/img/anna-cmp-dk.webp" data-sel="/img/anna-cmp-sel-hell.webp" aria-pressed="false"><img src="/img/anna-dunkel.webp" alt="" loading="lazy"><span>Elegant dunkel</span></button></div>
        </div>
      </div>
    </div>

    <div class="lb-feat">
      <div class="tx"><h3>Fertig zugeschnitten für Lebenslauf, LinkedIn und Xing.</h3><p>Jedes Foto laden Sie in drei Formaten: das Original, den klassischen Lebenslauf-Zuschnitt im Verhältnis 35 × 45 mm und quadratisch fürs Profilbild.</p><ul class="lb-ticks"><li><span><b>Ohne Bildbearbeitung</b> · ein Klick pro Format</span></li><li><span><b>Nutzungsrechte bei Ihnen</b> · für Bewerbung und Profil</span></li></ul></div>
      <div class="lb-win"><div class="wb"><i></i><i></i><i></i><span>Download</span></div>
        <div class="fmt">
          <figure><span class="f f23"><img src="/img/ex/b7.webp" alt="" loading="lazy"></span><figcaption>Original<small>2 : 3</small></figcaption></figure>
          <figure><span class="f fcv"><img src="/img/ex/b7.webp" alt="" loading="lazy"></span><figcaption>Lebenslauf<small>35 × 45 mm</small></figcaption></figure>
          <figure><span class="f fsq"><img src="/img/ex/b7.webp" alt="" loading="lazy"></span><figcaption>Profilbild<small>quadratisch</small></figcaption></figure>
        </div>
      </div>
    </div>

    <div class="lb-feat rev">
      <div class="tx"><h3>Ihr Selfie gehört Ihnen. Nach 7 Tagen ist es weg.</h3><p>Wir nutzen Ihr Foto nur, um Ihre Bewerbungsfotos zu erstellen. Wir veröffentlichen nichts. Selfie und Fotos werden nach 7 Tagen automatisch gelöscht.</p><ul class="lb-ticks"><li><span><b>Automatische Löschung</b> · ohne dass Sie etwas tun müssen</span></li><li><span><b>Sichere Zahlung</b> · über Stripe, ohne Kartendaten bei uns</span></li></ul></div>
      <div class="lb-win"><div class="wb"><i></i><i></i><i></i><span>Ihre Dateien</span></div>
        <ul class="files">
          <li><img src="/img/anna-selfie.webp" alt=""><span><b>selfie.jpg</b><small>hochgeladen heute</small></span><em>wird in 7 Tagen gelöscht</em></li>
          <li><img src="/img/anna-hell.webp" alt=""><span><b>Bewerbungsfoto-1.jpg</b><small>1024 × 1536</small></span><em>wird in 7 Tagen gelöscht</em></li>
          <li><img src="/img/anna-v2.webp" alt=""><span><b>Bewerbungsfoto-2.jpg</b><small>1024 × 1536</small></span><em>wird in 7 Tagen gelöscht</em></li>
          <li class="lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>Nur für Sie sichtbar · nicht öffentlich</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="lb-sec" id="vergleich" data-phase="form" aria-labelledby="cmp-h">
  <div class="lb-in">
    <div class="lb-head"><h2 id="cmp-h">KI-Bewerbungsfoto oder Fotostudio?</h2><p>Beides ergibt ein professionelles Foto. Der Weg dahin ist ein anderer.</p></div>
    <div class="lb-cmp" role="table" aria-label="Vergleich KI-Bewerbungsfoto und Fotostudio">
      <div class="hd" role="row"><span role="columnheader"></span><span role="columnheader">Fotostudio</span><span role="columnheader" class="us">${LOGO}${BRAND}</span></div>
      ${COMPARE.map(([k, a, b]) => `<div role="row"><b role="rowheader">${k}</b><span role="cell">${a}</span><span role="cell" class="us">${b}</span></div>`).join('')}
    </div>
    <p class="px-note">Studiopreise laut StepStone: 50–150 € für Bewerbungsfotos.</p>
  </div>
</section>

<section class="lb-sec sand" id="preis" data-phase="form" aria-labelledby="price-h">
  <div class="lb-in">
    <div class="lb-head"><h2 id="price-h">Einmal zahlen. Kein Abo. Vorschau gratis.</h2><p>Sie sehen sich erst kostenlos in allen drei Stilen und wählen dann Ihr Paket. Alle Preise inkl. MwSt. Ein Termin im Fotostudio kostet meist 50 bis 150 €.</p></div>
    <div class="bf-plans bf-plans-show">${plansHtml(false)}</div>
    <p class="bf-guar"><b>${GUARANTEE}</b> ${GUARANTEE_TX}</p>
    <ul class="lb-checks">${'<li>Einmalige Zahlung</li><li>3 Vorschauen vor dem Kauf</li><li>Karte, Apple Pay, Google Pay</li>'}</ul>
    <p style="text-align:center;margin-top:22px"><a class="lb-btn lg dark" href="#start">Kostenlose Vorschau erstellen ${ARROW}</a></p>
  </div>
</section>

<section class="lb-order" id="start" aria-labelledby="bf-h1">
<main class="bf-main">
  <section class="bf-hero" data-phase="form">
    <div class="bf-intro">
      <span class="lb-eyebrow">Jetzt starten</span>
      <h1 id="bf-h1">Ihr Bewerbungsfoto – in wenigen Minuten.</h1>
      <p class="bf-lead">Laden Sie ein Selfie hoch. Nach etwa einer Minute sehen Sie sich kostenlos in drei Stilen.</p>
    </div>
    <form class="bf-card" id="form" novalidate>
      <label class="bf-drop" id="drop">
        <input type="file" id="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif">
        <span class="bf-drop-empty"><span class="bf-drop-icon" aria-hidden="true"></span><span class="bf-drop-t">Selfie auswählen</span><span class="bf-drop-s">JPG oder PNG · nur Sie auf dem Bild</span></span>
        <img id="thumb" alt="Ihr ausgewähltes Selfie" hidden><span class="bf-drop-change" hidden>Anderes Foto wählen</span>
      </label>
      <div class="bf-more">
        <p class="bf-more-t"><b>Noch ähnlicher:</b> 1–2 weitere Selfies <span>(optional)</span></p>
        <label class="bf-extra" id="extra-drop"><input type="file" id="extra" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif"><span class="bf-extra-add" aria-hidden="true">+</span><span id="extra-t">Weitere Selfies hinzufügen</span></label>
        <div class="bf-extra-th" id="extra-th" hidden></div>
        <p class="bf-fine">Gleiche Person, etwas andere Winkel oder anderes Licht. Je mehr die KI von Ihrem Gesicht sieht, desto ähnlicher werden die Fotos.</p>
      </div>
      <label class="bf-check"><input type="checkbox" id="ok"><span>Ich bin einverstanden, dass mein Selfie zur Erstellung der Fotos verarbeitet wird (<a href="/datenschutz" target="_blank">Datenschutz</a>). Alles wird nach 7 Tagen gelöscht.</span></label>
      <p class="bf-err" role="alert" hidden></p>
      <button class="bf-btn" type="submit">Kostenlose Vorschau erstellen</button>
      <p class="bf-fine">Die drei Vorschauen sind kostenlos. Bezahlt wird erst, wenn Ihnen das Ergebnis gefällt.</p>
    </form>
    <div class="lb-tips">
      <p class="tt">So klappt es am besten</p>
      <div class="tg"><figure class="ok"><img src="/img/tips/g1.webp" alt="Gutes Selfie am Fenster" loading="lazy"><figcaption>Am Fenster</figcaption></figure><figure class="ok"><img src="/img/tips/g2.webp" alt="Gutes Selfie vor heller Wand" loading="lazy"><figcaption>Helle Wand</figcaption></figure><figure class="ok"><img src="/img/tips/g3.webp" alt="Gutes Selfie im Schatten draußen" loading="lazy"><figcaption>Im Schatten</figcaption></figure></div>
      <div class="tg"><figure class="no"><img src="/img/tips/x1.webp" alt="Ungeeignet: mit Sonnenbrille" loading="lazy"><figcaption>Sonnenbrille</figcaption></figure><figure class="no"><img src="/img/tips/x2.webp" alt="Ungeeignet: Gegenlicht" loading="lazy"><figcaption>Gegenlicht</figcaption></figure><figure class="no"><img src="/img/tips/x3.webp" alt="Ungeeignet: unscharf und mit weiterer Person" loading="lazy"><figcaption>Unscharf, zu zweit</figcaption></figure></div>
    </div>
  </section>
  <section class="bf-wait" data-phase="making" hidden aria-live="polite">
    <div class="bf-frame bf-frame-wait"><span></span></div>
    <h1>Ihre Vorschauen werden erstellt …</h1>
    <p>Wir erstellen Sie in drei Stilen. Das dauert etwa eine Minute. Bitte lassen Sie diese Seite geöffnet.</p>
  </section>

  <section class="bf-pick" data-phase="preview" hidden aria-labelledby="bf-prev-h">
    <div class="bf-pick-head">
      <h1 id="bf-prev-h">So sehen Sie aus – in drei Stilen.</h1>
      <p class="bf-lead">Das sind Ihre kostenlosen Vorschauen. Tippen Sie auf Ihren Favoriten und wählen Sie Ihr Paket. Nach der Zahlung entstehen Ihre Fotos in voller Auflösung, mit weiteren Outfits und Posen.</p>
    </div>
    <div class="bf-prevs" id="prevs" role="radiogroup" aria-label="Ihr Lieblingsstil"></div>
    <p class="bf-prev-note" id="prev-note" hidden>Die übrigen Vorschauen erscheinen in wenigen Sekunden …</p>
    <div class="bf-buy">
      <fieldset class="bf-plans" id="plans"><legend>Ihr Paket</legend>${plansHtml(true)}</fieldset>
      <p class="bf-guar"><b>${GUARANTEE}</b> ${GUARANTEE_TX}</p>
      <label class="bf-check"><input type="checkbox" id="wave"><span>Ich stimme zu, dass die Fotos sofort nach der Zahlung erstellt werden, und weiß, dass ich dadurch mein Widerrufsrecht verliere. Es gelten die <a href="/agb" target="_blank">AGB</a>.</span></label>
      <p class="bf-err" role="alert" hidden></p>
      <button class="bf-btn" id="pay" type="button">Jetzt für ${PLANS.komplett.label} freischalten</button>
      <p class="bf-fine">Einmalig, kein Abo. Sichere Zahlung über Stripe: Karte, Apple Pay oder Google Pay.</p>
      <button class="bf-link" id="again" type="button">Mit einem anderen Selfie neu beginnen</button>
    </div>
  </section>

  <section class="bf-done" data-phase="paid" hidden aria-labelledby="bf-done-h" aria-live="polite">
    <h1 id="bf-done-h">Danke! Ihre Fotos werden erstellt …</h1>
    <p class="bf-lead" id="done-lead">Das dauert ein bis zwei Minuten. Bitte lassen Sie diese Seite geöffnet. Die fertigen Fotos erscheinen hier.</p>
    <p class="bf-err" role="alert" hidden></p>
    <div class="bf-grid" id="grid"></div>
  </section>

  <section class="bf-wait" data-phase="gone" hidden>
    <h1>Diese Fotos sind nicht mehr verfügbar.</h1>
    <p>Fotos werden nach 7 Tagen gelöscht.</p>
    <a class="bf-btn" href="/">Neues Foto erstellen</a>
  </section>
</main>
</section>

<section class="lb-sec sand" data-phase="form" aria-labelledby="trust-h">
  <div class="lb-in">
    <div class="lb-head"><h2 id="trust-h">Sicher und unkompliziert.</h2></div>
    <div class="lb-trust">
      <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><b>Erst sehen, dann zahlen</b><p>Die Vorschau ist kostenlos. Sie zahlen nur, wenn Ihnen das Ergebnis gefällt.</p></div>
      <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg><b>Nach 7 Tagen gelöscht</b><p>Selfie und Fotos werden automatisch gelöscht. Wir veröffentlichen nichts.</p></div>
      <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg><b>Sichere Zahlung</b><p>Über Stripe mit Karte, Apple Pay oder Google Pay. Einmalig, kein Abo.</p></div>
      <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg><b>Ihre Fotos gehören Ihnen</b><p>Für Bewerbungen, LinkedIn oder Xing – ohne Einschränkung.</p></div>
    </div>
  </div>
</section>

<section class="bf-faq" id="faq" data-phase="form" aria-labelledby="faq-h">
  <h2 id="faq-h">Häufige Fragen</h2>
  <details><summary>Sehe ich auf dem Foto noch aus wie ich?</summary><p>Ja, das ist das Wichtigste. Die KI verändert Licht, Kleidung, Haltung und Hintergrund, aber nicht Ihr Gesicht. Bevor Sie zahlen, sehen Sie drei kostenlose Vorschauen und entscheiden selbst. Mit ein oder zwei zusätzlichen Selfies wird das Ergebnis noch ähnlicher.</p></details>
  <details><summary>Und wenn ich mich auf den Fotos nicht wiedererkenne?</summary><p>Dann bekommen Sie Ihr Geld zurück. Schreiben Sie uns innerhalb von 7 Tagen nach dem Kauf an ${SELLER.mail}, wir erstatten den vollen Preis.</p></details>
  <details><summary>Welches Paket passt zu mir?</summary><p>Basis (${PLANS.basis.label}): ${PLANS.basis.count} Fotos in einem Stil – genug für eine Bewerbung. Komplett (${PLANS.komplett.label}): ${PLANS.komplett.count} Fotos in allen drei Stilen, für Bewerbung, LinkedIn und Xing. Pro (${PLANS.pro.label}): ${PLANS.pro.count} Fotos mit noch mehr Outfits und Posen.</p></details>
  <details><summary>Darf ich ein KI-Foto für meine Bewerbung verwenden?</summary><p>Ein Bewerbungsfoto muss Sie so zeigen, wie Sie im Vorstellungsgespräch aussehen. Nutzen Sie deshalb ein Foto, auf dem Sie sich klar wiedererkennen. Ein Foto ist in Deutschland übrigens keine Pflicht.</p></details>
  <details><summary>Was passiert mit meinem Selfie?</summary><p>Ihr Selfie wird nur verwendet, um Ihre Fotos zu erstellen. Wir veröffentlichen nichts und löschen Selfie und Fotos nach 7 Tagen. Laden Sie Ihre Fotos also gleich herunter.</p></details>
  <details><summary>Wie bezahle ich?</summary><p>Einmalig, ab ${PRICE.label}, per Karte, Apple Pay oder Google Pay über Stripe. Kein Abo, keine weiteren Kosten.</p></details>
  <details><summary>Welches Selfie funktioniert am besten?</summary><p>Ein Foto von vorne, bei Tageslicht, ohne Sonnenbrille und ohne andere Personen. Ihr Gesicht sollte gut zu sehen und scharf sein.</p></details>
</section>

<section class="lb-final" data-phase="form"><h2>Bereit für Ihr Bewerbungsfoto?</h2><p>Drei kostenlose Vorschauen in etwa einer Minute.</p><a class="lb-btn lg" href="#start">Jetzt starten ${ARROW}</a></section>`
  return shell({
    title: `Bewerbungsfoto aus dem Selfie – ${PRICE.count} Fotos ab ${PRICE.label} | ${BRAND}`,
    desc: `Laden Sie ein Selfie hoch und erhalten Sie in wenigen Minuten professionelle Bewerbungsfotos mit Studiolicht und Business-Kleidung. 3 kostenlose Vorschauen, dann ${PRICE.count} Fotos ab ${PRICE.label}.`,
    canonical: `${origin}/`,
    body,
    nav: true,
    scripts: '<script src="/app.js?v=12" defer></script>',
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
      <li><b>Zahlungsdaten</b> – die Zahlung wickelt Stripe ab (Stripe Payments Europe Ltd., Irland). Ihre Kartendaten sehen wir nicht; wir erhalten nur den Zahlungsstatus und Ihre E-Mail-Adresse.</li>
    </ul>
    <p>Wir verwenden Ihr Foto nicht zur Identifizierung, veröffentlichen es nicht und nutzen es nicht zum Training von KI-Modellen.</p>
    <h2>3. Empfänger</h2>
    <ul>
      <li><b>Railway Corporation</b> (USA) – Hosting dieser Website und Speicherung Ihres Selfies und Ihrer Fotos bis zur Löschung.</li>
      <li><b>OpenAI</b> (USA) – erstellt aus Ihrem Selfie die Fotos. Über die API übermittelte Daten werden nach Anbieterangaben nicht zum Training verwendet.</li>
      <li><b>Stripe</b> – Zahlungsabwicklung.</li>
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
    <p>Aus einem von Ihnen hochgeladenen Selfie erstellen wir mit Hilfe künstlicher Intelligenz Porträtfotos. Vor dem Kauf erhalten Sie drei kostenlose Vorschauen mit Wasserzeichen, eine pro Stil. Nach der Zahlung erstellen wir die Fotos des gewählten Pakets in hoher Auflösung ohne Wasserzeichen zum Download: Basis – ${PLANS.basis.count} Fotos in einem Stil Ihrer Wahl; Komplett – ${PLANS.komplett.count} Fotos, je ${PLANS.komplett.perStyle} in allen drei Stilen; Pro – ${PLANS.pro.count} Fotos, je ${PLANS.pro.perStyle} in allen drei Stilen. Die Fotos stehen 7 Tage zum Download bereit. KI-Ergebnisse können variieren; die Vorschauen zeigen Ihnen, wie Ihre Fotos aussehen werden.</p>
    <h2>3. Preis und Zahlung</h2>
    <p>Die Preise betragen inklusive Umsatzsteuer: Basis ${PLANS.basis.label}, Komplett ${PLANS.komplett.label}, Pro ${PLANS.pro.label}. Es handelt sich um eine Einmalzahlung, kein Abonnement. Die Zahlung erfolgt über Stripe.</p>
    <h2>4. Vertragsschluss</h2>
    <p>Mit Klick auf „Jetzt für … freischalten“ und Abschluss der Zahlung geben Sie ein verbindliches Angebot ab, das wir mit der Bereitstellung der Fotos annehmen.</p>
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
  return shell({ title: `${d[0]} – Bewerbungsfoto`, desc: d[0], canonical: `${origin}/${doc}`, body: `<main class="bf-legal"><h1>${d[0]}</h1>${d[1]()}</main>` })
}
