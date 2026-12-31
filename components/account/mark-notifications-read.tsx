"use client";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { markMyNotificationsRead } from "@/lib/account/profile-actions";
import { useRouter } from "@/lib/i18n/navigation";
import { Button } from "@/components/ui/button";

export function MarkNotificationsRead({ disabled }: { disabled: boolean }) {
  const t = useTranslations("Notifications");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      disabled={disabled || pending}
      onClick={() =>
        startTransition(async () => {
          const result = await markMyNotificationsRead();
          if (result.ok) router.refresh();
        })
      }
    >
      {t("markAll")}
    </Button>
  );
}
