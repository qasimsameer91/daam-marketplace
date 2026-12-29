import { ImagePlus, ShoppingBag, Smartphone } from "lucide-react";
import { getTranslations } from "next-intl/server";

const STEPS = [
  { key: "step1", Icon: Smartphone },
  { key: "step2", Icon: ImagePlus },
  { key: "step3", Icon: ShoppingBag },
] as const;

/** The three simple steps of a custom case, shown under the hero line. */
export async function CaseSteps() {
  const t = await getTranslations("CaseHome");
  return (
    <ol aria-label={t("stepsLabel")} className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
      {STEPS.map(({ key, Icon }, i) => (
        <li key={key} className="flex items-start gap-4 rounded-[22px] bg-paper p-5">
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-full bg-lime text-ink"
          >
            <Icon className="size-5" />
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <span className="font-mono text-[12px] text-muted-foreground">
              {t("stepNumber", { n: i + 1 })}
            </span>
            <span className="text-[17px] leading-snug font-semibold">{t(`${key}Title`)}</span>
            <span className="text-[14px] leading-snug text-muted-foreground">
              {t(`${key}Body`)}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
