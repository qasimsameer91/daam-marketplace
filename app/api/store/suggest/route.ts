import { NextRequest, NextResponse } from "next/server";
import { daamListings } from "@/lib/mock/marketplace";
import { cardImage } from "@/lib/store/card-image";
import { cardSpecsFor } from "@/lib/store/card-specs";
import { suggestPhones, type StoreSuggestion } from "@/lib/store/suggest";

// Pakfon Store phones only (never marketplace listings). Public catalogue data, no personal data.
const STORE_INDEX: StoreSuggestion[] = daamListings.map((l) => ({
  id: l.id,
  name: l.modelName,
  href: l.href,
  price: l.pricePkr,
  image: cardImage(l.imageUrl),
  available: !l.unavailable,
  comingSoon: l.comingSoon === true,
  specs: cardSpecsFor(l.modelName),
}));

/** Instant suggestions for the store header search: `GET /api/store/suggest?q=iphone`. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  return NextResponse.json(
    { items: suggestPhones(STORE_INDEX, q) },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } },
  );
}
