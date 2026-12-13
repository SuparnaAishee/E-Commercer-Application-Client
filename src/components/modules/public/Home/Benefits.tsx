"use client";

import { Truck, Headphones, RefreshCw, ShieldCheck, Sparkle } from "lucide-react";

const BENEFITS = [
  { title: "Free shipping", subtitle: "on orders over $50", Icon: Truck },
  { title: "24/7 support", subtitle: "real people, anytime", Icon: Headphones },
  { title: "30-day returns", subtitle: "no questions asked", Icon: RefreshCw },
  { title: "Secure payments", subtitle: "100% protected checkout", Icon: ShieldCheck },
] as const;

// A slim, endlessly scrolling ticker instead of a second banner.
const Benefits = () => {
  // Repeat enough to overfill wide screens; rendered twice for a seamless loop.
  const run = [...BENEFITS, ...BENEFITS];

  return (
    <section
      aria-label="Shopping benefits"
      className="group relative overflow-hidden border-y border-orange-100 bg-gray-950 py-4"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-gray-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-gray-950 to-transparent" />

      {/* Screen readers get the list once; the ticker is decorative. */}
      <ul className="sr-only">
        {BENEFITS.map((b) => (
          <li key={b.title}>
            {b.title} {b.subtitle}
          </li>
        ))}
      </ul>

      <div
        aria-hidden
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none"
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {run.map((b, i) => (
              <div key={`${copy}-${i}`} className="flex items-center">
                <div className="flex items-center gap-3 px-8">
                  <span className="grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-[0_6px_16px_-6px_rgba(255,140,0,0.8)]">
                    <b.Icon size={16} strokeWidth={2.25} />
                  </span>
                  <span className="whitespace-nowrap text-sm font-semibold text-white">
                    {b.title}
                  </span>
                  <span className="whitespace-nowrap text-sm text-gray-400">
                    {b.subtitle}
                  </span>
                </div>
                <Sparkle size={14} className="shrink-0 text-orange-400/70 fill-orange-400/70" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Benefits;
