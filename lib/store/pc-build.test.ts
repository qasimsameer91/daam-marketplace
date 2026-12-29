import { describe, expect, it } from "vitest";
import { DAAM_PC_PARTS, type PartCategory, type StorePart } from "@/lib/mock/daam-pc-parts";
import { findPart } from "./pc-parts";
import {
  autoBuild,
  autoRequestQuery,
  breaksBuild,
  BUDGET_MAX,
  BUDGET_MIN,
  BUILD_SLOTS,
  BUILD_USES,
  buildTotal,
  checkBuild,
  checkGraphics,
  checkMemory,
  checkPower,
  checkSocket,
  cpuHasGraphics,
  cpuPowerEstimate,
  overallStatus,
  parseAutoRequest,
  parseMode,
  parsePicked,
  partCartId,
  pickQuery,
  powerNeed,
  psuWatts,
  readSocket,
  slotOptions,
} from "./pc-build";

let n = 0;
function part(category: PartCategory, specs: [string, string][], extra: Partial<StorePart> = {}) {
  n += 1;
  return {
    slug: `t-${category}-${n}`,
    name: `Test ${category} ${n}`,
    brand: "Test",
    category,
    series: null,
    price: 10_000,
    available: true,
    specs,
    ...extra,
  } satisfies StorePart;
}

const am5Cpu = part("cpu", [["socket", "AM5"]], { name: "AMD Ryzen 7 7700X 8-Core" });
const intelCpu = part("cpu", [["socket", "LGA 1700"]], { name: "Intel Core i5-13400F" });
const am5Board = part("motherboard", [
  ["socket", "AM5"],
  ["memory", "DDR5"],
]);
const intelDdr4Board = part("motherboard", [
  ["socket", "LGA1700"],
  ["memory", "DDR4"],
]);
const ddr5 = part("ram", [
  ["type", "DDR5"],
  ["capacity", "32GB (2x16GB)"],
  ["form_factor", "DIMM (desktop)"],
]);
const laptopRam = part("ram", [
  ["type", "DDR5"],
  ["capacity", "16GB"],
  ["form_factor", "SO-DIMM (laptop)"],
]);
const gpuRec = part("gpu", [
  ["vram", "16GB GDDR7"],
  ["psu", "850 W"],
]);
const gpuPowerOnly = part("gpu", [
  ["vram", "8GB GDDR7"],
  ["power", "180 W"],
]);
const gpuNoData = part("gpu", [["vram", "8GB GDDR6"]]);
const psu750 = part("psu", [["wattage", "750W"]]);
const psuNoData = part("psu", [], { name: "Mystery power supply" });

describe("reading specs", () => {
  it("normalises sockets and rejects unknown ones", () => {
    expect(readSocket(intelCpu)).toBe("LGA1700");
    expect(readSocket(am5Cpu)).toBe("AM5");
    expect(readSocket(part("cpu", [["socket", "AM4"]]))).toBeNull();
    expect(readSocket(part("cpu", []))).toBeNull();
  });
  it("reads PSU watts from the spec or the name", () => {
    expect(psuWatts(psu750)).toBe(750);
    expect(psuWatts(part("psu", [], { name: "Thermalright KG-850 850W Gold" }))).toBe(850);
    expect(psuWatts(psuNoData)).toBeNull();
  });
  it("tells which CPUs have built-in graphics", () => {
    const named = (name: string, socket = "LGA1700") => part("cpu", [["socket", socket]], { name });
    expect(cpuHasGraphics(named("Intel Core i5-12400 TRAY"))).toBe(true);
    expect(cpuHasGraphics(named("Intel Core i5-12400F TRAY"))).toBe(false);
    expect(cpuHasGraphics(named("Intel Core i5 14600KF - TRAY"))).toBe(false);
    expect(cpuHasGraphics(named("Intel Core Ultra 7 265KF", "LGA1851"))).toBe(false);
    expect(cpuHasGraphics(named("Intel Core Ultra 9 285K", "LGA1851"))).toBe(true);
    expect(cpuHasGraphics(named("AMD RYZEN 5 7500F AM5", "AM5"))).toBe(false);
    expect(cpuHasGraphics(named("AMD Ryzen 7 7800X3D", "AM5"))).toBe(true);
    expect(cpuHasGraphics(named("Some other chip"))).toBeNull();
  });
  it("estimates CPU power by family and gives up on unknown ones", () => {
    expect(cpuPowerEstimate(intelCpu)).toBe(181);
    expect(cpuPowerEstimate(part("cpu", [], { name: "Intel Core i9 14900K" }))).toBe(253);
    expect(cpuPowerEstimate(part("cpu", [], { name: "AMD Ryzen 9 9950X" }))).toBe(230);
    expect(cpuPowerEstimate(am5Cpu)).toBe(162);
    expect(cpuPowerEstimate(part("cpu", [], { name: "Mystery CPU" }))).toBeNull();
  });
});

