import { getTranslations } from "next-intl/server";
import { AdminState } from "@/components/admin/admin-state";
import { SettingsForm } from "@/components/admin/settings-form";
import { getAdminViewer, readSettings, type AdminSettings } from "@/lib/data/admin";

export default async function AdminSettingsPage() {
  const t = await getTranslations("Admin");
  const viewer = await getAdminViewer();
  if (viewer.state !== "ok") return <AdminState state={viewer.state} />;
  if (!viewer.isAdmin) {
    return (
      <p className="rounded-card border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
        {t("members.adminsOnly")}
      </p>
    );
  }
  let settings: AdminSettings;
  try {
    settings = await readSettings(viewer.client);
  } catch {
    return <AdminState state="load_error" />;
  }
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">{t("settings.title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("settings.realIntro")}</p>
      </div>
      <SettingsForm initial={settings} />
    </div>
  );
}
