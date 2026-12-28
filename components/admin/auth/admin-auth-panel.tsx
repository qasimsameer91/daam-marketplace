"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AdminCredentialsForm } from "./admin-credentials-form";
import { AdminForgotForm } from "./admin-forgot-form";

type Mode = "signin" | "signup" | "forgot";

/** Signed-out view: sign in, forgot password and (only while admin is unclaimed) sign-up. */
export function AdminAuthPanel({ canSignUp }: { canSignUp: boolean }) {
  const t = useTranslations("AdminAuth");
  const [mode, setMode] = useState<Mode>(canSignUp ? "signup" : "signin");
  const current: Mode = mode === "signup" && !canSignUp ? "signin" : mode;
  return (
    <div className="space-y-5">
      {current === "signup" && (
        <div className="space-y-1 border border-border bg-lime p-4 text-ink">
          <h2 className="font-display text-lg font-bold">{t("createTitle")}</h2>
          <p className="text-sm font-medium">{t("createBody")}</p>
        </div>
      )}
      {current === "forgot" ? (
        <AdminForgotForm />
      ) : (
        <AdminCredentialsForm key={current} mode={current} />
      )}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {current !== "signin" && (
          <Button
            type="button"
            variant="link"
            className="min-h-11"
            onClick={() => setMode("signin")}
          >
            {current === "signup" ? t("haveAccount") : t("backToSignIn")}
          </Button>
        )}
        {current === "signin" && canSignUp && (
          <Button
            type="button"
            variant="link"
            className="min-h-11"
            onClick={() => setMode("signup")}
          >
            {t("needAccount")}
          </Button>
        )}
        {current !== "forgot" && (
          <Button
            type="button"
            variant="link"
            className="min-h-11"
            onClick={() => setMode("forgot")}
          >
            {t("forgot")}
          </Button>
        )}
      </div>
    </div>
  );
}
