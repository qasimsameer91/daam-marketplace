#!/usr/bin/env node
/**
 * Screenshots of the main screens from the web export (dev check only; the product is Android).
 *
 *   npx expo export --platform web
 *   CHROME_PATH=/path/to/chrome-headless-shell node scripts/screenshots.mjs
 *
 * Serves dist/ on a local port (SPA fallback to index.html) from this process and closes it at
 * the end, then saves 390x844 PNGs to screenshots/.
 */
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const outDir = path.join(root, "screenshots");
const chrome = process.env.CHROME_PATH;
if (!chrome) throw new Error("Set CHROME_PATH to a Chromium / chrome-headless-shell binary");
if (!existsSync(path.join(dist, "index.html"))) throw new Error("Run `npx expo export --platform web` first");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff2": "font/woff2", ".svg": "image/svg+xml" };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let file = path.join(dist, path.normalize(url).replace(/^(\.\.[/\\])+/, ""));
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) file = path.join(dist, "index.html");
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const snap = JSON.parse(readFileSync(path.join(root, "assets/fixtures/app-api-snapshot.json"), "utf8"));
const phone = snap.storePhones.find((p) => p.available && p.image && snap.storePhoneDetails[p.slugId]?.gallery.length > 1) ?? snap.storePhones[0];
const listing = snap.listings.find((l) => l.ptaStatus === "non_pta") ?? snap.listings[0];

const shots = [
  { name: "01-home", path: "/", wait: "From Pakfon Store" },
  { name: "02-store", path: "/store", wait: "Pakfon Store" },
  { name: "03-phone-detail", path: `/phone/${phone.slugId}`, wait: phone.name },
  { name: "04-marketplace", path: "/market", wait: "listings" },
  { name: "05-listing-detail", path: `/listing/${listing.slugId}`, wait: "Seller says" },
  { name: "06-account", path: "/account", wait: "Sign-in coming soon" },
  { name: "07-settings", path: "/settings", wait: "Price alerts" },
  { name: "08-home-urdu", path: "/", wait: "پاک فون اسٹور سے", locale: "ur" },
];

const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch({
  executablePath: chrome,
  args: ["--no-sandbox"],
  ...(proxy ? { proxy: { server: proxy, bypass: "127.0.0.1,localhost" } } : {}),
});
await mkdir(outDir, { recursive: true });
const errors = [];
try {
  for (const s of shots) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    if (s.locale) await context.addInitScript((l) => window.localStorage.setItem("daam.locale.v1", JSON.stringify(l)), s.locale);
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`${s.name}: ${e.message}`));
    await page.goto(`${base}${s.path}`, { waitUntil: "load" });
    await page.getByText(s.wait, { exact: false }).first().waitFor({ timeout: 30000 });
    // Let images and fonts settle.
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(800);
    const file = path.join(outDir, `${s.name}.png`);
    await page.screenshot({ path: file });
    console.log(`saved ${path.relative(root, file)}`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (errors.length) {
  console.error(`page errors:\n${errors.join("\n")}`);
  process.exitCode = 1;
}
