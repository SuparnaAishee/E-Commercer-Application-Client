"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { animate, motion, useInView } from "framer-motion";
import { ArrowUpRight, BadgeCheck, LayoutGrid, Zap } from "lucide-react";
import { useGetAllProducts } from "@/src/hooks/product";
import { useGetAllShop } from "@/src/hooks/shop";
import { useGetAllCategory } from "@/src/hooks/category";
import { STUDIO_IMAGE_PREFIX } from "@/src/constants/collections";
import type { IProduct } from "@/src/types";

// Counts up from 0 the first time the number scrolls into view.
const CountUp = ({ to, suffix = "" }: { to: number; suffix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView || !to) return;
    const controls = animate(0, to, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to]);

  return (
    <span ref={ref} className="tabular-nums">
      {to ? `${value}${suffix}` : "—"}
    </span>
  );
};

// Showpiece products for the catalog collage, in display order.
const COLLAGE = [
  "Apple MacBook Pro 14 Inch Space Grey",
  "Rolex Submariner Watch",
  "Chanel Coco Noir Eau De",
  "Nike Air Jordan 1 Red And Black",
  "Women Handbag Black",
  "Apple AirPods Max Silver",
];

// Collage tile positions (percent of the collage box) and tilt.
const COLLAGE_SLOTS = [
  { top: "4%", left: "30%", size: "w-36 h-36 md:w-44 md:h-44", rotate: -4, z: 30 },
  { top: "0%", left: "2%", size: "w-24 h-24 md:w-28 md:h-28", rotate: -10, z: 20 },
  { top: "8%", left: "72%", size: "w-24 h-24 md:w-28 md:h-28", rotate: 9, z: 20 },
  { top: "56%", left: "6%", size: "w-24 h-24 md:w-28 md:h-28", rotate: 7, z: 10 },
  { top: "60%", left: "66%", size: "w-24 h-24 md:w-28 md:h-28", rotate: -8, z: 10 },
  { top: "64%", left: "38%", size: "w-20 h-20 md:w-24 md:h-24", rotate: 4, z: 40 },
];

const monogram = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const MONOGRAM_TONES = [
  "from-orange-500 to-amber-400",
  "from-gray-900 to-gray-700",
  "from-rose-500 to-orange-400",
  "from-amber-500 to-yellow-400",
  "from-orange-600 to-rose-500",
  "from-gray-700 to-gray-500",
];

const isStudio = (p: IProduct) =>
  p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX) ?? false;

const tile =
  "group relative overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1";

