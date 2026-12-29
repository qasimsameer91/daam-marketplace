/**
 * PC build helper: compatibility checks and a budget-based "build for me".
 *
 * Pure functions over catalogue rows (`StorePart`). Every fact is read from the spec tuples the
 * price watch writes; nothing is guessed. When a fact we need is missing, the check says
 * "unknown" ("can't confirm, check with Daam"), never "fits".
 *
 * What is checked:
 * - socket:   CPU `socket` == motherboard `socket` (AM5, LGA1700, LGA1851).
 * - memory:   RAM `type` (DDR4/DDR5) == motherboard `memory`, and the RAM is a desktop DIMM
 *             (laptop SO-DIMM sticks don't fit a desktop board).
 * - power:    PSU watts >= estimated need (see `powerNeed`).
 * - graphics: with no graphics card, the CPU must have built-in graphics (see `cpuHasGraphics`).
 * Not checked (no data): case size, CPU cooler, M.2 slot count. The catalogue has no cases or
 * coolers, so a build is never complete without them; the UI says so.
 */
import type { PartCategory, StorePart } from "@/lib/mock/daam-pc-parts";
import { inches, resolutionClass, sizeGb } from "./section-facets";

/* ---------- slots ---------- */

export type BuildSlot = "cpu" | "motherboard" | "ram" | "ssd" | "gpu" | "psu" | "monitor";

/** Shown in this order. A slot's catalogue category has the same name. */
export const BUILD_SLOTS: BuildSlot[] = [
  "cpu",
  "motherboard",
  "ram",
  "ssd",
  "gpu",
  "psu",
  "monitor",
];

/** Slots a working PC can't do without (the graphics card is optional when the CPU has graphics). */
export const REQUIRED_SLOTS: BuildSlot[] = ["cpu", "motherboard", "ram", "ssd", "psu"];

export function isBuildSlot(v: unknown): v is BuildSlot {
  return typeof v === "string" && (BUILD_SLOTS as string[]).includes(v);
}

export type BuildParts = Partial<Record<BuildSlot, StorePart>>;

/* ---------- reading facts from spec tuples ---------- */

function spec(p: StorePart, key: string): string | undefined {
  return p.specs.find(([k]) => k === key)?.[1];
}

export type Socket = "AM5" | "LGA1700" | "LGA1851";
const SOCKETS: Socket[] = ["AM5", "LGA1700", "LGA1851"];

/** "LGA 1700" / "lga1700" / "AM5" → canonical socket; null when missing or not one we know. */
export function readSocket(p: StorePart): Socket | null {
  const raw = spec(p, "socket")?.replace(/\s+/g, "").toUpperCase();
  return raw && (SOCKETS as string[]).includes(raw) ? (raw as Socket) : null;
}

export type MemType = "DDR4" | "DDR5";

function memType(raw: string | undefined): MemType | null {
  const m = raw?.match(/\bDDR([45])\b/i);
  return m ? (`DDR${m[1]}` as MemType) : null;
}

/** Motherboard memory type, from its `memory` spec. */
export function boardMemory(p: StorePart): MemType | null {
  return memType(spec(p, "memory"));
}

/** RAM type, from its `type` spec. */
export function ramType(p: StorePart): MemType | null {
  return memType(spec(p, "type"));
}

/** "desktop" for DIMM sticks, "laptop" for SO-DIMM, null when the form factor isn't listed. */
export function ramForm(p: StorePart): "desktop" | "laptop" | null {
  const f = spec(p, "form_factor") ?? "";
  if (/so-?dimm|laptop/i.test(f)) return "laptop";
  if (/dimm|desktop/i.test(f)) return "desktop";
  return null;
}

function watts(raw: string | undefined): number | null {
  const m = raw?.match(/(\d{2,4})\s*w\b/i);
  return m ? Number(m[1]) : null;
}

/** PSU output in watts, from its `wattage` spec (else its name, e.g. "KG-750 750W"). */
export function psuWatts(p: StorePart): number | null {
  return watts(spec(p, "wattage")) ?? watts(p.name);
}

/** Graphics card maker's recommended PSU (`psu` spec), in watts. */
export function gpuRecommendedPsu(p: StorePart): number | null {
  return watts(spec(p, "psu"));
}

