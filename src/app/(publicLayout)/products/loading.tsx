import { ProductGridSkeleton, Skeleton } from "@/src/components/UI/Skeleton";

// Mirrors the products page: title bar, filter sidebar, product grid.
export default function ProductsLoading() {
  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-10">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div className="space-y-3">
          <Skeleton className="h-4 w-28" rounded="full" />
          <Skeleton className="h-9 w-64 max-w-full" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-40" rounded="full" />
          <Skeleton className="h-10 w-10" rounded="full" />
        </div>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <aside className="hidden lg:block rounded-2xl bg-white ring-1 ring-gray-100 p-5 space-y-6 h-max">
          <div className="space-y-3">
            <Skeleton className="h-3 w-24" />
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10" rounded="xl" />
              ))}
            </div>
          </div>
          <div className="space-y-2.5">
            <Skeleton className="h-3 w-20" />
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-7 w-full" />
            ))}
          </div>
          <div className="space-y-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-2 w-full" rounded="full" />
          </div>
        </aside>
        <ProductGridSkeleton count={9} />
      </div>
    </div>
  );
}
