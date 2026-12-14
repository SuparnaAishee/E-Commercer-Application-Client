"use client";

import { useEffect, useState } from "react";
import { Check, Star } from "lucide-react";

export const PRICE_PRESETS = [
  { label: "Any price", range: null },
  { label: "Under $50", range: [0, 50] },
  { label: "$50 – $200", range: [50, 200] },
  { label: "$200 – $1,000", range: [200, 1000] },
  { label: "$1,000+", range: [1000, Infinity] },
] as const;

type Props = {
  /** [min, max]; max may be Infinity. null = any price. */
  priceRange: [number, number] | null;
  onPriceRangeChange: (range: [number, number] | null) => void;

  inStockOnly: boolean;
  onInStockChange: (v: boolean) => void;

  minRating: number;
  onMinRatingChange: (n: number) => void;
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="border-b border-gray-100 py-5 first:pt-0 last:border-0 last:pb-0">
    <h3 className="mb-3 text-sm font-semibold text-gray-900">{title}</h3>
    {children}
  </section>
);

const pill = (active: boolean) =>
  `rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition ${
    active
      ? "bg-orange-500 text-white ring-orange-500"
      : "bg-white text-gray-700 ring-gray-200 hover:ring-orange-300 hover:text-orange-600"
  }`;

const sameRange = (a: [number, number] | null, b: readonly number[] | null) =>
  a === b || (!!a && !!b && a[0] === b[0] && a[1] === b[1]);

export const FilterPanel = ({
  priceRange,
  onPriceRangeChange,
  inStockOnly,
  onInStockChange,
  minRating,
  onMinRatingChange,
}: Props) => {
  // Min / max boxes mirror the active range; applied on Enter or leaving the box.
  const [minText, setMinText] = useState("");
  const [maxText, setMaxText] = useState("");
  useEffect(() => {
    setMinText(priceRange && priceRange[0] > 0 ? String(priceRange[0]) : "");
    setMaxText(priceRange && priceRange[1] !== Infinity ? String(priceRange[1]) : "");
  }, [priceRange]);

  const applyTyped = () => {
    const lo = Math.max(0, Number(minText) || 0);
    const hiRaw = maxText.trim() === "" ? Infinity : Number(maxText);
    const hi = Number.isFinite(hiRaw) ? Math.max(lo, hiRaw) : Infinity;
    onPriceRangeChange(lo === 0 && hi === Infinity ? null : [lo, hi]);
  };

  return (
    <div>
      <Section title="Price">
        <div className="flex flex-wrap gap-2">
          {PRICE_PRESETS.map(({ label, range }) => {
            const active = sameRange(priceRange, range);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onPriceRangeChange(range ? [range[0], range[1]] : null)
                }
                className={pill(active)}
              >
                {label}
              </button>
            );
          })}
        </div>
        <form
          className="mt-4 flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            applyTyped();
          }}
        >
          {[
            ["Min", minText, setMinText, "0"],
            ["Max", maxText, setMaxText, "Any"],
          ].map(([label, value, set, placeholder]) => (
            <label key={label as string} className="relative flex-1">
              <span className="sr-only">{label as string} price</span>
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                $
              </span>
              <input
                inputMode="numeric"
                value={value as string}
                placeholder={`${label} ${placeholder}`}
                onChange={(e) =>
                  (set as (v: string) => void)(e.target.value.replace(/[^\d]/g, ""))
                }
                onBlur={applyTyped}
                className="w-full rounded-lg bg-white py-2 pl-6 pr-2 text-sm ring-1 ring-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </label>
          ))}
          <button type="submit" className="sr-only">
            Apply price
          </button>
        </form>
      </Section>

      <Section title="Availability">
        <button
          type="button"
          role="switch"
          aria-checked={inStockOnly}
          onClick={() => onInStockChange(!inStockOnly)}
          className="flex w-full items-center justify-between text-sm text-gray-700"
        >
          In stock only
          <span
            className={`relative h-6 w-11 rounded-full transition ${
              inStockOnly ? "bg-orange-500" : "bg-gray-200"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                inStockOnly ? "left-[22px]" : "left-0.5"
              }`}
            />
          </span>
        </button>
      </Section>

      <Section title="Customer rating">
        <div className="space-y-1">
          {[4, 3, 0].map((value) => {
            const active = minRating === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => onMinRatingChange(value)}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm transition ${
                  active ? "bg-orange-50 text-orange-700" : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {value > 0 ? (
                  <span className="flex items-center gap-2">
                    <span className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          className={i < value ? "fill-amber-400 text-amber-400" : "text-gray-300"}
                        />
                      ))}
                    </span>
                    <span className="text-xs">& up</span>
                  </span>
                ) : (
                  <span className="text-xs">Any rating</span>
                )}
                {active && <Check size={14} />}
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );
};

export default FilterPanel;
