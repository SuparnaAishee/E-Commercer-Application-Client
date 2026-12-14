/* eslint-disable @next/next/no-img-element */
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search as SearchIcon, X } from "lucide-react";
import { useUser } from "@/src/context/user.provider";
import { useGetAllCategory } from "@/src/hooks/category";
import { STUDIO_IMAGE_PREFIX } from "@/src/constants/collections";
import AccountDropdown from "./AccountDropdown";
import CartDropdown from "./CartDropdown";
import MenuDropdown from "./MenuDropdoen";
import Wishlist from "./wishlist";
import Compare from "./Compare";
import Comparison from "@/src/components/modal/Comparison";
import CartDrawer from "./CartDrawer";
import Search from "./Search";
import NotificationBell from "./NotificationBell";
import CategoryMenu, { categoryHref, type NavCategory } from "./CategoryMenu";

const NAV_LINKS = [
  { name: "Home", path: "/" },
  { name: "Products", path: "/products" },
  { name: "Shops", path: "/shops" },
  { name: "Viewed Products", path: "/recent-products" },
  { name: "About Us", path: "/about" },
  { name: "Support", path: "/support" },
  { name: "Flash Deals", path: "/flash-deals" },
] as const;

const MainHeader = () => {
  const pathname = usePathname();
  const { user } = useUser();
  const { data: categoriesData } = useGetAllCategory([
    { name: "limit", value: 100 },
  ]);
  // Only categories with products on the storefront, alphabetically.
  const categories = useMemo<NavCategory[]>(
    () =>
      ((categoriesData?.data ?? []) as unknown as NavCategory[])
        .filter((c) =>
          (c.products ?? []).some((p) =>
            p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX),
          ),
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    [categoriesData],
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [highlightedLink, setHighlightedLink] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close the mobile menu after navigating.
  useEffect(() => setIsMenuOpen(false), [pathname]);

  return (
    <nav
      className={`bg-white py-3 transition-all duration-300 ${isScrolled ? "shadow-md" : "border-b border-gray-200"}`}
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="lg:hidden w-[120px]">
            <img
              src="https://res.cloudinary.com/dwelabpll/image/upload/v1734166983/Screenshot_2024-12-14_150213-removebg-preview_nemgmt.png"
              alt="Dokan Express Logo"
              className="w-full h-auto"
            />
          </Link>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
            className="lg:hidden order-last ml-3 text-gray-700 hover:text-orange-500"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          <Suspense fallback={null}>
            <CategoryMenu categories={categories} />
          </Suspense>

          <ul className="hidden lg:flex items-center space-x-6 ml-8">
            {NAV_LINKS.map((link) => (
              <li key={link.path}>
                <Link
                  href={link.path}
                  className={`relative leading-[26px] flex items-center text-base font-medium px-2 transition-all duration-300 ${
                    pathname === link.path
                      ? "text-orange-500"
                      : "text-gray-700 hover:text-orange-500"
                  }`}
                  onMouseEnter={() => setHighlightedLink(link.path)}
                  onMouseLeave={() => setHighlightedLink(null)}
                >
                  {link.name}
                  <span
                    className={`absolute -bottom-1 left-0 w-full h-0.5 bg-orange-500 rounded-full transition-all duration-300 ${
                      pathname === link.path
                        ? "scale-x-100"
                        : highlightedLink === link.path
                          ? "scale-x-75"
                          : "scale-x-0"
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center space-x-3">
            <button
              aria-label="Search"
              className="lg:hidden text-gray-700 hover:text-orange-500"
            >
              <SearchIcon className="h-5 w-5" />
            </button>

            {user?.email ? (
              <div className="flex items-center gap-1 md:gap-2">
                <div className="relative group">
                  <MenuDropdown />
                </div>
                <div className="relative group">
                  <Wishlist />
                </div>
                <div className="relative group">
                  <Compare />
                </div>
                <div className="relative group">
                  <NotificationBell />
                </div>
                <div className="relative group">
                  <CartDropdown />
                </div>
                <div className="relative group">
                  <AccountDropdown />
                </div>
                <Comparison />
                <CartDrawer />
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  href="/login"
                  className="relative text-gray-700 hover:text-orange-500 font-medium transition-all duration-200 group"
                >
                  Login
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 group-hover:w-full transition-all duration-300" />
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-1.5 rounded-md bg-orange-500 text-white hover:bg-orange-600 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-md"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>

        {isMenuOpen && (
          <div className="lg:hidden mt-4 space-y-3">
            <Search />
            {categories.length > 0 && (
              <div>
                <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400">
                  Categories
                </p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Link
                      key={c.id}
                      href={categoryHref(c.name)}
                      className="rounded-full bg-gray-50 px-3 py-1.5 text-sm text-gray-700 ring-1 ring-gray-200 hover:bg-orange-50 hover:text-orange-600 hover:ring-orange-200 transition"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <ul className="space-y-2">
              {NAV_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    href={link.path}
                    className={`block px-4 py-2 text-gray-700 hover:bg-orange-50 hover:text-orange-500 ${
                      pathname === link.path ? "text-orange-500" : ""
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
};

export default MainHeader;
