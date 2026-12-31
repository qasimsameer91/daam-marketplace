import { Skeleton } from "@/components/ui/skeleton";

/** Guides & News skeleton: title, chips and four cards. */
export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-12" aria-busy="true">
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-6 w-full max-w-md" />
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-11 w-24 rounded-chip" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-48 rounded-card" />
        ))}
      </div>
    </main>
  );
}
