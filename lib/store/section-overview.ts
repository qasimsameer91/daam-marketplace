/**
 * "At a glance" tiles for laptop and PC part product pages: the same band the phone page shows
 * (lib/store/overview.ts), with the numbers that matter for each kind of item.
 *
 * Pure functions over the generated catalogue rows. Every value is read from the row; a value
 * that can't be read cleanly is left out, never guessed. Labels are translation keys
 * (`SectionProduct.tiles.*`, `SectionProduct.subs.*`), so no English is built here.
 */
import type { StoreLaptop } from "@/lib/mock/daam-laptops";
import type { StorePart } from "@/lib/mock/daam-pc-parts";
import { cpuFamily, inches, laptopGpuType, sizeGb, sizeLabel } from "./section-facets";

export type SectionTileKey =
  // laptops
  | "processor"
  | "memory"
  | "storage"
  | "display"
  | "graphics"
  // graphics cards
  | "vram"
  | "boostClock"
  | "power"
  | "psuRecommended"
  | "outputs"
  // processors
  | "coresThreads"
  | "cores"
  | "socket"
  | "cache"
  // RAM
  | "capacity"
  | "speed"
  | "latency"
  | "memoryType"
  // SSDs
  | "interface"
  | "readSpeed"
  | "formFactor"
  // motherboards
  | "chipset"
  | "wifi"
  // power supplies
  | "wattage"
  | "efficiency"
  | "cables"
  | "standard"
  // monitors
  | "screenSize"
  | "resolution"
  | "refresh"
  | "panel";

/** Second line of a tile: a translation key and, when it has one, the data value it shows. */
export type SectionTileSub =
  | {
      key: "storage" | "packaging" | "kit" | "gpuConnector" | "response" | "dedicatedVram" | "psu";
      v: string;
    }
  | { key: "integrated" | "dedicated" | "desktop" | "laptop" | "curved" }
  | { key: "plain"; v: string };

export interface SectionTile {
  key: SectionTileKey;
  value: string;
  sub?: SectionTileSub;
}

/* ---------- small readers ---------- */

const clean = (s: string) => s.replace(/[®™]/g, "").replace(/\s+/g, " ").trim();

function spec(p: StorePart, key: string): string | undefined {
  const v = p.specs.find(([k]) => k === key)?.[1];
  return v && v.trim() ? clean(v) : undefined;
}

/** First "feature" line matching `re`; returns its first capture group. */
function feature(p: StorePart, re: RegExp): string | undefined {
  for (const [k, v] of p.specs) {
    if (k !== "feature") continue;
    const m = v.match(re);
    if (m?.[1]) return m[1];
  }
  return undefined;
}

/** "5.60 GHz" → "5.6 GHz", "2760 MHz" stays. */
function clock(raw: string | undefined): string | undefined {
  const m = raw?.match(/(\d+(?:\.\d+)?)\s*(GHz|MHz)/i);
  if (!m) return undefined;
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return `${String(n)} ${m[2]!.toLowerCase() === "ghz" ? "GHz" : "MHz"}`;
}

/** "450 W" / "850W" → "850W". */
function watts(raw: string | undefined): string | undefined {
  const m = raw?.match(/(\d{2,4})\s*W\b/i);
  return m ? `${m[1]}W` : undefined;
}

/** Long data values (ports, model names) are shortened at a separator, never mid-word. */
function shortText(raw: string, max = 34): string {
  if (raw.length <= max) return raw;
  const cut = raw.slice(0, max);
  const at = Math.max(cut.lastIndexOf(","), cut.lastIndexOf(" "));
  return `${cut.slice(0, at > 8 ? at : max).replace(/[,\s]+$/, "")}…`;
}

/* ---------- laptops ---------- */

/** Screen size from a laptop display line: "15.6 · Full HD", "14 inch · 1920 x 1200". */
function laptopInches(raw: string | null): number | null {
  if (!raw) return null;
  const n = inches(raw);
  if (n !== null) return n;
  const m = raw.match(/^\s*(\d{2}(?:\.\d)?)\s*(?:·|$)/);
  const v = m ? Number(m[1]) : NaN;
  return Number.isFinite(v) && v >= 10 && v <= 19 ? v : null;
}

