// GSMArena scraper for Daam box-packed catalog.
// Uses GSMArena's sitemap to bypass search (which has Turnstile).
// Downloads 5 HD images per phone, converts to WebP, writes manifest.
// Usage:
//   node scripts/scrape-gsmarena.mjs --fetch-sitemap      # one-time: cache sitemap
//   node scripts/scrape-gsmarena.mjs [--limit=N] [--only-available]

import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "phones", "box-packed");
const MANIFEST_PATH = path.join(ROOT, "lib", "catalog", "box-packed-manifest.json");
const SITEMAP_CACHE = path.join(ROOT, "scripts", "gsm-sitemap.xml");
const SITEMAP_INDEX = path.join(ROOT, "scripts", "gsm-index.json");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

const args = process.argv.slice(2);
const FETCH_SITEMAP = args.includes("--fetch-sitemap");
const limitArg = args.find((a) => a.startsWith("--limit="));
const LIMIT = limitArg ? parseInt(limitArg.split("=")[1], 10) : Infinity;
const ONLY_AVAILABLE = args.includes("--only-available");
const IMAGES_PER_PHONE = 5;

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Normalize a name for fuzzy matching: lowercase alphanumeric only
function norm(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchText(url, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
    });
    if (res.ok) return res.text();
    if (res.status === 429 && i < retries) {
      await sleep(5000 + i * 5000); // 5s, then 10s
      continue;
    }
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
}

async function fetchBuffer(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 500) throw new Error(`tiny buffer ${buf.length}b`);
  return buf;
}

async function fetchSitemap() {
  console.log("[scraper] downloading phone sitemap...");
  const res = await fetch("https://www.gsmarena.com/sitemaps/phones.xml", {
    headers: { "User-Agent": UA },
  });
  if (!res.ok) throw new Error(`sitemap HTTP ${res.status}`);
  const text = await res.text();
  await fs.writeFile(SITEMAP_CACHE, text);
  console.log(`[scraper] sitemap saved (${text.length} bytes)`);
  return text;
}

async function buildIndex() {
  if (existsSync(SITEMAP_INDEX)) {
    return JSON.parse(await fs.readFile(SITEMAP_INDEX, "utf8"));
  }
  let xml;
  if (existsSync(SITEMAP_CACHE)) {
    xml = await fs.readFile(SITEMAP_CACHE, "utf8");
  } else {
    xml = await fetchSitemap();
  }
  console.log("[scraper] building index...");
  // Extract phone pages only (not pictures/related): slug ends with -<id>.php and no "pictures" in slug
  const re = /<loc>https:\/\/www\.gsmarena\.com\/([a-z0-9_\(\)]+)-(\d+)\.php<\/loc>/gi;
  const index = {}; // normKey -> { slug, id, raw }
  let m;
  while ((m = re.exec(xml)) !== null) {
    const slug = m[1];
    const id = m[2];
    if (slug.includes("pictures")) continue;
    // Build normalized key from the slug (e.g. "apple_iphone_15_pro_max" -> "appleiphone15promax")
    const key = norm(slug.replace(/_/g, " "));
    // Prefer higher ID (newer phone) for duplicates
    if (!index[key] || parseInt(index[key].id, 10) < parseInt(id, 10)) {
      index[key] = { slug, id, raw: `${slug}-${id}` };
    }
  }
  await fs.writeFile(SITEMAP_INDEX, JSON.stringify(index));
  console.log(`[scraper] indexed ${Object.keys(index).length} phones`);
  return index;
}

// Try several name variants to find the phone in the index
function findPhone(index, brand, name) {
  // Strip RAM/storage parenthetical, network suffix, and trailing qualifiers
  const cleaned = name.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const stripped = cleaned
    .replace(/\s+5G$/i, "")
    .replace(/\s+4G$/i, "")
    .replace(/\s+LTE$/i, "");
  const candidates = [
    `${brand} ${cleaned}`,
    cleaned,
    `${brand} ${stripped}`,
    stripped,
    `${brand} ${name}`,
    name,
  ];
  for (const c of candidates) {
    const k = norm(c);
    if (index[k]) return index[k];
  }
  // Fuzzy: substring match on both sides
  const nameNorm = norm(name);
  const strippedNorm = norm(stripped);
  for (const [k, v] of Object.entries(index)) {
    if (k === nameNorm || k === strippedNorm) return v;
    if (k.endsWith(nameNorm) || k.endsWith(strippedNorm)) return v;
    if (k.startsWith(nameNorm) || k.startsWith(strippedNorm)) return v;
  }
  // Last resort: all tokens present
  const tokens = strippedNorm.match(/[a-z]+|\d+/g) || [];
  if (tokens.length >= 2) {
    for (const [k, v] of Object.entries(index)) {
      if (tokens.every((t) => k.includes(t))) return v;
    }
  }
  return null;
}

