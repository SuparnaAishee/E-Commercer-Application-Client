"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ImageOff, Loader2 } from "lucide-react";

export const money = (n: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(n || 0);

export const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
  CONFIRMED: "bg-blue-50 text-blue-700 ring-blue-200",
  SHIPPED: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  DELIVERED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  CANCELLED: "bg-gray-100 text-gray-600 ring-gray-200",
  RETURN_REQUESTED: "bg-rose-50 text-rose-700 ring-rose-200",
  RETURNED: "bg-rose-50 text-rose-700 ring-rose-200",
};

/** The one step a vendor can take next for an order in each status. */
export const NEXT_STATUS: Record<string, { label: string; to: string } | undefined> = {
  PENDING: { label: "Confirm", to: "CONFIRMED" },
  CONFIRMED: { label: "Mark shipped", to: "SHIPPED" },
  SHIPPED: { label: "Mark delivered", to: "DELIVERED" },
  RETURN_REQUESTED: { label: "Accept return", to: "RETURNED" },
};

export const prettyStatus = (s: string) =>
  s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, " ");

export const StatusBadge = ({ status }: { status: string }) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ${
      STATUS_STYLE[status] ?? "bg-gray-100 text-gray-600 ring-gray-200"
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
    {prettyStatus(status)}
  </span>
);

export const PageHeader = ({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) => (
  <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div>
      {eyebrow && (
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-600">
          {eyebrow}
        </p>
      )}
      <h1 className="text-2xl font-semibold tracking-tight text-gray-900 md:text-3xl">
        {title}
      </h1>
      {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const Card = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <section className={`rounded-2xl bg-white ring-1 ring-gray-100 ${className}`}>
    {children}
  </section>
);

export const EmptyState = ({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-col items-center px-6 py-14 text-center">
    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-orange-50 text-orange-500 ring-1 ring-orange-100">
      {icon}
    </span>
    <p className="mt-4 text-base font-semibold text-gray-900">{title}</p>
    <p className="mt-1 max-w-sm text-sm text-gray-500">{text}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(234,88,12,0.9)] transition hover:bg-orange-600 disabled:opacity-60";
export const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-700 ring-1 ring-gray-200 transition hover:text-orange-600 hover:ring-orange-300";
export const iconBtn =
  "grid h-8 w-8 place-items-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700";

/** Product image with a neutral fallback when the URL is missing or broken. */
export const Thumb = ({ src, alt, size = "h-12 w-12" }: { src?: string; alt: string; size?: string }) => {
  const [broken, setBroken] = useState(false);
  return (
    <span className={`relative grid ${size} shrink-0 place-items-center overflow-hidden rounded-xl bg-gray-50 ring-1 ring-gray-100`}>
      {src && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          onError={() => setBroken(true)}
          className="h-full w-full object-contain p-1 mix-blend-multiply"
        />
      ) : (
        <ImageOff className="h-4 w-4 text-gray-300" />
      )}
    </span>
  );
};

/** Small confirm dialog for destructive actions. */
export const ConfirmDialog = ({
  open,
  title,
  text,
  confirmLabel = "Delete",
  pending,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  text: ReactNode;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) => (
  <AnimatePresence>
    {open && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] grid place-items-center bg-gray-900/40 p-4 backdrop-blur-sm"
        onClick={onClose}
        role="presentation"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          onClick={(e) => e.stopPropagation()}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-rose-50 text-rose-500">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <h2 id="confirm-title" className="mt-4 text-lg font-semibold text-gray-900">
            {title}
          </h2>
          <div className="mt-1 text-sm text-gray-500">{text}</div>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={onClose} className={secondaryBtn}>
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={pending}
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

/** Segmented tabs with counts. */
export const Tabs = <T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { key: T; label: string; count?: number }[];
  value: T;
  onChange: (key: T) => void;
}) => (
  <div className="flex gap-1 overflow-x-auto rounded-xl bg-gray-100 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    {tabs.map((t) => {
      const active = t.key === value;
      return (
        <button
          key={t.key}
          type="button"
          onClick={() => onChange(t.key)}
          aria-pressed={active}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            active ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
          }`}
        >
          {t.label}
          {t.count !== undefined && (
            <span
              className={`rounded-full px-1.5 text-[11px] tabular-nums ${
                active ? "bg-orange-100 text-orange-700" : "bg-gray-200/70 text-gray-500"
              }`}
            >
              {t.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
