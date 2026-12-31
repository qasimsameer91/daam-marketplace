#!/usr/bin/env node
/**
 * Dumps the computed layout and type styles of the website at 390x844 so the native screens can
 * copy exact numbers (dev-only).
 *
 *   CHROME_PATH=... WEB_BASE=... WEB_SHARE=... node scripts/web-styles.mjs /en/store out.json
 */
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const [, , pagePath = "/en/store", out = "/tmp/web-styles.json"] = process.argv;
const { CHROME_PATH: chrome, WEB_BASE: base, WEB_SHARE: share } = process.env;
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch({
  executablePath: chrome,
  args: ["--no-sandbox"],
  ...(proxy ? { proxy: { server: proxy, bypass: "127.0.0.1,localhost" } } : {}),
});
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
});
const page = await context.newPage();
if (share) await page.goto(`${base}/en/store?_vercel_share=${share}`, { waitUntil: "load", timeout: 60000 });
await page.goto(`${base}${pagePath}`, { waitUntil: "load", timeout: 60000 });
await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 400) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 80));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(1000);
const data = await page.evaluate(() => {
  const rows = [];
  const keep = (el, cs) => {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const bg = cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.backgroundImage !== "none";
    const bd = parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0;
    const media = ["IMG", "SVG", "svg", "VIDEO", "CANVAS"].includes(el.tagName);
    const sem = /^(H\d|SECTION|HEADER|NAV|MAIN|UL|LI|A|BUTTON|INPUT|SELECT|FOOTER)$/.test(el.tagName);
    return own || bg || bd || media || sem;
  };
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (!keep(el, cs)) continue;
    const own = [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent.trim())
      .join(" ")
      .trim();
    rows.push({
      tag: el.tagName.toLowerCase(),
      cls: (el.getAttribute("class") || "").slice(0, 140),
      text: own.slice(0, 60),
      src: el.tagName === "IMG" ? (el.currentSrc || el.src).slice(0, 220) : undefined,
      x: Math.round(r.left * 10) / 10,
      y: Math.round((r.top + window.scrollY) * 10) / 10,
      w: Math.round(r.width * 10) / 10,
      h: Math.round(r.height * 10) / 10,
      font: `${cs.fontSize}/${cs.lineHeight} w${cs.fontWeight} ls${cs.letterSpacing} ${cs.fontFamily.split(",")[0]}`,
      color: cs.color,
      bg: cs.backgroundColor !== "rgba(0, 0, 0, 0)" ? cs.backgroundColor : undefined,
      bgi: cs.backgroundImage !== "none" ? cs.backgroundImage.slice(0, 160) : undefined,
      radius: cs.borderRadius !== "0px" ? cs.borderRadius : undefined,
      border:
        parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0
          ? `${cs.borderTopWidth} ${cs.borderStyle} ${cs.borderTopColor} / b ${cs.borderBottomWidth}`
          : undefined,
      pad: cs.padding !== "0px" ? cs.padding : undefined,
      pos: cs.position !== "static" ? cs.position : undefined,
      tf: cs.transform !== "none" ? cs.transform : undefined,
      op: cs.opacity !== "1" ? cs.opacity : undefined,
      shadow: cs.boxShadow !== "none" ? cs.boxShadow.slice(0, 120) : undefined,
      fit: el.tagName === "IMG" ? `${cs.objectFit} ${cs.objectPosition}` : undefined,
      ta: cs.textAlign !== "start" ? cs.textAlign : undefined,
      tt: cs.textTransform !== "none" ? cs.textTransform : undefined,
    });
  }
  return { url: location.href, height: document.body.scrollHeight, fonts: [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family} ${f.weight}`), rows };
});
await writeFile(out, JSON.stringify(data, null, 1));
console.log(`${data.rows.length} rows, page height ${data.height} -> ${out}`);
console.log(data.fonts.join(" | "));
await browser.close();
