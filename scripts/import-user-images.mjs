// Import user-provided phone images (front/back/left/right per model) into
// public/phones/box-packed/ and build box-packed-manifest.json.
// Usage: node scripts/import-user-images.mjs

import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
// Source dirs in priority order (LATER wins — overrides earlier when same model slug appears)
const SRCS = [
  "C:/Users/qasim/AppData/Local/Temp/claude/d45ff199fb72b5c7/172c5d58-c7fd-4f16-abe9-8b5b22ab68ec/scratchpad/user-images",
  "C:/Users/qasim/AppData/Local/Temp/claude/d45ff199fb72b5c7/172c5d58-c7fd-4f16-abe9-8b5b22ab68ec/scratchpad/redo-v2",
  "C:/Users/qasim/AppData/Local/Temp/claude/d45ff199fb72b5c7/172c5d58-c7fd-4f16-abe9-8b5b22ab68ec/scratchpad/redo-v2-part2",
];
const OUT_DIR = path.join(ROOT, "public", "phones", "box-packed");
const MANIFEST_PATH = path.join(ROOT, "lib", "catalog", "box-packed-manifest.json");
const CATALOG_JSON = path.join(ROOT, "scripts", "daam-catalog.json");

const VIEWS = ["front", "back", "left", "right"];

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// Recursively find all "model folders" — folders that directly contain a front.webp
async function findModelFolders(dir) {
  const result = [];
  async function walk(current) {
    const entries = await fs.readdir(current, { withFileTypes: true });
    const hasFront = entries.some((e) => e.isFile() && e.name.toLowerCase() === "front.webp");
    if (hasFront) {
      result.push(current);
      return; // don't recurse further into a model folder
    }
    for (const e of entries) {
      if (e.isDirectory()) await walk(path.join(current, e.name));
    }
  }
  await walk(dir);
  return result;
}

// Tokenize for set-equality matching (avoids substring false positives).
// Split on non-alphanumerics FIRST, then lowercase each piece, otherwise
// "Apple iPhone 16" would collapse to ["appleiphone","16"].
function tokens(s) {
  return (s.toLowerCase().match(/[a-z]+|\d+/g) || []).filter((t) => t.length > 0);
}
function setsEqual(a, b) {
  if (a.length !== b.length) return false;
  const sb = new Set(b);
  return a.every((t) => sb.has(t));
}

// Match user folder slug against DAAM_PHONES using token-set rules.
// Catalog names often already include the brand (e.g. "Apple iPhone 16"),
// so we compare against both the full tokens and the tokens-minus-brand.
function matchDaamPhone(folderSlug, phones) {
  const fTokens = tokens(folderSlug);
  if (fTokens.length === 0) return null;

  // A few common aliases (brand-level and folder-level)
  const brandAliases = { pixel: "google", galaxy: "samsung" };
  const impliedBrand = brandAliases[fTokens[0]] || null;

  let best = null;
  let bestScore = 0;

  // Parent-brand prefixes often appear in catalog names (e.g. "Xiaomi Poco X3 Pro")
  const parentPrefix = { poco: "xiaomi", redmi: "xiaomi" };

  for (const p of phones) {
    if (p.name.length > 60) continue;
    const brandL = p.brand.toLowerCase();
    const parent = parentPrefix[brandL];
    const pTokens = tokens(p.name);
    const pTokensNoBrand = pTokens.filter((t) => t !== brandL && t !== parent);
    // Also strip common extra qualifiers from catalog names that we don't expect in folders
    const pTokensClean = pTokensNoBrand.filter((t) => t !== "5g" && t !== "4g" && t !== "lte");
    // Folder tokens also minus brand (handles "poco-x3-pro" vs stripped "x3 pro")
    const fTokensNoBrand = fTokens.filter((t) => t !== brandL && t !== parent);

    let score = 0;
    if (setsEqual(fTokens, pTokens)) score = 100;
    else if (setsEqual(fTokens, pTokensNoBrand)) score = 100;
    else if (setsEqual(fTokens, pTokensClean)) score = 95;
    else if (setsEqual(fTokensNoBrand, pTokensNoBrand)) score = 95;
    else if (setsEqual(fTokensNoBrand, pTokensClean)) score = 90;
    // Brand alias: folder "pixel-10" vs catalog "Google Pixel 10"
    else if (impliedBrand && brandL === impliedBrand && setsEqual(fTokens, pTokensNoBrand))
      score = 100;
    else if (impliedBrand && brandL === impliedBrand && setsEqual(fTokens, pTokensClean))
      score = 95;

    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return bestScore >= 90 ? best : null;
}

async function copyIfExists(srcPath, dstPath) {
  if (!existsSync(srcPath)) return false;
  await fs.mkdir(path.dirname(dstPath), { recursive: true });
  await fs.copyFile(srcPath, dstPath);
  return true;
}

async function main() {
  // Load catalog
  const phones = JSON.parse(await fs.readFile(CATALOG_JSON, "utf8"));
  console.log(`Loaded ${phones.length} DAAM phones`);

  // Fresh start: wipe existing box-packed dir
  if (existsSync(OUT_DIR)) {
    await fs.rm(OUT_DIR, { recursive: true, force: true });
    console.log("Cleared existing box-packed/ directory");
  }
  await fs.mkdir(OUT_DIR, { recursive: true });

  // Walk each source in priority order; later sources override earlier on same key
  const manifest = {};
  const matched = [];
  const unmatched = [];

  for (const src of SRCS) {
    if (!existsSync(src)) {
      console.log(`SKIP: source not found: ${src}`);
      continue;
    }
    const modelFolders = await findModelFolders(src);
    console.log(`\n[${path.basename(src)}] Found ${modelFolders.length} model folders`);

    for (const folder of modelFolders) {
      const folderSlug = path.basename(folder);
      const phone = matchDaamPhone(folderSlug, phones);
      if (!phone) {
        unmatched.push({
          folder: folderSlug,
          path: folder.substring(src.length + 1),
          source: path.basename(src),
        });
        continue;
      }

      const brandDir = path.join(OUT_DIR, phone.brand);
      const baseSlug = slugify(phone.name);
      const paths = [];
      for (const view of VIEWS) {
        const srcFile = path.join(folder, `${view}.webp`);
        const dstName = `${baseSlug}-${view}.webp`;
        const dstPath = path.join(brandDir, dstName);
        const relPath = `/phones/box-packed/${phone.brand}/${dstName}`;
        if (await copyIfExists(srcFile, dstPath)) paths.push(relPath);
      }

      if (paths.length === 0) continue;
      const key = `${phone.brand}::${phone.name}`;
      // Overwrite: later sources win on duplicate keys
      manifest[key] = paths;
      matched.push({
        folder: folderSlug,
        phone: phone.name,
        brand: phone.brand,
        images: paths.length,
        source: path.basename(src),
      });
    }
  }

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(`\nMATCHED: ${matched.length} phones`);
  console.log(`UNMATCHED: ${unmatched.length} folders`);

  await fs.writeFile(
    path.join(ROOT, "scripts", "import-matched.json"),
    JSON.stringify(matched, null, 2),
  );
  await fs.writeFile(
    path.join(ROOT, "scripts", "import-unmatched.json"),
    JSON.stringify(unmatched, null, 2),
  );
  console.log("Reports written to scripts/import-{matched,unmatched}.json");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