/** Graphics card board power (`power` spec), in watts. */
export function gpuPower(p: StorePart): number | null {
  return watts(spec(p, "power"));
}

/**
 * CPU power estimate, in watts, by family read from the name. We use the highest published
 * package-power limit in each family (Intel PL2 / AMD PPT), so the estimate errs on the safe side:
 * - Intel Core i9 / Core Ultra 9: 253 W; Core i7 / Core Ultra 7: 253 W; Core i5 / Core Ultra 5: 181 W
 * - AMD Ryzen 9: 230 W; Ryzen 7: 162 W; Ryzen 5: 142 W
 * Any other CPU → null (we can't estimate it, so the power check says "can't confirm").
 */
export function cpuPowerEstimate(p: StorePart): number | null {
  const n = p.name;
  const intel = n.match(/core\s*(?:ultra\s*([579])|i([3579]))\b/i);
  if (intel) {
    const tier = Number(intel[1] ?? intel[2]);
    return tier >= 7 ? 253 : tier === 5 ? 181 : null;
  }
  const amd = n.match(/ryzen\s*([579])\b/i);
  if (amd) return ({ 9: 230, 7: 162, 5: 142 } as Record<number, number>)[Number(amd[1])] ?? null;
  return null;
}

/**
 * Does the CPU have built-in graphics (so a PC can run a screen without a graphics card)?
 * Read from the model name: Intel models ending in F/KF have none, other Intel Core models do;
 * AMD AM5 Ryzen models have graphics unless the model ends in F (e.g. 7500F). null = can't tell.
 */
export function cpuHasGraphics(p: StorePart): boolean | null {
  const n = p.name;
  const intel = n.match(/(?:core\s*ultra\s*[579]|core\s*i[3579])[\s-]*(\d{3,5})([a-z]{0,3})\b/i);
  if (intel) return !/f/i.test(intel[2] ?? "");
  const amd = n.match(/ryzen\s*[3579]\s*(\d{4})([a-z0-9]{0,3})\b/i);
  if (amd) {
    if (/f$/i.test(amd[2] ?? "")) return false;
    return readSocket(p) === "AM5" ? true : null;
  }
  return null;
}

/* ---------- power estimate ---------- */

/** Spare watts added on top of the parts' own estimate. */
export const POWER_HEADROOM = 100;

/**
 * Estimated PSU watts a build needs; null when it can't be estimated.
 * - With a graphics card: the card maker's recommended PSU when listed. If the card's board power
 *   and the CPU estimate are both known, we also take card power + CPU + 100 W headroom and use
 *   the larger of the two. With only board power: card power + CPU + 100 W (needs a CPU estimate).
 * - Without a graphics card: CPU estimate + 100 W.
 */
export function powerNeed(cpu: StorePart | undefined, gpu: StorePart | undefined): number | null {
  const cpuW = cpu ? cpuPowerEstimate(cpu) : null;
  if (!gpu) return cpuW === null ? null : cpuW + POWER_HEADROOM;
  const rec = gpuRecommendedPsu(gpu);
  const board = gpuPower(gpu);
  const sum = board !== null && cpuW !== null ? board + cpuW + POWER_HEADROOM : null;
  if (rec !== null) return Math.max(rec, sum ?? 0);
  return sum;
}

/* ---------- checks ---------- */

export type CheckStatus = "ok" | "problem" | "unknown";

export type BuildCheck =
  | { kind: "socket"; status: "ok"; socket: Socket }
  | { kind: "socket"; status: "problem"; cpu: Socket; board: Socket }
  | { kind: "socket"; status: "unknown" }
  | { kind: "memory"; status: "ok"; type: MemType }
  | { kind: "memory"; status: "problem"; reason: "type"; ram: MemType; board: MemType }
  | { kind: "memory"; status: "problem"; reason: "laptop" }
  | { kind: "memory"; status: "unknown" }
  | { kind: "power"; status: "ok"; need: number; psu: number }
  | { kind: "power"; status: "problem"; need: number; psu: number }
  | { kind: "power"; status: "unknown" }
  | { kind: "graphics"; status: "ok" }
  | { kind: "graphics"; status: "problem" }
  | { kind: "graphics"; status: "unknown" };

