/**
 * Facets (filter values) and card spec lines for laptops and PC parts.
 *
 * Pure functions over the generated catalogue rows. A value that can't be read cleanly is left
 * out, never guessed: the item then simply doesn't match that filter.
 */
import type { StoreLaptop } from "@/lib/mock/daam-laptops";
import type { PartCategory, StorePart } from "@/lib/mock/daam-pc-parts";
import { slugOption } from "./section-filters";

/* ---------- shared readers ---------- */

/** "16GB", "16 GB", "1TB" → size in GB; null when unreadable. */
export function sizeGb(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const m = raw.match(/(\d+(?:\.\d+)?)\s*(tb|gb)\b/i);
  if (!m) return null;
  const n = Number(m[1]);
  return m[2]!.toLowerCase() === "tb" ? Math.round(n * 1024) : Math.round(n);
}

/** 1024 → "1TB", 512 → "512GB". */
export function sizeLabel(gb: number): string {
  return gb >= 1024 && gb % 1024 === 0 ? `${gb / 1024}TB` : `${gb}GB`;
}

/** First inch figure: `14 inch · 1920 x 1200`, `32"`, `27″` → 14 / 32 / 27. */
export function inches(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const m = raw.match(/(\d{1,2}(?:\.\d)?)\s*(?:inch|in\b|["″”])/i);
  const n = m ? Number(m[1]) : NaN;
  return Number.isFinite(n) && n >= 10 && n <= 60 ? n : null;
}

function spec(p: StorePart, key: string): string | undefined {
  return p.specs.find(([k]) => k === key)?.[1];
}

/** Values of "feature" lines like "Total Cores: 24". */
function feature(p: StorePart, re: RegExp): string | undefined {
  for (const [k, v] of p.specs) {
    if (k !== "feature") continue;
    const m = v.match(re);
    if (m) return m[1];
  }
  return undefined;
}

/* ---------- laptops ---------- */

/** "Intel Core Ultra 7 Series 2 Series 256V processor" → "Core Ultra 7"; null when unknown. */
export function cpuFamily(processor: string | null | undefined): string | null {
  if (!processor) return null;
  const s = processor.replace(/®|™/g, "");
  const ultra = s.match(/core\s*ultra\s*([579])/i);
  if (ultra) return `Core Ultra ${ultra[1]}`;
  const core = s.match(/core\s*(?:™\s*)?i([3579])\b/i) ?? s.match(/\bi([3579])[-\s]\d{4,5}/i);
  if (core) return `Core i${core[1]}`;
  const core1 = s.match(/\bcore\s*([357])\b/i);
  if (core1) return `Core ${core1[1]}`;
  const ryzen = s.match(/ryzen\s*(?:ai\s*)?([3579])\b/i);
  if (ryzen) return /ryzen\s*ai/i.test(s) ? `Ryzen AI ${ryzen[1]}` : `Ryzen ${ryzen[1]}`;
  const apple = s.match(/\b(M[1-5])(\s*(?:Pro|Max))?\b/);
  if (apple) return `Apple ${apple[1]}`;
  if (/snapdragon\s*x/i.test(s)) return "Snapdragon X";
  if (/celeron|pentium|\bN\d{3}\b|athlon/i.test(s)) return "Entry";
  return null;
}

const DEDICATED = /\b(rtx|gtx|radeon\s*rx|rx\s*\d{4}m?|arc\s*a\d{3}m)\b/i;

export function laptopGpuType(gpu: string | null | undefined): "dedicated" | "integrated" | null {
  if (!gpu) return null;
  return DEDICATED.test(gpu) ? "dedicated" : "integrated";
}

export function screenBand(size: number | null): string | null {
  if (size === null) return null;
  if (size < 14) return "13";
  if (size < 15) return "14";
  if (size < 17) return "15-16";
  return "17";
}

export function laptopFacets(l: StoreLaptop): Record<string, string[]> {
  const out: Record<string, string[]> = { brand: [l.brand] };
  const fam = cpuFamily(l.processor);
  if (fam) out.cpu = [slugOption(fam)];
  const ram = sizeGb(l.ram);
  if (ram) out.ram = [sizeLabel(ram).toLowerCase()];
  const rom = sizeGb(l.storage);
  if (rom) out.storage = [sizeLabel(rom).toLowerCase()];
  const band = screenBand(inches(l.display));
  if (band) out.screen = [band];
  const gpu = laptopGpuType(l.gpu);
  if (gpu) out.gpu = [gpu];
  return out;
}

/** Card line values: CPU family · RAM · storage · screen. */
export function laptopCardSpecs(l: StoreLaptop): string[] {
  const ram = sizeGb(l.ram);
  const rom = sizeGb(l.storage);
  const size = inches(l.display);
  return [
    cpuFamily(l.processor) ?? undefined,
    ram ? `${sizeLabel(ram)} RAM` : undefined,
    rom ? sizeLabel(rom) : undefined,
    size ? `${size}"` : undefined,
  ].filter((v): v is string => Boolean(v));
}

/** Option labels for laptop facets that are codes, not words. */
export function laptopOptionLabels(items: StoreLaptop[]): Record<string, Record<string, string>> {
  const cpu: Record<string, string> = {};
  for (const l of items) {
    const fam = cpuFamily(l.processor);
    if (fam) cpu[slugOption(fam)] = fam;
  }
  const sizes = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, id.toUpperCase()]));
  return {
    cpu,
    ram: sizes(
      items
        .map((l) => sizeGb(l.ram))
        .filter(Boolean)
        .map((g) => sizeLabel(g!).toLowerCase()),
    ),
    storage: sizes(
      items
        .map((l) => sizeGb(l.storage))
        .filter(Boolean)
        .map((g) => sizeLabel(g!).toLowerCase()),
    ),
    screen: { "13": '13"', "14": '14"', "15-16": '15–16"', "17": '17"+' },
  };
}

