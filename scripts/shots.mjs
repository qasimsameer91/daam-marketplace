#!/usr/bin/env node
/**
 * Long (full-length) screenshots at 390 px wide, for the side-by-side checks against the website.
 * Dev-only helper, not shipped.
 *
 *   # the website (design source of truth)
 *   CHROME_PATH=... WEB_BASE=https://<preview>.vercel.app WEB_SHARE=<token> \
 *     node scripts/shots.mjs web [name ...]
 *   # the app's web export (run `npx expo export --platform web` first)
 *   CHROME_PATH=... node scripts/shots.mjs app [name ...]
 *
 * Each page is saved as one tall PNG (2x) under screenshots/web-ref/ or screenshots/app-long/,
 * capped at MAX_H CSS px. The website is captured with Playwright's full-page mode; the app's
 * scroll view is grown to its content height so the whole screen renders in one frame.
 * `python3 scripts/compare.py` then builds screenshots/compare/*.png.
 */
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [, , mode = "app", ...only] = process.argv;
const chrome = process.env.CHROME_PATH;
if (!chrome) throw new Error("Set CHROME_PATH");
const MAX_H = Number(process.env.MAX_H ?? 12000);

const snap = JSON.parse(readFileSync(path.join(root, "assets/fixtures/app-api-snapshot.json"), "utf8"));
const phone = snap.storePhones.find((p) => p.slugId.startsWith("samsung-galaxy-s25-ultra")) ?? snap.storePhones[0];
const listing = snap.listings.find((l) => l.image) ?? snap.listings[0];
const laptop = snap.laptops[0];

/** Same page on both sides: [name, website path, app path, text to wait for in the app]. */
const PAGES = [
  ["01-store-home", "/en/store", "/", "Find yours."],
  ["02-store-brands", "/en/store/brands", "/brands", "Apple"],
  ["03-phone-detail", `/en${phone.webPath}`, `/phone/${phone.slugId}`, phone.name],
  ["04-market-home", "/en", "/market", "Pakfon"],
  ["05-phones-browse", "/en/phones", "/market/phones", "phones"],
  ["06-listing-detail", `/en${listing.webPath}`, `/listing/${listing.slugId}`, listing.title],
  ["07-store-laptops", "/en/store/laptops", "/laptops", "Laptops"],
  ["08-store-pc", "/en/store/pc", "/pc", "PC"],
  ["09-laptop-detail", `/en${laptop.webPath}`, `/laptop/${laptop.slug}`, laptop.name],
  ["10-store-home-ur", "/ur/store", "/", "اسٹور", "ur"],
  ["11-cart", "/en/store/cart", "/cart", "Cart"],
];
const pages = only.length ? PAGES.filter((p) => only.includes(p[0])) : PAGES;

const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch({
  executablePath: chrome,
  args: ["--no-sandbox"],
  ...(proxy ? { proxy: { server: proxy, bypass: "127.0.0.1,localhost" } } : {}),
});

/** Screenshot [0, h) of a page whose layout already shows everything, in chunks, stitched by PIL. */
async function saveTall(page, h, file) {
  const tmp = `${file}.parts`;
  await rm(tmp, { recursive: true, force: true });
  await mkdir(tmp, { recursive: true });
  const parts = [];
  const CH = 3000;
  for (let y = 0; y < h; y += CH) {
    const p = path.join(tmp, `${String(parts.length).padStart(3, "0")}.png`);
    await page.screenshot({ path: p, fullPage: true, clip: { x: 0, y, width: 390, height: Math.min(CH, h - y) } });
    parts.push(p);
  }
  execFileSync("python3", ["-I", "-c", `
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
ims=[Image.open(p) for p in sys.argv[2:]]
out=Image.new('RGB',(ims[0].width,sum(i.height for i in ims)),'white')
y=0
for i in ims: out.paste(i,(0,y)); y+=i.height
out.save(sys.argv[1])
`, file, ...parts]);
  await rm(tmp, { recursive: true, force: true });
}

async function webShots() {
  const base = process.env.WEB_BASE;
  if (!base) throw new Error("Set WEB_BASE");
  const outDir = path.join(root, "screenshots/web-ref");
  await mkdir(outDir, { recursive: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  if (process.env.WEB_SHARE) await page.goto(`${base}/en/store?_vercel_share=${process.env.WEB_SHARE}`, { waitUntil: "load", timeout: 60000 });
  for (const [name, webPath] of pages) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}${webPath}`, { waitUntil: "load", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    await page.screenshot({ path: path.join(outDir, `${name}-top.png`) });
    // Walk down so lazy sections and scroll-reveal animations finish, then back to the top.
    const total = await page.evaluate(async (max) => {
      for (let y = 0; y < Math.min(document.body.scrollHeight, max); y += 350) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 90));
      }
      await new Promise((r) => setTimeout(r, 1200));
      window.scrollTo(0, 0);
      return document.documentElement.scrollHeight;
    }, MAX_H);
    await page.waitForTimeout(1500);
    await saveTall(page, Math.min(total, MAX_H), path.join(outDir, `${name}.png`));
    console.log(`web ${name}: ${total}px (${webPath})`);
  }
  await context.close();
}

async function appShots() {
  const dist = path.join(root, "dist");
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
  const outDir = path.join(root, "screenshots/app-long");
  await mkdir(outDir, { recursive: true });
  const errors = [];
  try {
    for (const [name, , appPath, wait, locale] of pages) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await context.addInitScript((l) => window.localStorage.setItem("daam.locale.v1", JSON.stringify(l)), locale ?? "en");
      const page = await context.newPage();
      page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
      await page.goto(`${base}${appPath}`, { waitUntil: "load" });
      await page.getByText(wait, { exact: false }).first().waitFor({ timeout: 30000 }).catch((e) => errors.push(`${name}: ${e.message.split("\n")[0]}`));
      await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(1500);
      await page.screenshot({ path: path.join(outDir, `${name}-top.png`) });
      // Scroll the main scroll view through (lazy images, reveal-on-scroll), then grow the
      // viewport to the content so the whole screen renders in one frame.
      const extra = await page.evaluate(async (max) => {
        const els = [...document.querySelectorAll("div")].filter((d) => {
          const s = getComputedStyle(d);
          return /(auto|scroll)/.test(s.overflowY) && d.scrollHeight > d.clientHeight + 4;
        });
        const el = els.sort((a, b) => b.clientHeight * b.scrollHeight - a.clientHeight * a.scrollHeight)[0];
        if (!el) return 0;
        for (let y = 0; y < Math.min(el.scrollHeight, max); y += 350) {
          el.scrollTop = y;
          await new Promise((r) => setTimeout(r, 90));
        }
        await new Promise((r) => setTimeout(r, 1000));
        el.scrollTop = 0;
        return el.scrollHeight - el.clientHeight;
      }, MAX_H);
      const h = Math.min(844 + extra, MAX_H);
      await page.setViewportSize({ width: 390, height: h });
      await page.waitForTimeout(2500);
      await saveTall(page, h, path.join(outDir, `${name}.png`));
      console.log(`app ${name}: ${h}px`);
      await context.close();
    }
  } finally {
    server.close();
  }
  if (errors.length) {
    console.error(`page errors:\n${errors.join("\n")}`);
    process.exitCode = 1;
  }
  await writeFile(path.join(outDir, "errors.txt"), errors.join("\n"));
}

try {
  if (mode === "web") await webShots();
  else await appShots();
} finally {
  await browser.close();
}
