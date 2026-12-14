import { Skeleton } from "@/src/components/UI/Skeleton";

// Mirrors the shops directory: header, then a grid of shop cards.
export default function ShopsLoading() {
  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-10 md:py-14">
      <div className="flex flex-col items-center text-center gap-3 mb-10">
        <Skeleton className="h-5 w-24" rounded="full" />
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-3xl bg-white ring-1 ring-gray-100 p-6 space-y-5">
            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14" rounded="2xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <Skeleton className="h-3 w-full" />
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }).map((_, j) => (
                <Skeleton key={j} className="aspect-square" rounded="xl" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
