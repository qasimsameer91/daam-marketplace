import { getTranslations } from "next-intl/server";
import { DAAM_PHONES } from "@/lib/mock/daam-catalog";
import { CatalogEditor } from "./catalog-editor";

export default async function AdminCatalogPage() {
  const t = await getTranslations("Admin");
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-semibold">{t("catalog.title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("catalog.intro")}</p>
      </div>
      <CatalogEditor phones={DAAM_PHONES} />
    </div>
  );
}
