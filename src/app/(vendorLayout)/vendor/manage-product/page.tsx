"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Pagination } from "@nextui-org/react";
import { ExternalLink, Package, Pencil, Plus, Search, Trash2, Zap } from "lucide-react";
import moment from "moment";
import type { IProduct } from "@/src/types";
import { useDeleteProduct, useGetMyProducts } from "@/src/hooks/product";
import UpdateProduct from "@/src/components/modal/vendor/UpdateProduct";
import CreateProduct from "@/src/components/modal/vendor/CreateProduct";
import CreateFlashSale from "@/src/components/modal/vendor/CreateFlashSale";
import {
  Card,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  Tabs,
  Thumb,
  iconBtn,
  money,
  primaryBtn,
  secondaryBtn,
} from "@/src/components/shared/dashboard/DashboardUI";

const PAGE_SIZE = 10;
const LOW_STOCK = 10;
type TabKey = "all" | "low" | "out" | "sale";

const StockBadge = ({ n }: { n: number }) =>
  n <= 0 ? (
    <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-700 ring-1 ring-rose-200">
      Out of stock
    </span>
  ) : n <= LOW_STOCK ? (
    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700 ring-1 ring-amber-200">
      Low · {n} left
    </span>
  ) : (
    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
      {n} in stock
    </span>
  );

