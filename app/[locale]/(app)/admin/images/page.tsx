import { getTranslations } from "next-intl/server";
import { DAAM_PHONES } from "@/lib/mock/daam-catalog";
import manifest from "@/lib/catalog/box-packed-manifest.json";
import { phoneKey } from "@/lib/catalog/overrides";
import Image from "next/image";

type Manifest = Record<string, string[]>;
const typed = manifest as Manifest;

export default async function AdminImagesPage() {
  const t = await getTranslations("Admin.images");

  const available = DAAM_PHONES.filter((p) => p.available);
  const covered: typeof DAAM_PHONES = [];
  const missing: typeof DAAM_PHONES = [];
  for (const p of available) {
    const imgs = typed[phoneKey(p.brand, p.name)] ?? [];
    if (imgs.length > 0) covered.push(p);
    else missing.push(p);
  }

  // Coverage by brand
  const brandStats = new Map<string, { total: number; covered: number }>();
  for (const p of available) {
    const s = brandStats.get(p.brand) ?? { total: 0, covered: 0 };
    s.total++;
    if (typed[phoneKey(p.brand, p.name)]?.length) s.covered++;
    brandStats.set(p.brand, s);
  }
  const brandRows = [...brandStats.entries()]
    .map(([brand, s]) => ({
      brand,
      total: s.total,
      covered: s.covered,
      pct: s.total === 0 ? 0 : Math.round((s.covered / s.total) * 100),
    }))
    .sort((a, b) => b.total - a.total);

  const totalImages = Object.values(typed).reduce((n, arr) => n + arr.length, 0);
  const coverPct =
    available.length === 0 ? 0 : Math.round((covered.length / available.length) * 100);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">{t("title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("intro")}</p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("totalPhones")} value={available.length} />
        <Stat label={t("phonesWithImages")} value={covered.length} />
        <Stat label={t("imagesOnDisk")} value={totalImages} />
        <Stat label={t("coverPct")} value={`${coverPct}%`} tone="lime" />
      </div>

      {/* COVERAGE BY BRAND */}
      <section className="border-2 border-ink bg-white p-4">
        <h3 className="mb-3 font-display text-base font-extrabold">{t("byBrand")}</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-ink text-paper">
              <tr>
                <th className="px-3 py-2 text-start">{t("brand")}</th>
                <th className="px-3 py-2 text-end">{t("total")}</th>
                <th className="px-3 py-2 text-end">{t("covered")}</th>
                <th className="px-3 py-2 text-end">{t("pct")}</th>
                <th className="px-3 py-2">{t("bar")}</th>
              </tr>
            </thead>
            <tbody>
              {brandRows.map((r) => (
                <tr key={r.brand} className="border-t border-ink/10">
                  <td className="px-3 py-2 font-semibold uppercase">{r.brand}</td>
                  <td className="px-3 py-2 text-end font-mono">{r.total}</td>
                  <td className="px-3 py-2 text-end font-mono">{r.covered}</td>
                  <td className="px-3 py-2 text-end font-mono">{r.pct}%</td>
                  <td className="px-3 py-2">
                    <div className="h-2 w-full overflow-hidden border border-ink/30 bg-white">
                      <div className="h-full bg-lime" style={{ width: `${r.pct}%` }} aria-hidden />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* COVERED SAMPLES */}
      <section className="border-2 border-ink bg-white p-4">
        <h3 className="mb-3 font-display text-base font-extrabold">
          {t("sampleGallery", { n: Math.min(24, covered.length) })}
        </h3>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {covered.slice(0, 24).map((p) => {
            const first = typed[phoneKey(p.brand, p.name)]?.[0];
            if (!first) return null;
            return (
              <div key={`${p.brand}-${p.name}`} className="border border-ink bg-white">
                <div className="relative aspect-square">
                  <Image src={first} alt={p.name} fill sizes="128px" className="object-contain" />
                </div>
                <div className="truncate px-1.5 py-1 text-[10px] font-semibold">{p.name}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* MISSING LIST */}
      <section className="border-2 border-ink bg-white p-4">
        <h3 className="mb-3 font-display text-base font-extrabold">
          {t("missingHeading", { count: missing.length })}
        </h3>
        <p className="mb-3 text-xs text-muted-foreground">{t("missingHelp")}</p>
        <ul className="grid gap-x-4 gap-y-1 text-sm md:grid-cols-2 lg:grid-cols-3">
          {missing.slice(0, 120).map((p) => (
            <li key={`${p.brand}-${p.name}`} className="flex gap-2">
              <span className="rounded-chip bg-sand/60 px-1.5 text-[10px] font-bold uppercase">
                {p.brand}
              </span>
              <span className="truncate">{p.name}</span>
            </li>
          ))}
        </ul>
        {missing.length > 120 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            {t("missingMore", { count: missing.length - 120 })}
          </p>
        ) : null}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string | number;
  tone?: "lime" | "white";
}) {
  return (
    <div className={`border-2 border-ink p-4 ${tone === "lime" ? "bg-lime" : "bg-white"}`}>
      <div className="text-[10px] font-bold tracking-wide text-slate uppercase">{label}</div>
      <div className="mt-1 font-display text-3xl font-extrabold">{value}</div>
    </div>
  );
}
