import { getTranslations } from "next-intl/server";
import { CardPhoto } from "@/components/store/card-photo";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { daamListings } from "@/lib/mock/marketplace";
import { cardImage } from "@/lib/store/card-image";
import { pickHotPhones } from "@/lib/store/hot";
import { storeStagger } from "@/lib/store/motion";
import { getTrendingSlugs } from "@/lib/store/trending";

/** "Hot right now" under the empty cart: the same picks as the store page's hot strip. */
export async function StoreCartHot() {
  const [t, trending] = await Promise.all([getTranslations("DaamStore"), getTrendingSlugs()]);
  const phones = pickHotPhones(
    daamListings.map((l) => ({
      id: l.id,
      slug: l.slug,
      href: l.href,
      name: l.modelName,
      price: l.pricePkr,
      available: !l.unavailable,
      image: cardImage(l.imageUrl),
    })),
    trending,
    4,
  );
  if (phones.length === 0) return null;

  return (
    <section aria-labelledby="cart-hot-title" className="mt-10">
      <h2
        id="cart-hot-title"
        className="mb-4 font-display text-[clamp(18px,2.2vw,26px)] font-extrabold tracking-[-0.6px]"
      >
        {t("hotDeals")}
      </h2>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {phones.map((p, i) => (
          <li key={p.id} style={storeStagger(i)} className="store-in">
            <Link
              href={p.href}
              prefetch={false}
              className="store-lift flex h-full flex-col border border-border bg-white text-ink"
            >
              <span className="relative aspect-square overflow-hidden border-b border-border bg-sand">
                {p.image ? (
                  <CardPhoto
                    src={p.image}
                    alt={p.name}
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="store-photo object-cover"
                  />
                ) : null}
              </span>
              <span className="flex flex-1 flex-col gap-2 p-3">
                <span className="line-clamp-2 font-display text-[15px] leading-tight font-bold">
                  {p.name}
                </span>
                <span className="mt-auto self-start bg-lime px-[6px] py-[2px] font-mono text-[14px] font-bold">
                  {p.price > 0 ? formatPKR(p.price) : t("priceSoon")}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