/** Display order for laptop facets whose natural order isn't "most items first". */
export const LAPTOP_FACET_ORDER: Record<string, string[]> = {
  cpu: [
    "entry",
    "core-3",
    "core-i3",
    "ryzen-3",
    "core-5",
    "core-i5",
    "core-ultra-5",
    "ryzen-5",
    "ryzen-ai-5",
    "core-7",
    "core-i7",
    "core-ultra-7",
    "ryzen-7",
    "ryzen-ai-7",
    "core-i9",
    "core-ultra-9",
    "ryzen-9",
    "ryzen-ai-9",
    "apple-m1",
    "apple-m2",
    "apple-m3",
    "apple-m4",
    "apple-m5",
    "snapdragon-x",
  ],
  ram: ["4gb", "8gb", "12gb", "16gb", "24gb", "32gb", "36gb", "48gb", "64gb"],
  storage: ["128gb", "256gb", "512gb", "1tb", "2tb", "4tb"],
  screen: ["13", "14", "15-16", "17"],
  gpu: ["integrated", "dedicated"],
};

/* ---------- PC parts ---------- */

function cores(p: StorePart): { cores?: number; threads?: number } {
  const c = spec(p, "cores") ?? feature(p, /(?:total\s*cores|#\s*of\s*cpu\s*cores)\s*:?\s*(\d+)/i);
  const t = spec(p, "threads") ?? feature(p, /(?:total\s*threads|#\s*of\s*threads)\s*:?\s*(\d+)/i);
  return { cores: c ? Number(c) : undefined, threads: t ? Number(t) : undefined };
}

function wattage(p: StorePart): number | null {
  const m = (spec(p, "wattage") ?? p.name).match(/(\d{3,4})\s*w\b/i);
  return m ? Number(m[1]) : null;
}

export function psuBand(w: number | null): string | null {
  if (w === null) return null;
  if (w <= 650) return "u650";
  if (w <= 850) return "750-850";
  if (w <= 1000) return "1000";
  return "1200p";
}

export function refreshBand(raw: string | undefined): string | null {
  const m = raw?.match(/(\d{2,3})\s*hz/i);
  if (!m) return null;
  const hz = Number(m[1]);
  if (hz <= 100) return "u100";
  if (hz <= 180) return "120-180";
  if (hz <= 240) return "200-240";
  return "360p";
}

export function resolutionClass(raw: string | undefined): string | null {
  if (!raw) return null;
  if (/5k|5120|wqhd|ultrawide|3440|dqhd/i.test(raw)) return "ultrawide";
  if (/4k|uhd|3840|2160/i.test(raw)) return "4k";
  if (/qhd|1440|2k/i.test(raw)) return "qhd";
  if (/fhd|1080/i.test(raw)) return "fhd";
  return null;
}

export function monitorSizeBand(size: number | null): string | null {
  if (size === null) return null;
  if (size < 26) return "24";
  if (size < 30) return "27";
  if (size < 33) return "32";
  return "34p";
}

export function partFacets(p: StorePart): Record<string, string[]> {
  const out: Record<string, string[]> = { brand: [slugOption(p.brand)] };
  const add = (key: string, v: string | null | undefined) => {
    if (v) out[key] = [slugOption(v)];
  };
  switch (p.category) {
    case "gpu": {
      const g = spec(p, "gpu") ?? "";
      add("maker", /nvidia/i.test(g) ? "nvidia" : /amd/i.test(g) ? "amd" : null);
      add("series", p.series);
      const v = sizeGb(spec(p, "vram"));
      add("vram", v ? sizeLabel(v) : null);
      break;
    }
    case "cpu":
      add("maker", /ryzen|amd/i.test(p.name) ? "amd" : /intel|core/i.test(p.name) ? "intel" : null);
      add("socket", spec(p, "socket"));
      break;
    case "ram": {
      add("type", spec(p, "type"));
      const c = sizeGb(spec(p, "capacity"));
      add("capacity", c ? sizeLabel(c) : null);
      const form = spec(p, "form_factor") ?? "";
      add(
        "form",
        /so-?dimm|laptop/i.test(form) ? "laptop" : /dimm|desktop/i.test(form) ? "desktop" : null,
      );
      break;
    }
    case "ssd": {
      const i = spec(p, "interface") ?? "";
      add("interface", /nvme/i.test(i) ? "nvme" : /sata/i.test(i) ? "sata" : null);
      const c = sizeGb(spec(p, "capacity"));
      add("capacity", c ? sizeLabel(c) : null);
      break;
    }
    case "motherboard":
      add("socket", spec(p, "socket"));
      add("memory", spec(p, "memory"));
      add("form", spec(p, "form_factor")?.replace(/\s+/g, ""));
      break;
    case "psu":
      add("wattage", psuBand(wattage(p)));
      add("efficiency", spec(p, "efficiency")?.replace(/^80\+?\s*/i, "80plus-"));
      break;
    case "monitor":
      add("size", monitorSizeBand(inches(spec(p, "size") ?? p.name)));
      add("resolution", resolutionClass(spec(p, "resolution") ?? p.name));
      add("refresh", refreshBand(spec(p, "refresh") ?? p.name));
      break;
  }
  return out;
}

/** Facet keys per category, in the order the filter bar shows them. */
export const PART_FACET_KEYS: Record<PartCategory, string[]> = {
  gpu: ["maker", "series", "vram", "brand"],
  cpu: ["maker", "socket", "brand"],
  ram: ["type", "capacity", "form", "brand"],
  ssd: ["interface", "capacity", "brand"],
  motherboard: ["socket", "memory", "form", "brand"],
  psu: ["wattage", "efficiency", "brand"],
  monitor: ["size", "resolution", "refresh", "brand"],
};

export const PART_FACET_ORDER: Record<string, string[]> = {
  vram: ["4gb", "6gb", "8gb", "10gb", "12gb", "16gb", "20gb", "24gb", "32gb"],
  capacity: [
    "8gb",
    "16gb",
    "32gb",
    "48gb",
    "64gb",
    "96gb",
    "128gb",
    "256gb",
    "512gb",
    "1tb",
    "2tb",
    "4tb",
    "8tb",
  ],
  wattage: ["u650", "750-850", "1000", "1200p"],
  efficiency: ["80plus-bronze", "80plus-gold", "80plus-platinum", "80plus-titanium"],
  size: ["24", "27", "32", "34p"],
  resolution: ["fhd", "qhd", "ultrawide", "4k"],
  refresh: ["u100", "120-180", "200-240", "360p"],
  type: ["ddr4", "ddr5"],
  interface: ["sata", "nvme"],
  memory: ["ddr4", "ddr5"],
};

/** Labels for PC option ids that are plain data (brand names, sockets, chips). */
export function partOptionLabels(items: StorePart[]): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {
    brand: {},
    series: {},
    socket: {},
    form: {},
  };
  for (const p of items) {
    out.brand![slugOption(p.brand)] = p.brand;
    if (p.series) out.series![slugOption(p.series)] = p.series.replace(/\s*series$/i, "");
    const s = spec(p, "socket");
    if (s) out.socket![slugOption(s)] = s;
    const f = spec(p, "form_factor");
    if (f && p.category === "motherboard") out.form![slugOption(f.replace(/\s+/g, ""))] = f;
  }
  const upper = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, id.toUpperCase()]));
  out.vram = upper(PART_FACET_ORDER.vram!);
  out.capacity = upper(PART_FACET_ORDER.capacity!);
  out.type = upper(["ddr4", "ddr5"]);
  out.memory = upper(["ddr4", "ddr5"]);
  out.interface = { nvme: "NVMe", sata: "SATA" };
  out.maker = { nvidia: "NVIDIA", amd: "AMD", intel: "Intel" };
  out.wattage = { u650: "≤ 650W", "750-850": "750–850W", "1000": "1000W", "1200p": "1200W+" };
  out.efficiency = {
    "80plus-bronze": "80+ Bronze",
    "80plus-gold": "80+ Gold",
    "80plus-platinum": "80+ Platinum",
    "80plus-titanium": "80+ Titanium",
  };
  out.size = { "24": '24–25"', "27": '27"', "32": '32"', "34p": '34"+' };
  out.resolution = { fhd: "Full HD", qhd: "QHD 1440p", ultrawide: "Ultrawide", "4k": "4K" };
  out.refresh = {
    u100: "≤ 100Hz",
    "120-180": "120–180Hz",
    "200-240": "200–240Hz",
    "360p": "360Hz+",
  };
  return out;
}