describe("power estimate", () => {
  it("uses the card's recommended PSU when listed", () => {
    expect(powerNeed(am5Cpu, gpuRec)).toBe(850);
    expect(powerNeed(undefined, gpuRec)).toBe(850);
  });
  it("adds card power, CPU estimate and 100 W when only board power is known", () => {
    expect(powerNeed(am5Cpu, gpuPowerOnly)).toBe(180 + 162 + 100);
    expect(powerNeed(undefined, gpuPowerOnly)).toBeNull();
  });
  it("is CPU + 100 W without a card, and unknown when nothing is listed", () => {
    expect(powerNeed(intelCpu, undefined)).toBe(281);
    expect(powerNeed(am5Cpu, gpuNoData)).toBeNull();
  });
});

describe("checks", () => {
  it("socket", () => {
    expect(checkSocket(am5Cpu, am5Board)).toEqual({ kind: "socket", status: "ok", socket: "AM5" });
    expect(checkSocket(intelCpu, am5Board)).toMatchObject({ status: "problem", cpu: "LGA1700" });
    expect(checkSocket(part("cpu", []), am5Board).status).toBe("unknown");
  });
  it("memory type and laptop sticks", () => {
    expect(checkMemory(ddr5, am5Board).status).toBe("ok");
    expect(checkMemory(ddr5, intelDdr4Board)).toMatchObject({ status: "problem", reason: "type" });
    expect(checkMemory(laptopRam, am5Board)).toMatchObject({ status: "problem", reason: "laptop" });
    expect(checkMemory(ddr5, part("motherboard", [["socket", "AM5"]])).status).toBe("unknown");
  });
  it("power never claims a fit when data is missing", () => {
    expect(checkPower(psu750, am5Cpu, gpuRec)).toMatchObject({ status: "problem", need: 850 });
    expect(checkPower(psu750, am5Cpu, gpuPowerOnly).status).toBe("ok");
    expect(checkPower(psu750, am5Cpu, gpuNoData).status).toBe("unknown");
    expect(checkPower(psuNoData, am5Cpu, gpuPowerOnly).status).toBe("unknown");
  });
  it("graphics output without a card", () => {
    expect(checkGraphics(am5Cpu).status).toBe("ok");
    expect(checkGraphics(intelCpu).status).toBe("problem");
  });
  it("only runs checks whose parts are chosen, and sums them up", () => {
    expect(checkBuild({})).toEqual([]);
    expect(checkBuild({ cpu: am5Cpu }).map((c) => c.kind)).toEqual(["graphics"]);
    expect(checkBuild({ ram: laptopRam }).map((c) => c.kind)).toEqual(["memory"]);
    const good = { cpu: am5Cpu, motherboard: am5Board, ram: ddr5, gpu: gpuPowerOnly, psu: psu750 };
    expect(checkBuild(good).map((c) => c.kind)).toEqual(["socket", "memory", "power"]);
    expect(overallStatus(checkBuild(good))).toBe("ok");
    expect(overallStatus(checkBuild({ ...good, gpu: gpuNoData }))).toBe("unknown");
    expect(overallStatus(checkBuild({ ...good, cpu: intelCpu }))).toBe("problem");
  });
  it("flags options that break the build", () => {
    const parts = { cpu: am5Cpu, ram: ddr5 };
    expect(breaksBuild(parts, "motherboard", intelDdr4Board)).toBe(true);
    expect(breaksBuild(parts, "motherboard", am5Board)).toBe(false);
  });
});

