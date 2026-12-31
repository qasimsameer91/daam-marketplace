"use client";
import { useEffect, useId, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UseMyLocation } from "@/components/daam/use-my-location";
import { Skeleton } from "@/components/ui/skeleton";
import { refreshAccountSession } from "@/lib/auth/account-session";
import { saveOnboarding } from "@/lib/auth/user-auth-actions";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { DISPLAY_NAME_MAX, DISPLAY_NAME_MIN, onboardingSchema } from "@/lib/validation/user-auth";

type City = { id: number; slug: string; name_en: string; name_ur: string };
type CitiesState = { kind: "loading" } | { kind: "ready"; cities: City[] } | { kind: "error" };

/** First sign-in step: the name buyers see, and the member's city. */
export function OnboardingForm({
  initialName = "",
  initialCityId = null,
  onDone,
}: {
  initialName?: string;
  initialCityId?: number | null;
  onDone: () => void;
}) {
  const t = useTranslations("UserAuth");
  const locale = useLocale();
  const id = useId();
  const [name, setName] = useState(initialName);
  const [cityId, setCityId] = useState<string>(initialCityId ? String(initialCityId) : "");
  const [cities, setCities] = useState<CitiesState>({ kind: "loading" });
  const [error, setError] = useState("");
  const [showCityList, setShowCityList] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const { data, error: loadError } = await createBrowserSupabaseClient()
          .from("cities")
          .select("id, slug, name_en, name_ur")
          .order("sort_order")
          .order("id");
        if (alive)
          setCities(loadError || !data ? { kind: "error" } : { kind: "ready", cities: data });
      } catch {
        if (alive) setCities({ kind: "error" });
      }
    };
    void load();
    return () => {
      alive = false;
    };
  }, []);

  const cityRequired = cities.kind === "ready" && cities.cities.length > 0;
  const errorId = `${id}-error`;

  return (
    <form
      className="space-y-5"
      noValidate
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        const input = { displayName: name, cityId: cityId ? Number(cityId) : null };
        if (!onboardingSchema.safeParse(input).success) {
          setError(t("errors.invalid_profile", { min: DISPLAY_NAME_MIN, max: DISPLAY_NAME_MAX }));
          return;
        }
        if (cityRequired && !cityId) {
          setError(t("cityRequired"));
          return;
        }
        startTransition(async () => {
          const result = await saveOnboarding(input);
          if (!result.ok) {
            setError(t(`errors.${result.error}`, { min: DISPLAY_NAME_MIN, max: DISPLAY_NAME_MAX }));
            return;
          }
          await refreshAccountSession();
          onDone();
        });
      }}
    >
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">{t("onboardingTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("onboardingBody")}</p>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${id}-name`} className="block text-sm">
          {t("displayName")}
        </label>
        <Input
          id={`${id}-name`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          maxLength={DISPLAY_NAME_MAX + 10}
          required
          aria-invalid={!!error}
          aria-describedby={`${id}-name-help${error ? ` ${errorId}` : ""}`}
        />
        <p id={`${id}-name-help`} className="text-xs text-muted-foreground">
          {t("displayNameHelp")}
        </p>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${id}-city`} className="block text-sm">
          {t("city")}
        </label>
        {cities.kind === "ready" && cities.cities.length > 0 ? (
          <UseMyLocation
            cities={cities.cities.map((c) => ({ slug: c.slug, nameEn: c.name_en }))}
            areas={[]}
            selectedLabel={(() => {
              const c = cities.cities.find((x) => String(x.id) === cityId);
              return c ? (locale === "ur" ? c.name_ur : c.name_en) : null;
            })()}
            onLocated={(slug) => {
              const c = cities.cities.find((x) => x.slug === slug);
              if (c) setCityId(String(c.id));
            }}
            onFailed={() => setShowCityList(true)}
          />
        ) : null}
        {cities.kind === "ready" &&
        cities.cities.length > 0 &&
        !showCityList ? null : cities.kind === "loading" ? (
          <Skeleton
            role="status"
            className="h-11 w-full rounded-xl"
            aria-label={t("loadingCities")}
          />
        ) : (
          <select
            id={`${id}-city`}
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
            required={cityRequired}
            disabled={cities.kind !== "ready"}
            aria-invalid={!!error && cityRequired && !cityId}
            aria-describedby={
              [cities.kind === "error" ? `${id}-city-help` : "", error ? errorId : ""]
                .filter(Boolean)
                .join(" ") || undefined
            }
            className="h-11 w-full rounded-xl border border-border bg-surface px-3"
          >
            <option value="">{t("cityPlaceholder")}</option>
            {cities.kind === "ready" &&
              cities.cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {locale === "ur" ? c.name_ur : c.name_en}
                </option>
              ))}
          </select>
        )}
        {cities.kind === "error" && (
          <p id={`${id}-city-help`} className="text-xs text-muted-foreground">
            {t("citiesUnavailable")}
          </p>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive-text">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? t("saving") : t("saveProfile")}
      </Button>
    </form>
  );
}
