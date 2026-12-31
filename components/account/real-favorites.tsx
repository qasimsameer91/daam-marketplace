import Image from "next/image";
import { CircleAlert, Heart, ImageOff, LogIn } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/daam/empty-state";
import { PriceTag } from "@/components/daam/price-tag";
import { Button } from "@/components/ui/button";
import type { AccountResult, MyFavorite } from "@/lib/data/my-account";
import { Link } from "@/lib/i18n/navigation";

/** Favourites of a real signed-in member (the `favorites` table, own rows only). */
export function RealFavorites({ result }: { result: AccountResult<MyFavorite[]> }) {
  const t = useTranslations("Dashboard.favorites");
  const empty = useTranslations("Empty.favorites");
  const o = useTranslations("Dashboard.overview");
  const r = useTranslations("Dashboard.listings.real");

  let body;
  if (result.kind === "signed_out") {
    body = (
      <EmptyState
        icon={LogIn}
        title={o("signedOutTitle")}
        description={o("signedOutBody")}
        action={
          <Button asChild>
            <Link href="/login?next=/dashboard/favorites">{o("signIn")}</Link>
          </Button>
        }
      />
    );
  } else if (result.kind === "error") {
    body = (
      <EmptyState
        variant="error"
        icon={CircleAlert}
        title={t("errorTitle")}
        description={t("errorBody")}
      />
    );
  } else if (result.data.length === 0) {
    body = (
      <EmptyState
        icon={Heart}
        title={empty("title")}
        description={empty("body")}
        action={
          <Button asChild>
            <Link href="/phones">{empty("cta")}</Link>
          </Button>
        }
      />
    );
  } else {
    body = (
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        {result.data.map(({ listingId, listing }) => (
          <li key={listingId} className="min-w-0 rounded-card border border-border bg-card p-3">
            {listing ? (
              <Link href={listing.href} className="block space-y-2">
                <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-muted">
                  {listing.coverUrl ? (
                    <Image
                      src={listing.coverUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 30vw, 45vw"
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex size-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
                      <ImageOff aria-hidden className="size-5" />
                      {r("noPhoto")}
                    </span>
                  )}
                </div>
                <h2 className="line-clamp-2 text-sm font-semibold">{listing.title}</h2>
                <PriceTag amount={listing.pricePkr} size="sm" />
              </Link>
            ) : (
              <p className="flex min-h-24 items-center gap-2 text-sm text-muted-foreground">
                <CircleAlert aria-hidden className="size-4 shrink-0" />
                {t("unavailable")}
              </p>
            )}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      {body}
    </div>
  );
}
