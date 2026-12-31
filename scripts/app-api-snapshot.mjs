#!/usr/bin/env node
/**
 * Writes the offline fixture for the Daam mobile app (see lib/app-api/snapshot.ts).
 *
 *   node scripts/app-api-snapshot.mjs ../daam-app/assets/fixtures/app-api-snapshot.json
 *
 * Loads the TypeScript sources through Vite's SSR loader (re-exported by Vitest, no extra dependency), with
 * the tsconfig "@/..." paths and `server-only` mapped to its empty server build.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createViteServer as createServer } from "vitest/node";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2];
if (!out) {
  console.error("usage: node scripts/app-api-snapshot.mjs <out.json>");
  process.exit(1);
}

const require = createRequire(import.meta.url);
// "server-only" throws outside React server builds; its server build is an empty module.
const serverOnlyEmpty = path.join(path.dirname(require.resolve("server-only")), "empty.js");

const server = await createServer({
  root,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false },
  resolve: { tsconfigPaths: true, alias: { "server-only": serverOnlyEmpty } },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const mod = await server.ssrLoadModule("/lib/app-api/snapshot.ts");
  const snapshot = mod.buildSnapshot(new Date());
  const target = path.resolve(process.cwd(), out);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(snapshot)}\n`);
  console.log(
    `wrote ${target}: ${snapshot.storePhones.length} store phones, ${snapshot.listings.length} listings, ` +
      `${snapshot.laptops.length} laptops, ${snapshot.pcParts.length} PC parts`,
  );
} finally {
  await server.close();
}
