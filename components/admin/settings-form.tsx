"use client";

import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { saveSettingsAction, type AdminActionError } from "@/lib/admin/actions";
import { useRouter } from "@/lib/i18n/navigation";
import type { SettingsInput } from "@/lib/validation/admin";
import { cn } from "@/lib/utils";

const BOOLS = ["phone_required_to_post", "premoderation_enabled", "allow_cpid_listings"] as const;
const NUMBERS = [
  { key: "max_free_listings_individual", min: 1, max: 20 },
  { key: "listing_expiry_days", min: 7, max: 120 },
] as const;

/** The marketplace rules (app_settings). Saving writes only changed keys; each is audited. */
export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const id = useId();
  const [values, setValues] = useState<SettingsInput>(initial);
  const [error, setError] = useState<AdminActionError | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  const save = () => {
    setError(null);
    startTransition(async () => {
      const result = await saveSettingsAction(values).catch(() => null);
      if (result?.ok) {
        toast.success(t("settings.saved"));
        router.refresh();
        return;
      }
      setError(result?.ok === false ? result.error : "failed");
    });
  };

  return (
    <section className="rounded-card border border-border bg-surface">
      {BOOLS.map((key) => (
        <div
          key={key}
          className="flex items-center justify-between gap-4 border-b border-border p-5"
        >
          <div className="min-w-0">
            <label htmlFor={`${id}-${key}`} className="font-medium">
              {t(`settings.keys.${key}`)}
            </label>
            <p className="text-xs text-muted-foreground">{t(`settings.keys.${key}Hint`)}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-xs">
            <span
              aria-hidden
              className={cn(values[key] ? "font-semibold" : "text-muted-foreground")}
            >
              {values[key] ? t("settings.on") : t("settings.off")}
            </span>
            <Switch
              id={`${id}-${key}`}
              checked={values[key]}
              onCheckedChange={(checked) => setValues((v) => ({ ...v, [key]: checked }))}
            />
          </div>
        </div>
      ))}
      {NUMBERS.map(({ key, min, max }) => (
        <div
          key={key}
          className="flex items-center justify-between gap-4 border-b border-border p-5"
        >
          <div className="min-w-0">
            <label htmlFor={`${id}-${key}`} className="font-medium">
              {t(`settings.keys.${key}`)}
            </label>
            <p className="text-xs text-muted-foreground">
              {t(`settings.keys.${key}Hint`)} ({min}–{max})
            </p>
          </div>
          <Input
            id={`${id}-${key}`}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={values[key]}
            onChange={(e) =>
              setValues((v) => ({ ...v, [key]: Math.trunc(Number(e.target.value) || 0) }))
            }
            className="h-11 w-24 shrink-0 font-mono"
          />
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-end gap-3 p-5">
        {error ? (
          <p role="alert" className="me-auto text-sm text-destructive-text">
            {t(`review.error.${error}`)}
          </p>
        ) : null}
        <Button disabled={!dirty || pending} onClick={save}>
          {pending ? <Loader2 aria-hidden className="animate-spin" /> : null}
          {t("settings.save")}
        </Button>
      </div>
    </section>
  );
}
