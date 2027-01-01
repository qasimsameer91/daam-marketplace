"use client";

import {
  CheckCircle2,
  Clock,
  FileText,
  ImageOff,
  LogIn,
  Smartphone,
  TimerOff,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/daam/empty-state";
import { PriceTag } from "@/components/daam/price-tag";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { MyListing, MyListingsResult, MyListingTab } from "@/lib/data/my-listings";
import { Link } from "@/lib/i18n/navigation";
import { ListingSellerControls } from "./listing-seller-controls";

const TABS: MyListingTab[] = ["active", "pending", "drafts", "sold", "expired", "rejected"];

type StatusKey = "draft" | "review" | "active" | "sold" | "expired" | "rejected";
const STATUS: Record<MyListingTab, { key: StatusKey; icon: LucideIcon }> = {
  active: { key: "active", icon: CheckCircle2 },
  pending: { key: "review", icon: Clock },
  drafts: { key: "draft", icon: FileText },
  sold: { key: "sold", icon: CheckCircle2 },
  expired: { key: "expired", icon: TimerOff },
  rejected: { key: "rejected", icon: XCircle },
};

function ListingRow({ listing }: { listing: MyListing }) {
  const t = useTranslations("Dashboard.listings.real");
  const format = useFormatter();
  const status = STATUS[listing.tab];
  const Icon = status.icon;
  return (
    <article className="flex gap-4 rounded-card border border-border bg-card p-4">
      <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-card bg-muted sm:w-24">
        {listing.coverUrl ? (
          <Image
            src={listing.coverUrl}
            alt=""
            fill
            sizes="96px"
            unoptimized
            className="object-cover"
          />
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
            <ImageOff aria-hidden className="size-5" />
            {t("noPhoto")}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h2 className="font-semibold break-words">
          {listing.tab === "active" || listing.tab === "sold" ? (
            <Link
              href={`/listing/${listing.slug}-${listing.shortId}`}
              className="underline-offset-4 hover:underline"
            >
              {listing.title}
            </Link>
          ) : (
            listing.title
          )}
        </h2>
        <PriceTag amount={listing.pricePkr} />
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-chip border border-border px-2 py-0.5 font-medium text-foreground">
            <Icon aria-hidden className="size-4" />
            {t(`status.${status.key}`)}
          </span>
          {listing.createdAt ? (
            <span>
              {t("submitted", {
                date: format.dateTime(new Date(listing.createdAt), { dateStyle: "medium" }),
              })}
            </span>
          ) : null}
          <span className="font-mono">{t("photos", { count: listing.imageCount })}</span>
        </p>
        {listing.tab === "active" && listing.expiresAt ? (
          <p className="text-sm text-muted-foreground">
            {t("ends", {
              date: format.dateTime(new Date(listing.expiresAt), { dateStyle: "medium" }),
            })}
          </p>
        ) : null}
        {listing.tab === "pending" ? (
          <p className="text-sm text-muted-foreground">{t("reviewNote")}</p>
        ) : null}
        <ListingSellerControls
          listingId={listing.id}
          status={listing.status}
          pricePkr={listing.pricePkr}
        />
      </div>
    </article>
  );
}

/** "My listings" with real data (NEXT_PUBLIC_AUTH_MODE=real): the signed-in seller's own rows. */
export function RealMyListings({ result }: { result: MyListingsResult }) {
  const t = useTranslations("Dashboard.listings");
  const r = useTranslations("Dashboard.listings.real");
  const listings = result.kind === "ok" ? result.listings : [];
  const [tab, setTab] = useState<MyListingTab>(() =>
    listings.some((l) => l.tab === "active") || !listings.some((l) => l.tab === "pending")
      ? "active"
      : "pending",
  );

  if (result.kind === "signed_out") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <EmptyState
          icon={LogIn}
          title={r("signedOut")}
          description={r("signedOutBody")}
          action={
            <Button asChild>
              <Link href="/login">{r("signIn")}</Link>
            </Button>
          }
        />
      </div>
    );
  }
  if (result.kind === "error") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <EmptyState
          variant="error"
          icon={XCircle}
          title={r("error")}
          description={r("errorBody")}
        />
      </div>
    );
  }

  const rows = listings.filter((l) => l.tab === tab);
  const tabLabel = (s: MyListingTab) => (s === "rejected" ? r("tabRejected") : t(`tabs.${s}`));
  const emptyLabel = (s: MyListingTab) => (s === "rejected" ? r("emptyRejected") : t(`empty.${s}`));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <Button asChild>
          <Link href="/sell">{r("newListing")}</Link>
        </Button>
      </div>
      <Tabs value={tab} onValueChange={(v) => setTab(v as MyListingTab)}>
        <div className="pb-2">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
            {TABS.map((s) => (
              <TabsTrigger key={s} value={s} className="flex-none">
                {tabLabel(s)} ({listings.filter((l) => l.tab === s).length})
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value={tab} className="space-y-4">
          {rows.length === 0 ? (
            <EmptyState
              icon={Smartphone}
              title={emptyLabel(tab)}
              description={t("emptyBody")}
              action={
                <Button asChild>
                  <Link href="/sell">{r("newListing")}</Link>
                </Button>
              }
            />
          ) : (
            rows.map((listing) => <ListingRow key={listing.id} listing={listing} />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
