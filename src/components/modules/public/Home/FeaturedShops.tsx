"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BadgeCheck, Package, Users } from "lucide-react";
import { useGetAllShop } from "@/src/hooks/shop";
import { useGetAllProducts } from "@/src/hooks/product";
import { ShopGridSkeleton } from "@/src/components/UI/Skeleton";
import { STUDIO_IMAGE_PREFIX } from "@/src/constants/collections";
import type { IProduct, IShop } from "@/src/types";

const ROTATE_MS = 6000;

const TONES = [
  { badge: "from-orange-500 to-amber-400", glow: "bg-orange-400/30" },
  { badge: "from-gray-900 to-gray-700", glow: "bg-gray-500/25" },
  { badge: "from-rose-500 to-orange-400", glow: "bg-rose-400/30" },
  { badge: "from-amber-500 to-yellow-400", glow: "bg-amber-400/30" },
  { badge: "from-orange-600 to-rose-500", glow: "bg-orange-500/30" },
  { badge: "from-gray-700 to-gray-500", glow: "bg-gray-400/25" },
];

const monogram = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

type ShopWithStats = IShop & {
  followerCount?: number;
  products: IProduct[];
  tone: (typeof TONES)[number];
};

const FeaturedShops = () => {
  const { data: shops, isLoading } = useGetAllShop([{ name: "limit", value: 20 }]);
  // Same query key as Collections/StatsBar, so the catalog is fetched once.
  const { data: catalog } = useGetAllProducts([{ name: "limit", value: 1000 }]);

  // Active shops with products on the storefront, busiest first.
  const featured = useMemo<ShopWithStats[]>(() => {
    const byShop = new Map<string, IProduct[]>();
    for (const p of (catalog?.data ?? []) as IProduct[]) {
      if (!p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX)) continue;
      const list = byShop.get(p.shopId) ?? [];
      list.push(p);
      byShop.set(p.shopId, list);
    }
    return (shops?.data ?? [])
      .filter((s) => s.status === "ACTIVE" && byShop.has(s.id))
      .map((s, i) => ({
        ...s,
        products: byShop.get(s.id)!,
        tone: TONES[i % TONES.length],
      }))
      .sort((a, b) => b.products.length - a.products.length);
  }, [shops, catalog]);

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = featured[active];

  // Auto-advance; restarting the timer whenever the active shop changes.
  useEffect(() => {
    if (paused || featured.length < 2) return;
    const t = setTimeout(
      () => setActive((i) => (i + 1) % featured.length),
      ROTATE_MS,
    );
    return () => clearTimeout(t);
  }, [active, paused, featured.length]);

  // Show a varied mix: spread picks across the shop's product list.
  const picks = useMemo(() => {
    if (!current) return [];
    const list = current.products;
    const step = Math.max(1, Math.floor(list.length / 4));
    return [0, 1, 2, 3].map((k) => list[(k * step) % list.length]).filter(
      (p, i, arr) => arr.indexOf(p) === i,
    );
  }, [current]);

  return (
    <section className="py-12 md:py-16 px-4 md:px-6 lg:px-8 bg-gradient-to-b from-white to-orange-50/40">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8 md:mb-10">
          <div>
            <span className="inline-flex items-center rounded-full bg-orange-100 text-orange-700 text-[11px] font-medium tracking-wider uppercase px-3 py-1">
              Vendors
            </span>
            <h2 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-gray-900">
              Featured Shops
            </h2>
            <p className="mt-2 text-sm md:text-base text-gray-500 max-w-xl">
              Hand-picked vendors curating top picks across every category.
            </p>
          </div>
          <Link
            href="/shops"
            className="inline-flex items-center gap-1.5 self-start md:self-auto text-sm font-medium text-gray-900 hover:text-orange-600 transition"
          >
            All shops <ArrowUpRight size={15} />
          </Link>
        </div>

        {isLoading || !current ? (
          <ShopGridSkeleton count={5} />
        ) : (
          <div
            className="grid lg:grid-cols-[320px_1fr] gap-4 md:gap-5"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* ── Shop list: vertical on desktop, swipeable chips on mobile ── */}
            <div
              role="tablist"
              aria-label="Featured shops"
              className="flex lg:flex-col lg:h-full gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 -mx-4 px-4 lg:mx-0 lg:px-0 snap-x"
            >
              {featured.map((shop, i) => {
                const isActive = i === active;
                return (
                  <button
                    key={shop.id}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className={`relative snap-start shrink-0 lg:shrink lg:flex-1 lg:min-h-[64px] flex items-center gap-3 overflow-hidden rounded-2xl px-4 py-3 text-left ring-1 transition-all duration-300 ${
                      isActive
                        ? "bg-white ring-orange-200 shadow-[0_16px_32px_-20px_rgba(255,140,0,0.55)] lg:translate-x-1"
                        : "bg-white/60 ring-gray-100 hover:bg-white hover:ring-orange-100"
                    }`}
                  >
                    <span
                      className={`grid place-items-center h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br ${shop.tone.badge} text-xs font-bold text-white transition-transform duration-300 ${
                        isActive ? "scale-110 rotate-[-6deg]" : ""
                      }`}
                    >
                      {monogram(shop.shopName)}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block text-sm font-semibold truncate transition-colors ${
                          isActive ? "text-gray-900" : "text-gray-700"
                        }`}
                      >
                        {shop.shopName}
                      </span>
                      <span className="block text-[11px] text-gray-500">
                        {shop.products.length} products
                        {shop.followerCount
                          ? ` · ${shop.followerCount} followers`
                          : ""}
                      </span>
                    </span>
                    {isActive && (
                      <ArrowUpRight
                        size={15}
                        className="ml-auto hidden lg:block text-orange-500"
                      />
                    )}

                    {/* Auto-play progress */}
                    {isActive && featured.length > 1 && (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-orange-100">
                        <motion.span
                          key={`${shop.id}-${paused}`}
                          className="block h-full bg-gradient-to-r from-orange-500 to-amber-400"
                          initial={{ width: "0%" }}
                          animate={{ width: paused ? "0%" : "100%" }}
                          transition={{
                            duration: paused ? 0 : ROTATE_MS / 1000,
                            ease: "linear",
                          }}
                        />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* ── Spotlight ── */}
            <div className="relative overflow-hidden rounded-3xl bg-gray-950 ring-1 ring-white/10 p-6 md:p-8 min-h-[420px] shadow-[0_40px_80px_-40px_rgba(255,140,0,0.45)]">
              <div
                className={`pointer-events-none absolute -top-24 -right-16 h-80 w-80 rounded-full blur-3xl transition-colors duration-700 ${current.tone.glow}`}
              />
              <div className="pointer-events-none absolute -bottom-32 -left-10 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.05]"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex h-full flex-col gap-6"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
                    <div className="flex items-start gap-4 min-w-0">
                      <span
                        className={`grid place-items-center h-16 w-16 shrink-0 rounded-2xl bg-gradient-to-br ${current.tone.badge} text-lg font-bold text-white ring-4 ring-white/10 shadow-lg`}
                      >
                        {monogram(current.shopName)}
                      </span>
                      <div className="min-w-0">
                        <h3 className="flex items-center gap-2 text-2xl md:text-3xl font-semibold tracking-tight text-white">
                          <span className="truncate">{current.shopName}</span>
                          <BadgeCheck
                            size={20}
                            className="shrink-0 text-orange-400"
                          />
                        </h3>
                        <p className="mt-1.5 text-sm text-gray-400 max-w-lg line-clamp-2">
                          {current.shopDetails}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-gray-200 ring-1 ring-white/10">
                            <Package size={12} className="text-orange-300" />
                            {current.products.length} products
                          </span>
                          {!!current.followerCount && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-gray-200 ring-1 ring-white/10">
                              <Users size={12} className="text-orange-300" />
                              {current.followerCount} followers
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Link
                      href={`/shops/${current.id}`}
                      className="group/cta inline-flex items-center gap-2 self-start shrink-0 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(255,140,0,0.8)] hover:shadow-[0_14px_30px_-8px_rgba(255,140,0,0.9)] transition"
                    >
                      Visit shop
                      <ArrowUpRight
                        size={15}
                        className="transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                      />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mt-auto">
                    {picks.map((p, i) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 18, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          duration: 0.45,
                          delay: 0.08 + i * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        <Link
                          href={`/products/${p.id}`}
                          className="group/p block rounded-2xl bg-white p-3 ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-16px_rgba(255,140,0,0.6)]"
                        >
                          <div className="relative aspect-square">
                            <Image
                              src={p.images[0]}
                              alt={p.name}
                              fill
                              sizes="(max-width: 768px) 45vw, 200px"
                              className="object-contain mix-blend-multiply transition-transform duration-500 group-hover/p:scale-110"
                            />
                          </div>
                          <div className="mt-2.5 flex items-baseline justify-between gap-2">
                            <p className="text-xs font-medium text-gray-800 line-clamp-1">
                              {p.name}
                            </p>
                            <p className="text-xs font-semibold text-orange-600 tabular-nums shrink-0">
                              ${p.price}
                            </p>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedShops;
