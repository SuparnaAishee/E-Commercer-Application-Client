"use client";

import { motion } from "framer-motion";
import { Truck, Headphones, RefreshCw, ShieldCheck } from "lucide-react";

const BENEFITS = [
  {
    title: "Free Shipping",
    subtitle: "On all orders over $50",
    Icon: Truck,
  },
  {
    title: "24/7 Support",
    subtitle: "Reach us anytime",
    Icon: Headphones,
  },
  {
    title: "30-Day Returns",
    subtitle: "Hassle-free guarantee",
    Icon: RefreshCw,
  },
  {
    title: "Secure Payments",
    subtitle: "100% protected checkout",
    Icon: ShieldCheck,
  },
] as const;

const Benefits = () => {
  return (
    <section className="pt-5 pb-12 md:pb-16 px-4 md:px-6 lg:px-8">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true }}
          className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-3xl bg-white ring-1 ring-orange-100/80 shadow-[0_24px_48px_-32px_rgba(255,140,0,0.35)]"
        >
          {BENEFITS.map((benefit, i) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.07 }}
              viewport={{ once: true }}
              className={`group relative flex items-center gap-4 px-5 py-5 md:px-6 md:py-6 transition-colors duration-300 hover:bg-gradient-to-br hover:from-orange-50 hover:to-amber-50/40 ${
                i < 2 ? "border-b border-orange-100/70 lg:border-b-0" : ""
              } ${i % 2 === 0 ? "border-r border-orange-100/70" : ""} ${
                i === 1 ? "lg:border-r lg:border-orange-100/70" : ""
              }`}
            >
              {/* Accent bar that grows in on hover */}
              <span className="absolute left-0 top-1/2 h-0 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-orange-500 to-amber-400 transition-all duration-300 group-hover:h-10" />

              <div className="relative flex-shrink-0">
                <div className="absolute inset-0 rounded-2xl bg-orange-400/40 blur-md opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="relative grid place-items-center h-12 w-12 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-100 text-orange-600 ring-1 ring-orange-200/70 transition-all duration-300 group-hover:from-orange-500 group-hover:to-amber-400 group-hover:text-white group-hover:ring-transparent group-hover:-translate-y-0.5">
                  <benefit.Icon size={20} strokeWidth={2} />
                </div>
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-900 text-sm md:text-[15px] tracking-tight">
                  {benefit.title}
                </h3>
                <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
                  {benefit.subtitle}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Benefits;
