import { ListingCardSkeleton } from "@/components/daam/listing-card-skeleton";

/** Card-shaped placeholders while the parts grid loads (never a spinner for page content). */
export function PartsBrowseSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 lg:grid-cols-4"
    >
      {[1, 2, 3, 4].map((n) => (
        <ListingCardSkeleton key={n} />
      ))}
    </div>
  );
}
