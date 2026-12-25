import { Skeleton } from "@/components/ui/skeleton";

export function AdminAuthSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
