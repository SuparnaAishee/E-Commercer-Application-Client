"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Grid2X2,
  Grid3X3,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Pagination,
} from "@nextui-org/react";

import ProductCart from "@/src/components/UI/ProductCart/ProductCart";
import { ProductCardSkeleton } from "@/src/components/UI/Skeleton";
import { useProduct } from "@/src/context/product.provider";
import { useGetAllCategory } from "@/src/hooks/category";
import { useGetAllProducts } from "@/src/hooks/product";
import FilterPanel from "@/src/components/modules/public/Products/FilterPanel";
import {
  COLLECTION_GROUPS,
  collectionCategoryParam,
} from "@/src/constants/collections";
import type { IProduct, TQueryParam } from "@/src/types";

const PAGE_SIZE = 12;
type SortOrder = "" | "asc" | "desc" | "newest" | "rating";

const SORT_OPTIONS: { key: SortOrder; label: string }[] = [
  { key: "", label: "Most relevant" },
  { key: "newest", label: "Newest first" },
  { key: "rating", label: "Top rated" },
  { key: "asc", label: "Price: low to high" },
  { key: "desc", label: "Price: high to low" },
];

const avgRating = (p: IProduct) => {
  const r = p.reviews ?? [];
  return r.length ? r.reduce((s, x) => s + (x.rating ?? 0), 0) / r.length : 0;
};

const money = (n: number) => `$${n.toLocaleString()}`;

type NavCategory = { id: string; name: string };

