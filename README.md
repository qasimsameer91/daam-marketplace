# Daam — Android app (v1)

Daam (دام) is Pakistan's marketplace for used, refurbished and new phones, plus the Daam Store.
*Sahi phone. Sahi daam.*

This is the mobile app, built with **Expo SDK 58 (React Native 0.88)**, TypeScript (strict) and
**Expo Router**. Android first; the same code can be built for iOS later.

**v1 scope:** browse the Daam Store (phones, laptops, PC parts) and the marketplace, search,
favourites saved on the device, email-code sign-in, English/Urdu with RTL.
**Not in v1:** checkout, posting listings, chat, contact reveal (the app links to the listing on
the Daam website instead), push notifications ("Price alerts — coming soon").

| Package id | App name | Version |
| --- | --- | --- |
| `pk.daam.app` (placeholder: change in `app.json` **before** the first Play upload, it can never change after) | Daam | 1.0.0 |

---

## 1. Run it

You need Node.js 22+ and the **Expo Go** app on an Android phone (or an Android emulator).

```sh
npm install
npx expo start          # scan the QR code with Expo Go
npx expo start --web    # quick look in a browser (dev only)
```

Checks:

```sh
npm run typecheck       # tsc (app + tests)
npm run lint            # expo lint
npm test                # vitest: PKR formatting, PTA labels, en/ur parity, fixture queries, favourites
npx expo-doctor         # Expo project health
```

Screenshots (dev check, from the web export):

```sh
npx expo export --platform web
CHROME_PATH=/path/to/chrome-or-chrome-headless-shell npm run screenshots   # → screenshots/*.png
```

## 2. Environment variables

Copy `.env.example` to `.env.local`. All values are `EXPO_PUBLIC_*`, which means they are
**bundled into the app and public**. Never put a secret (for example a Supabase service-role key)
in them.

| Variable | Default | What it does |
| --- | --- | --- |
| `EXPO_PUBLIC_DAAM_API_URL` | `https://daam-marketplace.vercel.app` | Web app that serves `/api/app/v1/*`; "open on website" links use it too |
| `EXPO_PUBLIC_DAAM_DATA_SOURCE` | `auto` | `auto`, `api` or `fixture` (see below) |
| `EXPO_PUBLIC_SUPABASE_URL` | empty | Supabase project URL (same project as the website) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | empty | Supabase anon / publishable key. `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` also works |

If the Supabase values are missing the app still runs; the Account tab shows **"Sign-in coming
soon"**.

### Data source: live API vs. bundled snapshot

The app reads a small, read-only JSON API on the Daam website (`/api/app/v1/*`, branch
`feat/app-api` in the web repo). Until that branch is deployed, the app uses a **bundled
snapshot** in `assets/fixtures/app-api-snapshot.json` (145 store phones, 60 listings, 24 laptops,
35 PC parts, generated from the website's own catalogue code) and shows a small
"Sample data" note.

- `auto` (default): try the live API; if it can't be reached or the routes are not deployed
  (HTML 404), use the snapshot for the rest of the session.
- `api`: live API only. **Use this for Play Store builds** (`production` profile in `eas.json`
  already sets it), so the store app never shows sample data.
- `fixture`: snapshot only (offline demos).

Refresh the snapshot from the web repo:

```sh
# in the web repo (daam-marketplace), on a branch that has feat/app-api
node scripts/app-api-snapshot.mjs ../daam-app/assets/fixtures/app-api-snapshot.json
```

### API endpoints the app uses

All `GET`, public data only (never seller phone numbers or a full IMEI; at most `imeiLast4`),
cached (`s-maxage` + `stale-while-revalidate`), CORS GET-only:

```
/api/app/v1/store/phones?brand=&condition=&minPrice=&maxPrice=&q=&sort=default|low|high|new&inStock=1&page=&pageSize=
/api/app/v1/store/phones/<slug>-<shortId>
/api/app/v1/store/laptops?brand=&minPrice=&maxPrice=&q=&sort=&page=&pageSize=
/api/app/v1/store/laptops/<slug>
/api/app/v1/store/pc-parts?category=gpu|cpu|ram|ssd|motherboard|psu|monitor&brand=&q=&sort=&page=&pageSize=
/api/app/v1/store/pc-parts/<slug>
/api/app/v1/listings?brand=&condition=&pta=&city=&minPrice=&maxPrice=&q=&sort=new|low|high|deals&page=&pageSize=
/api/app/v1/listings/<slug>-<shortId>
/api/app/v1/brands
/api/app/v1/search/suggest?q=
```

## 3. Build the APK / AAB (Expo Build, formerly EAS Build)

Builds run in Expo's cloud; no Android Studio needed. A **free Expo account** is enough
(free builds wait in a queue).

1. Create a free account at <https://expo.dev/signup>.
2. In this folder:

   ```sh
   npx eas-cli@latest login
   npx eas-cli@latest init          # links the project to your account (adds an id to app.json)
   ```

3. (Optional) Add Supabase values for cloud builds, as **plain-text** "EXPO_PUBLIC" variables:

   ```sh
   npx eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_URL --value https://xxxx.supabase.co --environment preview --environment production --visibility plaintext
   npx eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <anon key> --environment preview --environment production --visibility plaintext
   ```

4. **Test APK** (install directly on phones, share the link with testers):

   ```sh
   npx eas-cli@latest build -p android --profile preview
   ```

   Expo prints a link + QR code to download the `.apk`. On the first build, let Expo
   **generate the Android keystore** and keep it on Expo's servers (it's backed up there; you can
   download a copy from expo.dev → Credentials). Losing it means you can't update the app.