export type CheckKind = BuildCheck["kind"];
export const CHECK_KINDS: CheckKind[] = ["socket", "memory", "power", "graphics"];

export function checkSocket(cpu: StorePart, board: StorePart): BuildCheck {
  const a = readSocket(cpu);
  const b = readSocket(board);
  if (!a || !b) return { kind: "socket", status: "unknown" };
  return a === b
    ? { kind: "socket", status: "ok", socket: a }
    : { kind: "socket", status: "problem", cpu: a, board: b };
}

export function checkMemory(ram: StorePart, board: StorePart | undefined): BuildCheck {
  const form = ramForm(ram);
  if (form === "laptop") return { kind: "memory", status: "problem", reason: "laptop" };
  if (!board) return { kind: "memory", status: "unknown" };
  const r = ramType(ram);
  const b = boardMemory(board);
  if (!r || !b || form === null) return { kind: "memory", status: "unknown" };
  return r === b
    ? { kind: "memory", status: "ok", type: r }
    : { kind: "memory", status: "problem", reason: "type", ram: r, board: b };
}

export function checkPower(
  psu: StorePart,
  cpu: StorePart | undefined,
  gpu: StorePart | undefined,
): BuildCheck {
  const have = psuWatts(psu);
  const need = powerNeed(cpu, gpu);
  if (have === null || need === null) return { kind: "power", status: "unknown" };
  return have >= need
    ? { kind: "power", status: "ok", need, psu: have }
    : { kind: "power", status: "problem", need, psu: have };
}

export function checkGraphics(cpu: StorePart): BuildCheck {
  const g = cpuHasGraphics(cpu);
  return g === null
    ? { kind: "graphics", status: "unknown" }
    : { kind: "graphics", status: g ? "ok" : "problem" };
}

/**
 * All checks that apply to the parts chosen so far. A check that needs a part not chosen yet is
 * left out (the UI shows it as waiting). The power check needs the PSU plus whatever drives the
 * estimate: a CPU when there is no graphics card.
 */
export function checkBuild(parts: BuildParts): BuildCheck[] {
  const { cpu, motherboard, ram, gpu, psu } = parts;
  const out: BuildCheck[] = [];
  if (cpu && motherboard) out.push(checkSocket(cpu, motherboard));
  if (ram && (motherboard || ramForm(ram) === "laptop")) out.push(checkMemory(ram, motherboard));
  if (psu && (gpu || cpu)) out.push(checkPower(psu, cpu, gpu));
  if (cpu && !gpu) out.push(checkGraphics(cpu));
  return out;
}

/** "problem" if anything doesn't fit, else "unknown" if anything can't be confirmed, else "ok". */
export function overallStatus(checks: BuildCheck[]): CheckStatus {
  if (checks.some((c) => c.status === "problem")) return "problem";
  if (checks.some((c) => c.status === "unknown")) return "unknown";
  return "ok";
}

/** Does putting `part` into `slot` break a check that involves that slot? */
export function breaksBuild(parts: BuildParts, slot: BuildSlot, part: StorePart): boolean {
  const next = { ...parts, [slot]: part };
  const involves: Record<BuildSlot, CheckKind[]> = {
    cpu: ["socket", "power", "graphics"],
    motherboard: ["socket", "memory"],
    ram: ["memory"],
    gpu: ["power"],
    psu: ["power"],
    ssd: [],
    monitor: [],
  };
  return checkBuild(next).some((c) => c.status === "problem" && involves[slot].includes(c.kind));
}

export function buildTotal(parts: BuildParts): number {
  return BUILD_SLOTS.reduce((n, s) => n + (parts[s]?.price ?? 0), 0);
}

/** Cart id for a PC part, shared with the PC parts grid. */
export function partCartId(p: StorePart): string {
  return `pc-${p.slug}`;
}

/* ---------- URL state ---------- */

export type BuildMode = "auto" | "pick";
export type BuildUse = "office" | "gaming1080" | "gaming1440" | "editing";
export const BUILD_USES: BuildUse[] = ["gaming1080", "gaming1440", "editing", "office"];

