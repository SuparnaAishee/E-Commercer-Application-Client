import Link from "next/link";
import { ArrowRight, Construction, Headphones, Home, ShoppingBag, Store, Zap } from "lucide-react";
import { Navbar } from "@/src/components/shared/Header/Navbar";
import Footer from "@/src/components/shared/Footer/Footer";

export const metadata = {
  title: "Page coming soon · DokanXpress",
};

const SHORTCUTS = [
  { href: "/products", label: "All products", icon: ShoppingBag },
  { href: "/shops", label: "Shops", icon: Store },
  { href: "/flash-deals", label: "Flash deals", icon: Zap },
  { href: "/support", label: "Support", icon: Headphones },
];

/**
 * Default page for any address without a page yet (policy pages, account
 * settings, mistyped links), shown with the normal header and footer.
 */
export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-grow items-center justify-center px-4 py-16 md:py-24">
        <div className="w-full max-w-xl text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-orange-50 text-orange-500 ring-1 ring-orange-100">
            <Construction className="h-7 w-7" />
          </span>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-600">
            Coming soon
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-900 md:text-4xl">
            This page isn&apos;t ready yet
            <span className="text-orange-500">.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500">
            We&apos;re still building it. In the meantime, here are a few places worth a look.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(234,88,12,0.8)] transition hover:bg-orange-600"
            >
              <Home className="h-4 w-4" />
              Back to home
            </Link>
            <Link
              href="/products"
              className="group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-gray-800 ring-1 ring-gray-200 transition hover:ring-orange-300 hover:text-orange-600"
            >
              Browse products
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SHORTCUTS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col items-center gap-2 rounded-2xl bg-white p-4 ring-1 ring-gray-100 transition hover:-translate-y-0.5 hover:ring-orange-200 hover:shadow-[0_12px_30px_-18px_rgba(234,88,12,0.5)]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gray-50 text-gray-500 transition group-hover:bg-orange-500 group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-xs font-medium text-gray-700">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
