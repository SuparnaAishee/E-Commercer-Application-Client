"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Quote, Star, X } from "lucide-react";
import { useGetAllProducts } from "@/src/hooks/product";
import { STUDIO_IMAGE_PREFIX } from "@/src/constants/collections";
import type { IProduct } from "@/src/types";

type ReviewItem = {
  id: string;
  rating: number;
  comment: string;
  authorName: string;
  productId: string;
  productName: string;
  productImage: string;
  productPrice: number;
};

const ROTATE_MS = 6000;
const FEATURED_COUNT = 7;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const Stars = ({ value, size = 14 }: { value: number; size?: number }) => (
  <span className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((s) => (
      <Star
        key={s}
        size={size}
        className={
          s <= Math.round(value)
            ? "fill-amber-400 text-amber-400"
            : "fill-gray-200 text-gray-200"
        }
      />
    ))}
  </span>
);

// Small review card used in the scrolling rows.
const MiniReview = ({ r }: { r: ReviewItem }) => (
  <Link
    href={`/products/${r.productId}`}
    className="flex w-[300px] shrink-0 items-center gap-3 rounded-2xl bg-white p-3 pr-4 ring-1 ring-orange-100/70 transition hover:ring-orange-300 hover:shadow-[0_16px_32px_-20px_rgba(255,140,0,0.5)]"
  >
    <span className="relative h-14 w-14 shrink-0 rounded-xl bg-[#f5f5f3] p-1.5">
      <span className="relative block h-full w-full">
        <Image
          src={r.productImage}
          alt={r.productName}
          fill
          sizes="56px"
          className="object-contain mix-blend-multiply"
        />
      </span>
    </span>
    <span className="min-w-0">
      <Stars value={r.rating} size={11} />
      <span className="mt-1 block text-[13px] font-medium text-gray-800 line-clamp-1">
        &ldquo;{r.comment}&rdquo;
      </span>
      <span className="block text-[11px] text-gray-500 truncate">
        {r.authorName} · {r.productName}
      </span>
    </span>
  </Link>
);

