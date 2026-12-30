/**
 * SAMPLE PC part listings for the /parts preview (behind NEXT_PUBLIC_PART_LISTINGS). Every row is
 * `isDemo: true` and the page says these are samples, like the phone demo listings. Nothing here
 * is a real seller, a real offer or a Daam Store price. No photos: cards show the part icon.
 */
import type { MarketPartCategory, PartCondition } from "@/lib/domain/part-listing";
import { DESIGN_NOW } from "./design-samples";
import type { MockCity } from "./marketplace";

export interface PartListing {
  id: string;
  category: MarketPartCategory;
  brand: string;
  model: string;
  condition: PartCondition;
  usedForMining: boolean | null;
  warrantyMonths: number | null;
  capacityGb: number | null;
  screenSizeIn: number | null;
  hasDeadPixels: boolean | null;
  pricePkr: number;
  citySlug: MockCity;
  publishedAt: string;
  /** Always true here; real seller rows never set it. */
  isDemo: true;
}

export const partsMockNow = DESIGN_NOW;
const hoursAgo = (h: number) => new Date(DESIGN_NOW.getTime() - h * 3_600_000).toISOString();

const none = {
  usedForMining: null,
  warrantyMonths: null,
  capacityGb: null,
  screenSizeIn: null,
  hasDeadPixels: null,
} as const;

export const demoPartListings: PartListing[] = [
  {
    ...none,
    id: "demo-part-1",
    category: "gpu",
    brand: "MSI",
    model: "RTX 3060 Ventus 2X 12GB",
    condition: "used_good",
    usedForMining: false,
    warrantyMonths: 0,
    pricePkr: 68_000,
    citySlug: "lahore",
    publishedAt: hoursAgo(3),
    isDemo: true,
  },
  {
    ...none,
    id: "demo-part-2",
    category: "gpu",
    brand: "Sapphire",
    model: "Pulse RX 6600 8GB",
    condition: "used_fair",
    usedForMining: true,
    warrantyMonths: 0,
    pricePkr: 41_000,
    citySlug: "karachi",
    publishedAt: hoursAgo(20),
    isDemo: true,
  },
  {
    ...none,
    id: "demo-part-3",
    category: "cpu",
    brand: "AMD",
    model: "Ryzen 5 5600X",
    condition: "used_like_new",
    pricePkr: 32_500,
    citySlug: "islamabad",
    publishedAt: hoursAgo(30),
    isDemo: true,
  },
  {
    ...none,
    id: "demo-part-4",
    category: "ram",
    brand: "Kingston",
    model: "Fury Beast DDR4 3200",
    condition: "used_good",
    capacityGb: 16,
    pricePkr: 9_500,
    citySlug: "lahore",
    publishedAt: hoursAgo(44),
    isDemo: true,
  },
  {
    ...none,
    id: "demo-part-5",
    category: "ssd",
    brand: "Samsung",
    model: "980 NVMe",
    condition: "open_box",
    capacityGb: 1024,
    pricePkr: 21_000,
    citySlug: "rawalpindi",
    publishedAt: hoursAgo(52),
    isDemo: true,
  },
  {
    ...none,
    id: "demo-part-6",
    category: "motherboard",
    brand: "Gigabyte",
    model: "B550M DS3H",
    condition: "used_good",
    pricePkr: 18_500,
    citySlug: "faisalabad",
    publishedAt: hoursAgo(70),
    isDemo: true,
  },
  {
    ...none,
    id: "demo-part-7",
    category: "psu",
    brand: "Corsair",
    model: "RM750e",
    condition: "used_like_new",
    usedForMining: false,
    warrantyMonths: 48,
    pricePkr: 19_000,
    citySlug: "lahore",
    publishedAt: hoursAgo(96),
    isDemo: true,
  },
  {
    ...none,
    id: "demo-part-8",
    category: "monitor",
    brand: "LG",
    model: "27GP850 UltraGear",
    condition: "used_good",
    screenSizeIn: 27,
    hasDeadPixels: false,
    pricePkr: 78_000,
    citySlug: "karachi",
    publishedAt: hoursAgo(120),
    isDemo: true,
  },
  {
    ...none,
    id: "demo-part-9",
    category: "monitor",
    brand: "Dell",
    model: "P2419H",
    condition: "used_fair",
    screenSizeIn: 23.8,
    hasDeadPixels: true,
    pricePkr: 24_000,
    citySlug: "multan",
    publishedAt: hoursAgo(150),
    isDemo: true,
  },
  {
    ...none,
    id: "demo-part-10",
    category: "cpu",
    brand: "Intel",
    model: "Core i5-12400F",
    condition: "new_sealed",
    pricePkr: 34_000,
    citySlug: "islamabad",
    publishedAt: hoursAgo(170),
    isDemo: true,
  },
];
