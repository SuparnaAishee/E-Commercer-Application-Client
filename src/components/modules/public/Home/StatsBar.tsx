"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView } from "framer-motion";
import { LayoutGrid, Package, Store, Zap } from "lucide-react";
import { useGetAllProducts } from "@/src/hooks/product";
import { useGetAllShop } from "@/src/hooks/shop";
import { useGetAllCategory } from "@/src/hooks/category";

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

const StatsBar = () => {
  // limit=1: only meta.total is needed, and it counts past the page size.
  const { data: products } = useGetAllProducts([{ name: "limit", value: 1 }]);
  const { data: flashDeals } = useGetAllProducts([
    { name: "isFlashSale", value: true },
    { name: "limit", value: 1 },
  ]);
  const { data: shops } = useGetAllShop([{ name: "limit", value: 1 }]);
  const { data: categories } = useGetAllCategory([{ name: "limit", value: 1 }]);

  const total = (res: any) => res?.meta?.total ?? res?.data?.length ?? 0;

  const stats = [
    {
      label: "Products",
      caption: "Hand-checked listings",
      value: total(products),
      suffix: "+",
      Icon: Package,
    },
    {
      label: "Partner shops",
      caption: "Verified sellers",
      value: total(shops),
      Icon: Store,
    },
    {
      label: "Categories",
      caption: "From tech to home",
      value: total(categories),
      Icon: LayoutGrid,
    },
    {
      label: "Flash deals",
      caption: "Live right now",
      value: total(flashDeals),
      Icon: Zap,
      live: true,
    },
  ];

  return (
    <section className="px-4 md:px-6 lg:px-8 -mt-2">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gray-950 ring-1 ring-white/10 shadow-[0_40px_80px_-40px_rgba(255,140,0,0.45)]"
        >
          {/* Ambient orange glow + faint dot grid */}
          <div className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-orange-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 right-10 h-64 w-72 rounded-full bg-amber-400/15 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/60 to-transparent" />

          <div className="relative grid grid-cols-2 lg:grid-cols-4 divide-white/10 lg:divide-x">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + i * 0.08 }}
                viewport={{ once: true }}
                className={`group px-6 py-7 md:px-8 md:py-9 ${
                  i < 2 ? "border-b border-white/10 lg:border-b-0" : ""
                } ${i % 2 === 0 ? "border-r border-white/10 lg:border-r-0" : ""}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="grid place-items-center h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-[0_8px_20px_-6px_rgba(255,140,0,0.7)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-6deg]">
                    <stat.Icon size={15} strokeWidth={2.25} />
                  </span>
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-gray-400">
                    {stat.label}
                  </span>
                  {stat.live && (
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500" />
                    </span>
                  )}
                </div>
                <p className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight leading-none bg-gradient-to-br from-white via-orange-100 to-amber-300 bg-clip-text text-transparent">
                  <CountUp to={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-sm text-gray-500">{stat.caption}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default StatsBar;
