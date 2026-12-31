import { ArrowLeft, Pencil, Wand2, Wrench } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PcBuildForm } from "@/components/store/pc-build-form";
import { PcBuildParts, type PcBuildLine } from "@/components/store/pc-build-parts";
import { PcBuildPicker, type PickerSlot } from "@/components/store/pc-build-picker";
import { PcBuildSummary } from "@/components/store/pc-build-summary";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import {
  autoBuild,
  BUILD_SLOTS,
  breaksBuild,
  checkBuild,
  DEFAULT_BUDGET,
  parseAutoRequest,
  parseMode,
  parsePicked,
  partCartId,
  pickQuery,
  REQUIRED_SLOTS,
  slotOptions,
  type BuildMode,
  type BuildParts,
} from "@/lib/store/pc-build";
import { findPart, partHref } from "@/lib/store/pc-parts";
import { partCardSpecs } from "@/lib/store/section-facets";
import { partImage } from "@/lib/store/section-images";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PcBuild");
  return { title: `${t("metaTitle")} | Pakfon Store`, description: t("metaDescription") };
}

function lines(parts: BuildParts): PcBuildLine[] {
  return BUILD_SLOTS.flatMap((slot) => {
    const p = parts[slot];
    return p
      ? [
          {
            slot,
            slug: p.slug,
            name: p.name,
            price: p.price,
            href: partHref(p),
            specs: partCardSpecs(p),
            image: partImage(p.slug),
          },
        ]
      : [];
  });
}

function cartLines(parts: BuildParts) {
  return lines(parts).map((l) => ({
    id: partCartId(parts[l.slot]!),
    name: l.name,
    price: l.price,
    href: l.href,
  }));
}

/**
 * PC builder, in Phone Doctor's look. "Build for me" (budget + use → a suggested build from
 * in-stock parts) or "Pick my own" (a part per slot). Both keep their state in the URL and run
 * the same fit checks (lib/store/pc-build.ts) on the server.
 */
export default async function PcBuildPage({ searchParams }: PageProps<"/[locale]/store/pc/build">) {
  const sp = await searchParams;
  const t = await getTranslations("PcBuild");
  const mode = parseMode(sp);
  const picked = parsePicked(sp, findPart);

  const tabs: { id: BuildMode; href: string; label: string; Icon: typeof Wand2 }[] = [
    { id: "auto", href: "/store/pc/build", label: t("tabAuto"), Icon: Wand2 },
    { id: "pick", href: `/store/pc/build?${pickQuery(picked)}`, label: t("tabPick"), Icon: Wrench },
  ];

  return (
    <div className="ap ap-inner">
      <header className="ap-wrap ap-head">
        <Link
          href="/store/pc"
          prefetch={false}
          className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-slate"
        >
          <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
          {t("back")}
        </Link>
        <h1 className="ap-title">
          {t("titleA")} <span className="ap-grey">{t("titleB")}</span>
        </h1>
        <p className="ap-lead text-slate">{t("intro")}</p>
      </header>
      <main className="ap-wrap ap-inner-main">
        <nav aria-label={t("modesLabel")} className="ap-segs">
          {tabs.map(({ id, href, label, Icon }) => (
            <Link
              key={id}
              href={href}
              prefetch={false}
              aria-current={id === mode ? "page" : undefined}
              className="ap-seg inline-flex min-h-11 items-center gap-2"
            >
              <Icon aria-hidden className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        {mode === "auto" ? <AutoView sp={sp} /> : <PickView picked={picked} />}
      </main>
    </div>
  );
}

async function AutoView({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const t = await getTranslations("PcBuild");
  const req = parseAutoRequest(sp);
  const result = req ? autoBuild(req, DAAM_PC_PARTS) : null;

  return (
    <div className="flex flex-col gap-10">
      <div className="ap-finder">
        <PcBuildForm
          initial={req ?? { budget: DEFAULT_BUDGET, use: "gaming1080", monitor: false }}
        />
      </div>

      <section
        id="pc-build-result"
        aria-labelledby="pc-build-result-title"
        className="scroll-mt-24"
      >
        {!req ? (
          <div className="rounded-[22px] bg-sand p-6">
            <h2 id="pc-build-result-title" className="text-xl font-semibold">
              {t("emptyTitle")}
            </h2>
            <p className="mt-1 text-sm text-slate">{t("emptyBody")}</p>
          </div>
        ) : !result ? (
          <div className="rounded-[22px] bg-sand p-6">
            <h2 id="pc-build-result-title" className="text-xl font-semibold">
              {t("resultTitle")}
            </h2>
            <p role="status" className="mt-1 text-sm text-slate">
              {t("noBuild")}
            </p>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="flex flex-col gap-4">
              <div>
                <h2 id="pc-build-result-title" className="text-2xl font-semibold tracking-tight">
                  {t("resultTitle")}
                </h2>
                <p className="mt-1 text-sm text-slate">
                  {t("resultFor", { use: t(`use.${req.use}`), budget: formatPKR(req.budget) })}
                </p>
              </div>
              {result.overBudget ? (
                <p role="status" className="rounded-[14px] bg-warning p-3 text-sm text-warning-ink">
                  {t("overBudget", { extra: formatPKR(result.total - req.budget) })}
                </p>
              ) : null}
              <PcBuildParts lines={lines(result.parts)} />
              <Link
                href={`/store/pc/build?${pickQuery(result.parts)}`}
                prefetch={false}
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-white px-5 text-sm font-semibold ring-1 ring-black/10"
              >
                <Pencil aria-hidden className="size-4" />
                {t("editParts")}
              </Link>
              <p className="text-xs text-slate">{t("autoNote")}</p>
            </div>
            <aside className="lg:sticky lg:top-28">
              <PcBuildSummary
                lines={cartLines(result.parts)}
                checks={checkBuild(result.parts)}
                hasGpu={Boolean(result.parts.gpu)}
                budget={req.budget}
              />
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}

async function PickView({ picked }: { picked: BuildParts }) {
  const t = await getTranslations("PcBuild");
  const slots: PickerSlot[] = BUILD_SLOTS.map((slot) => {
    const p = picked[slot];
    return {
      slot,
      optional: !REQUIRED_SLOTS.includes(slot),
      options: slotOptions(slot, DAAM_PC_PARTS).map((o) => ({
        slug: o.slug,
        name: o.name,
        price: o.price,
        fits: !breaksBuild(picked, slot, o),
      })),
      selected: p
        ? {
            slug: p.slug,
            name: p.name,
            price: p.price,
            href: partHref(p),
            specs: partCardSpecs(p),
            image: partImage(p.slug),
          }
        : null,
    };
  });
  const chosen = cartLines(picked);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex flex-col gap-4">
        <div className="ap-finder">
          <PcBuildPicker slots={slots} />
        </div>
        <Link
          href="/store/pc/build"
          prefetch={false}
          className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold underline underline-offset-4"
        >
          <Wand2 aria-hidden className="size-4" />
          {t("pickStart")}
        </Link>
      </div>
      <aside className="flex flex-col gap-3 lg:sticky lg:top-28">
        {chosen.length === 0 ? <p className="text-sm text-slate">{t("pickEmpty")}</p> : null}
        <PcBuildSummary lines={chosen} checks={checkBuild(picked)} hasGpu={Boolean(picked.gpu)} />
      </aside>
    </div>
  );
}
