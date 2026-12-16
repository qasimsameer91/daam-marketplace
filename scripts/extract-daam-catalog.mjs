// Extract DAAM_PHONES from TS file into plain JSON for scraper consumption.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "lib", "mock", "daam-catalog.ts");
const OUT = path.join(ROOT, "scripts", "daam-catalog.json");

const text = await fs.readFile(SRC, "utf8");
// Match each { name: "...", price: N, brand: "...", available: true/false }
const re =
  /\{\s*name:\s*"([^"]+)",\s*price:\s*(\d+),\s*brand:\s*"([^"]+)",\s*available:\s*(true|false)/g;
const phones = [];
let m;
while ((m = re.exec(text)) !== null) {
  phones.push({ name: m[1], price: Number(m[2]), brand: m[3], available: m[4] === "true" });
}
await fs.writeFile(OUT, JSON.stringify(phones, null, 2));
console.log(`extracted ${phones.length} phones → ${OUT}`);
