# Daam project handoff

## 2026-12-26 — Claude (Opus 5.5, subagent): Daam motion signature (branch `feat/signature`)

- **What (owner-approved idea: one short recognisable motion, like Netflix's N).** The `[ DAAM ]` brackets snap in and a lime shine sweeps behind the word. Reused: (1) **add to cart** on store grid cards and the product page — the visible phone photo is copied, turns slightly (rotateY ≤ ~20° towards the cart, small Z lean), flies along an arc into the visible cart icon (bottom bar on phones, header otherwise), the cart badge bounce now waits for the landing, then a light streak sweeps across the price tag and a soft "tick" plays; ≈1.2 s total. The cart is written first, always; Buy now is unchanged (it navigates away). Store search suggestions have no add buttons, so nothing there. (2) **page open**: store header logo plays the mark once per page load; the once-per-visit store intro cover now shows the mark + STORE tag (1.1 s). (3) **loading**: looping mark on `(store)/loading.tsx` (role=status) and the product loading screen, above the existing skeletons. (4) **reels**: `public/brand/daam-signature-endcard.html` (1080×1920, 2 s CSS loop; `?bg=ivory|ink|transparent|key`, `?once`, `?t=` freeze for frame-exact capture, `?tagline=0`), `public/brand/daam-signature-poster.svg`, `docs/motion-signature.md` (timing, easing, colours, ffmpeg recipes).
- **How:** WAAPI + CSS only, no `motion` runtime on store pages. Pure maths in `lib/signature/flight.ts` (arc, turn direction, landing scale, source/target choice, keyframes) and `lib/signature/sound.ts` (tick partials, on/off resolution); DOM player `components/motion/daam-signature/play-add-to-cart.ts`; Web Audio tick `tick-sound.ts` (no audio file); `DaamSignatureMark`/`DaamSignatureLoader`; `SignatureSoundToggle`; hooks `use-add-to-cart-signature.ts`, `use-signature-sound.ts`; `lib/store/cart-land.ts` holds the badge bump until landing (`use-cart-bump.ts` reads it). Markup contract: `data-signature-card` / `-image` / `-price`, `data-cart-target="2|1"`. CSS block "Daam signature" in `app/globals.css` (tokens only). Main Daam light theme kept.
- **Sound:** only on the user's add-to-cart tap (scheduled to land with the photo), never on load; peak gain 0.042; speaker toggle in the store header (sm+), and on phones next to Sort on the store home and next to the price on product pages; remembered in `localStorage["daam-sound-v1"]`; default on, default off for reduced-motion users (explicit choice wins). Turning it on plays one preview tick.
- **RTL / reduced motion:** turn leans towards the real cart position (mirrors in Urdu); price shine sweeps right→left in Urdu; the mark stays LTR (logo). Reduced motion: no flight/shine/snap; photo + price dip in opacity, badge blinks, loader pulses opacity.
- **Strings:** `DaamStore.soundToggle`, `soundOn`, `soundOff` (en + ur). No prices or catalogue data touched.
- **Checks run myself:** `pnpm lint` ✓, `pnpm typecheck` ✓, `pnpm test` ✓ (220 tests; base 195 — new `lib/signature/{flight,sound}.test.ts`, `components/motion/daam-signature/{play-add-to-cart,daam-signature-mark}.test.*`, landing case in `hooks/use-cart-bump.test.ts`), prettier ✓. `next dev --webpack`: `/en/store`, `/ur/store` (dir=rtl), a product page en + ur, `/en|ur/store/cart`, `/en/store/brands`, `/brand/daam-signature-endcard.html`, `/brand/daam-signature-poster.svg` all 200; signature attributes, toggle (en + ur label) and `daam-*` keyframes present. Poster SVG rasterised with ffmpeg and looked at (fallback font). **Not checked:** the flight/shine/sound in a real browser (no headless browser here — jsdom has no layout/WAAPI), 360px header fit with the toggle (hidden below sm for that reason), Safari/WebKit Web Audio, the end-card HTML rendering, Urdu wording by a native reader. No MP4 rendered (no headless browser).
- **Seen, not caused here:** dev still logs "encountered URL data during prerendering" for `/[locale]/store` (noted in the entry below).
- **Next:** owner tries add-to-cart on the preview (phone + desktop, en + ur) and says yes before anything goes to main.

## 2026-12-26 — Claude (Opus 5.5, subagent): marketplace browse motion (branch `feat/browse-motion`)

- **Scope (owner: "browse pages have no animation"):** marketplace home, `/phones` (+ brand/model/city browse), `/brands`, listing cards, listing detail page, marketplace bottom nav. Theme, colours, fonts and layout unchanged.
- **Same system as the store motion:** CSS-only, new block "Daam browse motion" in `app/globals.css` right after "Daam Store motion"; reuses the store keyframes (`store-enter`, `store-rise`, `store-pop`, `store-tag-swing`, `store-badge-bump`) and tokens (`--duration-*`, `--ease-standard`, 30ms stagger, max 8). Helpers in new `lib/browse/motion.ts` (`browseReveal`, `browseScrollReveal`, `browseStagger`, `browseColumn`, `tabTravel`, `resultsMotionKey`) only set `--i` / `--col` / keys. `browse-client.tsx` no longer imports `motion/react` (`LazyMotion domMax` + `AnimatePresence` + layout animations removed), so `/phones` drops the Motion layout features from its JS.
- **What moves:** home: heading + search bar fade/rise in, hero carousel's active photo settles from a 4% zoom on load and on each slide (scale only, so the LCP image is never faded), carousel pauses on hover/focus and doesn't auto-advance under reduced motion, carousel arrows/tabs/CTAs press down; fresh listing cards and the seller strip rise in on scroll. `/phones`: heading, intro and search row cascade in; first 8 cards cascade in, the rest rise in on scroll (column-offset cascade); a filter/sort change re-keys the grid so the new results cascade in again (typing only animates newly matching cards); active filter chips pop in. `/brands`: heading + tiles cascade in, the rest on scroll. Cards (listing, home market card, brand tile): 4px hover lift + slow 500ms photo zoom on mouse/trackpad only (`hover: hover` + `pointer: fine`), lift on keyboard focus too; save star bounces when toggled. Listing page: info panel fades/rises in, price tag swings into place (mirrored in RTL), description/specs/aside and similar cards rise in on scroll, desktop main photo zooms on hover and cross-fades when a thumbnail is picked (not on first paint). Bottom nav: the sand pill slides over from the previous tab (CSS `translate` by `--from` × 20vw, mirrored in RTL; only the fill slides, the icon stays).
- **Fixes on the way:** hero carousel slid the wrong way in Urdu (track used `translateX(-n%)` in RTL, showing empty space); now `rtl:` flips it. Brand tile arrow in RTL was `rotate-90` (pointed down-right); now mirrored to point up-left, hover nudge mirrored.
- **Reduced motion:** everything above is inside `@media (prefers-reduced-motion: no-preference)` and also off under `data-reduced-motion`; the save star gets the store's opacity blink. Only transform/opacity/translate/scale animated; entrances use `backwards` fill and start at 0.3 opacity (same as store) for LCP.
- **Checks run myself:** `pnpm lint` ✓, `pnpm typecheck` ✓, `pnpm test` ✓ (200 tests; 5 new in `lib/browse/motion.test.ts`), prettier ✓. `next dev --webpack`: `/en`, `/ur`, `/en/phones`, `/ur/phones`, `/en/phones?sort=low&brand=apple`, `/en/phones/apple`, `/en/phones/apple/iphone-14-pro`, `/en/brands`, `/ur/brands`, `/en/listing/iphone-14-pro-256gb-d0002ex4`, `/ur/listing/…` (dir=rtl) all 200 with the `browse-*` classes in the HTML and the keyframes in the served CSS. Because Tailwind here only runs through the Turbopack loader, `--webpack` dev serves globals.css without Tailwind utilities; I compiled globals.css with the repo's own `@tailwindcss/node` + oxide scanner (script outside the repo) to confirm the new arbitrary/RTL utilities (`[transform:translateX(calc(var(--slide)*-100%))]`, its `rtl:` twin, `rtl:-scale-x-100`) are generated. **Not checked:** how it looks/feels in a real browser (no browser binary in this sandbox), 360px screenshots, Lighthouse/LCP numbers, real device touch behaviour.
- **Seen, not caused here:** dev logs "encountered URL data during prerendering" for `/[locale]/phones/[brand]` and `/[locale]/listing/[slugId]` (params awaited outside Suspense); same with my changes stashed.
- **Next:** owner looks at the preview; nothing goes to main without his yes. Merge note: CSS is a separate block after the store block; `browse-client.tsx` was re-indented by removing the `LazyMotion` wrapper.

## 2026-12-26 — Claude (Opus 5.5, subagent): store look — light theme, own search, new cart (branch `feat/store-look`)

- **Colour (owner: "maroon theme is wrong, keep the theme as it is").** Store header, bottom "Store menu" bar, footer and the logo intro no longer use the dark plum (`bg-ink`) fill. They now use the marketplace treatment: ivory `bg-background` + `text-foreground`, thin `border-border` rule, `bg-surface` bottom bar with a lime pill behind the active icon, outlined cart button that turns lime on hover, `bg-muted` footer. `[ DAAM ]` + lime STORE chip and the lime "ordering opens soon" notice kept. No new colours; semantic tokens, so dark mode follows the site's dark tokens. Store cards that sit on `bg-white` now set `text-ink` so they stay readable in dark mode. Removed lime-on-light hover text.
- **Search (owner: "store search is the same as the marketplace").** New `components/store/store-search.tsx`: combobox/listbox with instant suggestions (photo thumb, model, variant, price/"Price soon"/status), "See all results", recent searches (localStorage `daam-store-recent-v1`, max 5, clearable), popular brand chips on focus (the old brand picker, same cascade motion), clear button, ↑/↓/Enter/Esc (Esc closes, second Esc clears), live result count for screen readers, RTL-safe. Store home: big hero search filters the grid as you type, grid ordered by the same ranking ("Best match" sort label while searching); header search on other store pages + a search icon on phones; the header search is hidden on the store home (it has the big one). Header suggestions come from new `GET /api/store/suggest?q=` (Daam Store phones only, 6 rows, public catalogue data). Pure logic in `lib/store/search.ts` (normalise, score, rank, variant split, recent list) and `lib/store/suggest.ts`; "Hot right now" picker moved to `lib/store/hot.ts` (shared by store page + empty cart).
- **Cart (owner: "I don't like the cart").** `components/store/store-cart-view.tsx` rewritten: photo thumbs, model + variant chip, stepper (1–5, minus disabled at 1), per-line subtotal + "each" price, remove with an Undo toast (puts the line back where it was), order summary (subtotal, delivery "Calculated at checkout", "Total before delivery") sticky on desktop, sticky total/checkout bar on phones above the store bottom bar, shimmer skeleton, empty state with a lime icon, button back to the store and 4 "Hot right now" phones (server-rendered `components/store/store-cart-hot.tsx` in Suspense). Checkout still disabled with the honest notice; no payment, delivery price or order sending added. Cart helpers added in `lib/store/cart.ts` (`MAX_QTY`, `cartSummary`, `lineTotal`, `removeFromCart`, `restoreCartItem`, `insertCartItem`).
- **Other:** `getTrendingSlugs` now uses `"use cache"` + `cacheLife` (5 min) instead of `fetch(..., { next: { revalidate } })`; this removed the dev "unstable `Date.now()` while prerendering" error on `/store` and the cart. `STORE_STATS_URL` moved to `lib/store/stats-url.ts` (client beacon imports it; `trending.ts` is now `server-only`). en + ur strings added (31 keys each). No prices, names or catalogue data changed.
- **Checks run myself:** `pnpm lint` ✓, `pnpm typecheck` ✓, `pnpm test` ✓ (195 tests; base was 176 — new: `lib/store/{search,hot,cart,suggest}.test.ts`, `components/store/{store-search,store-cart-view}.test.tsx`), prettier ✓ on changed files. `next dev --webpack`: `/en/store`, `/ur/store` (dir=rtl), `/en/store/cart`, `/ur/store/cart`, a product page en + ur, `/en/store/brands`, `/api/store/suggest?q=iphone 15` all 200; no `bg-ink` left in store HTML. **Not checked:** real-browser look (no headless browser in this sandbox), 360px screenshots, dark mode by eye, Urdu wording by a native reader.
- **Seen, not caused here:** with the Date.now error gone, dev now shows "encountered URL data during prerendering" for `/[locale]/store` (the page awaits `searchParams` outside Suspense; was already the case, previously hidden behind the Date.now error). `/phones/box-packed` logs a NEXT_REDIRECT instant-validation note (its intended redirect to /store).
- **Next:** owner reviews the preview; nothing to main without his yes.

## 2026-12-26 — Claude (Opus 5.5, subagent): Daam Store motion (branch `feat/store-motion`)

- **Scope:** store only (`app/[locale]/(store)/**`, `components/store/**`, `components/daam/daam-store.tsx`). Theme, colours, fonts and layout unchanged; the existing store logo intro is kept.
- **CSS-only, no motion runtime on store pages** (same approach as `perf(frontend)` b18420e). New block "Daam Store motion" in `app/globals.css`; helpers `lib/store/motion.ts` (`storeStagger`, `storeColumn`, `storeReveal`) only set `--i` / `--col`.
- **What moves:** hero text + highlight rows fade/rise in on load (30ms stagger, max 8); product cards: first 8 on load, the rest fade/rise as they scroll into view (`animation-timeline: view()`, column-offset cascade; browsers without it just show the cards); hover lift (4px) + slow photo zoom on cards, hot strip, "More from Daam Store" and brand tiles (mouse/trackpad only); small press-down on store buttons; cart icon rings like a bell and the count badge bounces when an item is added (`hooks/use-cart-bump.ts`; first read is the baseline so page loads don't animate), header and bottom bar; brand picker under the header search now fades/slides both in and out (always mounted, `inert` while closed) with chips cascading in; product price tag swings into place (mirrored in RTL); store page transition via `app/[locale]/(store)/template.tsx`; store-shaped shimmer skeletons (`components/store/store-card-skeleton.tsx`, new `store/[slugId]/loading.tsx`); cart rows / summary fade in.
- **Reduced motion:** all of the above off under `prefers-reduced-motion` (and `data-reduced-motion`); the badge gets a short opacity blink instead. Entrance animations use `backwards` fill so no element keeps a transform afterwards; load entrance starts at 0.3 opacity so above-the-fold text still counts for LCP.
- **Checks run myself:** `pnpm lint` ✓, `pnpm typecheck` ✓, `pnpm test` ✓ (193 tests, 5 new: `lib/store/motion.test.ts`, `hooks/use-cart-bump.test.ts`). `next dev --webpack` (Turbopack can't resolve the symlinked node_modules in this worktree): `/en/store`, `/ur/store` (dir=rtl), a product page en + ur, `/en/store/brands`, `/ur/store/cart` all 200 with the motion classes in the HTML and the keyframes in the compiled CSS. **Not checked:** how it looks in a real browser (no headless browser in this sandbox), 360px screenshots, Lighthouse.
- **Seen, not caused here:** dev logs "Next.js encountered the unstable value `Date.now()` while prerendering" on `/[locale]/store`; it also appears with these changes stashed.
- **Next:** owner looks at the preview and says yes before anything goes to main.

## 2026-12-26 — Claude (Opus 5.5): brands + admin-lock combined on `feat/finish-store-run`

- Merged `fix/brands-page` and `fix/admin-lock-honest-login` onto current main (after #10). `messages/en.json` and `messages/ur.json` conflicted; resolved key by key, keeping both sides' strings (no key had two different values). This handoff file kept both entries.
- **Checks run:** lint ✓, typecheck ✓, 188 unit tests ✓, prettier ✓ on changed files. Not merged to main; waiting for the owner's OK.
- **Still open from the 25 Dec worker run:** `lib/mock/daam-store-specs.ts` is still empty (the whatmobile specs + warranty workers' results never reached the repo; whatmobile is not reachable from this sandbox). The market-price results and the store motion work are not in any branch. Owner decisions still open: store "Buy now" destination (WhatsApp vs COD form) and the new margin table on the ~1,400 catalogue phones. `deploy/daam-live` is an older line (17 ahead, 10 behind main) and was left alone.

## 2026-12-26 — Claude (Opus 5.5): All brands page fixes (branch `fix/brands-page`)

- **One shared count.** New `lib/domain/brand-counts.ts`: `countBrandListings()` (wraps `filterListings`, so Redmi + Poco count under Xiaomi per master plan §5) and `brandsWithListings()`. The `/brands` page and the browse brand dropdown (`components/marketplace/browse-client.tsx`) both use it, so Xiaomi now shows 60 on both (was 15 vs 60). `matchesBrand`/`CHILD_BRANDS` moved into `lib/domain/browse.ts`. Tests: `lib/domain/brand-counts.test.ts`.
- **Zero-listing brands hidden** (the "Other — No listings yet" tile is gone); empty state added if no brand has listings.
- **Taglines.** Generic "Explore the collection" / old marketing lines removed. `BrandTile` takes an optional `tagline`; short factual lines per brand live in `Brands.taglines` (en + ur, server-only namespace). No prices or claims. Brands without a tagline key (e.g. a new Supabase brand) show none.
- **Checks run myself:** typecheck ✓, lint ✓, 169 unit tests ✓. Dev server + headless Chrome on `/en/brands` and `/ur/brands` at 360px and 1280px: no horizontal overflow, 24 tiles, smallest tile 156×144px (≥44px), RTL dir set, browse dropdown shows Xiaomi (60). Not merged, no PR.
- **Next:** owner reviews taglines (Urdu wording should get a native read).

## 2026-12-25 (23:55) — Claude (Opus 5.5): new margin tiers on coming-soon prices

Owner gave new tiers on a call (market price → added): under 10k +1,500; 10k +2,000; 20k +3,000; 30k +4,000; 40k +5,000; 50k +6,000; 60k +7,000; 90k +11,000; 150k +12,500; 200k +14,000; 250k +16,000; 300k +22,000; 400k +25,000; 500k +30,000; 600k +37,500 (owner said 35–40k). Gaps between the spoken points were filled by holding the lower tier. Applied to the 91 coming-soon phones that have a whatmobile market price (`lib/mock/daam-coming-soon.ts`; script `/home/claude/r2/new_margin.py`). The owner's own catalogue prices (`lib/mock/daam-catalog.ts`) are unchanged: there is no market price on file for them, and it is not yet known whether they are market or final prices.

## 2026-12-25 (late night) — Claude (Opus 5.5): removed never-released store phones; owner pricing note recorded

- Owner said on a call to remove store phones that never launched. Removed 61 names from `lib/mock/daam-catalog.ts` that I'm confident never shipped (e.g. Galaxy S11/S11 Plus/S11e, Note 22 Ultra, Note 20 Plus, S30 Ultra, Z Fold Lite, Oppo Find X4, Find N Flip, Xiaomi Mi 7, Mi Mix 5, Poco F2, iPhone Duo, Tecno Phantom Ultimate). Names I wasn't sure about stay (e.g. Redmi 7 Pro, Oppo A6 2020, Infinix Hot 11 Pro, Galaxy C9, Galaxy M20s) — owner to confirm.
- **Owner pricing note — recorded only, NOT applied to any price** (owner: "likh do, lagana nahi hai"). The note that had been pasted as a product name said: phones that are not discontinued carry a 15% discount; discontinued phones show a "Not available" tag; keep a Rs 2,000 margin on each. On the 25 Dec call the owner said "fifty" percent; the written note says 15%. Confirm the figure before anything is built. Showing a struck-through "was" price that was never charged would be a misleading discount claim, so any discount display should use a real previous price.

## 2026-12-25 (night) — Claude (Opus 5.5): store product pages, fast lossless photos, live trending

Branch `feat/store-page-fast-photos` (commit 072fec3, preview dpl_81UiSSseG2c4JdA4ftPPaL7fB4qJ READY).

- **Store vs marketplace split.** Daam Store phones now link to `/store/[slug]-[shortId]` (`app/[locale]/(marketing)/store/[slugId]/page.tsx`): store header (`components/store/store-header.tsx`), gallery, buy box (`components/store/store-buy-box.tsx`, shared cart in `lib/store/cart.ts`), specs and "More from Daam Store" (`moreFromStore`). No city, listed time, views, seller, IMEI, meetup safety or marketplace "similar". Old `/listing/...` links to store phones redirect. `findListingBySlugId` no longer returns store phones.
- **Photo speed.** Cards were downloading the 1600px original (~0.6–1.6 MB each). `/home/claude/r2/gen_variants.py` makes pixel-checked lossless WebP copies at `phones/w480/...` and `phones/w960/...` on R2. `components/daam/catalog-image.tsx` + `catalogPhotoUrl()` pick the copy that fits the slot; full-screen viewer still gets the original. Hero copy is ~130 KB vs ~616 KB.
- **Trending.** New Cloudflare Worker `daam-stats` (https://daam-stats.qzm-daam.workers.dev) + D1 `daam-stats` (table `views(day, pid, n)`). `StoreViewBeacon` posts one view per session per store slug; the worker counts at most one view per IP-hash per phone per hour and stores no personal data. `/trending?days=7` feeds "Hot right now"; while data is thin it tops up with premium in-stock phones.
- **Fixes.** `proxy.ts` matcher was `.*\..*` inside a JS string (= any char), so every non-root URL without `/en` or `/ur` 404'd; now escaped. Removed a duplicate "Apple iPhone 18 Pro" entry whose name was a pasted owner note (pricing rule: 15% discount on non-discontinued phones + 2k margin — NOT applied, owner to confirm). Removed the fake "Secure checkout" badge; "Buy now" no longer says an order was sent.
- **Checks run:** lint ✓, typecheck ✓, 163 unit tests ✓, preview: store grid serves `w480` photos and `/en/store/...` links, product page renders store layout, bare `/phones/box-packed` returns 200.
- **Not done / open:** whole-site audit (forked, read-only) found: login is fake OTP, sell flow saves nothing, messages and notifications are demo, `/admin` open without login, store has no orders table or checkout, every page carries the "Frontend preview" banner (correctly, since listings are sample data). Go-live order: SMS provider + real OTP → create-listing action with R2 photo upload → read pages from Supabase → store orders → remove preview banners. ~100 never-released store names (Galaxy S11 etc.) still listed, pending owner OK.

This is the shared handoff for Codex, Claude and the project owner. Read the latest entry before starting work. After each work session, add a dated entry at the top describing who worked, what changed, actual checks and their results, unfinished work, relevant commits/uncommitted files, and the next concrete step. Mark information reported by another agent separately from what you verified. Never record secrets, phone numbers or full IMEIs.

## 2026-12-25 (evening) — Claude (Opus 5.5): Muse photo batch 1 + studio remakes live

Imported 23 Muse zips: 5 DAAM-MISSING (Apple, Samsung, Xiaomi parts) and 15 DAAM-REDO (the 79 rejected sets). Before importing I checked every hero photo on contact sheets and spot-checked all 4 angles on samples; all were real-studio quality. The photos were converted to lossless WebP with a pixel check (0 PNG fallbacks), uploaded to R2 under `phones/new/...`, and matched to exact Daam names (`ingest.py` now also matches "+" = "plus" and folders with no number prefix). 744 store names now have photos (235 older sets plus 509 new), up from 244. Muse skipped models whose design it could not verify; many store names are unreleased or rumoured models (e.g. Galaxy S11, Note 22 Ultra, Note 20 Plus), and those stay as placeholders. Typecheck, lint and 161 tests pass.

## 2026-12-25 (later) — Claude (Opus 5.5): removed non-studio catalog photos

The owner flagged some photos as not studio-looking (iPhone 17 / 17 Pro). I reviewed all 316 hero photos on contact sheets and removed 78 model sets. 5 were cartoon-like 3D renders (iPhone 17, 17 Pro, 17 Pro Max, 16 Pro, 16 Pro Max). 73 were flat mockups on a pasted white base: most LG, Sony, Huawei, Honor and itel, Asus, Nokia C/G, Galaxy S20 FE–S23 and others. Their 312 files were deleted from R2. The `daam-photos` Worker cache namespace moved to `/v2/`, so deleted files now return 404 and writes clear the cache. 79 store names lost their photos and show the placeholder until Muse remakes them; the list is in the workspace `removed_entries.json`, and the brief is on the QZM board under `daam-missing-photos`. 244 store names keep photos. Typecheck and all 161 tests pass. Only hero photos were reviewed, not angles 02–04.

## 2026-12-25 — Claude (Opus 5.5): studio photos on the box-packed Daam store

**What changed (branch `feat/daam-store-catalog-images`, preview only, not merged to main).**

- 129 store phones in `DAAM_PHONES` now show 4 studio photos each (hero, camera, profile, pedestal), 492 files in `public/phones/catalog/<brand>/<model>/0N-*.webp`. The source is the owner's Muse studio set (10 zips, 321 models), not new generations.
- Photos are lossless WebP. Every file was checked pixel-identical to its source PNG at conversion time; 0 PNG fallbacks. I re-checked a random sample afterwards (all identical). About 300 MB in total.
- `lib/mock/daam-store-images.ts` (generated): maps the exact store phone name to its 4 paths. `lib/mock/marketplace.ts` uses it for `imageUrl`, `gallery` and `imageCount`.
- `components/daam/daam-store.tsx` and `app/[locale]/(marketing)/phones/box-packed/page.tsx` render the photo instead of the placeholder glyph. The listing detail page uses `gallery`.
- Next's image optimizer would re-encode with loss, so `lib/catalog/catalog-photo.ts` (`isCatalogPhoto`) sets `unoptimized` on `/phones/catalog/*` in `listing-card.tsx` and `listing-gallery.tsx`.
- The other 192 Muse models (LG, older OnePlus/ZTE and others) are not in the store list, so they are not added.

**Checks I ran myself.** `pnpm typecheck` is clean and `pnpm lint` is clean. `pnpm test`: 157 pass and 1 fails. The failing test is `lib/data/catalog.test.ts` (ZodError, `image_url` undefined in the model rows mock). **It already fails on HEAD 47b1397 without these changes** (checked with `git stash`), so this branch did not cause it. Not checked: a production build, 360px, RTL and screenshots. Use the Vercel preview for those.

**Update, same day: photos moved to Cloudflare R2.** The 492 photos now live in the owner's R2 bucket `daam-phones`. The `daam-photos` Worker serves them at `https://daam-photos.qzm-daam.workers.dev/phones/...` with year-long immutable caching; writes need a bearer token that is kept outside the repo. `public/phones/catalog/` was removed from the branch, and `lib/catalog/catalog-photo.ts` now accepts the R2 base. New test: `lib/catalog/catalog-photo.test.ts` (3 tests pass). Muse is making the missing 1,432 models (4 photos each) and delivers them as `DAAM-MISSING-*.zip`. The workspace script `ingest.py` does the lossless conversion with a pixel check, uploads to R2 and regenerates `lib/mock/daam-store-images.ts`. Later: serve the photos from a custom domain instead of workers.dev once Daam has a domain on Cloudflare.

**Update 2: "coming soon" phones + more matches.** A bug stopped names ending in 5G/4G from matching. After fixing it I kept only the safe matches (9 more store phones), because some 4G and 5G variants look different. The 185 Muse models Daam doesn't stock are now in the store (`lib/mock/daam-coming-soon.ts`) with a lime "Coming soon" badge (clock icon), a "Will be available soon" button and no buy actions. Their prices are the market price from whatmobile.com.pk on 2026-12-25 plus the owner's margin tiers: under 10k +2,000, 10k +3,000, 30k +3,500, 40k +4,500, 50k +5,000, 70k +6,500, 90k +9,000, 100k +10,000, 200k +13,000, 400k +16,000. 94 have no current market price and show "Price soon". All 323 store phones now have photos on R2. I also fixed `lib/data/catalog.test.ts`: its mock lacked `image_url`. With that, `pnpm test`, typecheck and lint all pass. The margin tiers apply only to the coming-soon phones; the owner's existing catalogue prices are unchanged.

**Next step.** The owner reviews the preview. Merge to main only on his go-ahead. Optional: fix the catalog test mock (add `image_url`), and later move `models.image_url` to these photos via a Supabase migration.

## 2026-11-13 — Claude (Opus): CONFIRMED design direction = the hard-edge `.dc.html` pack

**Important for anyone touching the visual design.** There are TWO design packages in play and they are NOT the same:

1. `design-references/daam/` — a warm, soft, rounded **`daam.`** system (lowercase logo, clay/brown accents, pill buttons, Instrument/serif accent). This is an **older/alternate** direction. **The user rejected it. Do NOT use it, do NOT merge it in.**
2. The **`.dc.html` files** the user supplied (Daam Market / Browse / Listing Detail / Sell / Account / Messages / Login / About / Contact / Help / Admin ×6 / Shops Directory / Shop Profile / App) — a **bold hard-edge editorial** system. **This is the target.** Its README states the tokens explicitly: Ink `#2B0F1C`, Ivory `#F4EFE4`, **Lime `#D8F500`**, `#FFFFFF` cards, Bricolage Grotesque (display + prices) + Inter (body), **`[ DAAM ]` bracket wordmark**, **2px solid `#2B0F1C` borders everywhere**, **radius 0**, hard shadow `6px 6px 0 #2B0F1C`; status chips PTA green `#cfe8c4`/`#234016`, Non-PTA `#f3d9c4`, scheduled `#f3e0b8`, draft `#e3dccb`.

Mid-session I mistakenly converted the app to package #1 (warm) and then **reverted it back to package #2 (hard-edge)** at the user's instruction. The tokens in `app/globals.css` + `lib/design/tokens.ts`, fonts in `app/[locale]/layout.tsx` (Bricolage + Inter), the `[ DAAM ]` logo in `components/marketplace/site-shell.tsx`, and the lime hero-accent blocks in the home page are all back to the hard-edge values. Verified: lint, typecheck, 158 unit tests pass; home screenshot shows `[ DAAM ]` + lime "Better deals." block + lime CTAs + hard-edge search/cards.

## 2026-11-12 — Claude (Opus): editorial reskin to the dc.html design

**What changed.** Re-skinned the existing app to the new "dc design" visual identity the user supplied as `.dc.html` files (bold editorial: Ink `#2b0f1c`, Ivory `#f4efe4`, Lime `#d8f500`, Bricolage Grotesque display + Inter body, radius 0, 2px solid-ink borders, hard `6px 6px 0` shadow, `[ DAAM ]` bracket wordmark, bilingual EN + Roman Urdu). This was a **token-level** change so it cascades across the whole app, plus targeted per-page cleanups — no new routes or features (did not build the deck's net-new Admin/Shop/App pages; those are later-phase and need the user's go-ahead).

- `app/globals.css`: palette, `--radius-* : 0px`, semantic tokens (`--primary: lime` on ink, border/input/ring = ink, `--shadow-lift: 6px 6px 0`), base `h1–h4` → display font (Nastaliq under `:lang(ur)`). `--destructive-text` now `var(--color-danger-ink)` (readable on ivory; dark mode unchanged).
- `lib/design/tokens.ts` mirrors the new palette; `lib/design/tokens.test.ts` updated (`destructiveText` now `dangerInk`) so the globals↔tokens sync + WCAG pairs stay green.
- `app/[locale]/layout.tsx`: fonts swapped to `Bricolage_Grotesque` + `Inter` (Noto Nastaliq still `/ur`-only).
- `components/marketplace/site-shell.tsx`: header + footer logo → `[ DAAM ]` bracket wordmark.
- Home hero + seller section accents → lime highlight blocks; home/login/admin-campaign-form large rounded panels (`rounded-2xl`/`rounded-[28px]`) → `rounded-card` (=0) with 2px ink borders. Warm brown eyebrows (`text-clay-ink`) kept on purpose — they match the dc.html design.

**Verified myself (not just reported).** `pnpm lint` clean, `pnpm typecheck` clean, **158 unit tests pass** (was a failing `destructive text on paper` contrast case at 2.39:1 → now `dangerInk` at ~6.7:1). Visually confirmed via Playwright screenshots at 1440px: home EN + UR, browse EN, and login EN all render the new editorial system (bracket logo, Bricolage ink headings, lime hero highlight + CTAs, hard-edge 2px-border cards/search, rectangular pastel PTA/condition badges, Bricolage prices). No production build run this session; mobile 360px and physical-device/human-Urdu review not re-done.

**Net-new pages built (same session, user asked for Admin + Shops).** Built as **frontend mock-preview shells** (same approach as the rest of Phase 3), editorial design, en+ur, RTL-safe, loading/empty states, mobile-checked:

- **Admin console** under `/admin`: new `layout.tsx` → `components/admin/admin-shell.tsx` (nav + preview banner + `<main>`), plus `page.tsx` (Overview stat tiles + recent moderation/reports), `listings/` (moderation table + mobile cards), `users/`, `reports/`, `settings/` (read-only app_settings). Existing `admin/promotions` kept and relinked; its inner `<main>` changed to `<div>` so it nests cleanly under the shell (its real-Supabase `is_admin` guard is unchanged). Data from new `lib/mock/admin.ts` (derived from listings/people mocks). `components/admin/status-chip.tsx` renders status with icon+label+tone. **These screens are mock previews — a `Preview` badge + notice say so; no real moderation/users/settings backend is wired.**
- **Shops directory** at `/shops` (`app/[locale]/(marketing)/shops/page.tsx`) listing all shops, verified-first; added 4 more shops to `lib/mock/people.ts`. Linked from the footer Explore column. (Shop profile `/shop/[slug]` already existed.)
- i18n: added `Admin` + `Shops` namespaces to en.json + ur.json (parity-checked, 85 keys each); `Admin` added to `APP_ONLY` in `lib/i18n/client-messages.ts` so it ships only to app-scope client bundles.

**Build fix (pre-existing, not from this session's UI work).** `app/api/admin/campaign-media/route.ts` had `export const runtime = "nodejs"`, which Turbopack rejects under `cacheComponents` — removed it (Node is the default runtime). **`pnpm build` now succeeds**; it was failing before. lint ✓, typecheck ✓, 158 unit tests ✓ after all of the above. Admin EN, admin UR (RTL), admin mobile 390px, admin listings table and the shops directory were screenshot-verified.

**Deploy / live URL.** The production build passes and the app runs on mock data when Supabase env is absent, so it is deployable as a demo. Vercel CLI is installed (59.16.0) but **not authenticated** (`vercel whoami` → invalid token) and the project is **not linked** (no `.vercel`, no git remote). A live URL therefore needs an interactive `vercel login` first; it could not be produced from this non-interactive session. After `vercel login`, `vercel --prod` from the repo root creates the project and returns a `*.vercel.app` URL (no env needed for the mock demo).

**Working tree.** Still on HEAD `91e7ee0`; all prior Phase 4 + campaign work remains uncommitted as the earlier entries describe. The reskin **and** the new admin/shops pages + build fix are **also left uncommitted** (to avoid entangling Codex's uncommitted Phase 4 backend in a UI commit) — preserve them, do not reset. No secrets committed.

**Next concrete step.** Run `vercel login` then `vercel --prod` (or connect a GitHub remote + Vercel Git integration) to get the live URL. The admin screens are mock shells — wiring them to real moderation/users/reports/settings is Phase 9 work and needs the real Supabase stack (still infra-blocked per the entries below). Remaining existing pages inherit the new tokens automatically but have not each been screenshot-audited for stray warm-clay/rounded holdovers.

## 2026-11-11 — Codex: visual work and changed direction

The user rejected the dark visual direction and provided three reference images for a warm, minimal, premium marketplace with realistic phone imagery and motion. Continue redesigning the whole website to match that direction; do not present the prior design as finished. Preview is http://localhost:3000/en; leave the user's development server running. Changes are uncommitted on HEAD `91e7ee0`; preserve them. A source backup from before visual work is in the user's temporary directory, named `daam-visual-checkpoint-20261111-041539.zip`.

After that feedback, generated a decorative editorial phone image (`public/daam-hero-editorial.webp`) and replaced the dark homepage hero with a warm reference-inspired hero. The image has subtle CSS movement, not an interactive 3D model; the earlier CSS model component remains in the tree but is no longer rendered. The new hero was inspected on 320px English and 768px Urdu, with responsive overlap fixed; the rest of the requested full-site redesign remains unfinished. After this change lint, typecheck, build and eight targeted browser tests passed. Do not represent the generated image as a seller listing.

Previous work added a CSS 3D floating phone, redesigned homepage and message preview, discovery links, navigation and listing cards. Browser inspections covered mobile, desktop and Urdu. The user wants a more substantial redesign based on the supplied references. Chat, WhatsApp and login are previews and are not connected to real services; sample listing photos are illustrative.

Added campaign banner migration, RLS, audit, localized admin forms, server actions and public placements. SQL security and public rendering were tested against isolated PostgreSQL with stub Auth/Storage and PostgREST. Real Supabase Auth/Storage, admin session and image handling remain unverified; image fields accept URLs, not uploads. Regenerate database types against the actual Supabase stack when available.

Verification before the new design request: lint, typecheck, 152 unit tests and production build passed. The initial browser regression had 56 passes, two expected skips and two timeouts while a production build was running; serial rerun of the affected suites passed 34 with two expected skips. Real-device and human Urdu review remain pending. Twenty requested skills were installed; do not run the untrusted remote administrator script included in a pasted skill description.

Next: implement the newly requested visual direction, inspect each page in a real browser at mobile and desktop widths, rerun checks, then test promotions on a disposable real Supabase stack and connect real messaging/WhatsApp only with appropriate privacy controls.

## 2026-11-11 — Claude (Opus)

**Phase 4 independent verification (isolated Postgres).** I did not write new schema this session; I independently re-verified Codex's uncommitted Phase 4 DB work and recorded exactly what passed.

**What I verified myself (not just reported):**

- The two Codex isolated-Postgres containers (`daam-phase4-check`, `daam-phase4-gen`, plain `postgres:17-alpine` with Supabase stubs) have the full schema applied: **30 public tables, RLS enabled on all 30**, `auth`/`storage` schemas and `auth.uid()` present.
- Seed is loaded: **17 brands, 332 models, 52 content_blocks** (matches the CSVs).
- Ran `DAAM_DB_CONTAINER=daam-phase4-check pnpm test:db` — **both SQL suites passed (exit 0)**: `phase4_read_security.sql` and `phase4_write_security.sql`. Coverage I confirmed fires no exception: RLS-on-every-table, `listing_private`/phone columns hidden from anon/authenticated, listing visibility, Apple-only JV, moderator-only moderation, participant-only messaging + bidirectional blocks, verification/report spoofing blocked, seller cannot self-publish, review eligibility, storage bucket visibility + owner-folder paths, and audit-log coverage of moderation/admin changes.
- `pnpm lint`, `pnpm typecheck` and **148 unit tests** pass; `database.types.ts` typechecks against the app.
- Reviewed `lib/supabase/{server,admin,client}.ts`, `lib/data/catalog.ts` (cached anon client, Zod-validated rows, mock fallback only when **both** env values are absent, throws on partial config) and `supabase/migrations/…storage.sql` (buckets + owner-folder + `is_admin()` security-definer policies) — all consistent with the plan.

**Still blocked — infrastructure, not code.** The full `pnpm exec supabase start` is still pulling the remaining service images (storage-api, edge-runtime, studio, supavisor, imgproxy). The big `supabase/postgres:17.4.1.074` image (3.43 GB) finished downloading this session, but the stack had not finished booting when I recorded this. Until it does, these remain unverified against the _real_ Supabase runtime (only isolated Postgres is proven): `supabase db reset` from zero, real Auth/Storage policy behaviour, a fresh `pnpm db:types`, and the app querying real catalog data through PostgREST. A background `supabase start` (task `bmmodma01`) was left running.

**Working tree:** Phase 4 (all migrations, seed, SQL tests, data layer, generated types, CI workflow, catalog wiring) is still **uncommitted**, as Codex left it — preserved, not reset. HEAD is `b18420e`. No secrets or `.env.local` committed.

**Next concrete step:** When `supabase start` finishes, run `supabase db reset` (disposable local only), `pnpm test:db` (it targets `supabase_db_daam`), `pnpm db:types`, then set the printed anon URL/key in `.env.local` and load `/en/phones` to confirm real catalog data. Then review the dynamic brand/model/city routes' "params read outside Suspense" diagnostic against the installed Next.js docs, and commit Phase 4 once the real-stack reset + RLS tests pass.

## 2026-11-10, 10:08 PM America/New_York — Codex

**Phase 4 continuation:** Added migrations `20261110095000` through `20261110111000` covering owner listing/image writes with moderation guards, audited moderator listing/report functions, participant-only messaging and bidirectional blocks, storage bucket/folder policies, safe staff reads, catalog relationship checks and generated titles, account/report/verification writes, admin catalog audit triggers, and participant-only sale reviews. Added explicit failing stubs for Phase 6 risk checks and Phase 7 pricing computation. All 14 migrations remain uncommitted, including Claude's first migration; preserve them. Real SMS, listing publication and production services are not live.

Added server-only/browser/admin Supabase clients, generated `lib/supabase/database.types.ts` from the public schema in the isolated PostgreSQL test database, and added typed catalog/listing read modules. Configured catalog queries supply brands, models/aliases, cities and areas to browse and brand/model/city pages; listings themselves remain sample data. Without both Supabase public environment values the app uses the existing sample catalog; a partially configured or failing database produces an error instead of silently falling back. Added alias pagination, local RLS test/type generation commands and a GitHub Actions database workflow (workflow has not run on GitHub).

**Verification:** All migrations and seed were applied in order to fresh disposable PostgreSQL 17 with minimal mock Supabase auth/storage schemas; SQL tests passed for RLS, unauthorized listing/profile writes, messaging and blocks, storage access, verification/report spoofing, reviews, moderator access and audited moderation/admin changes. This simulation does not prove behavior on actual Supabase Auth/Storage. A real PostgREST instance connected to that seeded PostgreSQL supplied catalog data to Next.js; 12 Playwright cases passed across en/ur and mobile/desktop, including iPhone X and Gujranwala routes absent from sample data. No existing database was reset. Lint, typecheck, 148 unit tests and production build passed. A separate production fallback regression run passed 45 browser cases, with the desktop-only gallery case skipped on mobile. The type generation script was also checked to preserve existing output when the local Supabase database is unavailable.

**Outstanding external verification:** `pnpm exec supabase start` and a separate retry of the Supabase PostgreSQL image failed during Docker registry downloads (`unexpected EOF` / DNS failure). As a result, actual local Supabase reset, real Auth/Storage policy checks, and the new CI workflow remain unverified. Once registry access works, start a confirmed disposable local Supabase project, run `pnpm test:db` and `pnpm db:types`, verify `supabase db reset` only against a disposable target, then exercise the catalog with actual Supabase public credentials. Recheck generated types after the real stack is ready. Review remaining Phase 4 policy details against the master plan and audit before declaring the phase complete. During development the existing dynamic brand/model/city routes emitted Next.js instant-navigation diagnostics for params read outside Suspense; pages still rendered and production build passed, but this performance concern needs review against the installed Next.js docs. Earlier performance budgets and physical-device/human Urdu review remain as recorded below.

**Working tree:** All new migrations, seed, tests, generated types, data layer, workflow, prior handoff edits and application changes are uncommitted. Do not overwrite or reset them. Avoid committing local credentials.

## 2026-11-10, 9:28 PM America/New_York — Codex

**Phase 4 started:** Preserved Claude's untracked `20261110090000_extensions_and_enums.sql`. Added `20261110091000_schema.sql` with the 30 plan tables and RLS enabled on every table; `20261110092000_public_read_policies.sql` with explicit public catalog reads, safe profile/shop views and limited owner reads; `20261110093000_listing_integrity.sql` with updated-at, search-vector and Apple-only JV enforcement; and `20261110094000_safe_owner_writes.sql` for constrained owner profile edits and own favourites. Other client writes and private IMEI access remain denied until their mutation policies and tests exist. This is a partial backend, not a complete Phase 4 implementation.

Added `scripts/generate_seed.py` and generated `supabase/seed.sql` from the checked-in CSVs, with missing-reference and row-count checks. Added `supabase/tests/phase4_read_security.sql` for RLS coverage, contact-field privacy, listing visibility, role privileges, Apple/JV constraints and alias search.

**Verification:** Applied all five migrations and the generated seed in order to a fresh, isolated PostgreSQL 17 Alpine Docker test database with minimal stub `auth.users`, `auth.uid()` and client roles; the SQL security/integrity script passed, including cross-user profile edits and favourites restrictions. Verified seeded Urdu text bytes match the CSV. Seed counts include 17 brands, 332 models, 704 variants, 1,417 aliases and 52 content blocks. `pnpm lint`, `pnpm typecheck` and all 144 unit tests passed. This is a plain PostgreSQL simulation, not a full Supabase run: storage, Supabase Auth integration, local `supabase db reset`, RLS against real Supabase roles, and generated types are not verified. No existing database was reset.

**Next:** Finish owner/moderator mutation policies with column-level privilege protections and tests; complete conversation/message/block policies, review eligibility, storage buckets/policies, title generation and the requested Phase 6/7 stubs. Run full Supabase local migrations, seed, RLS tests and type generation on a confirmed disposable target. Implement typed Supabase clients/data access and connect real catalog data, then run project tests and verify Phase 4 exit criteria. Read `docs/PHASE_PROMPTS.md` Phase 4 and the master plan before implementing. Earlier Phase 3 JS/LCP budgets and deferred device/Urdu review remain as documented below.

**Git state:** All migrations, generated seed, generator, SQL test, this handoff and previous handoff/instruction edits are uncommitted. Preserve them and inspect `git status` before continuing.

## 2026-11-10, 9:16 PM America/New_York — Codex

**This session:** Created this handoff and added pointers for both Codex and Claude in `AGENTS.md` and `CLAUDE.md`. Added notices to older readiness/task documents so their earlier state is not mistaken for the latest one. No application or database code was changed in this session.

**Current repository state verified by Codex:**

- HEAD is `b18420e` (`perf(frontend): remove motion from the critical path, cut home/browse JS`); preceding commit `376b256` contains the Phase 3C mock frontend. Earlier frontend commits include `dc197ab` and `0ba7224`.
- Claude started Phase 4 by creating `supabase/migrations/20261110090000_extensions_and_enums.sql`. It is an **untracked, uncommitted file** and must be preserved. It contains extensions and enums only; Codex has not validated or applied it. No other worktree changes were present before this documentation session.
- Phase 4 is **in progress**, not complete. Real authentication, listing persistence and publication are not live. Physical-device and independent human Urdu review were deferred by the user.

**Claude's latest report, supplied by the user:** At commit `b18420e`, lint and typecheck passed, as did 144 unit tests and 89 browser cases (73 production non-design and 16 development design). Claude reported mobile Lighthouse performance >=85 on home and browse, with accessibility 96–100. The report estimates home/browse JavaScript at about 237/253 KB, still above the 200 KB target. Exact latest LCP and a fresh independent audit were not supplied; do not claim those budgets passed. These test and Lighthouse results are Claude-reported, not rerun by Codex in this documentation session.

**Next step for Claude or Codex:** Read `CLAUDE.md`, `docs/PHASE_PROMPTS.md` Phase 4 and `docs/DAAM_MASTER_PLAN.md` sections 16–17. Inspect Git status and the existing migration, then continue the Phase 4 schema in logical migrations, including RLS, storage policies, seed data, security tests and typed data access as specified. Verify against a local Supabase environment without destroying existing data; do not reset a database unless its target and data are known to be disposable. Record exact checks and outstanding performance budgets in the next entry.

**Checks in this documentation session:** Inspected Git history/status, the migration file, the Phase 4 prompt and the user-supplied Claude transcript. Application tests were not rerun because this session changed documentation only.

## Earlier work — Codex and Claude, through 2026-11-10

Codex continued Claude's Phase 3 sell wizard and built mock account, login, messaging and dashboard shells, fixed preview-only form messaging, improved public-page rendering/accessibility, and recorded an earlier production review. Claude subsequently committed the Phase 3C work (`376b256`) and performance improvements (`b18420e`) and began the Phase 4 migration above. Historical detail and earlier measurements are in `docs/CODEX_HANDOFF_AUDIT.md`, `docs/CODEX_REMAINING_TASKS.md` and `docs/PHASE_3_READINESS.md`; their older measurements and phase labels do not supersede this latest entry.

---

## 2026-11-19 — Claude (Opus 4.8): lock design to `design_handoff_daam_marketplace`, rebuild Home + Browse

**Design direction FINALISED.** The authoritative design source is the user's folder
`C:\Users\qasim\Downloads\design_handoff_daam_marketplace` — the 20 `.dc.html` hard-edge
editorial files (ink #2B0F1C / ivory #F4EFE4 / lime #D8F500, Bricolage Grotesque + Inter,
2px ink borders, radius 0, `[ DAAM ]` wordmark, real `uploads/` campaign banners). Per the
user, the warm `daam.` package was garbage: **deleted `design-references/` entirely** and
confirmed no warm-design memory exists.

**Done & verified (lint ✓, typecheck ✓, 158 tests ✓, screenshots):**

- Imported real campaign banners → `public/campaigns/` (hero-soch/purana/naya, seller-titanium, product-cobalt). Removed rejected `public/editorial/*.webp`; nulled mock `imageUrl`s (spec = "Seller's photo" placeholders everywhere, never stock images).
- **Home** (`app/[locale]/(marketing)/page.tsx`) rebuilt to `Daam Market.dc.html`: new `components/marketplace/hero-carousel.tsx` (auto-slide 5s, arrows + lime dots), hero search bar, filter tabs + Budget/City/Sort, Fresh-listings grid (`components/daam/market-listing-card.tsx`), dark FOR SELLERS campaign strip.
- **ListingCard** (`components/daam/listing-card.tsx`) rewritten to spec card (placeholder → name → storage → lime price chip → PTA badge + battery → ◉ city | condition) + new `components/daam/save-star.tsx`. Propagates to Browse, dashboard, shop, favourites.
- **Browse** header → big Bricolage "Browse phones" + spec subtitle; cards now spec-styled. Real nuqs filter logic kept.
- i18n: new `DaamHome` namespace (en+ur parity), `ListingCard.sellerPhoto`, browse copy aligned.

**Still to align to `.dc.html` (correct hard-edge system already, layouts differ):** Listing Detail, Shop Profile, Shops Directory, Account, Messages, Sell, Login, About, Contact, Help Policies, Admin ×6, App.

**Uncommitted.** Codex's Phase 4 backend remains uncommitted in the tree; nothing committed this session.

### 2026-11-19 (cont.) — more pages aligned + verified

Added to the verified list (all lint ✓ / typecheck ✓ / 158 tests ✓, screenshotted):

- **Login** → form left + dark ink perks panel right (lime ✓ bullets, lime circle). `components/account/login-form.tsx` logic kept.
- **Shops Directory** → huge Bricolage title, lime search, horizontal storefront-tile cards (real shop data).
- **Shop Profile** → big name, storefront tile + 4-up stats bar, Location/Contact aside (Chat with shop), "Phone inventory (N)" grid, reviews.
- New: `components/daam/save-star.tsx` (spec ☆/★ box).

Confirmed already-faithful (hard-edge from the earlier reskin, verified visually): Sell wizard, Messages, Dashboard, About (and the other info pages), Admin shell.

Not built: the `Daam App.dc.html` iPhone-frame **mobile-app mockup** — it is a prototype artifact of the mobile app, already covered by the responsive web app + bottom `MobileNav`; no separate route.

Saved a project memory `design-direction.md` so the source folder is never confused again.
Screenshot artifacts cleaned from the tree. Still uncommitted (Codex Phase 4 backend untouched).

### 2026-11-19 (cont.) — expanded phone-model catalog (LG + Korean carrier variants + Samsung JP)

User asked for all real phone models, incl. Korean LG sets (carrier-locked LG U+/SKT/KT) and Samsung Japan variants. Expanded `supabase/seed/{brands,models,variants,aliases}.csv` (the Sell wizard's catalog via `lib/catalog/seed-catalog.ts`) and mirrored new brands/models into `lib/mock/marketplace.ts` (browse filters).

- Brands 17 → **25** (added LG, Honor, Nothing, Asus, itel, QMobile, ZTE, Lenovo).
- Models 332 → **396** (full LG G/V/Velvet/Wing/Q/K/Stylo line + explicit `(Korean / LG U+)` variants for V40/V50/V60/Velvet/G8; Samsung S20/S21/S22/S23/Note20 Ultra/Z Flip `(Japan / docomo|au)`; Honor/Nothing/Asus ROG/itel/QMobile/ZTE/Lenovo lines).
- Variants + aliases added (e.g. aliases `lg u+`, `korean v50`, `s23 jp`, `docomo s23`).
- Dropped 3 pre-2017 LG models (G5/V20/Nexus 5X) to satisfy the `release_year >= 2017` seed-integrity rule.
- Verified: lint ✓, typecheck ✓, **158 tests ✓** (incl. seed-integrity), and the Sell wizard model search for "v50" returns "LG V50 ThinQ 5G", "LG V50 ThinQ (Korean / LG U+)", "LG V50S ThinQ".

### 2026-11-19 (cont.) — browse filters now list every brand's full model line

Browse Model dropdown only showed models that had a mock listing (Redmi → just "Redmi Note 13").
Fixed: `components/marketplace/browse-page.tsx` now falls back to the full seed catalog
(`getSeedBrowseCatalog()` added to `lib/catalog/seed-catalog.ts`) when Supabase isn't
configured, so every brand's whole model line appears (Redmi → 28 models incl. Note 10–15 /
A3 / A5 etc.; LG incl. Korean LG U+ variants; Samsung JP; etc.). Verified via curl of
`/en/phones?brand=redmi` — full catalog serialized into the page. lint ✓ typecheck ✓ 158 tests ✓.

Note: the dev-only React warning about `<script>{themeScript}</script>` in `layout.tsx` is
benign (runs on first server paint) and left as-is — the `react/no-danger` lint rule forbids
the `dangerouslySetInnerHTML` alternative.

### 2026-11-19 (cont.) — Report / Block seller + admin reports verified

- Added `components/listing/seller-safety-actions.tsx` (client): **Report user** (reasons + details → toast) and **Block user** (confirm → blocked state + Unblock), wired into `components/listing/seller-card.tsx`. Phase 3 mock (toast + local state); Phase 6 writes `reports` / `blocked_users` rows and hides a blocked seller's contact server-side.
- i18n: added report/block-user keys to the `Listing` namespace (en + ur parity).
- Admin console already exists and renders (verified 200): `/en/admin` (Overview), `/admin/reports` (shows Open/Reviewing/Resolved/Dismissed report cards from `lib/mock/admin.ts`), `/admin/users` (suspend/ban), `/admin/listings` (moderation).
- Verified: lint ✓ typecheck ✓ 158 tests ✓; listing page renders "Report user" + "Block user".

### 2026-11-19 (cont.) — diverse listing cards for every brand's models

Browse only showed ~12 listings reusing 4–5 models. Added `lib/mock/extra-listings.ts`
(`EXTRA_PHONES`, one listing for EVERY catalog model (396 across 24 brands), generated from the catalog slugs — incl. LG,
LG Korean/LG U+, Samsung JP, Honor, Nothing, Asus ROG, ZTE Nubia, Oppo/Vivo/Realme/Tecno/
Infinix lines) and mapped them to `MockListing`s in `lib/mock/marketplace.ts`. Browse now
shows **74 phones** with varied price / city / condition / PTA / battery, each a real card
linking to a working detail page (verified `/en/listing/iphone-15-pro-max-...` → 200).
`jv` lock only on Apple non-PTA (domain rule kept). lint ✓ typecheck ✓ 158 tests ✓.
Generator kept in scratchpad (`gen-listings.mjs`); edit it + regenerate rather than hand-editing.

### 2026-11-19 (cont.) — listing card for EVERY catalog model

Per user ("bohot saare mobile hain, sirf 78 kiye"): regenerated `lib/mock/extra-listings.ts`
to one listing per catalog model → **396 extra + 12 base = 408 listings**. Browse shows
"408 phones" (HTTP 200, ~1.4s, ~1MB HTML). lint ✓ typecheck ✓ 158 tests ✓. If the client
grid ever feels heavy on filter changes, consider paginating `browse-client` results.
