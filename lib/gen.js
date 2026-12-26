// Aus dem Selfie ein Bewerbungsfoto: OpenAI-Bildbearbeitung mit hoher Treue zum Gesicht (input_fidelity: high).
import OpenAI, { toFile } from 'openai'
import sharp from 'sharp'

const MODELS = (process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1.5,gpt-image-2').split(',').map(s => s.trim()).filter(Boolean)
let client = null
const openai = () => (client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 240_000, maxRetries: 1 }))

// Pakete (26.12.2026, Inhaber: „давай все целиком“): Basis als Einstieg, Komplett als Ziel (alle drei Stile), Pro als Anker
export const PLANS = {
  basis: { id: 'basis', name: 'Basis', cents: 999, label: '9,99 €', count: 4, perStyle: 4, allStyles: false, note: '4 Fotos in Ihrem Lieblingsstil' },
  komplett: { id: 'komplett', name: 'Komplett', cents: 1499, label: '14,99 €', count: 12, perStyle: 4, allStyles: true, note: '12 Fotos – je 4 in allen 3 Stilen', top: true },
  pro: { id: 'pro', name: 'Pro', cents: 1999, label: '19,99 €', count: 24, perStyle: 8, allStyles: true, note: '24 Fotos – je 8 in allen 3 Stilen, mehr Outfits und Posen' },
}
export const PRICE = { currency: 'eur', label: PLANS.basis.label, count: PLANS.basis.count, from: `ab ${PLANS.basis.label}` }
/** Vorschau: drei Fotos (eines pro Stil), klein und mit Wasserzeichen – Qualität medium reicht und kostet ein Viertel */
export const PREVIEW_QUALITY = process.env.PREVIEW_QUALITY || 'medium'

export const STYLES = {
  hell: { name: 'Klassisch hell', hint: 'Heller Studiohintergrund, passt zu jeder Bewerbung', bg: 'a plain, evenly lit light grey studio backdrop with a very soft gradient' },
  buero: { name: 'Modernes Büro', hint: 'Unscharfes Büro im Hintergrund, gut für LinkedIn', bg: 'a softly blurred, bright, modern office interior (strong background blur, no readable details)' },
  dunkel: { name: 'Elegant dunkel', hint: 'Dunkler Studiohintergrund, für Führungsrollen', bg: 'a plain dark charcoal studio backdrop, slightly more contrast in the lighting' },
}

// die Fotos eines Stils: gleiche Person, gleicher Hintergrund, etwas andere Kleidung und Haltung (Pro nutzt alle 8)
const VARIANTS = [
  'a well-fitted dark navy blazer over a plain white shirt or blouse; head and shoulders turned very slightly to the left; a natural, friendly closed-mouth smile',
  'a well-fitted charcoal blazer over a light blue shirt or blouse; shoulders turned slightly to the right, face toward the camera; a warm, open smile showing a little of the teeth',
  'a smart plain knit sweater or cardigan in a muted colour over a collared shirt or simple top; facing the camera straight on; a calm, confident, slight smile',
  'a well-fitted dark blazer with no tie and an open collar (or a simple elegant top); head slightly tilted, shoulders angled to the left; a relaxed, approachable smile',
  'a light grey suit jacket over a crisp white shirt or blouse; arms loosely crossed, upper body angled slightly to the right; a confident, friendly smile',
  'a plain dark turtleneck or fine-knit top without a jacket; facing the camera straight on; a calm, natural expression with a hint of a smile',
  'a beige or camel blazer over a simple dark top or shirt; shoulders turned slightly to the left, chin level; a warm, genuine smile',
  'a crisp white shirt or blouse without a jacket, top button open; head and shoulders turned slightly to the right; a relaxed, open smile',
]

export function prompt(style, variant) {
  return [
    'Turn this selfie into a professional German job application portrait (Bewerbungsfoto), as if shot by a professional portrait photographer.',
    'If several input images are given, they are all selfies of the same person: use them together to capture the face as exactly as possible.',
    'IDENTITY IS THE TOP PRIORITY: keep the exact same person. Same face shape, eyes, eyebrows, nose, mouth, ears, skin tone, freckles and moles, hairline, hairstyle, hair colour, facial hair and glasses (if any), and the same apparent age.',
    'Do not beautify, slim, de-age or change any facial feature. Only fix lighting, pose, clothing and background.',
    `Clothing and pose: ${VARIANTS[variant % VARIANTS.length]}. The clothing must suit the person's gender presentation.`,
    `Background: ${STYLES[style].bg}.`,
    'Framing: vertical head-and-shoulders portrait, head in the upper third, a little space above the hair, camera at eye level, 85 mm lens look.',
    'Lighting: soft, flattering studio key light with gentle fill, catchlights in the eyes, sharp focus on the eyes, realistic natural skin texture (no plastic skin).',
    'Photorealistic. No text, no logo, no watermark, no frame.',
  ].join('\n')
}

