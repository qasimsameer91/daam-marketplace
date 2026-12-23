import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const readCsv = (file) => {
  const [header, ...rows] = fs.readFileSync(file, "utf8").trim().split(/\r?\n/);
  const keys = header.split(",");
  return rows.map((row) =>
    Object.fromEntries(row.split(",").map((value, index) => [keys[index], value])),
  );
};
const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const models = readCsv(path.join(root, "supabase/seed/models.csv"));
const colors = readCsv(path.join(root, "supabase/seed/colors.csv"));
const brands = new Map(
  readCsv(path.join(root, "supabase/seed/brands.csv")).map(({ slug, name }) => [slug, name]),
);
const colorsByModel = Map.groupBy(colors, ({ model_slug }) => model_slug);
const views = ["front", "back", "side", "three-quarter"];
const manifestPath = path.join(root, "public/phones/catalog/manifest.json");
const previous = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
  : { combinations: [] };
const completed = new Map(
  previous.combinations.map((entry) => [`${entry.modelId}\0${entry.color}`, entry]),
);

const entries = models.flatMap((model) => {
  const variants = colorsByModel.get(model.slug) ?? [
    { name: "default", hex: "", needs_review: "false" },
  ];
  return variants.map((color) => {
    const colorSlug = slugify(color.name);
    const key = `${model.brand_slug}/${model.slug}/${colorSlug}`;
    const folder = `/phones/catalog/${key}`;
    const known = completed.get(`${model.slug}\0${color.name}`);
    return {
      modelId: model.slug,
      brand: brands.get(model.brand_slug) ?? model.brand_slug,
      model: model.name,
      color: color.name,
      colorHex: color.hex || null,
      generatedPaths: Object.fromEntries(views.map((view) => [view, `${folder}/${view}.webp`])),
      referenceSource: known?.referenceSource ?? null,
      generationStatus:
        known?.generationStatus === "reference-missing" &&
        known.issue ===
          "No model-specific trustworthy visual reference has been verified in this batch; no image was generated."
          ? "pending"
          : (known?.generationStatus ?? "pending"),
      issue:
        !known ||
        known.issue ===
          "No model-specific trustworthy visual reference has been verified in this batch; no image was generated."
          ? "Awaiting individual reference research and generation."
          : known.issue,
    };
  });
});

// The Daam stock catalogue can contain verified models outside the seed catalog.
// Keep those individually researched rows when refreshing seed combinations.
const seedKeys = new Set(entries.map((entry) => `${entry.modelId}\0${entry.color}`));
for (const entry of previous.combinations) {
  if (!seedKeys.has(`${entry.modelId}\0${entry.color}`)) entries.push(entry);
}

const manifest = {
  schemaVersion: 2,
  generatedAt: new Date().toISOString(),
  expectedCombinationCount: entries.length,
  expectedImageCount: entries.length * views.length,
  expectedModelImageCount:
    new Set(entries.map((entry) => `${entry.brand}\0${entry.modelId}`)).size * views.length,
  modelReferences: [
    ...new Map(entries.map((entry) => [`${entry.brand}\0${entry.modelId}`, entry])).values(),
  ].map((entry) => {
    const key = `${entry.brand}\0${entry.modelId}`;
    const previousModel = previous.modelReferences?.find(
      (model) => `${model.brand}\0${model.modelId}` === key,
    );
    if (previousModel?.generationStatus.startsWith("ai-illustrative")) return previousModel;
    const existingSet = entries.find(
      (candidate) =>
        `${candidate.brand}\0${candidate.modelId}` === key &&
        candidate.generationStatus.startsWith("ai-illustrative"),
    );
    if (existingSet) {
      return {
        modelId: entry.modelId,
        brand: entry.brand,
        model: entry.model,
        representativeColor: existingSet.color,
        generatedPaths: existingSet.generatedPaths,
        referenceSource: existingSet.referenceSource,
        generationStatus: existingSet.generationStatus,
        issue:
          "Representative AI catalogue illustration; manufacturer colour choices are listed separately and From Daam stock colour is unconfirmed. " +
          (existingSet.issue ?? ""),
      };
    }
    const folder = `/phones/catalog/${slugify(entry.brand)}/${entry.modelId}/universal`;
    return {
      modelId: entry.modelId,
      brand: entry.brand,
      model: entry.model,
      representativeColor: null,
      generatedPaths: Object.fromEntries(views.map((view) => [view, `${folder}/${view}.webp`])),
      referenceSource: previousModel?.referenceSource ?? null,
      generationStatus: previousModel?.generationStatus ?? "pending",
      issue:
        previousModel?.issue ?? "Awaiting exact model visual reference and one four-view gallery.",
    };
  }),
  combinations: entries,
};

// Include every owner-supplied From Daam stock model in the model-level queue.
// Storage configurations share one gallery. These rows are pending until researched;
// their presence does not claim model identity or colour verification.
const stockSource = fs.readFileSync(path.join(root, "lib/mock/daam-catalog.ts"), "utf8");
const stockPattern =
  /\{\s*name:\s*"([^"]+)",\s*price:\s*\d+,\s*brand:\s*"([^"]+)",\s*available:\s*(?:true|false),\s*\}/g;
const seenStock = new Set();
for (const [, rawName, brandSlug] of stockSource.matchAll(stockPattern)) {
  const stockName = rawName.replace(/\s*\([^)]*\d+\s*(?:GB|TB)[^)]*\)\s*$/i, "").trim();
  const key = `${brandSlug}\0${stockName.toLowerCase()}`;
  if (seenStock.has(key)) continue;
  seenStock.add(key);
  const brand = brands.get(brandSlug) ?? brandSlug;
  const normalizedName =
    brandSlug === "redmi" ? stockName.replace(/^Xiaomi\s+(?=Redmi\b)/i, "") : stockName;
  const matched = manifest.modelReferences.some(
    (entry) =>
      entry.brand.toLowerCase() === brandSlug &&
      (normalizedName.toLowerCase() === entry.model.toLowerCase() ||
        stockName.toLowerCase() === `${entry.brand} ${entry.model}`.toLowerCase()),
  );
  if (matched) continue;
  const model = normalizedName.replace(new RegExp(`^${brand}\\s+`, "i"), "");
  const modelId = `daam-${slugify(stockName)}`;
  const previousModel = previous.modelReferences?.find(
    (entry) => entry.modelId === modelId && entry.brand.toLowerCase() === brandSlug,
  );
  const folder = `/phones/catalog/${brandSlug}/${modelId}/universal`;
  manifest.modelReferences.push(
    previousModel ?? {
      modelId,
      brand,
      model,
      representativeColor: null,
      generatedPaths: Object.fromEntries(views.map((view) => [view, `${folder}/${view}.webp`])),
      referenceSource: null,
      generationStatus: "pending",
      issue: `From Daam stock name: ${stockName}. Awaiting exact model visual reference and one four-view gallery; stock colour is unspecified.`,
      origin: "daam-stock",
    },
  );
}
manifest.expectedModelImageCount = manifest.modelReferences.length * views.length;
manifest.stockModelNameCount = seenStock.size;
fs.mkdirSync(path.join(root, "public/phones/catalog"), { recursive: true });
fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(
  `Wrote ${entries.length} combinations / ${entries.length * views.length} expected images.`,
);