describe("URL state", () => {
  it("parses and writes the build-for-me request", () => {
    expect(parseAutoRequest({})).toBeNull();
    const r = parseAutoRequest({ budget: "400000", use: "editing", screen: "1" });
    expect(r).toEqual({ budget: 400_000, use: "editing", monitor: true });
    expect(
      parseAutoRequest({ budget: autoRequestQuery(r!).match(/budget=(\d+)/)![1] })!.budget,
    ).toBe(400_000);
    expect(parseAutoRequest({ budget: "5", use: "toaster" })).toEqual({
      budget: BUDGET_MIN,
      use: "gaming1080",
      monitor: false,
    });
    expect(parseAutoRequest({ budget: "99999999" })!.budget).toBe(BUDGET_MAX);
    expect(parseMode({ mode: "pick" })).toBe("pick");
    expect(parseMode({ mode: ["x"] })).toBe("auto");
  });
  it("reads picked parts by slot, ignoring wrong categories and sold-out parts", () => {
    const cpu = DAAM_PC_PARTS.find((p) => p.category === "cpu" && p.available)!;
    const gpu = DAAM_PC_PARTS.find((p) => p.category === "gpu" && p.available)!;
    const sp = { mode: "pick", cpu: cpu.slug, motherboard: gpu.slug, ram: "nope" };
    expect(parsePicked(sp, findPart)).toEqual({ cpu });
    const sold = { ...cpu, available: false };
    expect(parsePicked({ cpu: cpu.slug }, () => sold)).toEqual({});
    expect(pickQuery({ cpu, gpu })).toBe(`mode=pick&cpu=${cpu.slug}&gpu=${gpu.slug}`);
  });
  it("offers in-stock desktop parts per slot, cheapest first, with pc- cart ids", () => {
    const ram = slotOptions("ram", DAAM_PC_PARTS);
    expect(ram.length).toBeGreaterThan(0);
    expect(ram.every((p) => p.category === "ram" && p.available)).toBe(true);
    expect(ram.some((p) => /so-?dimm/i.test(p.specs.map((s) => s[1]).join(" ")))).toBe(false);
    for (let i = 1; i < ram.length; i++)
      expect(ram[i]!.price).toBeGreaterThanOrEqual(ram[i - 1]!.price);
    expect(partCartId(ram[0]!)).toBe(`pc-${ram[0]!.slug}`);
  });
});

describe("build for me (real catalogue)", () => {
  const budgets = [150_000, 300_000, 450_000, 700_000, 1_200_000];
  for (const use of BUILD_USES) {
    for (const monitor of [false, true]) {
      it(`${use}${monitor ? " + monitor" : ""}: every part fits and the total stays in budget`, () => {
        for (const budget of budgets) {
          const r = autoBuild({ budget, use, monitor }, DAAM_PC_PARTS);
          expect(r).not.toBeNull();
          const checks = checkBuild(r!.parts);
          expect(checks.every((c) => c.status === "ok")).toBe(true);
          expect(r!.total).toBe(buildTotal(r!.parts));
          for (const slot of ["cpu", "motherboard", "ram", "ssd", "psu"] as const)
            expect(r!.parts[slot]?.category).toBe(slot);
          expect(Boolean(r!.parts.gpu)).toBe(use !== "office");
          expect(Boolean(r!.parts.monitor)).toBe(monitor);
          for (const s of BUILD_SLOTS) if (r!.parts[s]) expect(r!.parts[s]!.available).toBe(true);
          if (!r!.overBudget) expect(r!.total).toBeLessThanOrEqual(budget);
          else {
            // The cheapest working build is shown; a bigger budget can't make it cheaper.
            expect(r!.total).toBeGreaterThan(budget);
          }
        }
      });
    }
  }
  it("spends more on the graphics card for gaming as the budget grows", () => {
    const low = autoBuild({ budget: 400_000, use: "gaming1080", monitor: false }, DAAM_PC_PARTS)!;
    const high = autoBuild({ budget: 900_000, use: "gaming1080", monitor: false }, DAAM_PC_PARTS)!;
    expect(high.parts.gpu!.price).toBeGreaterThan(low.parts.gpu!.price);
  });
  it("office builds use a CPU with built-in graphics", () => {
    const r = autoBuild({ budget: 200_000, use: "office", monitor: false }, DAAM_PC_PARTS)!;
    expect(cpuHasGraphics(r.parts.cpu!)).toBe(true);
  });
  it("returns null when the catalogue can't make a working build", () => {
    expect(autoBuild({ budget: 500_000, use: "gaming1080", monitor: false }, [am5Cpu])).toBeNull();
  });
});