/** Selfie normalisieren: nach EXIF drehen, max. 1536 px, JPEG */
export const normalize = input => sharp(input, { failOn: 'none' }).rotate().resize(1536, 1536, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 90 }).toBuffer()

/** ein Bewerbungsfoto (1024×1536, WebP) aus einem oder mehreren Selfies; versucht die Modelle der Reihe nach */
export async function portrait(selfies, style, variant, quality = 'high') {
  const list = Array.isArray(selfies) ? selfies : [selfies]
  let last
  for (const model of MODELS) {
    try {
      const r = await openai().images.edit({
        model,
        image: await Promise.all(list.map((b, i) => toFile(b, `selfie${i + 1}.jpg`, { type: 'image/jpeg' }))),
        prompt: prompt(style, variant),
        size: '1024x1536',
        quality,
        // gpt-image-1.5 zuerst: nur dort gibt es input_fidelity high, das Gesicht bleibt deutlich treuer (gpt-image-2 kennt den Parameter nicht, sonst 400)
        ...(model.startsWith('gpt-image-1') ? { input_fidelity: 'high' } : {}),
        output_format: 'webp',
        output_compression: 92,
        n: 1,
      })
      const b64 = r.data?.[0]?.b64_json
      if (!b64) throw new Error('NO_IMAGE')
      return Buffer.from(b64, 'base64')
    } catch (e) {
      last = e
      console.error('[gen]', model, e?.status ?? '', e?.message ?? e)
      // Inhalts- oder Schlüsselfehler: ein anderes Modell hilft nicht
      if (e?.status === 401 || e?.status === 429 || e?.code === 'moderation_blocked') break
    }
  }
  throw last ?? new Error('GEN_FAILED')
}

/** Vorschau: klein (480 px) mit einem Gitter aus weißen Diagonalen – das Gesicht ist gut zu sehen, das Foto aber nicht nutzbar */
// Wasserzeichen der Vorschau (26.12.2026): über dem Gesicht nur ganz leicht, damit man sich erkennt; Linien rundherum
// und das Band über der Brust verhindern die Nutzung. Die kleine Größe (480 × 720) tut den Rest.
export async function watermark(full) {
  const w = 480, h = 720
  const lines = []
  for (let x = -h; x < w + h; x += 38) {
    lines.push(`<line x1="${x}" y1="0" x2="${x + h}" y2="${h}" stroke="white" stroke-opacity="0.42" stroke-width="2.4"/>`)
    lines.push(`<line x1="${x}" y1="${h}" x2="${x + h}" y2="0" stroke="white" stroke-opacity="0.28" stroke-width="1.6"/>`)
  }
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
<defs><radialGradient id="f" cx="0.5" cy="0.3" r="0.3"><stop offset="0" stop-color="#000"/><stop offset="0.7" stop-color="#000" stop-opacity="0.8"/><stop offset="1" stop-color="#fff"/></radialGradient>
<mask id="m"><rect width="${w}" height="${h}" fill="url(#f)"/></mask></defs>
<g mask="url(#m)">${lines.join('')}</g>
<rect x="0" y="${h * 0.78}" width="${w}" height="${h * 0.07}" fill="white" fill-opacity="0.6"/>
<text x="${w / 2}" y="${h * 0.828}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="16" font-weight="700" fill="#032f60" fill-opacity="0.85" letter-spacing="1.5">VORSCHAU · dein-bewerbungsfoto.de</text></svg>`)
  return sharp(full).resize(w, h, { fit: 'cover' }).composite([{ input: svg }]).jpeg({ quality: 72 }).toBuffer()
}

export const toJpeg = buf => sharp(buf).jpeg({ quality: 94 }).toBuffer()

// Zuschnitte: Lebenslauf 35 × 45 mm (7:9) und quadratisch für LinkedIn/Xing. Das Gesicht sitzt im oberen Drittel des 2:3-Fotos.
export async function cropJpeg(buf, kind) {
  const img = sharp(buf)
  const { width: w, height: h } = await img.metadata()
  const ch = kind === 'sq' ? w : Math.round(w * 9 / 7)
  const top = Math.max(0, Math.min(h - ch, Math.round(h * (kind === 'sq' ? 0.06 : 0.02))))
  return img.extract({ left: 0, top, width: w, height: ch }).jpeg({ quality: 94 }).toBuffer()
}