async function getPicturesUrls(entry) {
  const url = `https://www.gsmarena.com/${entry.slug}-pictures-${entry.id}.php`;
  const html = await fetchText(url);
  const matches = [...html.matchAll(/https:\/\/fdn2?\.gsmarena\.com\/vv\/pics\/[^"']+?\.jpg/g)];
  const unique = [...new Set(matches.map((m) => m[0]))];
  return unique;
}

async function convertToWebp(buf, outPath) {
  await sharp(buf)
    .resize(800, 800, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(outPath);
}

async function main() {
  if (FETCH_SITEMAP) {
    await fetchSitemap();
    // Also rebuild index
    if (existsSync(SITEMAP_INDEX)) await fs.unlink(SITEMAP_INDEX);
    await buildIndex();
    return;
  }

  const index = await buildIndex();

  const catalogJson = await fs.readFile(path.join(ROOT, "scripts", "daam-catalog.json"), "utf8");
  let phones = JSON.parse(catalogJson);
  if (ONLY_AVAILABLE) phones = phones.filter((p) => p.available);
  phones = phones.slice(0, LIMIT);
  console.log(`[scraper] processing ${phones.length} phones, ${IMAGES_PER_PHONE} images each`);

  await fs.mkdir(OUT_DIR, { recursive: true });

  let manifest = {};
  if (existsSync(MANIFEST_PATH)) {
    try {
      manifest = JSON.parse(await fs.readFile(MANIFEST_PATH, "utf8"));
    } catch {}
  }

  let done = 0,
    skipped = 0,
    failed = 0;
  const failures = [];

  for (const p of phones) {
    const key = `${p.brand}::${p.name}`;
    // Skip if we already have ANY images for this phone (don't re-hit GSMArena)
    if (manifest[key] && manifest[key].length >= 1) {
      skipped++;
      continue;
    }

    try {
      const entry = findPhone(index, p.brand, p.name);
      if (!entry) {
        failed++;
        failures.push({ name: p.name, brand: p.brand, reason: "not in sitemap" });
        continue;
      }

      const imgUrls = await getPicturesUrls(entry);
      if (imgUrls.length === 0) {
        failed++;
        failures.push({ name: p.name, brand: p.brand, reason: "no images", slug: entry.raw });
        await sleep(400);
        continue;
      }

      const brandDir = path.join(OUT_DIR, p.brand);
      await fs.mkdir(brandDir, { recursive: true });
      const nameSlug = slugify(p.name);

      const paths = [];
      for (let i = 0; i < Math.min(IMAGES_PER_PHONE, imgUrls.length); i++) {
        const outName = `${nameSlug}-${i + 1}.webp`;
        const outPath = path.join(brandDir, outName);
        const relPath = `/phones/box-packed/${p.brand}/${outName}`;
        try {
          const buf = await fetchBuffer(imgUrls[i]);
          await convertToWebp(buf, outPath);
          paths.push(relPath);
          await sleep(120);
        } catch {}
      }

      if (paths.length === 0) {
        failed++;
        failures.push({ name: p.name, brand: p.brand, reason: "all downloads failed" });
        continue;
      }

      manifest[key] = paths;
      done++;

      if (done % 10 === 0) {
        await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
        console.log(
          `[scraper] ${done}/${phones.length} done (${skipped} skip, ${failed} fail) — latest: ${p.name} (${paths.length} pics)`,
        );
      }
      await sleep(2500);
    } catch (e) {
      failed++;
      failures.push({ name: p.name, brand: p.brand, reason: e.message });
      await sleep(3000);
    }
  }

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(`\n[scraper] FINAL: ${done} done, ${skipped} skipped, ${failed} failed`);
  if (failures.length > 0) {
    await fs.writeFile(
      path.join(ROOT, "scripts", "scrape-failures.json"),
      JSON.stringify(failures, null, 2),
    );
    console.log(`[scraper] failures → scripts/scrape-failures.json`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
