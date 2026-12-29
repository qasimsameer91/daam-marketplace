import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CardSpecLine } from "@/components/store/card-spec-line";
import { PcBuildThumb } from "@/components/store/pc-build-thumb";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import type { BuildSlot } from "@/lib/store/pc-build";

export interface PcBuildLine {
  slot: BuildSlot;
  slug: string;
  name: string;
  price: number;
  href: string;
  specs: string[];
  /** Studio photo (partImage), or null: the slot icon is shown instead. */
  image: string | null;
}

/** The parts of a suggested build, one row per slot, each linking to its own page. */
export async function PcBuildParts({ lines }: { lines: PcBuildLine[] }) {
  const t = await getTranslations("PcBuild");
  return (
    <ol className="flex flex-col gap-3">
      {lines.map((l, i) => (
        <li
          key={l.slot}
          className="finder-pick flex gap-4 rounded-[22px] bg-sand p-4"
          style={{ "--i": Math.min(i, 7) } as React.CSSProperties}
        >
          <PcBuildThumb slot={l.slot} image={l.image} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-xs font-semibold text-slate">{t(`slot.${l.slot}`)}</p>
            <h3 className="text-base leading-snug font-semibold">
              <bdi>{l.name}</bdi>
            </h3>
            <CardSpecLine values={l.specs} />
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-base font-semibold" dir="ltr">
                {formatPKR(l.price)}
              </span>
              <Link
                href={l.href}
                prefetch={false}
                className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline underline-offset-4"
              >
                {t("viewPart")}
                <ArrowRight aria-hidden className="size-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