const ManageProduct = () => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useGetMyProducts([{ name: "limit", value: 1000 }]);
  const { mutate: deleteProduct, isPending: deleting } = useDeleteProduct();

  const [tab, setTab] = useState<TabKey>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<IProduct | null>(null);

  const products: IProduct[] = useMemo(() => data?.data ?? [], [data]);

  const counts = useMemo(
    () => ({
      all: products.length,
      low: products.filter((p) => p.inventory > 0 && p.inventory <= LOW_STOCK).length,
      out: products.filter((p) => p.inventory <= 0).length,
      sale: products.filter((p) => (p.discount_percentage ?? 0) > 0).length,
    }),
    [products],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (tab === "low" && !(p.inventory > 0 && p.inventory <= LOW_STOCK)) return false;
      if (tab === "out" && p.inventory > 0) return false;
      if (tab === "sale" && !((p.discount_percentage ?? 0) > 0)) return false;
      if (q && !`${p.name} ${p.category?.name ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, tab, search]);

  useEffect(() => setPage(1), [tab, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteProduct(toDelete.id, {
      onSuccess(res) {
        if (res?.success) {
          toast.success(res?.message ?? "Product deleted");
          queryClient.invalidateQueries({ queryKey: ["my-products"] });
          setToDelete(null);
        } else {
          toast.error(res?.message ?? "Could not delete");
        }
      },
      onError(err) {
        toast.error(err?.message ?? "Could not delete");
      },
    });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Storefront"
        title="Products"
        description={
          isLoading ? "Loading your catalogue…" : `${products.length} listings in your shop`
        }
        actions={
          <>
            <CreateFlashSale
              trigger={(open) => (
                <button type="button" onClick={open} className={secondaryBtn}>
                  <Zap className="h-4 w-4 text-orange-500" />
                  Flash sale
                </button>
              )}
            />
            <CreateProduct
              trigger={(open) => (
                <button type="button" onClick={open} className={primaryBtn}>
                  <Plus className="h-4 w-4" />
                  Add product
                </button>
              )}
            />
          </>
        }
      />

      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs<TabKey>
            value={tab}
            onChange={setTab}
            tabs={[
              { key: "all", label: "All", count: counts.all },
              { key: "low", label: "Low stock", count: counts.low },
              { key: "out", label: "Out of stock", count: counts.out },
              { key: "sale", label: "On sale", count: counts.sale },
            ]}
          />
          <label className="relative w-full lg:w-72">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or category"
              className="w-full rounded-full bg-gray-50 py-2 pl-9 pr-3 text-sm ring-1 ring-gray-200 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </label>
        </div>

        {/* Column titles (desktop) */}
        <div className="hidden grid-cols-[minmax(0,1fr)_110px_140px_150px_120px] gap-4 border-b border-gray-100 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 md:grid">
          <span>Product</span>
          <span>Price</span>
          <span>Stock</span>
          <span>Sale</span>
          <span className="text-right">Actions</span>
        </div>

        {isLoading ? (
          <ul className="divide-y divide-gray-100">
            {Array.from({ length: 6 }).map((_, i) => (
              <li key={i} className="flex items-center gap-4 px-5 py-4">
                <span className="h-12 w-12 animate-pulse rounded-xl bg-gray-100" />
                <span className="h-4 flex-1 animate-pulse rounded bg-gray-100" />
              </li>
            ))}
          </ul>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title={products.length === 0 ? "No products yet" : "Nothing matches"}
            text={
              products.length === 0
                ? "Add your first product and it will appear in the store right away."
                : "Try another tab or clear the search."
            }
            action={
              products.length === 0 ? (
                <CreateProduct
                  trigger={(open) => (
                    <button type="button" onClick={open} className={primaryBtn}>
                      <Plus className="h-4 w-4" />
                      Add your first product
                    </button>
                  )}
                />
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
            {rows.map((p) => {
              const discount = p.discount_percentage ?? 0;
              const salePrice = discount > 0 ? p.price * (1 - discount / 100) : null;
              return (
                <li
                  key={p.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3.5 transition hover:bg-orange-50/30 md:grid-cols-[minmax(0,1fr)_110px_140px_150px_120px]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Thumb src={p.images?.[0]} alt={p.name} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">{p.name}</p>
                      <p className="truncate text-xs text-gray-400">{p.category?.name ?? "Uncategorised"}</p>
                    </div>
                  </div>

                  <div className="text-sm tabular-nums md:block">
                    {salePrice ? (
                      <>
                        <span className="font-semibold text-gray-900">{money(salePrice)}</span>
                        <span className="block text-xs text-gray-400 line-through">{money(p.price)}</span>
                      </>
                    ) : (
                      <span className="font-semibold text-gray-900">{money(p.price)}</span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StockBadge n={p.inventory} />
                  </div>

                  <div className={`order-last col-span-2 text-xs md:order-none md:col-span-1 ${discount > 0 ? "" : "hidden md:block"}`}>
                    {discount > 0 ? (
                      <span className="inline-flex flex-col">
                        <span className="font-semibold text-orange-600">{discount}% off</span>
                        {p.sale_end_time && (
                          <span className="text-gray-400">
                            ends {moment(p.sale_end_time).format("D MMM YYYY")}
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/products/${p.id}`}
                      target="_blank"
                      className={iconBtn}
                      aria-label={`View ${p.name} in the store`}
                      title="View in store"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <UpdateProduct
                      id={p.id}
                      trigger={(open) => (
                        <button
                          type="button"
                          onClick={open}
                          className={iconBtn}
                          aria-label={`Edit ${p.name}`}
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setToDelete(p)}
                      className={`${iconBtn} hover:bg-rose-50 hover:text-rose-600`}
                      aria-label={`Delete ${p.name}`}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {!isLoading && filtered.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
            <p className="text-xs text-gray-500 tabular-nums">
              Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length}
            </p>
            {totalPages > 1 && (
              <Pagination
                size="sm"
                showControls
                page={current}
                total={totalPages}
                onChange={setPage}
                color="primary"
              />
            )}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this product?"
        text={
          <>
            <span className="font-medium text-gray-800">{toDelete?.name}</span> will be removed from your
            shop and the store. This can&apos;t be undone.
          </>
        }
        pending={deleting}
        onConfirm={confirmDelete}
        onClose={() => !deleting && setToDelete(null)}
      />
    </div>
  );
};

export default ManageProduct;
