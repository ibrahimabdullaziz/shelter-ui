import { Skeleton } from "../../ui/Skeleton";

export function UnitCardSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-3">
      <Skeleton className="aspect-square rounded-media" />
      <div className="grid gap-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="mt-1 h-4 w-1/4" />
      </div>
    </div>
  );
}