5. **Play Store bundle** (`.aab`):

   ```sh
   npx eas-cli@latest build -p android --profile production
   ```

   `production` uses `EXPO_PUBLIC_DAAM_DATA_SOURCE=api`, so deploy the web API first (merge
   `feat/app-api` and check `https://<site>/api/app/v1/brands` returns JSON). The build number
   (`versionCode`) is incremented automatically on Expo's servers.

## 4. Google Play Console (first release)

1. Create a Google Play developer account at <https://play.google.com/console> (one-time
   USD 25 fee, identity verification can take a few days). New **personal** accounts must run
   a closed test before they can publish to production.
2. **Create app** → name "Daam", default language, App, Free.
3. Fill **App content**: privacy policy URL `https://daam-marketplace.vercel.app/en/privacy`,
   account deletion URL `https://daam-marketplace.vercel.app/en/account/delete`, ads (none),
   content rating questionnaire, target audience (18+ recommended for a marketplace), data
   safety form (email for sign-in; favourites stay on the device; no location, no contacts),
   government/financial features (none).
4. **Store listing**: short + full description (en, optionally ur), 512×512 icon, 1024×500
   feature graphic, at least 2 phone screenshots.
5. **Testing → Closed testing** → create a track → upload the `.aab` from step 3.5
   (or `npx eas-cli@latest submit -p android --profile production` after adding a Google service
   account key). Add **at least 12 testers** (Google accounts, via an email list or Google
   Group) and share the opt-in link.
6. Testers must stay opted in for **14 days in a row**. Then **Apply for production access**
   in the dashboard, answer the questions about the test, and roll out to production.

## 5. Project layout

```
src/app/                Expo Router screens
  (tabs)/               Home, Store (phones / laptops / PC parts), Marketplace, Saved, Account
  phone/[slugId]        Store phone detail (gallery, price, PTA + network, specs)
  listing/[slugId]      Marketplace listing (CPID banner, "Seller says" / "Checked by Daam")
  laptop/[slug], part/[slug], search, settings
src/components/         UI (cards, badges, price tag, skeleton / empty / error states, filters)
src/hooks/              i18n (en/ur + RTL), favourites, reduced motion, auth session
src/lib/api/            typed API client + offline snapshot queries
src/lib/domain/         formatPKR / formatPKRShort, PTA labels, favourites, price bands
src/lib/i18n/           en.json, ur.json (PTA, condition and spec labels copied from the web)
src/lib/theme.ts        design tokens copied from the web (ink, paper, lime, graphite, slate, mist, status colours)
assets/fixtures/        offline API snapshot
scripts/                placeholder icon generator, web-export screenshots
```

## 6. Rules kept from the website

- PTA is two facts (PTA status + network lock), always icon + label. "PTA verified" / "IMEI
  verified" is never shown; the API's `daam_checked` label shows "Checked by Daam on <date>",
  everything else "Seller says". CPID listings get a red banner (and the API hides them while
  `allow_cpid_listings` is off).
- Prices: integer PKR, `formatPKR()` → `Rs 125,000`, `formatPKRShort()` → `Rs 1.25 lac`, in
  Geist Mono.
- Seller phone numbers never reach the app; contact happens on the website.
- Lime only behind ink text; card radius 14, buttons 10, chips pill; tap targets ≥ 44.
- Fonts (SIL OFL) are bundled from npm: Geist, Geist Mono, Noto Nastaliq Urdu. No CDN at runtime.
- Motion: opacity + transform only, 120/200/320/500 ms, `cubic-bezier(0.2,0,0,1)`, stagger ≤ 8 ×
  30 ms; with "Remove animations" on, opacity only.
- Urdu: choosing Urdu in Settings switches the text at once; the right-to-left layout applies
  after the app is reopened (React Native sets direction at start-up).

## 7. Icon and splash

`assets/icon.png`, `android-icon-*.png`, `splash-icon.png` and `favicon.png` are **placeholders**
(ink background, lime price tag with "D") made by `python3 scripts/make-placeholder-icons.py`.
Replace them with the final artwork (same file names and sizes: 1024×1024; keep the adaptive
icon's foreground inside the central 66%).
