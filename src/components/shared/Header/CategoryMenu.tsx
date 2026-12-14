"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowRight, ChevronDown, LayoutGrid } from "lucide-react";
import { STUDIO_IMAGE_PREFIX } from "@/src/constants/collections";

export type NavCategory = {
  id: string;
  name: string;
  image?: string | null;
  products?: { images?: string[] }[];
};

// Products page filters and highlights by category name, so links use the name.
export const categoryHref = (name: string) =>
  `/products?category=${encodeURIComponent(name)}`;

export const studioCount = (c: NavCategory) =>
  (c.products ?? []).filter((p) =>
    p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX),
  ).length;

export const categoryThumb = (c: NavCategory) =>
  c.image ||
  (c.products ?? []).find((p) => p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX))
    ?.images?.[0] ||
  null;

const CategoryMenu = ({ categories }: { categories: NavCategory[] }) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = pathname === "/products" ? searchParams.get("category") : null;

  // Close on navigation, outside click and Escape.
  useEffect(() => setOpen(false), [pathname, searchParams]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Hover opens it; a short delay on leave stops it closing while the
  // pointer crosses the gap between button and panel.
  const enter = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <div
      ref={wrapperRef}
      className="relative hidden lg:block"
      onMouseEnter={enter}
      onMouseLeave={leave}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ring-1 transition duration-200 ${
          open
            ? "bg-orange-500 text-white ring-orange-500"
            : "bg-white text-gray-800 ring-gray-200 hover:ring-orange-300 hover:text-orange-600"
        }`}
      >
        <LayoutGrid className="h-4 w-4" />
        <span>Categories</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`absolute left-0 top-full z-50 pt-3 transition-all duration-200 ${
          open
            ? "visible opacity-100 translate-y-0"
            : "invisible opacity-0 -translate-y-1 pointer-events-none"
        }`}
      >
        <div className="w-[min(640px,90vw)] rounded-2xl bg-white p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)] ring-1 ring-gray-100">
          <div className="flex items-center justify-between px-2 pb-2 pt-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400">
              Shop by category
            </p>
            <span className="text-[11px] text-gray-400">
              {categories.length} categories
            </span>
          </div>

          {categories.length === 0 ? (
            <div className="grid grid-cols-3 gap-1">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 rounded-xl bg-gray-100 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <ul className="grid grid-cols-3 gap-1">
              {categories.map((c) => {
                const thumb = categoryThumb(c);
                const isActive = active === c.name;
                return (
                  <li key={c.id}>
                    <Link
                      href={categoryHref(c.name)}
                      onClick={() => setOpen(false)}
                      className={`group flex items-center gap-3 rounded-xl p-2 transition ${
                        isActive ? "bg-orange-50" : "hover:bg-orange-50"
                      }`}
                    >
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-50 ring-1 ring-gray-100">
                        {thumb && (
                          <Image
                            src={thumb}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-contain p-1 mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                          />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block truncate text-sm font-medium ${
                            isActive
                              ? "text-orange-600"
                              : "text-gray-800 group-hover:text-orange-600"
                          }`}
                        >
                          {c.name}
                        </span>
                        <span className="block text-[11px] text-gray-400">
                          {studioCount(c)} products
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          <Link
            href="/products"
            onClick={() => setOpen(false)}
            className="group mt-2 flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm font-medium text-gray-800 hover:bg-orange-500 hover:text-white transition"
          >
            Browse all products
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CategoryMenu;
