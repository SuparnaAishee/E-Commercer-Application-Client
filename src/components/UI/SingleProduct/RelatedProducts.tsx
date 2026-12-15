"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { IProduct } from "@/src/types";
import { useGetAllProducts } from "@/src/hooks/product";
import ProductCart from "@/src/components/UI/ProductCart/ProductCart";

const RelatedProducts = ({ product }: { product: IProduct }) => {
  const category = product?.category?.name;
  const { data, isLoading } = useGetAllProducts([
    { name: "limit", value: 9 },
    ...(category ? [{ name: "category", value: category }] : []),
  ]);

  const related = (data?.data ?? []).filter((p) => p.id !== product.id).slice(0, 4);

  if (!isLoading && related.length === 0) return null;

  return (
    <section className="mt-16" aria-labelledby="related-title">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-600">
            More in {category ?? "the store"}
          </p>
          <h2 id="related-title" className="text-2xl font-bold text-gray-900">
            You may also like
          </h2>
        </div>
        {category && (
          <Link
            href={`/products?category=${encodeURIComponent(category)}`}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            See all
            <ArrowRight size={15} />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-100" />
            ))
          : related.map((p) => <ProductCart key={p.id} product={p} />)}
      </div>
    </section>
  );
};

export default RelatedProducts;
