import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LAPTOP_FINDER_RESULTS_ID, LaptopFinderForm } from "@/components/store/laptop-finder-form";
import {
  LaptopFinderPicks,
  type LaptopFinderPickItem,
} from "@/components/store/laptop-finder-picks";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import {
  BUDGET_STEP,
  MIN_PICKS,
  budgetChips,
  budgetRange,
  findLaptops,
  finderBrands,
  laptopFinderSearch,
  parseLaptopFinderQuery,
  type LaptopFinderInput,
  type LaptopReason,
} from "@/lib/store/laptop-finder";
import { BRAND_NAMES, laptopHref } from "@/lib/store/laptops";
import { laptopCardSpecs } from "@/lib/store/section-facets";
import { laptopImage } from "@/lib/store/section-images";
import { cardImage } from "@/lib/store/card-image";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("LaptopFinder");
  return { title: `${t("metaTitle")} | Pakfon Store`, description: t("metaDescription") };
}

type T = Awaited<ReturnType<typeof getTranslations<"LaptopFinder">>>;

function reasonText(t: T, r: LaptopReason): string {
  switch (r.code) {
    case "gpu":
      return r.gpu ? t("reason.gpuNamed", { gpu: r.gpu }) : t("reason.gpu");
    case "ramCpu":
      return r.purpose === "edit"
        ? t("reason.ramCpuEdit", { ram: r.ramGb, cpu: r.cpu })
        : t("reason.ramCpuCode", { ram: r.ramGb, cpu: r.cpu });
    case "ram":
      return r.purpose === "edit"
        ? t("reason.ramEdit", { ram: r.ramGb })
        : t("reason.ramCode", { ram: r.ramGb });
    case "cpu":
      return r.purpose === "edit"
        ? t("reason.cpuEdit", { cpu: r.cpu })
        : t("reason.cpuCode", { cpu: r.cpu });
    case "light":
      return t("reason.light", { kg: String(r.kg) });
    case "compact":
      return t("reason.compact", { inches: String(r.inches) });
    case "everyday":
      return t("reason.everyday", { cpu: r.cpu, ram: r.ramGb });
    case "underBudget":
      return t("reason.underBudget", { saving: formatPKR(r.saving) });
    case "fitsBudget":
      return t("reason.fitsBudget");
  }
}

const finderHref = (input: LaptopFinderInput) =>
  `/store/laptops/finder?${laptopFinderSearch(input)}`;

/**
 * Laptop finder: budget + use (+ screen, brand, light) → 3 to 5 in-stock Pakfon Store laptops,
 * each with one plain reason. The answers live in the URL, so a result can be shared.
 */