export const BUDGET_MIN = 100_000;
export const BUDGET_MAX = 1_500_000;
export const BUDGET_STEP = 10_000;
export const QUICK_BUDGETS = [150_000, 250_000, 400_000, 600_000, 900_000, 1_200_000] as const;
export const DEFAULT_BUDGET = 400_000;

type Params = Record<string, string | string[] | undefined>;

function one(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export function isBuildUse(v: unknown): v is BuildUse {
  return typeof v === "string" && (BUILD_USES as string[]).includes(v);
}

export interface AutoRequest {
  budget: number;
  use: BuildUse;
  monitor: boolean;
}

/** `?budget=400000&use=gaming1080&screen=1` → request; null when no budget was sent yet. */
export function parseAutoRequest(sp: Params): AutoRequest | null {
  const raw = Number(one(sp.budget));
  if (!Number.isFinite(raw) || raw <= 0) return null;
  const budget = Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, Math.round(raw / 1000) * 1000));
  const use = one(sp.use);
  return { budget, use: isBuildUse(use) ? use : "gaming1080", monitor: one(sp.screen) === "1" };
}

export function autoRequestQuery(r: AutoRequest): string {
  const q = new URLSearchParams({ budget: String(r.budget), use: r.use });
  if (r.monitor) q.set("screen", "1");
  return q.toString();
}

export function parseMode(sp: Params): BuildMode {
  return one(sp.mode) === "pick" ? "pick" : "auto";
}

/**
 * Picked parts from `?mode=pick&cpu=<slug>&gpu=<slug>…`. Only in-stock parts of the slot's own
 * category are accepted; anything else is ignored.
 */
export function parsePicked(sp: Params, find: (slug: string) => StorePart | undefined): BuildParts {
  const out: BuildParts = {};
  for (const slot of BUILD_SLOTS) {
    const slug = one(sp[slot]);
    const p = slug ? find(slug) : undefined;
    if (p && p.category === slot && p.available) out[slot] = p;
  }
  return out;
}

export function pickQuery(parts: BuildParts): string {
  const q = new URLSearchParams({ mode: "pick" });
  for (const slot of BUILD_SLOTS) {
    const p = parts[slot];
    if (p) q.set(slot, p.slug);
  }
  return q.toString();
}

/** Options for one slot in "Pick my own": in-stock parts of that category, cheapest first. */
export function slotOptions(slot: BuildSlot, all: StorePart[]): StorePart[] {
  return all
    .filter(
      (p) =>
        p.category === (slot as PartCategory) &&
        p.available &&
        // Laptop SO-DIMM sticks can never go in a desktop board, so they aren't offered.
        !(slot === "ram" && ramForm(p) === "laptop"),
    )
    .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
}

/* ---------- build for me ---------- */

/**
 * Budget split per use, as shares of the PC budget (the monitor's share, when a monitor is
 * included, comes off the top first). Rules:
 * - Gaming: the graphics card decides frame rates, so it gets the biggest share (40% at 1080p,
 *   48% at 1440p/4K); the CPU next; the motherboard and PSU only need to be compatible and
 *   sufficient, so their shares are small and whatever they don't use flows to later slots.
 * - Video editing: CPU first (28%), RAM a big share (22%, editing eats memory), then the card.
 * - Office/study: no graphics card (the CPU's own graphics are enough), so the money goes to
 *   the CPU, RAM and a fast SSD.
 * The build is filled slot by slot in `PICK_ORDER`: each slot gets the best part within its
 * share (or, if none fits its share, the cheapest that works), and enough is always held back
 * to finish the rest of the build with the cheapest compatible parts. Money left at the end
 * (including what the motherboard and PSU didn't need) upgrades slots in `UPGRADE_ORDER`, most
 * important first.
 */
export const BUDGET_SPLIT: Record<BuildUse, Partial<Record<BuildSlot, number>>> = {
  gaming1080: { gpu: 0.4, cpu: 0.17, motherboard: 0.1, ram: 0.15, ssd: 0.1, psu: 0.08 },
  gaming1440: { gpu: 0.48, cpu: 0.16, motherboard: 0.08, ram: 0.13, ssd: 0.08, psu: 0.07 },
  editing: { cpu: 0.28, gpu: 0.24, ram: 0.22, motherboard: 0.1, ssd: 0.1, psu: 0.06 },
  office: { cpu: 0.3, motherboard: 0.22, ram: 0.2, ssd: 0.16, psu: 0.12 },
};

