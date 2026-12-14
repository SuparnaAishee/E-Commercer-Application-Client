import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  page: number;
  totalPages: number;
  /** Builds the URL for a page number, e.g. (p) => `/shops/1?page=${p}#products`. */
  hrefFor: (page: number) => string;
};

// Page numbers with ellipses: 1 … 4 5 6 … 12
const pageList = (page: number, total: number): (number | "…")[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const sorted = Array.from(pages).filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
};

const base =
  "grid place-items-center h-10 min-w-10 px-3 rounded-full text-sm font-medium tabular-nums transition";

/** Link-based pagination: works in server components and keeps the page in the URL. */
const LinkPagination = ({ page, totalPages, hrefFor }: Props) => {
  if (totalPages <= 1) return null;
  const prev = page > 1 ? hrefFor(page - 1) : null;
  const next = page < totalPages ? hrefFor(page + 1) : null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5">
      {prev ? (
        <Link href={prev} aria-label="Previous page" className={`${base} ring-1 ring-gray-200 text-gray-700 hover:bg-orange-50 hover:ring-orange-200`}>
          <ChevronLeft size={16} />
        </Link>
      ) : (
        <span aria-hidden className={`${base} ring-1 ring-gray-100 text-gray-300`}>
          <ChevronLeft size={16} />
        </span>
      )}

      {pageList(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-gray-400">
            …
          </span>
        ) : p === page ? (
          <span
            key={p}
            aria-current="page"
            className={`${base} bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-[0_8px_20px_-8px_rgba(255,140,0,0.8)]`}
          >
            {p}
          </span>
        ) : (
          <Link key={p} href={hrefFor(p)} className={`${base} text-gray-700 hover:bg-orange-50`}>
            {p}
          </Link>
        ),
      )}

      {next ? (
        <Link href={next} aria-label="Next page" className={`${base} ring-1 ring-gray-200 text-gray-700 hover:bg-orange-50 hover:ring-orange-200`}>
          <ChevronRight size={16} />
        </Link>
      ) : (
        <span aria-hidden className={`${base} ring-1 ring-gray-100 text-gray-300`}>
          <ChevronRight size={16} />
        </span>
      )}
    </nav>
  );
};

export default LinkPagination;
