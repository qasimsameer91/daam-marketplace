import { describe, expect, it } from "vitest";
import { DAAM_LAPTOPS, type StoreLaptop } from "@/lib/mock/daam-laptops";
import {
  budgetChips,
  budgetRange,
  cpuTier,
  dedicatedGpuName,
  findLaptops,
  finderBrands,
  gpuClass,
  laptopFacts,
  laptopFinderSearch,
  normaliseBudget,
  parseLaptopFinderQuery,
  pickReason,
  screenMatches,
  weightKg,
  type LaptopFinderInput,
} from "./laptop-finder";

function laptop(over: Partial<StoreLaptop> & { slug: string; price: number }): StoreLaptop {
  return {
    name: over.slug,
    brand: "hp",
    series: null,
    available: true,
    processor: "Intel Core i5 1335U",
    ram: "8GB",
    storage: "512 GB",
    display: "15.6 inches · 1920 x 1080",
    gpu: "Intel Iris Xe Graphics",
    os: "Windows 11",
    weight: null,
    colours: [],
    ...over,
  };
}

const input = (over: Partial<LaptopFinderInput> = {}): LaptopFinderInput => ({
  budget: 300_000,
  use: "office",
  screen: "any",
  brand: null,
  light: false,
  ...over,
});

const LIST: StoreLaptop[] = [
  laptop({ slug: "office-i3", price: 160_000, processor: "Intel Core i3 1315U" }),
  laptop({ slug: "office-i5", price: 190_000, brand: "dell" }),
  laptop({
    slug: "light-14",
    price: 240_000,
    brand: "lenovo",
    display: "14 inch · 1920 x 1200",
    weight: "1.38 kg",
    processor: "Intel Core Ultra 5 226V",
    ram: "16GB",
  }),
  laptop({
    slug: "coder-i7",
    price: 270_000,
    brand: "acer",
    processor: "Intel Core i7 13620H",
    ram: "16 GB",
  }),
  laptop({
    slug: "gamer-4050",
    price: 290_000,
    brand: "hp",
    processor: "Intel Core i7 13620H",
    ram: "16GB",
    gpu: "NVIDIA GeForce RTX 4050 6GB",
    weight: "2.3 kg",
  }),
  laptop({
    slug: "gamer-4060",
    price: 360_000,
    brand: "acer",
    processor: "Intel Core i9 13900H",
    ram: "16GB",
    gpu: "8-GB NVIDIA GeForce RTX 4060",
  }),
  laptop({
    slug: "editor-32",
    price: 450_000,
    brand: "dell",
    processor: "Intel Core Ultra 9 285H",
    ram: "32GB",
    storage: "1TB",
  }),
  laptop({ slug: "sold-out", price: 150_000, available: false }),
  laptop({ slug: "no-specs", price: 200_000, processor: null, ram: null, gpu: null }),
];

describe("spec readers", () => {
  it("reads weight in kg or grams and ignores nonsense", () => {
    expect(weightKg("1.38 kg")).toBe(1.38);
    expect(weightKg("986 g")).toBe(0.986);
    expect(weightKg("Starting at 1.9KG")).toBe(1.9);
    expect(weightKg(null)).toBeNull();
    expect(weightKg("40 kg")).toBeNull();
  });

  it("ranks CPU families", () => {
    expect(cpuTier("Entry")).toBe(0);
    expect(cpuTier("Core i3")).toBe(1);
    expect(cpuTier("Core Ultra 5")).toBe(2);
    expect(cpuTier("Ryzen AI 9")).toBe(4);
    expect(cpuTier("Apple M3")).toBe(3);
    expect(cpuTier(null)).toBeNull();
  });

  it("names dedicated GPUs and ranks NVIDIA classes", () => {
    expect(dedicatedGpuName("NVIDIA GeForce RTX 5070 Ti 12GB GDDR6")).toBe("RTX 5070 Ti");
    expect(dedicatedGpuName("8-GB NVIDIA GeForce RTX 4060")).toBe("RTX 4060");
    expect(dedicatedGpuName("Intel Arc A370M Graphics")).toBe("Arc A370M");
    expect(dedicatedGpuName("Intel Iris Xe Graphics")).toBeNull();
    expect(gpuClass("RTX 4060")!).toBeGreaterThan(gpuClass("RTX 4050")!);
    expect(gpuClass("RTX 5080")!).toBeGreaterThan(gpuClass("RTX 4060")!);
    expect(gpuClass("Arc A370M")).toBeNull();
  });

  it("never invents facts: missing fields stay null", () => {
    const f = laptopFacts(laptop({ slug: "x", price: 1, processor: null, ram: null, gpu: null }));
    expect(f).toMatchObject({ cpu: null, cpuTier: null, ramGb: null, gpu: null, weightKg: null });
  });

  it("uses a GPU in the title only when the graphics line is missing", () => {
    const f = laptopFacts(laptop({ slug: "x", price: 1, name: "HP Victus RTX 4050", gpu: null }));
    expect(f.gpu).toBe("dedicated");
    expect(f.gpuName).toBe("RTX 4050");
  });

  it("matches screen preferences only on a listed size", () => {
    expect(screenMatches("any", null)).toBe(true);
    expect(screenMatches("13-14", 14)).toBe(true);
    expect(screenMatches("13-14", 15.6)).toBe(false);
    expect(screenMatches("15-16", 16)).toBe(true);
    expect(screenMatches("17", 18)).toBe(true);
    expect(screenMatches("15-16", null)).toBe(false);
  });
});

