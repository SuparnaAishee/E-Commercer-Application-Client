import { ProductGridSkeleton, Skeleton } from "@/src/components/UI/Skeleton";

// Mirrors the shop page: shop header card, then the paginated product grid.
export default function ShopLoading() {
  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-10">
      <div className="rounded-3xl bg-gradient-to-br from-orange-50 to-amber-50 ring-1 ring-orange-100/60 p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <Skeleton className="h-24 w-24" rounded="2xl" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-64 max-w-full" />
            <Skeleton className="h-4 w-96 max-w-full" />
            <div className="flex gap-2 pt-1">
              <Skeleton className="h-7 w-24" rounded="full" />
              <Skeleton className="h-7 w-24" rounded="full" />
              <Skeleton className="h-7 w-24" rounded="full" />
            </div>
          </div>
          <Skeleton className="h-11 w-32" rounded="full" />
        </div>
      </div>
      <div className="mt-12 mb-6 flex items-end justify-between">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-32" />
      </div>
      <ProductGridSkeleton count={8} />
    </div>
  );
}
