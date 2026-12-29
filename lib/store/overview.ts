import type { StoreSpecs } from "@/lib/mock/daam-store-specs";
import type { CardSpecs } from "@/lib/store/card-specs";
import { parseLaunchDate } from "@/lib/store/filters";

/** One "at a glance" tile on the store product page. Values come only from the spec page. */
export interface OverviewTile {
  key: "display" | "camera" | "battery" | "performance";
  value: string;
  sub?: string;
}

function firstMp(raw: string | undefined): string | undefined {
  const m = raw?.match(/(\d{1,3}(?:\.\d)?)\s*MP/i) ?? raw?.match(/^\s*(\d{1,3}(?:\.\d)?)\b/);
  if (!m) return undefined;
  const n = Number(m[1]);
  return n >= 2 && n <= 300
    ? `${Number.isInteger(n) ? n : n.toFixed(1).replace(/\.0$/, "")} MP`
    : undefined;
}

function panel(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const type = raw.match(/\b(LTPO\s+)?(Dynamic\s+)?(AMOLED|OLED|P-OLED|LCD|IPS)\b/i)?.[0];
  const hz = raw.match(/\b(\d{2,3})\s?Hz\b/i)?.[1];
  const parts = [type?.replace(/\s+/g, " "), hz && Number(hz) > 60 ? `${hz}Hz` : undefined].filter(
    Boolean,
  );
  return parts.length ? parts.join(" · ") : undefined;
}

function watts(raw: string | undefined): string | undefined {
  const w = raw?.match(/(\d{2,3})\s?W\b/i)?.[1];
  return w ? `${w}W` : undefined;
}

/** Clean chipset name: drop vendor noise like "(4 nm)" and long CPU lists. */
function chip(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const c = raw.split(/[,(]/)[0]!.trim();
  if (!c || /^octa[ -]?core|^quad[ -]?core|^processor$/i.test(c) || c.length > 40) return undefined;
  return c;
}

function ram(raw: string | undefined): string | undefined {
  const m = raw?.match(/(\d{1,2})\s?GB/i);
  return m ? `${m[1]}GB RAM` : undefined;
}

export function overviewTiles(
  specs: StoreSpecs | undefined,
  card: CardSpecs | undefined,
): OverviewTile[] {
  const tiles: OverviewTile[] = [];
  if (card?.screen) tiles.push({ key: "display", value: card.screen, sub: panel(specs?.display) });
  const cam = firstMp(specs?.main_camera);
  if (cam) {
    const front = firstMp(specs?.front_camera);
    tiles.push({ key: "camera", value: cam, sub: front });
  }
  if (card?.battery)
    tiles.push({ key: "battery", value: card.battery, sub: watts(specs?.charging) });
  const c = chip(specs?.chipset);
  const r = ram(specs?.ram);
  if (c || r) {
    tiles.push({
      key: "performance",
      value: c ?? r!,
      sub: c ? [r, card?.storage].filter(Boolean).join(" · ") || undefined : card?.storage,
    });
  }
  return tiles;
}

/** Launch as { year, month (1-12 or 0) } when the spec page gives one. */
export function launchParts(raw: string | undefined): { year: number; month: number } | null {
  const n = parseLaunchDate(raw);
  if (!n) return null;
  return { year: Math.floor(n / 10_000), month: Math.floor((n % 10_000) / 100) };
}