describe("budget", () => {
  it("builds the slider range from in-stock prices", () => {
    expect(budgetRange(LIST)).toEqual({ min: 160_000, max: 450_000 });
    expect(budgetRange([])).toEqual({ min: 10_000, max: 1_000_000 });
  });

  it("caps the top stop and keeps chips inside the range", () => {
    const range = budgetRange(DAAM_LAPTOPS);
    expect(range.max).toBeLessThanOrEqual(1_000_000);
    for (const c of budgetChips(range)) {
      expect(c).toBeGreaterThan(range.min);
      expect(c).toBeLessThan(range.max);
    }
  });

  it("rounds, clamps and turns the top stop into no limit", () => {
    const range = { min: 150_000, max: 1_000_000 };
    expect(normaliseBudget(333_333, range)).toBe(330_000);
    expect(normaliseBudget(20_000, range)).toBe(150_000);
    expect(normaliseBudget(1_000_000, range)).toBeNull();
    expect(normaliseBudget(null, range)).toBeNull();
  });
});

describe("URL state", () => {
  const opts = { range: { min: 150_000, max: 1_000_000 }, brands: ["hp", "dell"] };

  it("round-trips a finder state", () => {
    const state = input({
      use: "gaming",
      budget: 400_000,
      screen: "15-16",
      brand: "hp",
      light: true,
    });
    const qs = laptopFinderSearch(state);
    expect(qs).toBe("use=gaming&budget=400000&size=15-16&brand=hp&light=1");
    const sp = Object.fromEntries(new URLSearchParams(qs));
    expect(parseLaptopFinderQuery(sp, opts)).toEqual({ input: state, submitted: true });
  });

  it("falls back to defaults on unknown values and is not submitted without a use", () => {
    const { input: i, submitted } = parseLaptopFinderQuery(
      { use: "mining", budget: "lots", size: "99", brand: "nope", light: "yes" },
      opts,
    );
    expect(submitted).toBe(false);
    expect(i).toEqual(input());
    expect(parseLaptopFinderQuery({ use: "student", budget: "any" }, opts).input.budget).toBeNull();
  });
});