const StatsBar = () => {
  // Same query key as Collections, so the catalog is fetched once.
  const { data: catalog } = useGetAllProducts([{ name: "limit", value: 1000 }]);
  const { data: flashDeals } = useGetAllProducts([
    { name: "isFlashSale", value: true },
    { name: "limit", value: 100 },
  ]);
  const { data: shops } = useGetAllShop([{ name: "limit", value: 20 }]);
  const { data: categoriesData } = useGetAllCategory([
    { name: "limit", value: 100 },
  ]);

  const productTotal = catalog?.meta?.total ?? 0;
  const flashTotal = flashDeals?.meta?.total ?? 0;
  const shopList = shops?.data ?? [];
  const shopTotal = shops?.meta?.total ?? shopList.length;

  // Categories with at least one product on the storefront.
  const categoryNames = useMemo(
    () =>
      (categoriesData?.data ?? [])
        .filter((c) =>
          (
            (c as unknown as { products?: { images?: string[] }[] }).products ??
            []
          ).some((p) => p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX)),
        )
        .map((c) => c.name)
        .sort(),
    [categoriesData],
  );

  const collage = useMemo(() => {
    const all: IProduct[] = catalog?.data ?? [];
    const picked = COLLAGE.map((n) => all.find((p) => p.name === n)).filter(
      Boolean,
    ) as IProduct[];
    const fill = all.filter((p) => isStudio(p) && !picked.includes(p));
    return [...picked, ...fill].slice(0, COLLAGE_SLOTS.length);
  }, [catalog]);

  const deals: IProduct[] = useMemo(
    () => (flashDeals?.data ?? []).filter(isStudio),
    [flashDeals],
  );
  const maxDiscount = deals.reduce(
    (m, p) => Math.max(m, p.discount_percentage ?? 0),
    0,
  );

  return (
    <section className="px-4 md:px-6 lg:px-8 py-10 md:py-14">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[auto_auto] gap-4 md:gap-5">
          {/* ── Catalog: big count + floating product collage ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true }}
            className="md:col-span-2 lg:row-span-2"
          >
            <Link
              href="/products"
              className={`${tile} flex h-full min-h-[380px] flex-col bg-gray-950 ring-1 ring-white/10 p-7 md:p-8 shadow-[0_40px_80px_-40px_rgba(255,140,0,0.5)]`}
            >
              <div className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-orange-500/25 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-32 -right-10 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              />

              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-orange-300/90">
                    The catalog
                  </p>
                  <p className="mt-3 text-6xl md:text-7xl font-semibold tracking-tight leading-none bg-gradient-to-br from-white via-orange-100 to-amber-300 bg-clip-text text-transparent">
                    <CountUp to={productTotal} suffix="+" />
                  </p>
                  <p className="mt-2 text-sm text-gray-400">
                    hand-checked products, studio-shot
                  </p>
                </div>
                <span className="grid place-items-center h-11 w-11 shrink-0 rounded-full bg-white/10 text-white ring-1 ring-white/15 transition-all duration-300 group-hover:bg-orange-500 group-hover:ring-orange-400 group-hover:rotate-45">
                  <ArrowUpRight size={18} />
                </span>
              </div>

              <div className="relative mt-6 flex-1 min-h-[220px]">
                {collage.map((p, i) => {
                  const slot = COLLAGE_SLOTS[i];
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, scale: 0.8, rotate: 0 }}
                      whileInView={{ opacity: 1, scale: 1, rotate: slot.rotate }}
                      transition={{
                        duration: 0.6,
                        delay: 0.15 + i * 0.07,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      viewport={{ once: true }}
                      whileHover={{ scale: 1.08, rotate: 0, zIndex: 50 }}
                      style={{ top: slot.top, left: slot.left, zIndex: slot.z }}
                      className={`absolute ${slot.size} rounded-2xl bg-white p-3 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.6)] ring-1 ring-black/5`}
                    >
                      <div className="relative h-full w-full">
                        <Image
                          src={p.images[0]}
                          alt={p.name}
                          fill
                          sizes="180px"
                          className="object-contain mix-blend-multiply"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </Link>
          </motion.div>

          {/* ── Flash deals: live count + real deal thumbnails ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true }}
            className="md:col-span-2"
          >
            <Link
              href="/flash-deals"
              className={`${tile} flex h-full flex-col justify-between gap-6 bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 p-7 text-white shadow-[0_30px_60px_-30px_rgba(255,120,0,0.8)]`}
            >
              <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
              <Zap
                className="pointer-events-none absolute -bottom-8 right-6 h-40 w-40 text-white/10 rotate-12"
                strokeWidth={1.5}
              />

              <div className="relative flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ring-1 ring-white/30 backdrop-blur">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                  </span>
                  Live now
                </span>
                <ArrowUpRight
                  size={20}
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>

              <div className="relative flex items-end justify-between gap-4">
                <div>
                  <p className="text-5xl md:text-6xl font-semibold tracking-tight leading-none">
                    <CountUp to={flashTotal} />
                  </p>
                  <p className="mt-2 text-sm text-white/85">
                    flash deals
                    {maxDiscount > 0 && (
                      <>
                        {" "}
                        · up to{" "}
                        <span className="font-semibold text-white">
                          {maxDiscount}% off
                        </span>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex -space-x-4">
                  {deals.slice(0, 3).map((p, i) => (
                    <div
                      key={p.id}
                      style={{ zIndex: 3 - i }}
                      className="relative h-16 w-16 md:h-20 md:w-20 rounded-full bg-white p-2.5 ring-4 ring-orange-400/60 shadow-lg transition-transform duration-300 group-hover:-translate-y-1"
                    >
                      <div className="relative h-full w-full">
                        <Image
                          src={p.images[0]}
                          alt={p.name}
                          fill
                          sizes="80px"
                          className="object-contain mix-blend-multiply"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Link>
          </motion.div>

          {/* ── Partner shops: monogram stack ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true }}
          >
            <Link
              href="/shops"
              className={`${tile} flex h-full flex-col justify-between gap-6 bg-white p-6 ring-1 ring-orange-100 hover:ring-orange-200 hover:shadow-[0_24px_48px_-28px_rgba(255,140,0,0.45)]`}
            >
              <div className="flex -space-x-2.5">
                {shopList.slice(0, 5).map((s, i) => (
                  <span
                    key={s.id}
                    title={s.shopName}
                    style={{ zIndex: 10 - i }}
                    className={`grid place-items-center h-10 w-10 rounded-full bg-gradient-to-br ${
                      MONOGRAM_TONES[i % MONOGRAM_TONES.length]
                    } text-[11px] font-bold text-white ring-[3px] ring-white`}
                  >
                    {monogram(s.shopName)}
                  </span>
                ))}
              </div>
              <div>
                <p className="text-4xl font-semibold tracking-tight text-gray-900 leading-none">
                  <CountUp to={shopTotal} />
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
                  <BadgeCheck size={15} className="text-orange-500" />
                  verified partner shops
                </p>
              </div>
            </Link>
          </motion.div>

          {/* ── Categories: moving ribbon of names ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true }}
          >
            <Link
              href="/products"
              className={`${tile} flex h-full flex-col justify-between gap-6 bg-gradient-to-br from-orange-50 to-amber-50 py-6 ring-1 ring-orange-100 hover:ring-orange-200 hover:shadow-[0_24px_48px_-28px_rgba(255,140,0,0.45)]`}
            >
              <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
                <div className="flex w-max gap-2 animate-marquee-fast group-hover:[animation-play-state:paused] motion-reduce:animate-none">
                  {[...categoryNames, ...categoryNames].map((name, i) => (
                    <span
                      key={`${name}-${i}`}
                      className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-700 ring-1 ring-orange-100"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="px-6">
                <p className="text-4xl font-semibold tracking-tight text-gray-900 leading-none">
                  <CountUp to={categoryNames.length} />
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
                  <LayoutGrid size={15} className="text-orange-500" />
                  categories, tech to home
                </p>
              </div>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default StatsBar;
