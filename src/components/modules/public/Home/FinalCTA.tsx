"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useGetAllProducts } from "@/src/hooks/product";
import { STUDIO_IMAGE_PREFIX } from "@/src/constants/collections";
import type { IProduct } from "@/src/types";

const ROW_SIZE = 14;

// One endless row of product cards. Rendered twice so the -50% marquee loops seamlessly.
const ProductRow = ({
  products,
  reverse = false,
}: {
  products: IProduct[];
  reverse?: boolean;
}) => (
  <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
    <div
      className="flex w-max gap-3 md:gap-4 animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none"
      style={reverse ? { animationDirection: "reverse" } : undefined}
    >
      {[...products, ...products].map((p, i) => (
        <Link
          key={`${p.id}-${i}`}
          href={`/products/${p.id}`}
          aria-hidden={i >= products.length}
          tabIndex={i >= products.length ? -1 : undefined}
          title={p.name}
          className="group/card relative h-24 w-24 md:h-32 md:w-32 shrink-0 rounded-2xl bg-white p-3 ring-1 ring-white/10 shadow-[0_16px_32px_-16px_rgba(0,0,0,0.7)] transition-transform duration-300 hover:-translate-y-1.5 hover:rotate-[-2deg]"
        >
          <div className="relative h-full w-full">
            <Image
              src={p.images[0]}
              alt={p.name}
              fill
              sizes="128px"
              className="object-contain mix-blend-multiply transition-transform duration-300 group-hover/card:scale-110"
            />
          </div>
        </Link>
      ))}
    </div>
  </div>
);

const FinalCTA = () => {
  // Same query key as StatsBar and Collections, so this reuses the cached catalog.
  const { data: catalog } = useGetAllProducts([{ name: "limit", value: 1000 }]);

  const total = catalog?.meta?.total ?? 0;

  const [rowA, rowB] = useMemo(() => {
    const studio = (catalog?.data ?? []).filter((p: IProduct) =>
      p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX),
    );
    // Alternate so neighbouring products end up in different rows.
    const a = studio.filter((_: IProduct, i: number) => i % 2 === 0);
    const b = studio.filter((_: IProduct, i: number) => i % 2 === 1);
    return [a.slice(0, ROW_SIZE), b.slice(0, ROW_SIZE)];
  }, [catalog]);

  const hasProducts = rowA.length > 0 && rowB.length > 0;

  return (
    <section className="py-12 md:py-16 px-4 md:px-6 lg:px-8 mb-10">
      <div className="container mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-gray-950 ring-1 ring-white/10 text-white shadow-[0_40px_80px_-40px_rgba(255,140,0,0.45)]">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/20 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />

          {hasProducts && (
            <div className="relative pt-8 md:pt-10">
              <ProductRow products={rowA} />
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true }}
            className="relative mx-auto max-w-2xl px-6 py-12 md:py-16 text-center space-y-5"
          >
            <h2 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.02]">
              Find what you{" "}
              <span className="relative inline-block text-orange-400">
                love
                <svg
                  aria-hidden
                  viewBox="0 0 120 16"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full text-orange-500"
                >
                  <motion.path
                    d="M2 11 C 30 3, 70 3, 118 9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    transition={{ duration: 0.9, delay: 0.4, ease: "easeOut" }}
                    viewport={{ once: true }}
                  />
                </svg>
              </span>
              .
              <br />
              <span className="text-white/70">Get it shipped fast.</span>
            </h2>
            <p className="text-base md:text-lg text-white/65">
              {total > 0 ? (
                <>
                  <span className="font-semibold text-white">{total}+ products</span>{" "}
                  from hand-picked vendors. Every one of them a click away.
                </>
              ) : (
                <>Products from hand-picked vendors, every one a click away.</>
              )}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-3">
              <Link
                href="/products"
                className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-orange-500 text-white hover:bg-orange-400 px-7 py-3.5 text-sm font-semibold shadow-[0_12px_30px_-10px_rgba(255,120,0,0.9)] transition"
              >
                Start shopping
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="/support"
                className="inline-flex items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10 px-7 py-3.5 text-sm font-medium transition"
              >
                Talk to us
              </Link>
            </div>
          </motion.div>

          {hasProducts && (
            <div className="relative pb-8 md:pb-10">
              <ProductRow products={rowB} reverse />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
