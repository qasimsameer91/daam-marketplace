import { AlertTriangle, DatabaseZap } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/daam/empty-state";
import type { AdminViewer } from "@/lib/data/admin";

/** Honest state when the admin console can't show real data. */
export async function AdminState({
  state,
}: {
  state: Exclude<AdminViewer["state"], "ok"> | "load_error";
}) {
  const t = await getTranslations("Admin");
  if (state === "no_db_role") {
    return (
      <EmptyState
        icon={DatabaseZap}
        title={t("state.noRoleTitle")}
        description={t("state.noRoleBody")}
      />
    );
  }
  return (
    <EmptyState
      variant="error"
      icon={AlertTriangle}
      title={t("state.errorTitle")}
      description={t("state.errorBody")}
    />
  );
}
