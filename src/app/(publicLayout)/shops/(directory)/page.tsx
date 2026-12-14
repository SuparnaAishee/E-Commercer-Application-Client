"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, BadgeCheck, Package, Users } from "lucide-react";
import { useGetAllShop } from "@/src/hooks/shop";
import { useGetAllProducts } from "@/src/hooks/product";
import { STUDIO_IMAGE_PREFIX } from "@/src/constants/collections";
import type { IProduct } from "@/src/types";
import ShopsLoading from "./loading";

const TONES = [
  "from-orange-500 to-amber-400",
  "from-gray-900 to-gray-700",
  "from-rose-500 to-orange-400",
  "from-amber-500 to-yellow-400",
  "from-orange-600 to-rose-500",
  "from-gray-700 to-gray-500",
];

const monogram = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function ShopsDirectoryPage() {
  const { data: shops, isLoading } = useGetAllShop([{ name: "limit", value: 50 }]);
  const { data: catalog, isLoading: catalogLoading } = useGetAllProducts([
    { name: "limit", value: 1000 },
  ]);

  // Active shops with products on the storefront, busiest first.
  const list = useMemo(() => {
    const byShop = new Map<string, IProduct[]>();
    for (const p of (catalog?.data ?? []) as IProduct[]) {
      if (!p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX)) continue;
      byShop.set(p.shopId, [...(byShop.get(p.shopId) ?? []), p]);
    }
    return (shops?.data ?? [])
      .filter((s) => s.status === "ACTIVE" && byShop.has(s.id))
      .map((s) => ({
        shop: s as typeof s & { followerCount?: number },
        products: byShop.get(s.id)!,
      }))
      .sort((a, b) => b.products.length - a.products.length);
  }, [shops, catalog]);

  if (isLoading || catalogLoading) return <ShopsLoading />;

  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-10 md:py-14">
      <div className="flex flex-col items-center text-center mb-10">
        <span className="inline-flex items-center rounded-full bg-orange-100 text-orange-700 text-[11px] font-medium tracking-wider uppercase px-3 py-1">
          Vendors
        </span>
        <h1 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-gray-900">
          Shop by store
        </h1>
        <p className="mt-2 text-sm md:text-base text-gray-500 max-w-xl">
          Every partner shop in the marketplace, each with its own curated range.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map(({ shop, products }, i) => (
          <motion.div
            key={shop.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              href={`/shops/${shop.id}`}
              className="group flex h-full flex-col gap-5 rounded-3xl bg-white p-6 ring-1 ring-gray-100 transition-all duration-300 hover:-translate-y-1 hover:ring-orange-200 hover:shadow-[0_24px_48px_-28px_rgba(255,140,0,0.5)]"
            >
              <div className="flex items-center gap-4">
                <span
                  className={`grid place-items-center h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br ${
                    TONES[i % TONES.length]
                  } text-base font-bold text-white transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105`}
                >
                  {monogram(shop.shopName)}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="flex items-center gap-1.5 text-lg font-semibold text-gray-900">
                    <span className="truncate">{shop.shopName}</span>
                    <BadgeCheck size={16} className="shrink-0 text-orange-500" />
                  </h2>
                  <p className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <Package size={12} /> {products.length} products
                    </span>
                    {!!shop.followerCount && (
                      <span className="inline-flex items-center gap-1">
                        <Users size={12} /> {shop.followerCount}
                      </span>
                    )}
                  </p>
                </div>
                <span className="grid place-items-center h-9 w-9 shrink-0 rounded-full bg-gray-100 text-gray-500 transition group-hover:bg-orange-500 group-hover:text-white">
                  <ArrowUpRight size={15} />
                </span>
              </div>

              {shop.shopDetails && (
                <p className="text-sm text-gray-500 line-clamp-2">{shop.shopDetails}</p>
              )}

              <div className="mt-auto grid grid-cols-3 gap-2">
                {products.slice(0, 3).map((p) => (
                  <div key={p.id} className="relative aspect-square rounded-xl bg-[#f5f5f3] p-2">
                    <div className="relative h-full w-full">
                      <Image
                        src={p.images[0]}
                        alt={p.name}
                        fill
                        sizes="120px"
                        className="object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
