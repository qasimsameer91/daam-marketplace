import { ListingCardSkeleton } from "@/components/daam/listing-card-skeleton";

export default function StoreLoading() {
  return (
    <main className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-4 px-5 py-10 md:px-8 lg:grid-cols-4 lg:px-10">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
        <ListingCardSkeleton key={n} />
      ))}
    </main>
  );
}