/** Share of the whole budget for a monitor, when one is asked for. */
export const MONITOR_SHARE: Record<BuildUse, number> = {
  gaming1080: 0.14,
  gaming1440: 0.18,
  editing: 0.18,
  office: 0.12,
};

const PICK_ORDER: Record<BuildUse, BuildSlot[]> = {
  gaming1080: ["monitor", "gpu", "cpu", "motherboard", "psu", "ram", "ssd"],
  gaming1440: ["monitor", "gpu", "cpu", "motherboard", "psu", "ram", "ssd"],
  editing: ["monitor", "cpu", "gpu", "motherboard", "psu", "ram", "ssd"],
  office: ["monitor", "cpu", "motherboard", "psu", "ram", "ssd"],
};

const UPGRADE_ORDER: Record<BuildUse, BuildSlot[]> = {
  gaming1080: ["gpu", "cpu", "ram", "ssd", "monitor"],
  gaming1440: ["gpu", "cpu", "ram", "ssd", "monitor"],
  editing: ["cpu", "ram", "gpu", "ssd", "monitor"],
  office: ["cpu", "ram", "ssd", "monitor"],
};

/**
 * Limits per use, read from specs (GB): least RAM/SSD/graphics memory that makes sense, and the
 * most RAM/SSD worth paying for (more RAM than this doesn't help that use; the money is better
 * spent on the slots in `UPGRADE_ORDER`).
 */
const LIMITS: Record<
  BuildUse,
  { ram: number; ramMax: number; ssd: number; ssdMax: number; vram: number }
> = {
  gaming1080: { ram: 16, ramMax: 32, ssd: 500, ssdMax: 2048, vram: 8 },
  gaming1440: { ram: 16, ramMax: 32, ssd: 500, ssdMax: 2048, vram: 12 },
  editing: { ram: 16, ramMax: 64, ssd: 1000, ssdMax: 4096, vram: 8 },
  office: { ram: 8, ramMax: 16, ssd: 250, ssdMax: 1024, vram: 0 },
};

function refreshHz(p: StorePart): number | null {
  const m = (spec(p, "refresh") ?? p.name).match(/(\d{2,3})\s*hz/i);
  return m ? Number(m[1]) : null;
}

/** Which monitors suit a use (resolution class and refresh read from specs). */
function monitorFits(p: StorePart, use: BuildUse): boolean {
  const size = inches(spec(p, "size") ?? p.name);
  if (size !== null && size > 34) return false; // 49" super-wide and 65" commercial screens
  const res = resolutionClass(spec(p, "resolution") ?? p.name);
  const hz = refreshHz(p);
  switch (use) {
    case "office":
      return res === "fhd" || res === "qhd";
    case "gaming1080":
      return res === "fhd" && hz !== null && hz >= 120;
    case "gaming1440":
      return (res === "qhd" || res === "4k") && hz !== null && hz >= 120;
    case "editing":
      return res === "qhd" || res === "4k";
  }
}

/**
 * Parts "build for me" may use: in stock, and with every fact its checks need, so the build can
 * be confirmed. (Graphics cards without a listed recommended PSU or board power can't be
 * power-checked, so they're only offered in "Pick my own".)
 */
function eligible(p: StorePart, slot: BuildSlot, use: BuildUse): boolean {
  if (!p.available || p.category !== slot) return false;
  const min = LIMITS[use];
  const gb = (key: string) => sizeGb(spec(p, key)) ?? 0;
  switch (slot) {
    case "cpu":
      return (
        readSocket(p) !== null &&
        cpuPowerEstimate(p) !== null &&
        (use !== "office" || cpuHasGraphics(p) === true)
      );
    case "motherboard":
      return readSocket(p) !== null && boardMemory(p) !== null;
    case "ram":
      return (
        ramForm(p) === "desktop" &&
        ramType(p) !== null &&
        gb("capacity") >= min.ram &&
        gb("capacity") <= min.ramMax
      );
    case "ssd":
      return gb("capacity") >= min.ssd && gb("capacity") <= min.ssdMax;
    case "gpu":
      return (
        use !== "office" &&
        (gpuRecommendedPsu(p) !== null || gpuPower(p) !== null) &&
        gb("vram") >= min.vram
      );
    case "psu":
      return psuWatts(p) !== null;
    case "monitor":
      return monitorFits(p, use);
  }
}