const ProductPage = () => {
  const { query, setQuery, selectedCategory, setSelectedCategory } = useProduct();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearchTerm = searchParams.get("searchTerm");
  const urlCategory = searchParams.get("category");

  const [priceRange, setPriceRange] = useState<[number, number] | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortOrder, setSortOrder] = useState<SortOrder>("");
  const [gridView, setGridView] = useState<"grid3" | "grid2">("grid3");
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  // Sync URL search/category into the shared query state.
  useEffect(() => {
    setQuery((prev) => {
      let next = prev;
      if (urlSearchTerm) {
        next = next.filter((q) => q.name !== "searchTerm");
        next = [...next, { name: "searchTerm", value: urlSearchTerm }];
      }
      if (urlCategory) {
        next = next.filter((q) => q.name !== "category");
        next = [...next, { name: "category", value: urlCategory }];
      }
      return next;
    });
    if (urlCategory) setSelectedCategory(urlCategory);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlSearchTerm, urlCategory]);

  // The server handles category and search; price, stock, rating, sort and
  // paging are applied here to the full result set, so counts stay correct.
  const serverQuery = useMemo<TQueryParam[]>(() => {
    const keep = query.filter((q) => q.name === "category" || q.name === "searchTerm");
    return [{ name: "limit", value: 1000 }, ...keep];
  }, [query]);
  const activeSearch = query.find((q) => q.name === "searchTerm")?.value as string | undefined;

  const {
    data: products,
    isLoading: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
    isRefetching: retryingProducts,
  } = useGetAllProducts(serverQuery);
  const { data: categoriesData } = useGetAllCategory([{ name: "limit", value: 100 }]);
  // Whole storefront catalogue (same query key as the home page) for pill counts.
  const { data: catalog } = useGetAllProducts([{ name: "limit", value: 1000 }]);

  // Categories with products on the storefront, counted from the listing itself
  // so each pill's number matches what clicking it shows.
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of (catalog?.data ?? []) as IProduct[]) {
      const name = p.category?.name;
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return ((categoriesData?.data ?? []) as unknown as NavCategory[])
      .map((c) => ({ ...c, count: counts.get(c.name) ?? 0 }))
      .filter((c) => c.count > 0)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [categoriesData, catalog]);

  const allResults: IProduct[] = useMemo(() => products?.data ?? [], [products]);

  const filtered = useMemo(() => {
    let list = allResults;
    if (priceRange) list = list.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);
    if (inStockOnly) list = list.filter((p) => (p.inventory ?? 0) > 0);
    if (minRating > 0) list = list.filter((p) => avgRating(p) >= minRating);
    if (sortOrder === "asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sortOrder === "desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sortOrder === "rating") list = [...list].sort((a, b) => avgRating(b) - avgRating(a));
    if (sortOrder === "newest")
      list = [...list].sort(
        (a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime(),
      );
    return list;
  }, [allResults, priceRange, inStockOnly, minRating, sortOrder]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(currentPage, totalPages);
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Back to page 1 whenever the result set changes.
  useEffect(() => {
    setCurrentPage(1);
  }, [serverQuery, priceRange, inStockOnly, minRating, sortOrder]);

  const goToPage = (n: number) => {
    setCurrentPage(n);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Keep the address bar in step, so links back to this page always apply
  // and the filtered view can be bookmarked.
  const syncUrl = (category: string | null, search: string | undefined) => {
    const params = new URLSearchParams();
    if (search) params.set("searchTerm", search);
    if (category) params.set("category", category);
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  };

  const setCategory = (value: string | null) => {
    const next = !value || selectedCategory === value ? null : value;
    syncUrl(next, activeSearch);
    if (!next) {
      setSelectedCategory(null);
      setQuery((prev) => prev.filter((q) => q.name !== "category"));
    } else {
      setSelectedCategory(next);
      setQuery((prev) => [
        ...prev.filter((q) => q.name !== "category"),
        { name: "category", value: next },
      ]);
    }
  };

  const clearSearch = () => {
    syncUrl(selectedCategory, undefined);
    setQuery((prev) => prev.filter((q) => q.name !== "searchTerm"));
  };

  const resetAll = () => {
    syncUrl(null, undefined);
    setQuery([]);
    setSelectedCategory(null);
    setPriceRange(null);
    setInStockOnly(false);
    setMinRating(0);
    setSortOrder("");
  };

  const collection = COLLECTION_GROUPS.find(
    (g) => collectionCategoryParam(g) === selectedCategory,
  );
  const categoryLabel = collection?.label ?? selectedCategory;

  // Active filter chips
  const chips: { key: string; label: string; clear: () => void }[] = [];
  if (activeSearch) chips.push({ key: "search", label: `"${activeSearch}"`, clear: clearSearch });
  if (categoryLabel) chips.push({ key: "cat", label: categoryLabel, clear: () => setCategory(null) });
  if (priceRange)
    chips.push({
      key: "price",
      label:
        priceRange[1] === Infinity
          ? `${money(priceRange[0])}+`
          : priceRange[0] === 0
            ? `Under ${money(priceRange[1])}`
            : `${money(priceRange[0])} – ${money(priceRange[1])}`,
      clear: () => setPriceRange(null),
    });
  if (inStockOnly) chips.push({ key: "stock", label: "In stock", clear: () => setInStockOnly(false) });
  if (minRating > 0)
    chips.push({ key: "rating", label: `${minRating}★ & up`, clear: () => setMinRating(0) });
  const sidebarFilterCount = (priceRange ? 1 : 0) + (inStockOnly ? 1 : 0) + (minRating ? 1 : 0);

  const pageTitle = activeSearch ? `Results for "${activeSearch}"` : categoryLabel ?? "All products";

  const gridClasses =
    gridView === "grid2"
      ? "grid-cols-1 sm:grid-cols-2 gap-5"
      : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5";

  const filterPanel = (
    <FilterPanel
      priceRange={priceRange}
      onPriceRangeChange={setPriceRange}
      inStockOnly={inStockOnly}
      onInStockChange={setInStockOnly}
      minRating={minRating}
      onMinRatingChange={setMinRating}
    />
  );

  const categoryPill = (active: boolean) =>
    `shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${
      active
        ? "bg-gray-900 text-white ring-gray-900"
        : "bg-white text-gray-700 ring-gray-200 hover:ring-orange-300 hover:text-orange-600"
    }`;

  return (
    <div ref={topRef} className="container mx-auto scroll-mt-40 px-4 pb-10 pt-4 md:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Filters (desktop) */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-[calc(var(--site-header-h,190px)+16px)] max-h-[calc(100vh-var(--site-header-h,190px)-32px)] overflow-y-auto rounded-2xl bg-white p-5 ring-1 ring-gray-100 [scrollbar-width:thin]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900">
                <SlidersHorizontal size={16} />
                Filters
                {sidebarFilterCount > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-orange-500 px-1.5 text-[11px] text-white">
                    {sidebarFilterCount}
                  </span>
                )}
              </h2>
              {chips.length > 0 && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-orange-600"
                >
                  <RotateCcw size={12} />
                  Reset
                </button>
              )}
            </div>
            {filterPanel}
          </div>
        </aside>

        {/* Results */}
        <main className="min-w-0 lg:col-span-9">
          {/* Header */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-orange-600">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                {activeSearch ? "Search" : categoryLabel ? "Category" : "Catalogue"}
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-gray-900 md:text-4xl">
                {pageTitle}
                <span className="text-orange-500">.</span>
              </h1>
            </div>
            <p className="text-sm text-gray-500">
              {productsLoading ? "Loading products…" : `${total} ${total === 1 ? "product" : "products"}`}
            </p>
          </div>

          {/* Category pills */}
          <div className="relative -mx-4 mb-8 md:mx-0 md:[mask-image:linear-gradient(to_right,black_92%,transparent)]">
            <div className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:px-0 [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => setCategory(null)}
                className={categoryPill(!selectedCategory)}
              >
                All
              </button>
              {categories.map((c) => {
                const active = selectedCategory === c.name;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.name)}
                    aria-pressed={active}
                    className={categoryPill(active)}
                  >
                    {c.name}
                    <span className={`text-xs ${active ? "text-white/60" : "text-gray-400"}`}>
                      {c.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              variant="flat"
              className="lg:hidden"
              onClick={() => setMobileFiltersOpen(true)}
              startContent={<SlidersHorizontal size={14} />}
            >
              Filters{sidebarFilterCount > 0 ? ` (${sidebarFilterCount})` : ""}
            </Button>

            <span className="hidden text-sm text-gray-500 tabular-nums sm:inline">
              {productsLoading
                ? "Loading…"
                : total === 0
                  ? "No results"
                  : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total}`}
            </span>

            <div className="ml-auto flex items-center gap-2">
              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <Button size="sm" variant="bordered" endContent={<ChevronDown size={14} />}>
                    <span className="text-gray-400">Sort:</span>
                    {SORT_OPTIONS.find((o) => o.key === sortOrder)?.label}
                  </Button>
                </DropdownTrigger>
                <DropdownMenu
                  aria-label="Sort products"
                  selectionMode="single"
                  selectedKeys={new Set([sortOrder || "relevant"])}
                >
                  {SORT_OPTIONS.map((o) => (
                    <DropdownItem key={o.key || "relevant"} onClick={() => setSortOrder(o.key)}>
                      {o.label}
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>

              <div className="hidden overflow-hidden rounded-full ring-1 ring-gray-200 sm:flex">
                {(
                  [
                    ["grid3", Grid3X3, "3-column grid"],
                    ["grid2", Grid2X2, "2-column grid"],
                  ] as const
                ).map(([key, Icon, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setGridView(key)}
                    aria-label={label}
                    className={`grid h-8 w-9 place-items-center transition ${
                      gridView === key ? "bg-orange-500 text-white" : "bg-white text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    <Icon size={14} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active filters */}
          {chips.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  aria-label={`Remove filter ${chip.label}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700 ring-1 ring-orange-100 transition hover:bg-orange-100"
                >
                  {chip.label}
                  <X size={12} />
                </button>
              ))}
              <button
                type="button"
                onClick={resetAll}
                className="ml-1 text-xs text-gray-500 underline-offset-2 hover:text-orange-600 hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Grid */}
          {productsLoading ? (
            <div className={`grid ${gridClasses}`}>
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : pageItems.length > 0 ? (
            <motion.div
              key={`${page}-${total}-${sortOrder}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className={`grid ${gridClasses}`}>
                {pageItems.map((product) => (
                  <ProductCart key={product.id} product={product} />
                ))}
              </div>
            </motion.div>
          ) : productsError ? (
            <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-gray-100">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-rose-50 text-rose-500">
                <SlidersHorizontal size={22} />
              </div>
              <h3 className="mb-1 text-lg font-semibold text-gray-900">We couldn&apos;t load products</h3>
              <p className="mx-auto mb-5 max-w-sm text-sm text-gray-500">
                The store server didn&apos;t respond. Check your connection and try again.
              </p>
              <Button color="primary" onClick={() => refetchProducts()} isLoading={retryingProducts}>
                Try again
              </Button>
            </div>
          ) : (
            <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-gray-100">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-orange-50 text-orange-500">
                <SlidersHorizontal size={22} />
              </div>
              <h3 className="mb-1 text-lg font-semibold text-gray-900">No products match</h3>
              <p className="mx-auto mb-5 max-w-sm text-sm text-gray-500">
                Try a different price range, remove a filter, or browse all products.
              </p>
              <Button color="primary" onClick={resetAll}>
                Clear all filters
              </Button>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-10 flex justify-center">
              <Pagination
                total={totalPages}
                page={page}
                onChange={goToPage}
                showControls
                color="primary"
              />
            </div>
          )}
        </main>
      </div>

      {/* Mobile filters drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[80] bg-gray-900/40 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed right-0 top-0 z-[81] flex h-full w-[88vw] max-w-sm flex-col bg-white shadow-2xl lg:hidden"
            >
              <header className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h3 className="text-base font-semibold text-gray-900">Filters</h3>
                <div className="flex items-center gap-3">
                  {chips.length > 0 && (
                    <button type="button" onClick={resetAll} className="text-xs font-medium text-gray-500 hover:text-orange-600">
                      Reset
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label="Close filters"
                    className="grid h-9 w-9 place-items-center rounded-full bg-gray-50 text-gray-600 transition hover:bg-gray-100"
                  >
                    <X size={16} />
                  </button>
                </div>
              </header>
              <div className="flex-1 overflow-y-auto p-5">{filterPanel}</div>
              <footer className="border-t border-gray-100 p-4">
                <Button color="primary" className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                  Show {total} {total === 1 ? "result" : "results"}
                </Button>
              </footer>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductPage;
