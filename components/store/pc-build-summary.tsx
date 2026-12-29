import { AlertTriangle, CheckCircle2, Circle, HelpCircle, Info, Package } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { formatPKR } from "@/lib/domain/pricing";
import { CHECK_KINDS, overallStatus, type BuildCheck, type CheckKind } from "@/lib/store/pc-build";
import { cn } from "@/lib/utils";
import { PcBuildCart, type PcBuildCartLine } from "./pc-build-cart";

type RowStatus = BuildCheck["status"] | "pending";

const ICON = { ok: CheckCircle2, problem: AlertTriangle, unknown: HelpCircle, pending: Circle };
const TONE: Record<RowStatus, string> = {
  ok: "bg-success text-success-ink",
  problem: "bg-danger text-danger-ink",
  unknown: "bg-warning text-warning-ink",
  pending: "bg-white text-slate",
};

/**
 * Total, fit checks and "add whole build to cart". Every status shows an icon and a word, never
 * colour alone; "fits" is only said for checks that actually ran on listed specs.
 */
export async function PcBuildSummary({
  lines,
  checks,
  hasGpu,
  budget,
}: {
  lines: PcBuildCartLine[];
  checks: BuildCheck[];
  hasGpu: boolean;
  /** Build-for-me budget, to show what's left. */
  budget?: number;
}) {
  const t = await getTranslations("PcBuild");
  const total = lines.reduce((n, l) => n + l.price, 0);
  // With a graphics card chosen, the "screen output" check doesn't apply.
  const kinds = CHECK_KINDS.filter((k) => !(k === "graphics" && hasGpu));
  const status = overallStatus(checks);

  const text = (c: BuildCheck): string => {
    if (c.status === "unknown") return t("check.unknown");
    switch (c.kind) {
      case "socket":
        return c.status === "ok"
          ? t("check.socketOk", { socket: c.socket })
          : t("check.socketProblem", { cpu: c.cpu, board: c.board });
      case "memory":
        if (c.status === "ok") return t("check.memoryOk", { type: c.type });
        return c.reason === "laptop"
          ? t("check.memoryLaptop")
          : t("check.memoryType", { board: c.board, ram: c.ram });
      case "power":
        return c.status === "ok"
          ? t("check.powerOk", { psu: c.psu, need: c.need })
          : t("check.powerProblem", { psu: c.psu, need: c.need });
      case "graphics":
        return c.status === "ok" ? t("check.graphicsOk") : t("check.graphicsProblem");
    }
  };
  const pendingText: Record<CheckKind, string> = {
    socket: t("check.pendingSocket"),
    memory: t("check.pendingMemory"),
    power: t("check.pendingPower"),
    graphics: t("check.pendingGraphics"),
  };

  return (
    <div className="flex flex-col gap-5 rounded-[22px] bg-sand p-5 md:p-6">
      <div>
        <p className="text-sm font-semibold text-slate">{t("total")}</p>
        <p className="font-mono text-3xl font-semibold tracking-tight" dir="ltr">
          {formatPKR(total)}
        </p>
        <p className="mt-1 text-sm text-slate">
          {t("partsCount", { n: lines.length })}
          {budget !== undefined && budget >= total ? (
            <>
              {" · "}
              {t("left", { amount: formatPKR(budget - total) })}
            </>
          ) : null}
        </p>
      </div>

      <section aria-labelledby="pc-build-checks" className="flex flex-col gap-3">
        <h2 id="pc-build-checks" className="text-lg font-semibold">
          {t("checksTitle")}
        </h2>
        {lines.length > 0 && checks.length > 0 ? (
          <p className="flex items-start gap-2 text-sm font-semibold">
            {status === "ok" ? (
              <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
            ) : status === "problem" ? (
              <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
            ) : (
              <HelpCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            )}
            {t(`summary.${status}`)}
          </p>
        ) : null}
        <ul className="flex flex-col gap-2">
          {kinds.map((kind) => {
            const c = checks.find((x) => x.kind === kind);
            const s: RowStatus = c ? c.status : "pending";
            const Icon = ICON[s];
            return (
              <li key={kind} className="flex flex-col gap-1 rounded-[14px] bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{t(`checkName.${kind}`)}</span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      TONE[s],
                    )}
                  >
                    <Icon aria-hidden className="size-3.5" />
                    {t(`status.${s}`)}
                  </span>
                </div>
                <p className="text-sm text-slate">{c ? text(c) : pendingText[kind]}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <PcBuildCart lines={lines} />

      <ul className="flex flex-col gap-2 text-[13px] text-slate">
        <li className="flex gap-2">
          <Package aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{t("notIncluded")}</span>
        </li>
        <li className="flex gap-2">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{t("notChecked")}</span>
        </li>
        <li className="flex gap-2">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{t("powerRule")}</span>
        </li>
      </ul>
    </div>
  );
}
