import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import { CasePopular } from "@/components/store/case-popular";
import { CaseSteps } from "@/components/store/case-steps";
import { CaseStudio, type CaseModel } from "@/components/store/case-studio";
import { getLandingProps } from "@/lib/landing/data";
import { daamListings } from "@/lib/mock/marketplace";
import { DAAM_STORE_SPECS } from "@/lib/mock/daam-store-specs";
import { CASE_HERO_IMAGES, CASE_SCENE_IMAGES, caseTemplateFor } from "@/lib/store/case-images";
import { parseMaterial } from "@/lib/store/case-materials";
import { caseShape } from "@/lib/store/case-shape";
import { pickHotPhones } from "@/lib/store/hot";
import { getTrendingSlugs } from "@/lib/store/trending";
import { Link } from "@/lib/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CaseStudio");
  return { title: `${t("title")} | Daam Store`, description: t("intro") };
}

export default async function CustomCasesPage({
  searchParams,
}: PageProps<"/[locale]/store/cases">) {
  const sp = await searchParams;
  const [t, tStudio, trending] = await Promise.all([
    getTranslations("CaseHome"),
    getTranslations("CaseStudio"),
    getTrendingSlugs(),
  ]);

  const models: CaseModel[] = [...daamListings]
    .sort((a, b) => Number(Boolean(a.unavailable)) - Number(Boolean(b.unavailable)))
    .map((l) => ({
      slug: l.slug,
      name: l.modelName,
      brand: l.brand,
      shape: caseShape(l.brand, DAAM_STORE_SPECS[l.modelName]),
      template: caseTemplateFor(l.slug),
    }));
  const hero = CASE_HERO_IMAGES[0];
  const initial = typeof sp.model === "string" ? sp.model : undefined;
  const initialMaterial = parseMaterial(sp.material);

  // Popular phones: most viewed in-stock phones with a photo, then the store's featured picks.
  const featured = getLandingProps().phones.map((p) => p.id);
  const featuredSlugs = daamListings.filter((l) => featured.includes(l.id)).map((l) => l.slug);
  const popular = pickHotPhones(
    daamListings.map((l) => ({
      id: l.id,
      slug: l.slug,
      name: l.modelName,
      price: l.pricePkr,
      available: !l.unavailable && !l.comingSoon,
      image: l.imageUrl ?? l.gallery?.[0] ?? null,
    })),
    [...trending, ...featuredSlugs],
    10,
  ).map((p) => ({ slug: p.slug, name: p.name, image: p.image }));

  return (
    <div className="ap ap-store">
      <main className="pb-[clamp(48px,8vw,120px)]">
        {/* TITLE + HERO LINE + STEPS */}
        <header className="ap-wrap pt-[clamp(40px,6vw,80px)]">
          <h1 className="ap-store-title">{tStudio("title")}</h1>
          <div className="mt-[clamp(24px,3vw,40px)] rounded-[28px] bg-sand p-[clamp(24px,4vw,56px)]">
            <div className="grid items-center gap-[clamp(24px,4vw,56px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
              <div>
                <h2 className="ap-h2">
                  {t("heroA")} <span className="ap-grey">{t("heroB")}</span>
                </h2>
                <p className="ap-lead max-w-[46ch]">{t("lead")}</p>
                <div className="ap-ctas">
                  <a href="#case-studio" className="ap-btn min-h-11">
                    {t("start")}
                  </a>
                </div>
              </div>
              {hero ? (
                <div className="relative aspect-[3/2] overflow-hidden rounded-[22px] bg-paper">
                  <Image
                    src={hero}
                    alt={t("heroAlt")}
                    fill
                    priority
                    sizes="(min-width: 1024px) 640px, 92vw"
                    className="object-cover"
                  />
                </div>
              ) : null}
            </div>
            <CaseSteps />
            <Link
              href="/store/cases/leather"
              prefetch={false}
              className="mt-4 flex min-h-11 items-center justify-between gap-3 rounded-[18px] border border-border bg-white px-5 py-4 text-ink outline-none hover:bg-lime focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>
                <span className="block font-display text-[17px] font-bold">
                  {t("leatherTitle")}
                </span>
                <span className="block text-[13px] text-muted-foreground">{t("leatherText")}</span>
              </span>
              <ChevronRight aria-hidden className="size-5 shrink-0 rtl:rotate-180" />
            </Link>
          </div>
        </header>

        {/* POPULAR PHONES */}
        {popular.length > 0 ? (
          <section
            className="ap-wrap pt-[clamp(48px,7vw,96px)]"
            aria-labelledby="case-popular-title"
          >
            <div className="ap-row-head">
              <h2 id="case-popular-title" className="text-[clamp(24px,2.6vw,34px)] font-semibold">
                {t("popularTitle")}
              </h2>
              <p className="ap-store-count mt-0">{t("popularSub")}</p>
            </div>
            <CasePopular phones={popular} label={t("popularTitle")} />
          </section>
        ) : null}

        {/* REAL LIFE */}
        <section className="ap-wrap pt-[clamp(48px,7vw,96px)]" aria-labelledby="case-scenes-title">
          <h2 id="case-scenes-title" className="text-[clamp(24px,2.6vw,34px)] font-semibold">
            {t("scenesTitle")}
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {CASE_SCENE_IMAGES.map((scene) => (
              <li
                key={scene.key}
                className="relative aspect-[3/2] overflow-hidden rounded-[14px] bg-muted"
              >
                <Image
                  src={scene.src}
                  alt={t(`scenes.${scene.key}`)}
                  fill
                  sizes="(min-width: 1024px) 280px, 46vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        </section>

        {/* STUDIO */}
        <section
          id="case-studio"
          className="ap-band scroll-mt-16 lg:scroll-mt-20"
          aria-labelledby="case-studio-title"
        >
          <div className="ap-wrap">
            <h2 id="case-studio-title" className="ap-h2 mb-[clamp(20px,3vw,36px)]">
              {t("studioTitle")}
            </h2>
            {models.length > 0 ? (
              <CaseStudio models={models} initialSlug={initial} initialMaterial={initialMaterial} />
            ) : (
              <p role="status" className="rounded-[28px] bg-paper p-8 text-[15px]">
                {t("empty")}
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
