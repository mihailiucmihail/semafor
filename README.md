# Bewerbungsfoto

KI-Bewerbungsfotos aus einem Selfie (Deutschland). Kostenlose Vorschau mit Wasserzeichen, dann 4 Fotos für 9,99 € über Stripe (Konto MG Store, Mihailiuc Group SRL). Läuft auf Railway.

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

Kosten: ein Foto ≈ 0,2 $ bei OpenAI (Qualität high, 1024×1536). Eine Bestellung = 4 Fotos ≈ 0,8 $.