/** "13th Gen Core i7 13620H Raptor Lake Processor (24 MB …)" → "Core i7 13620H". */
export function processorName(raw: string | null): string | null {
  if (!raw) return null;
  const s = clean(raw)
    .replace(/\(.*$/, "")
    .split(/,| - | – /)[0]!
    .replace(/\b\d+(?:st|nd|rd|th)\s+gen\b/gi, "")
    .replace(/\b(?:processor|chip|raptor lake|meteor lake|lunar lake|arrow lake)\b/gi, "")
    .replace(/\b\d+(?:\.\d+)?\s*GHz\b.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!s) return null;
  if (s.length <= 30) return s;
  return cpuFamily(raw) ?? shortText(s, 30);
}

/** "1920 x 1200" → "1920 × 1200", else a named class ("Full HD", "WQXGA"); plus Hz when > 60. */
function laptopScreenSub(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const px = raw.match(/(\d{3,4})\s*[x×]\s*(\d{3,4})/i);
  const named = raw.match(
    /\b(Full HD|FHD\+?|WUXGA|WQXGA|QHD\+?|2\.[58]K|3K|4K|UHD|Retina)\b/i,
  )?.[1];
  const hz = raw.match(/\b(\d{2,3})\s?Hz\b/i)?.[1];
  const parts = [
    px ? `${px[1]} × ${px[2]}` : named,
    hz && Number(hz) > 60 ? `${hz}Hz` : undefined,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : undefined;
}

/** "NVIDIA GeForce RTX 5060 Laptop GPU (8 GB GDDR7 dedicated)" → "GeForce RTX 5060". */
function gpuName(raw: string): string | null {
  const s = clean(raw);
  const dedicated = s.match(/\b(?:GeForce\s+)?(RTX|GTX|MX)\s*(\d{3,4}\w?)\b/i);
  if (dedicated) {
    // RTX, GTX and MX are all NVIDIA GeForce names.
    return `GeForce ${dedicated[1]!.toUpperCase()} ${dedicated[2]!.toUpperCase()}`;
  }
  const radeon = s.match(/\bRadeon\s+(?:RX\s*)?\w+(?:\s+\d+)?/i)?.[0];
  if (radeon) return radeon.replace(/\bRADEON\b/, "Radeon").replace(/\bVEGA\b/, "Vega");
  const out = s
    .replace(/^integrated\s+/i, "")
    .replace(/\bfunctions as\b.*$/i, "")
    .replace(/\(.*$/, "")
    .replace(/\bshared memory\b/i, "")
    .trim();
  return out ? shortText(out, 30) : null;
}

/** First "8GB" / "8 GB" / "8-GB" in a GPU line. */
function gpuMemory(raw: string): string | undefined {
  const m = raw.match(/(\d{1,2})\s*-?\s*GB\b/i);
  return m ? `${m[1]}GB` : undefined;
}

export function laptopOverviewTiles(l: StoreLaptop): SectionTile[] {
  const tiles: SectionTile[] = [];

  const cpu = processorName(l.processor);
  if (cpu) tiles.push({ key: "processor", value: cpu });

  // "8 GB / 16 GB" lists two options: not one number, so it is shown as written.
  const ram = l.ram && !l.ram.includes("/") ? sizeGb(l.ram) : null;
  const rom = l.storage && !l.storage.includes("/") ? sizeGb(l.storage) : null;
  const romLabel = rom
    ? `${sizeLabel(rom)}${/\bssd\b/i.test(l.storage ?? "") ? " SSD" : ""}`
    : null;
  if (ram) {
    tiles.push({
      key: "memory",
      value: `${sizeLabel(ram)} RAM`,
      ...(romLabel ? { sub: { key: "storage", v: romLabel } as const } : {}),
    });
  } else if (romLabel) {
    tiles.push({ key: "storage", value: romLabel });
  }

  const size = laptopInches(l.display);
  if (size) {
    const sub = laptopScreenSub(l.display);
    tiles.push({
      key: "display",
      value: `${size}"`,
      ...(sub ? { sub: { key: "plain", v: sub } as const } : {}),
    });
  }

  if (l.gpu) {
    const name = gpuName(l.gpu);
    const type = laptopGpuType(l.gpu);
    if (name) {
      const mem = type === "dedicated" ? gpuMemory(l.gpu) : undefined;
      const sub: SectionTileSub | undefined = mem
        ? { key: "dedicatedVram", v: mem }
        : type
          ? { key: type }
          : undefined;
      tiles.push({ key: "graphics", value: name, ...(sub ? { sub } : {}) });
    }
  }
  return tiles;
}

/* ---------- PC parts ---------- */

function cpuCores(p: StorePart): { cores?: number; threads?: number } {
  const c =
    spec(p, "cores") ??
    feature(p, /(?:total\s*cores|#\s*of\s*cpu\s*cores)\s*:?\s*(\d+)/i) ??
    p.name.match(/\b(\d{1,2})[-\s]?(?:cores?\b|C\/)/i)?.[1];
  const t =
    spec(p, "threads") ??
    feature(p, /(?:total\s*threads|#\s*of\s*threads)\s*:?\s*(\d+)/i) ??
    p.name.match(/\b\d{1,2}C\/(\d{1,2})T\b/i)?.[1];
  const n = (v: string | undefined) => {
    const x = v ? Number(v) : NaN;
    return Number.isInteger(x) && x > 0 && x <= 256 ? x : undefined;
  };
  return { cores: n(c), threads: n(t) };
}

function cpuCache(p: StorePart): string | undefined {
  const l3 = feature(p, /(\d{1,3})\s*MB\s*L3/i);
  if (l3) return `${l3} MB L3`;
  const named = p.name.match(/\b(\d{1,3})\s*M(?:B)?\s*Cache\b/i)?.[1];
  if (named) return `${named} MB`;
  return spec(p, "cache");
}

function partTiles(p: StorePart): SectionTile[] {
  const tiles: SectionTile[] = [];
  const push = (key: SectionTileKey, value: string | undefined, sub?: SectionTileSub) => {
    if (value) tiles.push({ key, value, ...(sub ? { sub } : {}) });
  };

  switch (p.category) {
    case "gpu": {
      const vram = spec(p, "vram");
      const vramGb = sizeGb(vram);
      const memType = vram?.match(/\bG?DDR\d\w?\b/i)?.[0]?.toUpperCase();
      push(
        "vram",
        vramGb ? sizeLabel(vramGb) : vram,
        vramGb && memType ? { key: "plain", v: memType } : undefined,
      );
      push("boostClock", clock(spec(p, "boost_clock")));
      const tdp = watts(spec(p, "power"));
      const psu = watts(spec(p, "psu"));
      // Power draw first, the recommended power supply under it; only the supply when that's all.
      if (tdp) push("power", tdp, psu ? { key: "psu", v: psu } : undefined);
      else if (psu) push("psuRecommended", psu);
      const outputs = spec(p, "outputs");
      push("outputs", outputs ? shortText(outputs) : undefined);
      break;
    }
    case "cpu": {
      const { cores, threads } = cpuCores(p);
      if (cores && threads) push("coresThreads", `${cores} / ${threads}`);
      else if (cores) push("cores", String(cores));
      const pack = spec(p, "packaging");
      push("socket", spec(p, "socket"), pack ? { key: "packaging", v: pack } : undefined);
      push(
        "boostClock",
        clock(
          spec(p, "boost_clock") ??
            feature(p, /(?:turbo|boost)[^\d]*(\d+(?:\.\d+)?\s*GHz)/i) ??
            p.name.match(/up\s*to\s*(\d+(?:\.\d+)?\s*GHz)/i)?.[1],
        ),
      );
      push("cache", cpuCache(p));
      break;
    }
    case "ram": {
      const cap = spec(p, "capacity");
      const kit = cap?.match(/\((\d+\s*x\s*\d+\s*GB)\)/i)?.[1]?.replace(/\s+/g, "");
      push(
        "capacity",
        cap?.replace(/\s*\(.*\)/, ""),
        kit && !/^1x/i.test(kit) ? { key: "kit", v: kit } : undefined,
      );
      const speed = spec(p, "speed");
      const mts = speed?.match(/(\d{4,5})/)?.[1];
      push("speed", mts ? `${mts} MT/s` : speed);
      push("latency", spec(p, "latency"));
      const form = spec(p, "form_factor") ?? "";
      const where = /so-?dimm|laptop/i.test(form)
        ? "laptop"
        : /dimm|desktop/i.test(form)
          ? "desktop"
          : undefined;
      push("memoryType", spec(p, "type"), where ? { key: where } : undefined);
      break;
    }
    case "ssd": {
      push("capacity", spec(p, "capacity"));
      push("interface", spec(p, "interface"));
      const read =
        spec(p, "read") ??
        feature(p, /(?:read[^\d]*|up\s*to\s*)([\d,]{3,6}\s*MB\/s)/i) ??
        undefined;
      const mbs = Number(read?.match(/([\d,]{3,6})\s*MB\/s/i)?.[1]?.replace(/,/g, ""));
      push(
        "readSpeed",
        Number.isFinite(mbs) && mbs > 0 ? `${mbs.toLocaleString("en-US")} MB/s` : undefined,
      );
      const form =
        spec(p, "form_factor") ?? (feature(p, /(2\.5)\s*(?:inch|”|")/i) ? '2.5"' : undefined);
      push("formFactor", form);
      break;
    }
    case "motherboard": {
      push("socket", spec(p, "socket"));
      push("chipset", spec(p, "chipset"));
      push("memoryType", spec(p, "memory"));
      const form = spec(p, "form_factor");
      const wifi = spec(p, "wifi");
      if (form) push("formFactor", form, wifi ? { key: "plain", v: wifi } : undefined);
      else push("wifi", wifi);
      break;
    }
    case "psu": {
      push("wattage", watts(spec(p, "wattage") ?? p.name));
      push("efficiency", spec(p, "efficiency"));
      push("cables", spec(p, "modularity"));
      const conn = spec(p, "gpu_connector");
      push("standard", spec(p, "standard"), conn ? { key: "gpuConnector", v: conn } : undefined);
      break;
    }
    case "monitor": {
      const sizeRaw = spec(p, "size");
      const size = inches(sizeRaw ?? p.name);
      push("screenSize", size ? `${size}"` : undefined);
      push("resolution", spec(p, "resolution"));
      const response = spec(p, "response");
      push("refresh", spec(p, "refresh"), response ? { key: "response", v: response } : undefined);
      const curved = /^yes$/i.test(spec(p, "curved") ?? "");
      push("panel", spec(p, "panel"), curved ? { key: "curved" } : undefined);
      break;
    }
  }
  return tiles;
}

/** Up to four tiles for a PC part, in the order buyers compare them. */
export function partOverviewTiles(p: StorePart): SectionTile[] {
  return partTiles(p).slice(0, 4);
}

/** The page shows the band only with at least this many tiles (same rule as phones). */
export const MIN_OVERVIEW_TILES = 2;
