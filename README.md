# Bewerbungsfoto

KI-Bewerbungsfotos aus einem Selfie (+ bis zu 2 weitere, optional). Drei kostenlose Vorschauen mit Wasserzeichen (eine pro Stil, Qualität medium), dann ein Paket über Stripe (Konto MG Store, Mihailiuc Group SRL): Basis 4 Fotos in einem Stil 9,99 €, Komplett 12 Fotos in allen 3 Stilen 14,99 € (vorausgewählt, „Beliebt“), Pro 24 Fotos 19,99 €. Geld-zurück-Garantie, wenn man sich auf keinem Foto wiedererkennt (AGB 5a; Erstattung von Hand in Stripe). Läuft auf Railway.

## Variablen (Railway)

| Name | Wert |
| --- | --- |
| `OPENAI_API_KEY` | Schlüssel von platform.openai.com (vom Inhaber eingefügt) |
| `STRIPE_SECRET_KEY` | Geheimer Schlüssel des Stripe-Kontos MG Store (vom Inhaber eingefügt) |
| `DATA_DIR` | `/data` (Railway-Volume, dort liegen Selfies und Fotos; gelöscht nach 7 Tagen) |
| `OPENAI_IMAGE_MODEL` | optional, Standard `chatgpt-image-latest,gpt-image-2` (der Reihe nach versucht) |
| `PREVIEW_PER_IP`, `PREVIEW_PER_DAY` | optional, Grenzen der kostenlosen Vorschau (3 und 150) |
| `CONTACT_EMAIL` | optional, E-Mail im Impressum |
| `PUBLIC_URL` | optional, z. B. `https://example.com` |

Kosten bei OpenAI (gpt-image-1.5, 1024×1536): high ≈ 0,20 $, medium ≈ 0,05 $ pro Foto, dazu wenig für die Eingabebilder. Vorschau (3 × medium) ≈ 0,15 $; Basis ≈ 0,8 $, Komplett ≈ 2,4 $, Pro ≈ 4,8 $. `PREVIEW_QUALITY` (Standard `medium`) ändert die Qualität der Vorschau.
