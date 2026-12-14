"use client";

import { forwardRef, useMemo, useState, type InputHTMLAttributes, type ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { BadgeCheck, Check, Eye, EyeOff, ShoppingBag, Truck, type LucideIcon } from "lucide-react";
import { useGetAllProducts } from "@/src/hooks/product";
import { STUDIO_IMAGE_PREFIX } from "@/src/constants/collections";
import type { IProduct } from "@/src/types";

/** One real catalog product, shown as a floating card on the side panel. */
const FeaturedProduct = ({ name }: { name: string }) => {
  // Same query key as the home page, so it's usually cached already.
  const { data } = useGetAllProducts([{ name: "limit", value: 1000 }]);
  const product = useMemo(() => {
    const all = ((data?.data ?? []) as IProduct[]).filter((p) =>
      p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX),
    );
    return all.find((p) => p.name === name) ?? all[0];
  }, [data, name]);

  return (
    <div className="relative mx-auto w-full max-w-[300px]">
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-3xl bg-white p-4 shadow-[0_30px_60px_-30px_rgba(120,53,15,0.35)] ring-1 ring-orange-100"
      >
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-orange-50/60">
          {product ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="300px"
              className="object-contain p-6 mix-blend-multiply"
            />
          ) : (
            <div className="h-full w-full animate-pulse bg-gray-100" />
          )}
        </div>
        <div className="flex items-end justify-between gap-3 px-1 pb-1 pt-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              {product?.name ?? "\u00a0"}
            </p>
            <p className="mt-0.5 text-xs text-gray-400">
              {product?.category?.name ?? "\u00a0"}
            </p>
          </div>
          {product && (
            <span className="shrink-0 text-sm font-semibold text-orange-600">
              ${product.price.toFixed(2)}
            </span>
          )}
        </div>
      </motion.div>

      <motion.span
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
        className="absolute -left-10 top-10 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-gray-700 shadow-lg ring-1 ring-gray-100"
      >
        <Truck className="h-3.5 w-3.5 text-orange-500" />
        Free shipping over $50
      </motion.span>
      <motion.span
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6 }}
        className="absolute -right-8 bottom-24 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-gray-700 shadow-lg ring-1 ring-gray-100"
      >
        <BadgeCheck className="h-3.5 w-3.5 text-orange-500" />
        Verified shops
      </motion.span>
    </div>
  );
};

/**
 * Split layout shared by login and register: a light panel with one featured
 * product on the left (desktop only), the form on plain white on the right.
 */
export const AuthShell = ({
  title,
  subtitle,
  panelTitle,
  panelText,
  featured,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  panelTitle: ReactNode;
  panelText: string;
  featured: string;
  children: ReactNode;
  footer?: ReactNode;
}) => (
  <div className="px-2 py-6 md:px-6 md:py-10 lg:px-8">
    <div className="container mx-auto">
      <div className="grid min-h-[620px] overflow-hidden rounded-[28px] bg-white ring-1 ring-gray-100 lg:grid-cols-2">
        {/* Light showcase panel */}
        <div className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50/70 to-white p-12 lg:flex">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage: "radial-gradient(rgba(251,146,60,0.35) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />

          <div className="relative flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-500 text-white">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-tight text-gray-900">DokanXpress</span>
          </div>

          <div className="relative">
            <h2 className="max-w-md text-4xl font-semibold leading-[1.1] tracking-tight text-gray-900">
              {panelTitle}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-500">{panelText}</p>
          </div>

          <div className="relative pb-2">
            <FeaturedProduct name={featured} />
          </div>
        </div>

        {/* Form */}
        <div className="flex items-center justify-center px-6 py-12 sm:px-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-sm"
          >
            <span className="mb-6 grid h-11 w-11 place-items-center rounded-xl bg-orange-500 text-white lg:hidden">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900">{title}</h1>
            <p className="mt-2 text-sm text-gray-500">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 text-sm text-gray-500">{footer}</div>}
          </motion.div>
        </div>
      </div>
    </div>
  </div>
);

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: LucideIcon;
  error?: string;
  aside?: ReactNode;
};

/** Labelled input with icon and inline error; password fields get a show/hide toggle. */
export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ label, icon: Icon, error, aside, id, type = "text", ...rest }, ref) => {
    const [reveal, setReveal] = useState(false);
    const isPassword = type === "password";
    return (
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor={id} className="text-xs font-medium text-gray-700">
            {label}
          </label>
          {aside}
        </div>
        <div className="relative">
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            ref={ref}
            id={id}
            type={isPassword && reveal ? "text" : type}
            aria-invalid={!!error}
            className={`w-full rounded-xl bg-white py-2.5 pl-10 text-sm text-gray-900 placeholder:text-gray-400 ring-1 transition focus:outline-none focus:ring-2 ${
              isPassword ? "pr-10" : "pr-3.5"
            } ${error ? "ring-red-300 focus:ring-red-400" : "ring-gray-200 hover:ring-gray-300 focus:ring-orange-500"}`}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setReveal((r) => !r)}
              aria-label={reveal ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
        {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
      </div>
    );
  },
);
Field.displayName = "Field";

export const SubmitButton = ({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean;
  label: string;
  pendingLabel: string;
}) => (
  <button
    type="submit"
    disabled={pending}
    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(234,88,12,0.8)] transition hover:bg-orange-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
  >
    {pending && (
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
    )}
    {pending ? pendingLabel : label}
  </button>
);

/** Check mark + progress bar shown briefly before redirecting. */
export const AuthSuccess = ({ title, text }: { title: string; text: string }) => (
  <div className="flex flex-col items-center py-6 text-center">
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 15 }}
      className="grid h-16 w-16 place-items-center rounded-full bg-orange-500 text-white shadow-[0_12px_30px_-10px_rgba(234,88,12,0.8)]"
    >
      <Check className="h-8 w-8" strokeWidth={3} />
    </motion.span>
    <p className="mt-5 text-lg font-semibold text-gray-900">{title}</p>
    <p className="mt-1 text-sm text-gray-500">{text}</p>
    <div className="mt-6 h-1 w-20 overflow-hidden rounded-full bg-gray-100">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: "100%" }}
        transition={{ duration: 1.5 }}
        className="h-full bg-orange-500"
      />
    </div>
  </div>
);