function ramSpeed(p: StorePart): number {
  return Number(spec(p, "speed")?.match(/(\d{4})/)?.[1] ?? 0);
}

/**
 * How "good" a part is for its slot, for picking the best one that fits the money:
 * - CPU, graphics card, monitor: price stands in for performance within a category.
 * - Motherboard, PSU: cheapest compatible (a dearer board or PSU doesn't make the PC faster).
 * - RAM: most GB, then faster speed, then cheaper. SSD: most GB, then NVMe, then cheaper.
 * Positive when `a` is better than `b`.
 */
function better(slot: BuildSlot, a: StorePart, b: StorePart): number {
  switch (slot) {
    case "cpu":
    case "monitor":
      return a.price - b.price;
    case "gpu":
      return a.price - b.price || (sizeGb(spec(a, "vram")) ?? 0) - (sizeGb(spec(b, "vram")) ?? 0);
    case "motherboard":
    case "psu":
      return b.price - a.price;
    case "ram":
      return (
        (sizeGb(spec(a, "capacity")) ?? 0) - (sizeGb(spec(b, "capacity")) ?? 0) ||
        ramSpeed(a) - ramSpeed(b) ||
        b.price - a.price
      );
    case "ssd":
      return (
        (sizeGb(spec(a, "capacity")) ?? 0) - (sizeGb(spec(b, "capacity")) ?? 0) ||
        Number(/nvme/i.test(spec(a, "interface") ?? "")) -
          Number(/nvme/i.test(spec(b, "interface") ?? "")) ||
        b.price - a.price
      );
  }
}

function bestOf(slot: BuildSlot, list: StorePart[]): StorePart | undefined {
  let best: StorePart | undefined;
  for (const p of list) if (!best || better(slot, p, best) > 0) best = p;
  return best;
}

/** True when every check that applies so far passes (unknown counts as failing here). */
function allFit(parts: BuildParts): boolean {
  return checkBuild(parts).every((c) => c.status === "ok");
}

type Pools = Record<BuildSlot, StorePart[]>;

/**
 * For the cheapest-completion search: one cheapest part per "compatibility key", since parts
 * with the same key fit exactly the same builds. PSUs stay a full price-sorted list (the first
 * one that passes the power check is the cheapest that works).
 */
function reducePools(pools: Pools): Pools {
  const cheapestBy = (list: StorePart[], key: (p: StorePart) => string) => {
    const m = new Map<string, StorePart>();
    for (const p of list) {
      const k = key(p);
      const cur = m.get(k);
      if (!cur || p.price < cur.price) m.set(k, p);
    }
    return [...m.values()].sort((a, b) => a.price - b.price);
  };
  return {
    cpu: cheapestBy(
      pools.cpu,
      (p) => `${readSocket(p)}|${cpuHasGraphics(p)}|${cpuPowerEstimate(p)}`,
    ),
    gpu: cheapestBy(pools.gpu, (p) => `${gpuRecommendedPsu(p)}|${gpuPower(p)}`),
    motherboard: cheapestBy(pools.motherboard, (p) => `${readSocket(p)}|${boardMemory(p)}`),
    ram: cheapestBy(pools.ram, (p) => `${ramType(p)}`),
    psu: [...pools.psu].sort((a, b) => a.price - b.price),
    ssd: cheapestBy(pools.ssd, () => "any"),
    monitor: cheapestBy(pools.monitor, () => "any"),
  };
}

/** Order the cheapest-completion search fills slots in, so each check can run as soon as possible. */
const SEARCH_ORDER: BuildSlot[] = ["cpu", "gpu", "motherboard", "ram", "psu", "ssd", "monitor"];

