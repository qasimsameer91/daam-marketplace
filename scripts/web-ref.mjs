#!/usr/bin/env node
/**
 * Reference screenshots of the website (design source of truth) at 390x844, full page.
 *
 *   CHROME_PATH=... WEB_BASE=https://<preview>.vercel.app WEB_SHARE=<_vercel_share token> \
 *     node scripts/web-ref.mjs [name ...]
 *
 * Saves to screenshots/web-ref/. Dev-only helper, not shipped.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "screenshots/web-ref");
const chrome = process.env.CHROME_PATH;
const base = process.env.WEB_BASE;
const share = process.env.WEB_SHARE;
if (!chrome || !base) throw new Error("Set CHROME_PATH and WEB_BASE");

const all = (process.env.WEB_PAGES ?? "").trim()
  ? JSON.parse(process.env.WEB_PAGES)
  : [
      { name: "01-store-home", path: "/en/store" },
      { name: "02-market-home", path: "/en" },
      { name: "03-store-brands", path: "/en/store/brands" },
      { name: "04-phones-browse", path: "/en/phones" },
      { name: "05-store-laptops", path: "/en/store/laptops" },
      { name: "06-store-pc", path: "/en/store/pc" },
      { name: "07-store-home-ur", path: "/ur/store" },
    ];
const only = process.argv.slice(2);
const pages = only.length ? all.filter((p) => only.includes(p.name)) : all;

const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch({
  executablePath: chrome,
  args: ["--no-sandbox"],
  ...(proxy ? { proxy: { server: proxy } } : {}),
});
await mkdir(outDir, { recursive: true });
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    ignoreHTTPSErrors: false,
  });
  const page = await context.newPage();
  if (share) {
    await page.goto(`${base}/en/store?_vercel_share=${share}`, { waitUntil: "load", timeout: 60000 });
  }
  for (const p of pages) {
    await page.goto(`${base}${p.path}`, { waitUntil: "load", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    // Scroll through so lazy images and reveal-on-scroll sections render.
    await page.evaluate(async () => {
      const step = 500;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1500);
    const file = path.join(outDir, `${p.name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    // Viewport-only first screen as well.
    await page.screenshot({ path: file.replace(/\.png$/, "-top.png") });
    console.log(`saved ${path.relative(root, file)} (${page.url()})`);
  }
  await context.close();
} finally {
  await browser.close();
}
