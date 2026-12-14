"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useGetAllProducts } from "@/src/hooks/product";
import type { IProduct } from "@/src/types";
import {
  collectionHref,
  getCollection,
  type CollectionGroup,
} from "@/src/constants/collections";

const inCollection = (group: CollectionGroup) => (p: IProduct) =>
  group.categories.includes(p.category?.name ?? "");

type CollectionDef = {
  key: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  href: string;
  match: (p: IProduct) => boolean;
  surface: string;
  textOnDark?: boolean;
  // Product names to show first, in this order.
  featured?: string[];
};

const COLLECTIONS: CollectionDef[] = [
  {
    key: "tech",
    eyebrow: "Tech & gear",
    title: "For deep-work mornings",
    subtitle: "Laptops, headphones, and the desk basics that get you in flow.",
    href: collectionHref(getCollection("tech")),
    match: inCollection(getCollection("tech")),
    surface: "from-gray-900 to-gray-800",
    textOnDark: true,
    featured: [
      "Apple MacBook Pro 14 Inch Space Grey",
      "Apple AirPods Max Silver",
      "iPhone 13 Pro",
      "Apple Watch Series 4 Gold",
    ],
  },
  {
    key: "home",
    eyebrow: "Home & living",
    title: "Cozy home picks",
    subtitle: "Small upgrades that make the space feel intentional.",
    href: collectionHref(getCollection("home")),
    match: inCollection(getCollection("home")),
    surface: "from-orange-100 via-amber-50 to-rose-50",
    featured: [
      "Annibale Colombo Sofa",
      "Table Lamp",
      "Bedside Table African Cherry",
      "House Showpiece Plant",
    ],
  },
  {
    key: "beauty",
    eyebrow: "Beauty & wellness",
    title: "Glow this season",
    subtitle: "Signature scents from the houses you love.",
    href: collectionHref(getCollection("beauty")),
    match: inCollection(getCollection("beauty")),
    surface: "from-rose-100 via-orange-50 to-amber-50",
    featured: [
      "Gucci Bloom Eau de",
      "Chanel Coco Noir Eau De",
      "Dior J'adore",
      "Dolce Shine Eau de",
    ],
  },
  {
    key: "active",
    eyebrow: "Sports & outdoors",
    title: "Stay active",
    subtitle: "Gear up for the run, ride, or weekend trail.",
    href: collectionHref(getCollection("active")),
    match: inCollection(getCollection("active")),
    surface: "from-orange-500 to-amber-500",
    textOnDark: true,
    featured: ["Tennis Racket", "Iron Golf", "Baseball Glove", "Basketball"],
  },
];

// SVGs are rejected by next/image by default, so skip them as thumbnails.
const hasUsableImage = (p: IProduct) => {
  const src = p.images?.[0];
  return !!src && !/\.svg($|\?)/i.test(src);
};

// dummyjson images are clean, isolated product shots that suit the small
// thumbnails; images from other hosts are often busy packaging photos.
const isStudioShot = (p: IProduct) => /cdn\.dummyjson\.com/.test(p.images?.[0] ?? "");

// Featured products first (in listed order), then studio shots, then the rest.
const rank = (p: IProduct, featured: string[] = []) => {
  const i = featured.indexOf(p.name);
  if (i !== -1) return i;
  return featured.length + (isStudioShot(p) ? 0 : 1);
};

const Collections = () => {
  // Fetch the whole catalog: with a smaller limit, whole categories can fall
  // outside the first page and leave a tile empty.
  const { data: products } = useGetAllProducts([
    { name: "limit", value: 1000 },
  ]);

  // Products whose thumbnail failed to load; they're swapped for the next match.
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const markFailed = (id: string) =>
    setFailed((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));

  const tiles = COLLECTIONS.map((collection) => {
    const items = (products?.data ?? [])
      .filter((p: IProduct) => collection.match(p) && hasUsableImage(p))
      .filter((p: IProduct) => !failed.has(p.id))
      .sort(
        (a: IProduct, b: IProduct) =>
          rank(a, collection.featured) - rank(b, collection.featured),
      )
      .slice(0, 4);
    return { ...collection, items };
  });

  return (
    <section className="py-12 md:py-16 px-4 md:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="flex flex-col items-center text-center mb-10">
          <span className="inline-flex items-center rounded-full bg-orange-100 text-orange-700 text-[11px] font-medium tracking-wider uppercase px-3 py-1">
            Editor&apos;s picks
          </span>
          <h2 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-gray-900">
            Curated collections
          </h2>
          <p className="mt-2 text-sm md:text-base text-gray-500 max-w-xl">
            Hand-grouped sets across the catalog — start with one of these.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tiles.map((tile, i) => (
            <motion.div
              key={tile.key}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              viewport={{ once: true }}
            >
              <Link
                href={tile.href}
                className={`group relative block overflow-hidden rounded-3xl ring-1 ring-black/5 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)] transition-all bg-gradient-to-br ${tile.surface}`}
              >
                <div className="relative grid grid-cols-2 gap-4 p-6 md:p-7">
                  <div
                    className={`flex flex-col justify-between space-y-3 ${
                      tile.textOnDark ? "text-white" : "text-gray-900"
                    }`}
                  >
                    <div className="space-y-2">
                      <span
                        className={`inline-flex items-center w-max rounded-full px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase ${
                          tile.textOnDark
                            ? "bg-white/15 backdrop-blur ring-1 ring-white/20 text-white"
                            : "bg-white/70 ring-1 ring-orange-100 text-orange-700"
                        }`}
                      >
                        {tile.eyebrow}
                      </span>
                      <h3 className="text-xl md:text-2xl font-semibold tracking-tight leading-tight">
                        {tile.title}
                      </h3>
                      <p
                        className={`text-sm leading-relaxed ${
                          tile.textOnDark ? "text-white/75" : "text-gray-600"
                        }`}
                      >
                        {tile.subtitle}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-sm font-medium ${
                        tile.textOnDark ? "text-white" : "text-gray-900"
                      }`}
                    >
                      Shop the collection
                      <ArrowUpRight
                        size={14}
                        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {tile.items.map((product) => (
                      <div
                        key={product.id}
                        className="relative aspect-square rounded-xl bg-white ring-1 ring-white/40 overflow-hidden"
                      >
                        {product.images?.[0] && (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            sizes="120px"
                            onError={() => markFailed(product.id)}
                            className="object-contain p-2 mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
                          />
                        )}
                      </div>
                    ))}
                    {Array.from({ length: Math.max(0, 4 - tile.items.length) }).map(
                      (_, idx) => (
                        <div
                          key={`empty-${idx}`}
                          className="aspect-square rounded-xl bg-white/40 ring-1 ring-white/30"
                        />
                      ),
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Collections;