const Testimonials = () => {
  // Same query key as the other home sections, so the catalog loads once.
  const { data: catalog } = useGetAllProducts([{ name: "limit", value: 1000 }]);
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  // Every review on a product that's shown on the storefront.
  const allReviews = useMemo<ReviewItem[]>(() => {
    const list: ReviewItem[] = [];
    for (const p of (catalog?.data ?? []) as IProduct[]) {
      const img = p.images?.[0];
      if (!img?.startsWith(STUDIO_IMAGE_PREFIX)) continue;
      for (const r of p.reviews ?? []) {
        if (!r.comment?.trim()) continue;
        list.push({
          id: r.id,
          rating: r.rating,
          comment: r.comment.trim(),
          authorName: r.user?.name ?? "Anonymous shopper",
          productId: p.id,
          productName: p.name,
          productImage: img,
          productPrice: p.price,
        });
      }
    }
    return list;
  }, [catalog]);

  const stats = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    for (const r of allReviews) {
      counts[r.rating] = (counts[r.rating] ?? 0) + 1;
      sum += r.rating;
    }
    const total = allReviews.length;
    return { counts, total, avg: total ? sum / total : 0 };
  }, [allReviews]);

  const filtered = useMemo(
    () =>
      ratingFilter
        ? allReviews.filter((r) => r.rating === ratingFilter)
        : allReviews,
    [allReviews, ratingFilter],
  );

  // Featured: one review per product and per comment, for variety.
  const featured = useMemo(() => {
    const seenProduct = new Set<string>();
    const seenComment = new Set<string>();
    const out: ReviewItem[] = [];
    const pool = ratingFilter
      ? filtered
      : [...filtered].sort((a, b) => b.rating - a.rating);
    for (const r of pool) {
      if (seenProduct.has(r.productId) || seenComment.has(r.comment)) continue;
      seenProduct.add(r.productId);
      seenComment.add(r.comment);
      out.push(r);
      if (out.length === FEATURED_COUNT) break;
    }
    return out;
  }, [filtered, ratingFilter]);

  // Two ticker rows, one product each so they look varied.
  const rows = useMemo(() => {
    const seen = new Set<string>();
    const unique = filtered.filter((r) => {
      if (seen.has(r.productId)) return false;
      seen.add(r.productId);
      return true;
    });
    const picked = unique.slice(0, 24);
    return [
      picked.filter((_, i) => i % 2 === 0),
      picked.filter((_, i) => i % 2 === 1),
    ];
  }, [filtered]);

  useEffect(() => setActive(0), [ratingFilter]);

  const go = (delta: number) => {
    if (!featured.length) return;
    setDirection(delta);
    setActive((i) => (i + delta + featured.length) % featured.length);
  };

  // Auto-advance; the timer restarts whenever the active review changes.
  useEffect(() => {
    if (paused || featured.length < 2) return;
    const t = setTimeout(() => go(1), ROTATE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, featured.length]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  if (!allReviews.length) return null;
  const current = featured[Math.min(active, featured.length - 1)];

  return (
    <section className="py-12 md:py-16 bg-gradient-to-b from-white via-orange-50/40 to-white overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center mb-10">
          <span className="inline-flex items-center rounded-full bg-orange-100 text-orange-700 text-[11px] font-medium tracking-wider uppercase px-3 py-1">
            Customer love
          </span>
          <h2 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-gray-900">
            What shoppers are saying
          </h2>
          <p className="mt-2 text-sm md:text-base text-gray-500 max-w-xl">
            Real reviews from real customers across the catalog.
          </p>
        </div>

        <div className="grid lg:grid-cols-[340px_1fr] gap-4 md:gap-5">
          {/* ── Rating summary: bars double as filters ── */}
          <div className="relative overflow-hidden rounded-3xl bg-gray-950 p-7 ring-1 ring-white/10 shadow-[0_40px_80px_-40px_rgba(255,140,0,0.45)]">
            <div className="pointer-events-none absolute -top-20 -left-16 h-64 w-64 rounded-full bg-orange-500/25 blur-3xl" />
            <div className="relative">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-orange-300/90">
                Overall rating
              </p>
              <div className="mt-3 flex items-end gap-3">
                <span className="text-6xl font-semibold leading-none tracking-tight bg-gradient-to-br from-white via-orange-100 to-amber-300 bg-clip-text text-transparent tabular-nums">
                  {stats.avg.toFixed(1)}
                </span>
                <span className="pb-1.5 text-sm text-gray-400">/ 5</span>
              </div>
              <div className="mt-3">
                <Stars value={stats.avg} size={18} />
              </div>
              <p className="mt-2 text-sm text-gray-400">
                from {stats.total} reviews
              </p>

              <div className="mt-7 space-y-2.5">
                {[5, 4, 3, 2, 1].map((star, i) => {
                  const count = stats.counts[star] ?? 0;
                  const pct = stats.total ? (count / stats.total) * 100 : 0;
                  const isActive = ratingFilter === star;
                  const dimmed = ratingFilter !== null && !isActive;
                  return (
                    <button
                      key={star}
                      type="button"
                      disabled={!count}
                      aria-pressed={isActive}
                      onClick={() => setRatingFilter(isActive ? null : star)}
                      className={`group flex w-full items-center gap-3 rounded-lg px-2 py-1 -mx-2 text-left transition ${
                        count ? "hover:bg-white/5" : "cursor-default"
                      } ${dimmed ? "opacity-40" : ""}`}
                    >
                      <span className="flex w-9 items-center gap-1 text-xs font-medium text-gray-300 tabular-nums">
                        {star}
                        <Star size={11} className="fill-amber-400 text-amber-400" />
                      </span>
                      <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                        <motion.span
                          className={`absolute inset-y-0 left-0 rounded-full ${
                            isActive
                              ? "bg-gradient-to-r from-orange-400 to-amber-300"
                              : "bg-gradient-to-r from-orange-500 to-amber-400"
                          }`}
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </span>
                      <span className="w-9 text-right text-xs text-gray-400 tabular-nums">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 h-7">
                {ratingFilter ? (
                  <button
                    type="button"
                    onClick={() => setRatingFilter(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-xs font-medium text-orange-200 ring-1 ring-orange-400/30 hover:bg-orange-500/25 transition"
                  >
                    Showing {ratingFilter}-star reviews
                    <X size={12} />
                  </button>
                ) : (
                  <p className="text-xs text-gray-500">
                    Tap a bar to filter reviews
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ── Featured review: swipeable, product-led ── */}
          <div
            className="relative overflow-hidden rounded-3xl bg-white ring-1 ring-orange-100/80 shadow-[0_30px_60px_-34px_rgba(255,140,0,0.35)]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {current && (
              <div className="grid md:grid-cols-[1fr_1.15fr] h-full">
                {/* Product side */}
                <div className="relative bg-[#f5f5f3] min-h-[240px] md:min-h-0">
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={current.id}
                      custom={direction}
                      initial={{ opacity: 0, x: direction * 40, rotate: direction * 3 }}
                      animate={{ opacity: 1, x: 0, rotate: 0 }}
                      exit={{ opacity: 0, x: direction * -40, rotate: direction * -3 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-8 md:inset-10"
                    >
                      <Image
                        src={current.productImage}
                        alt={current.productName}
                        fill
                        sizes="(max-width: 768px) 80vw, 360px"
                        className="object-contain mix-blend-multiply"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <Link
                    href={`/products/${current.productId}`}
                    className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 rounded-xl bg-white/90 px-3.5 py-2.5 text-xs ring-1 ring-black/5 backdrop-blur transition hover:bg-white"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold text-gray-900 truncate">
                        {current.productName}
                      </span>
                      <span className="text-orange-600 font-semibold tabular-nums">
                        ${current.productPrice}
                      </span>
                    </span>
                    <ArrowUpRight size={15} className="shrink-0 text-gray-500" />
                  </Link>
                </div>

                {/* Review side (drag to swipe) */}
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.25}
                  onDragEnd={onDragEnd}
                  className="relative flex flex-col justify-between gap-6 p-7 md:p-9 cursor-grab active:cursor-grabbing select-none"
                >
                  <Quote
                    size={56}
                    className="absolute right-6 top-5 text-orange-100 fill-orange-50"
                  />
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.35, delay: 0.05 }}
                      className="relative space-y-5"
                    >
                      <Stars value={current.rating} size={18} />
                      <p className="text-2xl md:text-3xl font-semibold leading-snug tracking-tight text-gray-900">
                        &ldquo;{current.comment}&rdquo;
                      </p>
                      <div className="flex items-center gap-3">
                        <span className="grid place-items-center h-10 w-10 rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-xs font-bold text-white">
                          {initials(current.authorName)}
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-gray-900">
                            {current.authorName}
                          </span>
                          <span className="block text-xs text-gray-500">
                            Reviewed {current.productName}
                          </span>
                        </span>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Controls: product thumbnails as pagination */}
                  <div className="relative flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous review"
                      className="grid place-items-center h-9 w-9 shrink-0 rounded-full ring-1 ring-gray-200 text-gray-600 hover:bg-orange-50 hover:ring-orange-200 transition"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <div className="flex flex-1 items-center justify-center gap-1.5 overflow-hidden">
                      {featured.map((r, i) => {
                        const on = i === active;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => {
                              setDirection(i > active ? 1 : -1);
                              setActive(i);
                            }}
                            aria-label={`Show review of ${r.productName}`}
                            className={`relative shrink-0 overflow-hidden rounded-lg bg-[#f5f5f3] transition-all duration-300 ${
                              on
                                ? "h-10 w-10 ring-2 ring-orange-500"
                                : "h-8 w-8 opacity-60 hover:opacity-100 ring-1 ring-gray-200"
                            }`}
                          >
                            <Image
                              src={r.productImage}
                              alt=""
                              fill
                              sizes="40px"
                              className="object-contain p-1 mix-blend-multiply"
                            />
                            {on && featured.length > 1 && (
                              <motion.span
                                key={`${r.id}-${paused}`}
                                className="absolute bottom-0 left-0 h-0.5 bg-orange-500"
                                initial={{ width: "0%" }}
                                animate={{ width: paused ? "0%" : "100%" }}
                                transition={{ duration: paused ? 0 : ROTATE_MS / 1000, ease: "linear" }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next review"
                      className="grid place-items-center h-9 w-9 shrink-0 rounded-full bg-gray-900 text-white hover:bg-orange-500 transition"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Review ticker: two rows, opposite directions ── */}
      <div className="group/ticker relative mt-8 space-y-3 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        {rows.map((row, ri) =>
          row.length ? (
            <div key={ri} className="overflow-hidden">
              <div
                className={`flex w-max animate-marquee group-hover/ticker:[animation-play-state:paused] motion-reduce:animate-none ${
                  ri === 1 ? "[animation-direction:reverse]" : ""
                }`}
              >
                {[0, 1].map((copy) => (
                  <div
                    key={copy}
                    aria-hidden={copy === 1}
                    className="flex shrink-0 gap-3 pr-3"
                  >
                    {row.map((r) => (
                      <MiniReview key={`${copy}-${r.id}`} r={r} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : null,
        )}
      </div>
    </section>
  );
};

export default Testimonials;
