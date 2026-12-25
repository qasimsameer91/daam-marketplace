"use client";
import { LogOut } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { signOutAdmin } from "@/lib/auth/admin-auth-actions";
import { cn } from "@/lib/utils";

function SubmitButton({ className }: { className?: string }) {
  const t = useTranslations("AdminAuth");
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="outline"
      disabled={pending}
      className={cn("rounded-none border-2 border-ink", className)}
    >
      <LogOut aria-hidden className="rtl:-scale-x-100" />
      {t("signOut")}
    </Button>
  );
}

export function AdminSignOutButton({ className }: { className?: string }) {
  const locale = useLocale();
  return (
    <form action={signOutAdmin}>
      <input type="hidden" name="locale" value={locale} />
      <SubmitButton className={className} />
    </form>
  );
}