export default async function LaptopFinderPage({
  searchParams,
}: PageProps<"/[locale]/store/laptops/finder">) {
  const sp = await searchParams;
  const [t, tl] = await Promise.all([
    getTranslations("LaptopFinder"),
    getTranslations("StoreLaptops"),
  ]);
  const range = budgetRange(DAAM_LAPTOPS);
  const brandSlugs = finderBrands(DAAM_LAPTOPS);
  const { input, submitted } = parseLaptopFinderQuery(sp, { range, brands: brandSlugs });
  const result = submitted ? findLaptops(DAAM_LAPTOPS, input) : null;

  const picks: LaptopFinderPickItem[] = (result?.picks ?? []).map(({ laptop, reason }) => ({
    id: `laptop-${laptop.slug}`,
    href: laptopHref(laptop),
    name: laptop.name,
    price: laptop.price,
    priceLabel: formatPKR(laptop.price),
    available: laptop.available,
    comingSoon: false,
    image: cardImage(laptopImage(laptop.slug)),
    specs: laptopCardSpecs(laptop),
    reason: reasonText(t, reason),
  }));

  // A wider budget that would show the cheapest laptop fitting every other choice.
  const widenBudget =
    result?.widenTo != null ? Math.ceil(result.widenTo / BUDGET_STEP) * BUDGET_STEP : null;
  const canReset = input.brand !== null || input.screen !== "any";

  return (
    <div className="ap">
      <main className="ap-wrap pt-6 pb-24 md:pt-8">
        <nav aria-label={t("breadcrumb")} className="mb-4 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link
                href="/store/laptops"
                prefetch={false}
                className="inline-flex min-h-11 items-center hover:text-foreground"
              >
                {tl("title")}
              </Link>
            </li>
            <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
            <li aria-current="page" className="inline-flex min-h-11 items-center">
              {t("crumb")}
            </li>
          </ol>
        </nav>

        <h1 className="ap-store-title max-w-[18ch]">
          {t("title")} <span className="ap-grey">{t("titleGrey")}</span>
        </h1>
        <p className="ap-store-count max-w-[60ch]">{t("intro")}</p>

        <div className="ap-inner mt-8 max-w-[920px]">
          <div className="ap-finder">
            <LaptopFinderForm
              initial={input}
              range={range}
              chips={budgetChips(range)}
              brands={brandSlugs.map((slug) => ({ slug, name: BRAND_NAMES[slug] ?? slug }))}
            />
          </div>
        </div>

        {result ? (
          <section aria-labelledby={LAPTOP_FINDER_RESULTS_ID} className="mt-12 flex flex-col gap-4">
            <h2
              id={LAPTOP_FINDER_RESULTS_ID}
              tabIndex={-1}
              className="scroll-mt-24 font-display text-[clamp(24px,3vw,36px)] font-semibold tracking-tight outline-none"
            >
              {picks.length ? t("resultsTitle", { n: picks.length }) : t("emptyTitle")}
            </h2>
            <p className="text-sm text-muted-foreground">{t(`rule.${input.use}`)}</p>

            {picks.length > 0 && picks.length < MIN_PICKS ? (
              <p className="text-sm font-medium">{t("fewNote", { n: picks.length })}</p>
            ) : null}

            {picks.length === 0 ? (
              <div className="flex flex-col items-start gap-4 rounded-[22px] bg-sand p-6">
                <p className="text-[15px]">
                  {result.widenTo !== null ? (
                    <bdi>{t("emptyWiden", { price: formatPKR(result.widenTo) })}</bdi>
                  ) : (
                    t("emptyNone")
                  )}
                </p>
                <FinderLinks
                  input={input}
                  widenBudget={widenBudget}
                  canReset={canReset}
                  rangeMax={range.max}
                  t={t}
                />
              </div>
            ) : (
              <>
                <LaptopFinderPicks picks={picks} />
                {picks.length < MIN_PICKS ? (
                  <FinderLinks
                    input={input}
                    widenBudget={widenBudget}
                    canReset={canReset}
                    rangeMax={range.max}
                    t={t}
                  />
                ) : null}
              </>
            )}
            <p className="mt-2 max-w-[70ch] text-xs text-muted-foreground">{t("footnote")}</p>
          </section>
        ) : null}
      </main>
    </div>
  );
}

/** Ways out of a short or empty result: a wider budget, or any brand and any size. */
function FinderLinks({
  input,
  widenBudget,
  canReset,
  rangeMax,
  t,
}: {
  input: LaptopFinderInput;
  widenBudget: number | null;
  canReset: boolean;
  rangeMax: number;
  t: T;
}) {
  if (widenBudget === null && !canReset) return null;
  const pill =
    "inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold transition-transform active:scale-[0.98] reduced-motion:active:scale-100";
  return (
    <div className="flex flex-wrap gap-3">
      {widenBudget !== null ? (
        <Link
          href={finderHref({ ...input, budget: widenBudget >= rangeMax ? null : widenBudget })}
          prefetch={false}
          scroll={false}
          className={`${pill} bg-plum text-white`}
        >
          {widenBudget >= rangeMax ? (
            t("budgetNoLimit")
          ) : (
            <bdi>{t("widenCta", { price: formatPKR(widenBudget) })}</bdi>
          )}
        </Link>
      ) : null}
      {canReset ? (
        <Link
          href={finderHref({ ...input, brand: null, screen: "any" })}
          prefetch={false}
          scroll={false}
          className={`${pill} border border-border bg-white text-ink`}
        >
          {t("resetCta")}
        </Link>
      ) : null}
    </div>
  );
}