describe("findLaptops", () => {
  it("only picks in-stock laptops within budget, 3 to 5 of them", () => {
    const { picks } = findLaptops(LIST, input({ budget: 300_000 }));
    expect(picks.length).toBeGreaterThanOrEqual(3);
    expect(picks.length).toBeLessThanOrEqual(5);
    for (const p of picks) {
      expect(p.laptop.available).toBe(true);
      expect(p.laptop.price).toBeLessThanOrEqual(300_000);
    }
    expect(picks.map((p) => p.laptop.slug)).not.toContain("sold-out");
  });

  it("is deterministic", () => {
    const a = findLaptops(LIST, input({ use: "student", light: true }));
    const b = findLaptops([...LIST].reverse(), input({ use: "student", light: true }));
    expect(a.picks.map((p) => p.laptop.slug)).toEqual(b.picks.map((p) => p.laptop.slug));
  });

  it("gaming needs dedicated graphics and says which", () => {
    const { picks } = findLaptops(LIST, input({ use: "gaming", budget: 400_000 }));
    expect(picks.map((p) => p.laptop.slug)).toEqual(["gamer-4060", "gamer-4050"]);
    expect(picks[0]!.reason).toEqual({ code: "gpu", gpu: "RTX 4060" });
  });

  it("suggests the cheapest wider budget when too few fit", () => {
    const r = findLaptops(LIST, input({ use: "gaming", budget: 200_000 }));
    expect(r.picks).toEqual([]);
    expect(r.widenTo).toBe(290_000);
  });

  it("gives no budget hint when nothing fits even without a budget", () => {
    const r = findLaptops(LIST, input({ use: "gaming", brand: "lenovo" }));
    expect(r.picks).toEqual([]);
    expect(r.widenTo).toBeNull();
  });

  it("creative and programming prefer 16GB+ RAM and stronger CPUs", () => {
    const edit = findLaptops(LIST, input({ use: "creative", budget: null }));
    expect(edit.picks[0]!.laptop.slug).toBe("editor-32");
    for (const p of edit.picks) expect(p.facts.ramGb).toBeGreaterThanOrEqual(16);
    expect(edit.picks[0]!.reason).toEqual({
      code: "ramCpu",
      ramGb: 32,
      cpu: "Core Ultra 9",
      purpose: "edit",
    });
    const code = findLaptops(LIST, input({ use: "programming", budget: 300_000 }));
    for (const p of code.picks) expect(p.facts.ramGb).toBeGreaterThanOrEqual(16);
    expect(code.picks.find((p) => p.laptop.slug === "coder-i7")!.reason).toEqual({
      code: "ramCpu",
      ramGb: 16,
      cpu: "Core i7",
      purpose: "code",
    });
  });

  it("office favours value: the cheapest capable laptop ranks above pricier ones", () => {
    const { picks } = findLaptops(LIST, input({ use: "office", budget: 300_000 }));
    const slugs = picks.map((p) => p.laptop.slug);
    expect(slugs.indexOf("office-i3")).toBeLessThan(slugs.indexOf("gamer-4050"));
  });

  it("light puts a listed light laptop first and says its weight", () => {
    const { picks } = findLaptops(LIST, input({ use: "student", light: true }));
    expect(picks[0]!.laptop.slug).toBe("light-14");
    expect(picks[0]!.reason).toEqual({ code: "light", kg: 1.38 });
  });

  it("respects brand and screen choices", () => {
    const { picks } = findLaptops(LIST, input({ brand: "dell", budget: null }));
    expect(picks.every((p) => p.laptop.brand === "dell")).toBe(true);
    const small = findLaptops(LIST, input({ screen: "13-14" }));
    expect(small.picks.map((p) => p.laptop.slug)).toEqual(["light-14"]);
  });

  it("keeps at most two per brand when no brand is chosen and others are left", () => {
    const many = [
      ...Array.from({ length: 4 }, (_, i) =>
        laptop({ slug: `hp-${i}`, price: 150_000 + i * 1000, name: `HP ${i}` }),
      ),
      laptop({ slug: "dell-a", price: 200_000, brand: "dell" }),
      laptop({ slug: "acer-a", price: 210_000, brand: "acer" }),
    ];
    const { picks } = findLaptops(many, input());
    // Two HP first, then Dell and Acer; only then a third HP fills the fifth place.
    expect(picks.filter((p) => p.laptop.brand === "hp")).toHaveLength(3);
    expect(picks.map((p) => p.laptop.slug)).toEqual(expect.arrayContaining(["dell-a", "acer-a"]));
  });

  it("shows one SKU per model", () => {
    const twins = [
      laptop({ slug: "a", price: 200_000, name: "Acer Swift Go 14 (SFG14-1)" }),
      laptop({ slug: "b", price: 210_000, name: "Acer Swift Go 14 (SFG14-2)" }),
      laptop({ slug: "c", price: 220_000, name: "Dell 15", brand: "dell" }),
    ];
    expect(findLaptops(twins, input()).picks.map((p) => p.laptop.slug)).toEqual(["a", "c"]);
  });

  it("works on the real catalogue: in stock, within budget, gaming always dedicated", () => {
    for (const use of ["office", "student", "gaming", "creative", "programming"] as const) {
      for (const budget of [200_000, 350_000, null]) {
        const { picks } = findLaptops(DAAM_LAPTOPS, input({ use, budget }));
        expect(picks.length).toBeLessThanOrEqual(5);
        for (const p of picks) {
          expect(p.laptop.available).toBe(true);
          if (budget !== null) expect(p.laptop.price).toBeLessThanOrEqual(budget);
          if (use === "gaming") expect(p.facts.gpu).toBe("dedicated");
        }
      }
    }
  });
});

describe("pickReason", () => {
  const f = laptopFacts(LIST[1]!);

  it("falls back to the budget when no spec can be claimed", () => {
    const none = laptopFacts(LIST.at(-1)!);
    expect(pickReason(none, 200_000, input({ use: "programming", budget: 300_000 }))).toEqual({
      code: "underBudget",
      saving: 100_000,
    });
    expect(pickReason(none, 298_000, input({ use: "office", budget: 300_000 }))).toEqual({
      code: "fitsBudget",
    });
  });

  it("names CPU and RAM for everyday work", () => {
    expect(pickReason(f, 190_000, input())).toEqual({
      code: "everyday",
      cpu: "Core i5",
      ramGb: 8,
    });
  });
});

describe("finderBrands", () => {
  it("lists in-stock brands, most first", () => {
    expect(finderBrands(LIST)).toEqual(["hp", "acer", "dell", "lenovo"]);
  });
});
