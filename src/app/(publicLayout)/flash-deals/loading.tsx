import { ProductGridSkeleton, Skeleton } from "@/src/components/UI/Skeleton";

const dark = "bg-white/10 ring-white/10";

// Mirrors the flash-deals page: dark countdown hero, then the deal grid.
export default function FlashDealsLoading() {
  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-10 space-y-10">
      <div className="relative overflow-hidden rounded-3xl bg-gray-950 p-8 md:p-12">
        <div className="pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-orange-500/25 blur-3xl" />
        <div className="relative grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <Skeleton className={`h-6 w-32 ${dark}`} rounded="full" />
            <Skeleton className={`h-12 w-full max-w-md ${dark}`} />
            <Skeleton className={`h-4 w-72 max-w-full ${dark}`} />
            <div className="flex gap-3 pt-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className={`h-16 w-16 ${dark}`} rounded="xl" />
              ))}
            </div>
          </div>
          <Skeleton className={`aspect-square w-full max-w-sm mx-auto ${dark}`} rounded="2xl" />
        </div>
      </div>
      <ProductGridSkeleton count={10} />
    </div>
  );
}
