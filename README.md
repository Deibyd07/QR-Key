# QRKEY — QR Generator for Keychains

A precision QR code generator optimized for printing on small keychains (~3×3 cm). Built with vanilla HTML, CSS, and JavaScript — no frameworks, no build tools, no server required.

**Open `index.html` directly in any browser and it works.**

![QRKEY Preview](https://raw.githubusercontent.com/Deibyd07/QR-Key/main/preview.png)

---

## Features

- **Maximum simplicity** — always uses error correction level `L` to produce the fewest possible modules, making the QR readable even at very small print sizes
- **Auto URL cleaning** — strips tracking parameters (`usp`, `utm_*`, `fbclid`, `gclid`, etc.) before encoding, shortening the URL and reducing QR complexity without breaking the destination link
- **Auto protocol** — paste any URL with or without `https://`; it gets normalized automatically
- **Real-size preview** — 113×113 px container (= 3 cm at 96 DPI) shows exactly how the QR will look on the keychain
- **QR version indicator** — displays the QR version and module grid size with a color-coded status (green ≤ v5, yellow ≤ v10, red > v10)
- **Export PNG** — 354×354 px canvas (= 3 cm at 300 DPI), guaranteed white background, ready for print
- **Export SVG** — scalable vector with `viewBox="0 0 100 100"`, ready for any print software
- **100% offline** — all QR generation happens in the browser; no data is sent to any server

---

## Usage

1. Clone or download the repository
2. Open `index.html` in your browser
3. Paste any URL (Google Drive, short links, custom domains, etc.)
4. Click **Generar QR** or press `Enter`
5. Download as **PNG** (for digital printing) or **SVG** (for vector/imprenta)

---

## URL Cleaning

Long URLs produce denser, harder-to-scan QR codes. QRKEY automatically removes known tracking parameters that don't affect the destination:

| Parameter | Source |
|-----------|--------|
| `usp` | Google Drive / Gmail |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id` | UTM Analytics |
| `fbclid` | Facebook Ads |
| `gclid`, `dclid`, `gbraid`, `wbraid` | Google Ads |
| `_ga`, `_gl` | Google Analytics |
| `mc_cid`, `mc_eid` | Mailchimp |

When parameters are removed, a green notice shows the exact URL that was encoded in the QR.

**Example:**
```
Input:   https://drive.google.com/file/d/15DZCky.../view?usp=drivesdk
Encoded: https://drive.google.com/file/d/15DZCky.../view
```

---

## Export Specifications

| Format | Size | Resolution | Use case |
|--------|------|------------|----------|
| PNG | 354 × 354 px | 300 DPI (3 cm) | Digital files, WhatsApp, email |
| SVG | Scalable | Vector | Laser engraving, imprenta, Illustrator |

---

## Project Structure

```
├── index.html   # Markup and layout
├── style.css    # Design system (dark industrial aesthetic)
└── app.js       # QR generation, URL cleaning, export logic
```

**Dependencies (CDN, loaded once):**
- [`qrcode`](https://github.com/soldair/node-qrcode) via jsDelivr — QR generation
- [Bebas Neue](https://fonts.google.com/specimen/Bebas+Neue), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), [Outfit](https://fonts.google.com/specimen/Outfit) via Google Fonts

After the first load, the page works entirely offline (fonts are cached by the browser).

---

## Technical Notes

- Error correction level is always **L** — lowest redundancy, fewest modules
- QR version is auto-detected from the encoded URL length; no manual selection needed
- The quiet zone (white border) is set to **1 module** — sufficient for modern scanners, maximizes QR size in the print area
- PNG export draws on an explicit white canvas before compositing the QR, ensuring no transparent background issues

---

## License

MIT — free to use, modify, and distribute.
