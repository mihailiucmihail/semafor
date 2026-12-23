// HTML der Seiten (Deutsch). Die Startseite enthält alle Zustände; public/app.js schaltet zwischen ihnen um.
import { PRICE, STYLES } from './gen.js'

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

function shell({ title, desc, body, canonical, scripts = '' }) {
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
<link rel="stylesheet" href="/foto.css?v=3">
<meta name="theme-color" content="#e8eaeb">
</head>
<body class="bf" style="--bf-sans:Hanken;margin:0">
<header class="bf-top">
  <a href="/" class="bf-logo" aria-label="Bewerbungsfoto – Startseite"><span class="bf-logo-mark" aria-hidden="true"></span>Bewerbungsfoto</a>
  <span class="bf-top-price">${PRICE.count} Fotos · ${PRICE.label}</span>
</header>
${body}
<footer class="bf-foot">
  <span>Ein Service von ${SELLER.brand} · ${SELLER.name}</span>
  <nav aria-label="Rechtliches"><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a><a href="/agb">AGB</a></nav>
</footer>
${scripts}
</body>
</html>`
}

export function home(origin) {
  const styles = Object.entries(STYLES).map(([id, s], i) => `
        <label class="bf-style bf-style-${id}${i === 0 ? ' on' : ''}">
          <input type="radio" name="style" value="${id}"${i === 0 ? ' checked' : ''}>
          <span class="bf-swatch" aria-hidden="true"></span>
          <span><b>${s.name}</b><small>${s.hint}</small></span>
        </label>`).join('')
  const body = `
<main class="bf-main" id="top">
  <section class="bf-hero" data-phase="form" aria-labelledby="bf-h1">
    <div class="bf-intro">
      <h1 id="bf-h1">Ihr Bewerbungsfoto aus einem Selfie.</h1>
      <p class="bf-lead">Laden Sie ein Selfie hoch. Daraus entsteht ein professionelles Bewerbungsfoto mit Studiolicht, Business-Kleidung und ruhigem Hintergrund. Ihr Gesicht bleibt dabei Ihr Gesicht.</p>
    </div>
    <form class="bf-card" id="form" novalidate>
      <label class="bf-drop" id="drop">
        <input type="file" id="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif">
        <span class="bf-drop-empty"><span class="bf-drop-icon" aria-hidden="true"></span><span class="bf-drop-t">Selfie auswählen</span><span class="bf-drop-s">JPG oder PNG · nur Sie auf dem Bild</span></span>
        <img id="thumb" alt="Ihr ausgewähltes Selfie" hidden><span class="bf-drop-change" hidden>Anderes Foto wählen</span>
      </label>
      <fieldset class="bf-styles"><legend>Stil</legend>${styles}
      </fieldset>
      <label class="bf-check"><input type="checkbox" id="ok"><span>Ich bin einverstanden, dass mein Selfie zur Erstellung der Fotos verarbeitet wird (<a href="/datenschutz" target="_blank">Datenschutz</a>). Alles wird nach 7 Tagen gelöscht.</span></label>
      <p class="bf-err" role="alert" hidden></p>
      <button class="bf-btn" type="submit">Kostenlose Vorschau erstellen</button>
      <p class="bf-fine">Die Vorschau ist kostenlos. Bezahlt wird erst, wenn Ihnen das Foto gefällt.</p>
    </form>
    <ol class="bf-steps">
      <li><span><b>Selfie hochladen</b> – von vorne, bei Tageslicht</span></li>
      <li><span><b>Stil wählen</b> – hell, Büro oder dunkel</span></li>
      <li><span><b>Gratis-Vorschau ansehen</b> – nach etwa einer Minute</span></li>
      <li><span><b>${PRICE.count} Fotos freischalten</b> – einmalig ${PRICE.label}, kein Abo</span></li>
    </ol>
  </section>

  <section class="bf-wait" data-phase="making" hidden aria-live="polite">
    <div class="bf-frame bf-frame-wait"><span></span></div>
    <h1>Ihr Foto wird erstellt …</h1>
    <p>Das dauert etwa eine Minute. Bitte lassen Sie diese Seite geöffnet.</p>
  </section>

  <section class="bf-result" data-phase="preview" hidden aria-labelledby="bf-prev-h">
    <figure class="bf-frame"><img id="preview" alt="Vorschau Ihres Bewerbungsfotos mit Wasserzeichen"><figcaption>Vorschau</figcaption></figure>
    <div class="bf-buy">
      <h1 id="bf-prev-h">Gefällt Ihnen Ihre Vorschau?</h1>
      <p class="bf-lead">Schalten Sie ${PRICE.count} Bewerbungsfotos frei: diese Aufnahme und drei weitere mit anderer Kleidung und Haltung. In hoher Auflösung, ohne Wasserzeichen, sofort zum Download.</p>
      <ul class="bf-incl"><li>${PRICE.count} Fotos, hochauflösend (1024 × 1536 px)</li><li>Ohne Wasserzeichen, als JPG</li><li>Einmalig ${PRICE.label} – kein Abo</li></ul>
      <label class="bf-check"><input type="checkbox" id="wave"><span>Ich stimme zu, dass die Fotos sofort nach der Zahlung erstellt werden, und weiß, dass ich dadurch mein Widerrufsrecht verliere. Es gelten die <a href="/agb" target="_blank">AGB</a>.</span></label>
      <p class="bf-err" role="alert" hidden></p>
      <button class="bf-btn" id="pay" type="button">Jetzt für ${PRICE.label} freischalten</button>
      <p class="bf-fine">Sichere Zahlung über Stripe: Karte, Apple Pay oder Google Pay.</p>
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

<section class="bf-faq" aria-labelledby="faq-h">
  <h2 id="faq-h">Häufige Fragen</h2>
  <details><summary>Sehe ich auf dem Foto noch aus wie ich?</summary><p>Ja, das ist das Wichtigste. Die KI verändert Licht, Kleidung, Haltung und Hintergrund, aber nicht Ihr Gesicht. Bevor Sie zahlen, sehen Sie eine kostenlose Vorschau und entscheiden selbst.</p></details>
  <details><summary>Darf ich ein KI-Foto für meine Bewerbung verwenden?</summary><p>Ein Bewerbungsfoto muss Sie so zeigen, wie Sie im Vorstellungsgespräch aussehen. Nutzen Sie deshalb ein Foto, auf dem Sie sich klar wiedererkennen. Ein Foto ist in Deutschland übrigens keine Pflicht.</p></details>
  <details><summary>Was passiert mit meinem Selfie?</summary><p>Ihr Selfie wird nur verwendet, um Ihre Fotos zu erstellen. Wir veröffentlichen nichts und löschen Selfie und Fotos nach 7 Tagen. Laden Sie Ihre Fotos also gleich herunter.</p></details>
  <details><summary>Wie bezahle ich?</summary><p>Einmalig ${PRICE.label} per Karte, Apple Pay oder Google Pay über Stripe. Kein Abo, keine weiteren Kosten.</p></details>
  <details><summary>Welches Selfie funktioniert am besten?</summary><p>Ein Foto von vorne, bei Tageslicht, ohne Sonnenbrille und ohne andere Personen. Ihr Gesicht sollte gut zu sehen und scharf sein.</p></details>
</section>`
  return shell({
    title: `KI-Bewerbungsfoto aus dem Selfie – ${PRICE.count} Fotos für ${PRICE.label}`,
    desc: `Laden Sie ein Selfie hoch und erhalten Sie in wenigen Minuten professionelle Bewerbungsfotos mit Studiolicht und Business-Kleidung. Kostenlose Vorschau, dann ${PRICE.count} Fotos für ${PRICE.label}.`,
    canonical: `${origin}/`,
    body,
    scripts: '<script src="/app.js?v=3" defer></script>',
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
    <p>Aus einem von Ihnen hochgeladenen Selfie erstellen wir mit Hilfe künstlicher Intelligenz Porträtfotos. Vor dem Kauf erhalten Sie eine kostenlose Vorschau mit Wasserzeichen. Nach der Zahlung erhalten Sie ${PRICE.count} Fotos in hoher Auflösung ohne Wasserzeichen zum Download. Die Fotos stehen 7 Tage zum Download bereit. KI-Ergebnisse können variieren; die Vorschau zeigt Ihnen, wie Ihre Fotos aussehen werden.</p>
    <h2>3. Preis und Zahlung</h2>
    <p>Der Preis beträgt ${PRICE.label} inklusive Umsatzsteuer. Es handelt sich um eine Einmalzahlung, kein Abonnement. Die Zahlung erfolgt über Stripe.</p>
    <h2>4. Vertragsschluss</h2>
    <p>Mit Klick auf „Jetzt für ${PRICE.label} freischalten“ und Abschluss der Zahlung geben Sie ein verbindliches Angebot ab, das wir mit der Bereitstellung der Fotos annehmen.</p>
    <h2>5. Widerrufsrecht</h2>
    <p>Verbrauchern steht grundsätzlich ein Widerrufsrecht von 14 Tagen zu. Bei digitalen Inhalten erlischt es, wenn wir mit der Ausführung begonnen haben, nachdem Sie ausdrücklich zugestimmt haben, dass wir vor Ablauf der Widerrufsfrist beginnen, und Sie Ihre Kenntnis davon bestätigt haben, dass Sie dadurch Ihr Widerrufsrecht verlieren (§ 356 Abs. 5 BGB). Diese Zustimmung geben Sie vor der Zahlung ab. Ist ein Foto technisch fehlerhaft, schreiben Sie uns an ${SELLER.mail} – wir finden eine Lösung.</p>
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