/** Card line values for a PC part: the 2–3 numbers buyers compare. */
export function partCardSpecs(p: StorePart): string[] {
  const v: (string | undefined)[] = [];
  switch (p.category) {
    case "gpu":
      v.push(spec(p, "vram"), spec(p, "boost_clock"));
      break;
    case "cpu": {
      const c = cores(p);
      v.push(
        c.cores ? `${c.cores}C${c.threads ? `/${c.threads}T` : ""}` : undefined,
        spec(p, "socket"),
        spec(p, "boost_clock") ?? feature(p, /(?:turbo|boost)[^:]*:\s*([\d.]+\s*GHz)/i),
      );
      break;
    }
    case "ram":
      v.push(spec(p, "capacity")?.replace(/\s*\(.*\)/, ""), spec(p, "speed"), spec(p, "latency"));
      break;
    case "ssd": {
      const read = spec(p, "read")?.match(/([\d,]+)\s*MB\/s/i)?.[1];
      v.push(spec(p, "capacity"), spec(p, "interface"), read ? `${read} MB/s` : undefined);
      break;
    }
    case "motherboard":
      v.push(spec(p, "socket"), spec(p, "chipset"), spec(p, "memory"));
      break;
    case "psu": {
      const w = wattage(p);
      v.push(w ? `${w}W` : undefined, spec(p, "efficiency"), spec(p, "modularity"));
      break;
    }
    case "monitor":
      v.push(spec(p, "size"), spec(p, "resolution"), spec(p, "refresh"));
      break;
  }
  return v.filter((x): x is string => Boolean(x));
}
