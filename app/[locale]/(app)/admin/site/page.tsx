import { getTranslations } from "next-intl/server";
import { SiteSettingsEditor } from "./site-settings-editor";

export default async function AdminSitePage() {
  const t = await getTranslations("Admin");
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-semibold">{t("site.title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("site.intro")}</p>
      </div>
      <SiteSettingsEditor />
    </div>
  );
}
