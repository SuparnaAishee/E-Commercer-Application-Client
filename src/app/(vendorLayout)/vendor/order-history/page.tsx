"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Pagination } from "@nextui-org/react";
import { ClipboardList, Loader2, Search } from "lucide-react";
import moment from "moment";
import type { IOrder } from "@/src/types";
import { useGetMyShop } from "@/src/hooks/shop";
import { useGetShopOrder, useVendorAdvanceStatus } from "@/src/hooks/order";
import {
  Card,
  EmptyState,
  NEXT_STATUS,
  PageHeader,
  StatusBadge,
  Tabs,
  Thumb,
  money,
  secondaryBtn,
} from "@/src/components/shared/dashboard/DashboardUI";

const PAGE_SIZE = 10;
type TabKey = "all" | "todo" | "done" | "closed";

const GROUPS: Record<Exclude<TabKey, "all">, string[]> = {
  todo: ["PENDING", "CONFIRMED", "SHIPPED", "RETURN_REQUESTED"],
  done: ["DELIVERED", "COMPLETED"],
  closed: ["CANCELLED", "RETURNED"],
};

type ShopOrder = IOrder & { user?: { name?: string; email?: string } };

const VendorOrders = () => {
  const queryClient = useQueryClient();
  const { data: shopData } = useGetMyShop();
  const shopId = shopData?.data?.id as string;
  const { data, isLoading } = useGetShopOrder({ limit: 1000, page: 1, shopId });
  const { mutate: advance } = useVendorAdvanceStatus();

  const [tab, setTab] = useState<TabKey>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const orders: ShopOrder[] = useMemo(() => data?.data ?? [], [data]);
  const loading = isLoading || !shopId;

  const count = (k: Exclude<TabKey, "all">) => orders.filter((o) => GROUPS[k].includes(o.status)).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .filter((o) => tab === "all" || GROUPS[tab].includes(o.status))
      .filter(
        (o) =>
          !q ||
          `${o.product?.name ?? ""} ${o.user?.name ?? ""} ${o.user?.email ?? ""} ${o.shippingName ?? ""} ${o.id}`
            .toLowerCase()
            .includes(q),
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, tab, search]);

  useEffect(() => setPage(1), [tab, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const revenue = orders
    .filter((o) => o.isPaid && !GROUPS.closed.includes(o.status))
    .reduce((s, o) => s + o.quantity * (o.product?.price ?? 0), 0);

  const handleAdvance = (o: ShopOrder, to: string) => {
    setBusyId(o.id);
    advance(
      { id: o.id, status: to },
      {
        onSuccess(res) {
          if (res?.success) {
            toast.success(res?.message ?? "Order updated");
            queryClient.invalidateQueries({ queryKey: ["shop-order"] });
            queryClient.invalidateQueries({ queryKey: ["stats-vendor"] });
          } else {
            toast.error(res?.message ?? "Could not update the order");
          }
        },
        onSettled() {
          setBusyId(null);
        },
      },
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow="Storefront"
        title="Orders"
        description={
          loading
            ? "Loading orders…"
            : orders.length === 0
              ? "Orders from your customers will show up here."
              : `${orders.length} orders · ${money(revenue)} paid`
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs<TabKey>
            value={tab}
            onChange={setTab}
            tabs={[
              { key: "all", label: "All", count: orders.length },
              { key: "todo", label: "Needs action", count: count("todo") },
              { key: "done", label: "Delivered", count: count("done") },
              { key: "closed", label: "Cancelled & returned", count: count("closed") },
            ]}
          />
          <label className="relative w-full lg:w-72">
            <span className="sr-only">Search orders</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product or customer"
              className="w-full rounded-full bg-gray-50 py-2 pl-9 pr-3 text-sm ring-1 ring-gray-200 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </label>
        </div>

        <div className="hidden grid-cols-[minmax(0,1fr)_170px_110px_130px_140px] gap-4 border-b border-gray-100 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 md:grid">
          <span>Order</span>
          <span>Customer</span>
          <span>Total</span>
          <span>Status</span>
          <span className="text-right">Next step</span>
        </div>

        {loading ? (
          <ul className="divide-y divide-gray-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="flex items-center gap-4 px-5 py-4">
                <span className="h-12 w-12 animate-pulse rounded-xl bg-gray-100" />
                <span className="h-4 flex-1 animate-pulse rounded bg-gray-100" />
              </li>
            ))}
          </ul>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="h-6 w-6" />}
            title={orders.length === 0 ? "No orders yet" : "Nothing here"}
            text={
              orders.length === 0
                ? "When a customer buys one of your products, the order appears here and you can confirm, ship and deliver it."
                : "No orders match this tab or search."
            }
            action={
              orders.length === 0 ? (
                <Link href="/vendor/manage-product" className={secondaryBtn}>
                  Review your products
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setTab("all");
                    setSearch("");
                  }}
                  className={secondaryBtn}
                >
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-gray-100">
            {rows.map((o) => {
              const action = NEXT_STATUS[o.status];
              const customer = o.shippingName || o.user?.name || o.user?.email || "Customer";
              return (
                <li
                  key={o.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3.5 transition hover:bg-orange-50/30 md:grid-cols-[minmax(0,1fr)_170px_110px_130px_140px]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Thumb src={o.product?.images?.[0]} alt={o.product?.name ?? "Product"} />
                    <div className="min-w-0">
                      <Link
                        href={`/products/${o.productId}`}
                        className="block truncate text-sm font-medium text-gray-900 hover:text-orange-600"
                      >
                        {o.product?.name ?? "Product"}
                      </Link>
                      <p className="truncate text-xs text-gray-400">
                        #{o.id.slice(0, 8)} · {moment(o.createdAt).format("D MMM YYYY")} · qty {o.quantity}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0 text-sm md:order-none">
                    <p className="truncate text-gray-800">{customer}</p>
                    {o.shippingPhone && <p className="truncate text-xs text-gray-400">{o.shippingPhone}</p>}
                  </div>

                  <div className="text-sm">
                    <p className="font-semibold tabular-nums text-gray-900">
                      {money(o.quantity * (o.product?.price ?? 0))}
                    </p>
                    <p className={`text-xs font-medium ${o.isPaid ? "text-emerald-600" : "text-gray-400"}`}>
                      {o.isPaid ? "Paid" : "Unpaid"}
                    </p>
                  </div>

                  <div>
                    <StatusBadge status={o.status} />
                  </div>

                  <div className="col-span-2 flex justify-end md:col-span-1">
                    {action ? (
                      <button
                        type="button"
                        onClick={() => handleAdvance(o, action.to)}
                        disabled={busyId === o.id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-orange-500 disabled:opacity-60"
                      >
                        {busyId === o.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        {action.label}
                      </button>
                    ) : (
                      <span className="text-xs text-gray-300">—</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {!loading && filtered.length > PAGE_SIZE && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
            <p className="text-xs text-gray-500 tabular-nums">
              Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length}
            </p>
            <Pagination size="sm" showControls page={current} total={totalPages} onChange={setPage} color="primary" />
          </div>
        )}
      </Card>
    </div>
  );
};

export default VendorOrders;
