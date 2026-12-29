import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  StoreCompareView,
  type CompareColumn,
  type CompareGroup,
  type CompareRow,
} from "@/components/store/store-compare-view";
import { formatPKR } from "@/lib/domain/pricing";
import { daamListings, findStorePhone, type MockListing } from "@/lib/mock/marketplace";
import { DAAM_STORE_SPECS, type StoreSpecs } from "@/lib/mock/daam-store-specs";
import {
  batteryMah,
  bestIndexes,
  capacityGb,
  chargingWatts,
  has5g,
  MAX_COMPARE,
  megapixels,
  parseCompareParam,
  shortIdFromHref,
} from "@/lib/store/compare";

export async function generateMetadata(): Promise<Metadata> {
  const [t, ds] = await Promise.all([
    getTranslations("StoreCompare"),
    getTranslations("DaamStore"),
  ]);
  return { title: `${t("title")} | ${ds("storeName")}`, robots: { index: false, follow: false } };
}

/** A store phone by short id, `slug-shortId` or plain slug. */
function resolvePhone(key: string): MockListing | undefined {
  return findStorePhone(key) ?? daamListings.find((l) => l.slug === key);
}

type SpecKey = Exclude<keyof StoreSpecs, "source">;
type Score = (value: string | undefined) => number | null;

/** Rows per group; `score` marks the best value (higher is better). */
const GROUPS: {
  key: string;
  rows: { key: SpecKey | "five_g"; score?: Score }[];
}[] = [
  {
    key: "performance",
    rows: [
      { key: "chipset" },
      { key: "ram", score: capacityGb },
      { key: "storage", score: capacityGb },
    ],
  },
  { key: "display", rows: [{ key: "display" }] },
  {
    key: "camera",
    rows: [
      { key: "main_camera", score: megapixels },
      { key: "front_camera", score: megapixels },
    ],
  },
  {
    key: "battery",
    rows: [
      { key: "battery", score: batteryMah },
      { key: "charging", score: chargingWatts },
    ],
  },
  { key: "body", rows: [{ key: "weight" }, { key: "dimensions" }, { key: "colors" }] },
  { key: "network", rows: [{ key: "five_g" }] },
  { key: "warranty", rows: [{ key: "warranty" }, { key: "launch_date" }] },
];

export default async function StoreComparePage({
  searchParams,
}: PageProps<"/[locale]/store/compare">) {
  const sp = await searchParams;
  const requested = parseCompareParam(sp.ids);
  const [t, ds] = await Promise.all([
    getTranslations("StoreCompare"),
    getTranslations("DaamStore"),
  ]);

  const phones: MockListing[] = [];
  for (const key of requested) {
    const phone = resolvePhone(key);
    if (phone && !phones.some((p) => p.id === phone.id)) phones.push(phone);
  }

  const columns: CompareColumn[] = phones.flatMap((p) => {
    const key = shortIdFromHref(p.href);
    if (!key) return [];
    const priceKnown = p.pricePkr > 0;
    return [
      {
        key,
        cartId: p.id,
        name: p.modelName,
        href: p.href,
        price: p.pricePkr,
        priceLabel: priceKnown ? formatPKR(p.pricePkr) : ds("priceSoon"),
        image: p.imageUrl,
        available: !p.unavailable && priceKnown,
        comingSoon: p.comingSoon === true,
      },
    ];
  });

  const specs = phones.map((p) => DAAM_STORE_SPECS[p.modelName]);
  const groupLabel = (key: string) =>
    key === "network"
      ? t("groupNetwork")
      : key === "warranty"
        ? t("groupWarranty")
        : ds(`specGroups.${key as "performance" | "display" | "camera" | "battery" | "body"}`);

  const groups: CompareGroup[] = GROUPS.map((g) => ({
    key: g.key,
    label: groupLabel(g.key),
    rows: g.rows.flatMap(({ key, score }): CompareRow[] => {
      if (key === "five_g") {
        const values = specs.map((s) => {
          const five = has5g(s?.network);
          return five === null ? null : five ? t("yes") : t("no");
        });
        return values.some((v) => v !== null) ? [{ key, label: t("fiveG"), values, best: [] }] : [];
      }
      const values = specs.map((s) => s?.[key]?.trim() || null);
      if (values.every((v) => v === null)) return [];
      const best = score ? bestIndexes(values.map((v) => score(v ?? undefined))) : [];
      return [{ key, label: ds(`specLabels.${key}`), values, best }];
    }),
  })).filter((g) => g.rows.length > 0);

  const priceBest = bestIndexes(
    columns.map((c) => (c.price > 0 ? c.price : null)),
    "min",
  );

  return (
    <div className="ap ap-compare">
      <main className="mx-auto w-full max-w-[1440px] px-5 md:px-8 lg:px-10">
        <StoreCompareView
          requested={requested}
          columns={columns}
          groups={groups}
          priceBest={priceBest}
          intro={t.rich("intro", {
            max: MAX_COMPARE,
            n: (chunks) => <bdi dir="ltr">{chunks}</bdi>,
          })}
        />
      </main>
    </div>
  );
}
