# Daam motion signature

One short, recognisable motion used everywhere (the way Netflix uses its "N"): **the `[ DAAM ]`
brackets snap in and a lime shine sweeps across.** On add-to-cart the same idea plays on the
product: the phone photo turns slightly, flies into the cart icon, and the price tag shines with
a soft "tick".

| Where | What plays | Code |
| --- | --- | --- |
| Add to cart (store grid cards, product page) | photo flight → badge bounce → price shine → tick | `hooks/use-add-to-cart-signature.ts`, `components/motion/daam-signature/play-add-to-cart.ts` |
| Page open (store header logo, store intro cover) | mark snap + shine, then the STORE tag | `components/store/store-logo.tsx` (`signature`), `StoreIntro` |
| Loading (store + product loading screens) | mark on a 1.6 s loop | `DaamSignatureLoader` / `DaamSignatureMark play="loop"` |
| End of reels | 1080×1920 end-card, 2 s loop | `public/brand/daam-signature-endcard.html`, poster `public/brand/daam-signature-poster.svg` |

## Timing

**Mark** (`.daam-mark`, `app/globals.css` → "Daam signature"):

| t (ms) | |
| --- | --- |
| 0–380 | `[` and `]` slide in from ±0.6em, overshoot 0.07em at 60%, settle |
| 120–420 | `DAAM` fades in from 86% scale |
| 380–840 | lime band (46% of the word, skewed −16°) sweeps behind the word, left → right |
| 520–840 | STORE tag slides in 8px (store logo only) |

Loader loop (1.6 s): brackets snap in 0–22%, hold to 82%, open slightly and fade to 20% by 100%;
the shine sweeps at 24–56%.

**Add to cart** (`lib/signature/flight.ts` → `SIGNATURE_TIMING`):

| t (ms) | |
| --- | --- |
| 0 | cart is written (always, before any motion); a copy of the visible phone photo appears on top |
| 0–760 | copy flies along a quadratic arc (lifted 40–200px above the higher end) into the visible cart icon; turns up to ~20° on Y towards the cart, leans ~7° on Z, shrinks to the icon's size, fades in the last 20% |
| 760 | copy removed; cart icon rings and the badge bounces (`useCartBump`, held until now); tick plays |
| 760–1220 | light streak sweeps across the price tag in reading direction |

Total ≈ 1.2 s. If the photo is off-screen (e.g. scrolled past the gallery on a phone), the flight
starts from a 96px box on the tapped button. If no cart icon is visible, or the browser has no
Web Animations API, the cart is still written and only the shine + tick play.

## Easing

- Mark, shine, tag: `cubic-bezier(0.2, 0, 0, 1)` (Daam standard, `--ease-signature`); the
  bracket "snap" comes from keyframed overshoot, not a spring.
- Flight: `cubic-bezier(0.55, 0, 0.25, 1)` — slow lift-off, quick drop into the cart.
- Only `transform` and `opacity` animate. No motion runtime on store pages (WAAPI + CSS).

## Colours

| Token | Hex | Use |
| --- | --- | --- |
| ink | `#2b0f1c` | brackets, word, text |
| paper (ivory) | `#f4efe4` | ground; the light streak on the lime price tag |
| lime | `#d8f500` | the shine band behind the word; price tag |

Lime only ever sits **behind** ink text, never as text on a light ground.

## RTL, reduced motion, sound

- **RTL (Urdu):** the mark is the logo and stays LTR. The flight follows the real geometry (the
  header cart is on the left in Urdu) and the turn always leans towards the cart; the price shine
  sweeps right → left.
- **Reduced motion:** no flight, no shine, no bracket snap. Add to cart = photo and price dip in
  opacity for 240ms and the badge blinks. The loader becomes a gentle opacity pulse.
- **Sound:** a ~70ms two-partial chirp (triangle 1900→1250 Hz + sine 3800→3000 Hz) made with
  Web Audio — no audio file. Plays **only** on the user's add-to-cart tap (scheduled to land with
  the photo), never on page load. Quiet: peak gain 0.042 (35% of a 0.12 cap). Toggle with the
  speaker button in the store header (phones: next to Sort on the store home and next to the
  price on product pages); remembered in `localStorage["daam-sound-v1"]`. Default on, except
  default off for people whose device asks for reduced motion.

## Reel end-card

Open `public/brand/daam-signature-endcard.html` in Chrome (locally, or on the site at
`/brand/daam-signature-endcard.html`). It is 1080×1920 and loops every 2 s.

URL options: `?bg=ivory` (default) · `?bg=ink` · `?bg=transparent` · `?bg=key` (chroma green) ·
`?once` (play once, hold the end) · `?t=0.85` (freeze at 0.85 s) · `?tagline=0`.

The text uses **Bricolage Grotesque** (the Daam display face). Install it on the recording
machine (Google Fonts) or the page falls back to a bold system sans.

### Quick: screen-record

1. Open `…/daam-signature-endcard.html?bg=key&once` in a 1080×1920 window (Chrome DevTools →
   device toolbar → 1080×1920, zoom 100%) or record a window at that size with OBS.
2. Trim and encode (start 0.2 s in, 2 s long):

```sh
ffmpeg -ss 0.2 -i recording.mp4 -t 2 -vf "crop=1080:1920,fps=30" \
  -c:v libx264 -pix_fmt yuv420p -crf 16 -movflags +faststart daam-endcard.mp4
```

3. Put it at the end of the reel; in CapCut use **Chroma key** on the green if you want it over
   the last shot, or record with the default ivory ground for a clean end screen.

### Frame-exact (any headless browser)

`?t=` freezes the animation at any time, so you can screenshot 60 frames and join them. With
Playwright (Node) for example — **not run in this repo's sandbox**, no browser is installed here:

```js
// node record-endcard.mjs   (npm i -D playwright && npx playwright install chromium)
import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (let i = 0; i < 60; i++) {
  await p.goto(`http://localhost:3000/brand/daam-signature-endcard.html?bg=transparent&t=${(i / 30).toFixed(4)}`);
  await p.waitForTimeout(50);
  await p.screenshot({ path: `frames/f${String(i).padStart(3, "0")}.png`, omitBackground: true });
}
await b.close();
```

Then:

```sh
# MP4 (ivory or key ground)
ffmpeg -framerate 30 -i frames/f%03d.png -c:v libx264 -pix_fmt yuv420p -crf 16 daam-endcard.mp4
# With transparency (ProRes 4444 for Premiere/Final Cut, or WebM VP9 alpha for the web)
ffmpeg -framerate 30 -i frames/f%03d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le daam-endcard.mov
ffmpeg -framerate 30 -i frames/f%03d.png -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 18 daam-endcard.webm
```

`public/brand/daam-signature-poster.svg` is the settled frame (shine mid-sweep) for a thumbnail or
a still end screen; delete its first `<rect>` for a transparent background.
