import {
  OrderListSkeleton,
  Skeleton,
  StatsRowSkeleton,
} from "@/src/components/UI/Skeleton";

// Vendor pages: heading, stat cards, then a table/list.
export default function VendorLoading() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <StatsRowSkeleton count={4} />
      <OrderListSkeleton count={5} />
    </div>
  );
}