/** Cheapest way to fill `slots` around `parts` with everything fitting; null if impossible. */
function cheapestCompletion(
  parts: BuildParts,
  slots: BuildSlot[],
  reduced: Pools,
): { cost: number; parts: BuildParts } | null {
  const todo = SEARCH_ORDER.filter((s) => slots.includes(s));
  let best: { cost: number; parts: BuildParts } | null = null;
  const walk = (i: number, cur: BuildParts, cost: number) => {
    if (best && cost >= best.cost) return;
    if (i === todo.length) {
      best = { cost, parts: cur };
      return;
    }
    const slot = todo[i]!;
    for (const p of reduced[slot]) {
      const next = { ...cur, [slot]: p };
      if (!allFit(next)) continue;
      walk(i + 1, next, cost + p.price);
      // PSUs, SSDs and monitors are sorted by price: the first that fits is the cheapest.
      if (slot === "psu" || slot === "ssd" || slot === "monitor") break;
    }
  };
  walk(0, parts, 0);
  return best;
}

export interface AutoBuild {
  parts: BuildParts;
  total: number;
  /** True when even the cheapest working build for this use costs more than the budget. */
  overBudget: boolean;
}

/**
 * "Build for me": the best build for `req` from in-stock `all` parts, following `BUDGET_SPLIT`.
 * Returns null when no working build exists in the catalogue at all. When the budget is too
 * small, returns the cheapest working build with `overBudget: true`.
 */
export function autoBuild(req: AutoRequest, all: StorePart[]): AutoBuild | null {
  const { budget, use } = req;
  const slots = PICK_ORDER[use].filter((s) => s !== "monitor" || req.monitor);
  const pools = Object.fromEntries(
    BUILD_SLOTS.map((s) => [s, all.filter((p) => eligible(p, s, use))]),
  ) as Pools;
  const reduced = reducePools(pools);

  const cheapest = cheapestCompletion({}, slots, reduced);
  if (!cheapest) return null;
  if (cheapest.cost > budget) {
    return { parts: cheapest.parts, total: cheapest.cost, overBudget: true };
  }

  const monitorBudget = req.monitor ? budget * MONITOR_SHARE[use] : 0;
  const pcBudget = budget - monitorBudget;
  const parts: BuildParts = {};
  let spent = 0;
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    const rest = slots.slice(i + 1);
    const allot = slot === "monitor" ? monitorBudget : pcBudget * (BUDGET_SPLIT[use][slot] ?? 0);
    const feasible = pools[slot].filter((p) => {
      const next = { ...parts, [slot]: p };
      if (!allFit(next)) return false;
      const done = cheapestCompletion(next, rest, reduced);
      return done !== null && spent + p.price + done.cost <= budget;
    });
    const within = feasible.filter((p) => p.price <= allot);
    const pick = bestOf(slot, within) ?? [...feasible].sort((a, b) => a.price - b.price)[0];
    if (!pick) return { parts: cheapest.parts, total: cheapest.cost, overBudget: false };
    parts[slot] = pick;
    spent += pick.price;
  }

  // Money left over: upgrade the slots that matter most for this use, one after another.
  for (const slot of UPGRADE_ORDER[use]) {
    const cur = parts[slot];
    if (!cur) continue;
    const left = budget - buildTotal(parts);
    let bestSwap: { parts: BuildParts; part: StorePart } | null = null;
    for (const p of pools[slot]) {
      if (better(slot, p, cur) <= 0) continue;
      let next: BuildParts = { ...parts, [slot]: p };
      if (!allFit(next) && slot === "gpu") {
        // A bigger card may need a bigger PSU: swap in the cheapest one that covers it.
        const psu = pools.psu
          .filter((x) => allFit({ ...next, psu: x }))
          .sort((a, b) => a.price - b.price)[0];
        if (psu) next = { ...next, psu };
      }
      if (!allFit(next) || buildTotal(next) - buildTotal(parts) > left) continue;
      if (!bestSwap || better(slot, p, bestSwap.part) > 0) bestSwap = { parts: next, part: p };
    }
    if (bestSwap) Object.assign(parts, bestSwap.parts);
  }

  return { parts, total: buildTotal(parts), overBudget: false };
}
