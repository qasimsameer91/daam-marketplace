"use client";
import { useState, useTransition } from "react";
import {
  BadgeCheck,
  ChevronRight,
  CircleAlert,
  Heart,
  LifeBuoy,
  LogOut,
  Package,
  ShieldCheck,
  Store,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { saveMyProfile } from "@/lib/account/profile-actions";
import { refreshAccountSession, signOutAccount } from "@/lib/auth/account-session";
import type { CityOption, MyAccount } from "@/lib/data/my-account";
import { cityDisplayName } from "@/lib/domain/account-summary";
import { Link, useRouter } from "@/lib/i18n/navigation";
import type { MemberProfileErrorCode } from "@/lib/validation/member-profile";
import { BIO_MAX } from "@/lib/validation/member-profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/**
 * Settings for a real signed-in member: their own profile from Supabase, saved through the
 * `saveMyProfile` server action. Only fields with a database column are shown; the phone number
 * itself is never shown, only whether it is confirmed.
 */
export function RealSettings({ account, cities }: { account: MyAccount; cities: CityOption[] }) {
  const t = useTranslations("Dashboard.settings");
  const r = useTranslations("Dashboard.settings.real");
  const o = useTranslations("Dashboard.overview");
  const u = useTranslations("UserAuth");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<
    { kind: "idle" } | { kind: "saved" } | { kind: "error"; code: MemberProfileErrorCode }
  >({ kind: "idle" });
  const [signingOut, setSigningOut] = useState(false);

  const fieldError = (code: MemberProfileErrorCode) =>
    status.kind === "error" && status.code === code ? r(`errors.${code}`) : null;
  const nameError = fieldError("invalid_name");
  const usernameError = fieldError("invalid_username") ?? fieldError("username_taken");
  const cityError = fieldError("invalid_city");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>

      <form
        className="space-y-8"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const cityRaw = String(data.get("city") ?? "");
          const language = data.get("language") === "ur" ? "ur" : "en";
          setStatus({ kind: "idle" });
          startTransition(async () => {
            const result = await saveMyProfile({
              displayName: String(data.get("name") ?? ""),
              username: String(data.get("username") ?? ""),
              cityId: /^\d+$/.test(cityRaw) ? Number(cityRaw) : Number.NaN,
              bio: String(data.get("bio") ?? ""),
              locale: language,
            });
            if (!result.ok) {
              setStatus({ kind: "error", code: result.error });
              return;
            }
            setStatus({ kind: "saved" });
            await refreshAccountSession().catch(() => undefined);
            if (result.data.locale !== locale) {
              router.replace("/dashboard/settings", { locale: result.data.locale });
            } else {
              router.refresh();
            }
          });
        }}
      >
        <section className="space-y-5 rounded-card border border-border p-5">
          <h2 className="text-xl font-semibold">{t("profile")}</h2>
          <label className="block space-y-2">
            <span className="text-sm">{t("displayName")}</span>
            <Input
              name="name"
              defaultValue={account.displayName}
              minLength={2}
              maxLength={40}
              required
              autoComplete="name"
              aria-invalid={nameError ? true : undefined}
            />
            {nameError && <span className="block text-sm text-destructive-text">{nameError}</span>}
          </label>
          <label className="block space-y-2">
            <span className="text-sm">{r("usernameOptional")}</span>
            <Input
              name="username"
              defaultValue={account.username ?? ""}
              pattern="[a-z0-9_.]{3,30}"
              maxLength={30}
              dir="ltr"
              autoCapitalize="none"
              autoComplete="username"
              spellCheck={false}
              aria-invalid={usernameError ? true : undefined}
            />
            <span className="block text-xs text-muted-foreground">
              {usernameError ?? r("usernameHelp")}
            </span>
          </label>
          <label className="block space-y-2">
            <span className="text-sm">{t("city")}</span>
            <select
              name="city"
              defaultValue={account.city ? String(account.city.id) : ""}
              required
              aria-invalid={cityError ? true : undefined}
              className="h-11 w-full rounded-lg border border-input bg-background px-3"
            >
              <option value="" disabled>
                {r("cityPlaceholder")}
              </option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {cityDisplayName(city, locale)}
                </option>
              ))}
            </select>
            {cityError && <span className="block text-sm text-destructive-text">{cityError}</span>}
          </label>
          <label className="block space-y-2">
            <span className="text-sm">{t("bio")}</span>
            <Textarea name="bio" defaultValue={account.bio ?? ""} maxLength={BIO_MAX} />
          </label>
          <label className="block space-y-2">
            <span className="text-sm">{t("language")}</span>
            <select
              name="language"
              defaultValue={locale === "ur" ? "ur" : "en"}
              className="h-11 w-full rounded-lg border border-input bg-background px-3"
            >
              <option value="en">English</option>
              <option value="ur">اردو</option>
            </select>
          </label>
        </section>

        <section className="space-y-5 rounded-card border border-border p-5">
          <h2 className="text-xl font-semibold">{t("contact")}</h2>
          <div className="space-y-1">
            <span className="text-sm">{t("email")}</span>
            <p className="text-sm font-medium break-all" dir="ltr">
              {account.email ?? r("noEmail")}
            </p>
            <p className="text-xs text-muted-foreground">{r("emailHelp")}</p>
          </div>
          <div className="space-y-1">
            <span className="text-sm">{t("phone")}</span>
            <p className="flex items-center gap-2 text-sm">
              {account.phoneConfirmed ? (
                <BadgeCheck
                  aria-hidden
                  className="size-4 shrink-0 text-success-ink dark:text-success"
                />
              ) : (
                <CircleAlert aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              )}
              {account.phoneConfirmed ? o("phoneConfirmed") : o("phoneNotConfirmed")}
            </p>
            <p className="text-xs text-muted-foreground">{r("phoneHelp")}</p>
          </div>
        </section>

        <div className="space-y-2">
          <Button type="submit" disabled={pending}>
            {pending ? u("saving") : t("save")}
          </Button>
          <p role="status" aria-live="polite" className="text-sm">
            {status.kind === "saved" && (
              <span className="inline-flex items-center gap-2 text-success-ink dark:text-success">
                <BadgeCheck aria-hidden className="size-4" />
                {r("saved")}
              </span>
            )}
            {status.kind === "error" && (
              <span className="inline-flex items-center gap-2 text-destructive-text">
                <CircleAlert aria-hidden className="size-4" />
                {r(`errors.${status.code}`)}
              </span>
            )}
          </p>
        </div>
      </form>

      <section className="space-y-3 rounded-card border border-border p-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Store className="size-5" aria-hidden />
          {t("business")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("businessBody")}</p>
        <Button asChild variant="outline">
          <Link href="/dashboard/shop">{t("businessCta")}</Link>
        </Button>
      </section>

      <section className="rounded-card border border-border p-2">
        <h2 className="px-3 pt-3 pb-1 text-xl font-semibold">{t("quickLinks")}</h2>
        {(
          [
            ["/dashboard/listings", t("myOrders"), Package],
            ["/dashboard/favorites", t("saved"), Heart],
            ["/help", t("help"), LifeBuoy],
          ] as const
        ).map(([href, label, Icon]) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-12 items-center gap-3 rounded-button px-3 text-sm hover:bg-muted"
          >
            <Icon className="size-5 text-muted-foreground" aria-hidden />
            <span className="flex-1">{label}</span>
            <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" aria-hidden />
          </Link>
        ))}
      </section>

      <section className="space-y-3 rounded-card border border-border p-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <ShieldCheck className="size-5" aria-hidden />
          {t("security")}
        </h2>
        <p className="text-sm text-muted-foreground">{r("securityBody")}</p>
        <Button
          variant="ghost"
          className="gap-2"
          disabled={signingOut}
          onClick={() => {
            setSigningOut(true);
            void signOutAccount().then(() => {
              router.push("/login");
              router.refresh();
            });
          }}
        >
          <LogOut className="size-4 rtl:-scale-x-100" aria-hidden />
          {u("signOut")}
        </Button>
      </section>

      <section className="space-y-3 rounded-card border border-border p-5">
        <h2 className="text-xl font-semibold">{t("danger")}</h2>
        <p className="text-sm text-muted-foreground">{r("deleteBody")}</p>
        <Button asChild variant="outline">
          <Link href="/contact">{r("deleteCta")}</Link>
        </Button>
      </section>
    </div>
  );
}
