"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import Link from "next/link";
import moment from "moment";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock,
  DollarSign,
  FolderTree,
  LineChart,
  Package,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Users,
} from "lucide-react";
import { useAdminStats } from "@/src/hooks/stats";
import { useUser } from "@/src/context/user.provider";
import { Skeleton, StatsRowSkeleton } from "@/src/components/UI/Skeleton";
import {
  StatusBadge,
  Thumb,
  prettyStatus,
} from "@/src/components/shared/dashboard/DashboardUI";

/* ---------- helpers ---------- */

const STATUS_HEX: Record<string, string> = {
  PENDING: "#f59e0b",
  CONFIRMED: "#3b82f6",
  SHIPPED: "#6366f1",
  DELIVERED: "#10b981",
  COMPLETED: "#059669",
  CANCELLED: "#9ca3af",
  RETURN_REQUESTED: "#f43f5e",
  RETURNED: "#be123c",
};
const STATUS_ORDER = Object.keys(STATUS_HEX);

const compact = (n: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n || 0);

const money = (n: number, digits = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(n || 0);

const moneyCompact = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n || 0);

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const card = "rounded-2xl bg-white ring-1 ring-gray-100";

/* ---------- small pieces ---------- */

const Trend = ({ value }: { value: number }) => {
  const up = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
      }`}
    >
      {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
      {Math.abs(value).toFixed(1)}%
    </span>
  );
};

const Sparkline = ({ data, color }: { data: { v: number }[]; color: string }) => (
  <div className="h-10 w-24">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
        <defs>
          <linearGradient id={`sp-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.75}
          fill={`url(#sp-${color})`}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

const Kpi = ({
  label,
  value,
  delta,
  hint,
  icon,
  tone,
  spark,
  href,
}: {
  label: string;
  value: string;
  delta?: number;
  hint: string;
  icon: React.ReactNode;
  tone: "orange" | "blue" | "emerald" | "violet";
  spark?: { v: number }[];
  href: string;
}) => {
  const t = {
    orange: ["bg-orange-50 text-orange-500 ring-orange-100", "#f97316"],
    blue: ["bg-blue-50 text-blue-500 ring-blue-100", "#3b82f6"],
    emerald: ["bg-emerald-50 text-emerald-500 ring-emerald-100", "#10b981"],
    violet: ["bg-violet-50 text-violet-500 ring-violet-100", "#8b5cf6"],
  }[tone];
  return (
    <Link
      href={href}
      className={`${card} group block p-5 transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-25px_rgba(0,0,0,0.25)]`}
    >
      <div className="flex items-start justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ring-1 ${t[0]}`}>{icon}</span>
        {spark && spark.some((d) => d.v > 0) ? (
          <Sparkline data={spark} color={t[1]} />
        ) : (
          delta !== undefined && <Trend value={delta} />
        )}
      </div>
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400">{label}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <p className="text-2xl font-semibold tabular-nums text-gray-900 md:text-[28px]">{value}</p>
        {spark && spark.some((d) => d.v > 0) && delta !== undefined && <Trend value={delta} />}
      </div>
      <p className="mt-1 flex items-center justify-between text-xs text-gray-500">
        {hint}
        <ArrowRight size={13} className="text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-orange-500" />
      </p>
    </Link>
  );
};

const SectionTitle = ({
  title,
  sub,
  link,
}: {
  title: string;
  sub?: string;
  link?: { href: string; label: string };
}) => (
  <header className="mb-4 flex items-start justify-between gap-3">
    <div>
      <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
    </div>
    {link && (
      <Link
        href={link.href}
        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700"
      >
        {link.label}
        <ArrowRight size={12} />
      </Link>
    )}
  </header>
);

const Empty = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="flex flex-col items-center justify-center py-10 text-center">
    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gray-50 text-gray-300 ring-1 ring-gray-100">
      {icon}
    </span>
    <p className="mt-3 text-sm text-gray-500">{text}</p>
  </div>
);

/* ---------- page ---------- */

export default function AdminDashboard() {
  const { data, isLoading } = useAdminStats();
  const { user } = useUser();
  const [range, setRange] = useState<6 | 12>(12);

  const derived = useMemo(() => {
    if (!data) return null;
    const { statusBreakdown, monthlyRevenue, revenueByCategory, topShops } = data;
    const statuses = STATUS_ORDER.map((s) => [s, statusBreakdown[s] ?? 0] as const).filter(([, v]) => v > 0);
    const totalStatuses = statuses.reduce((s, [, v]) => s + v, 0);
    const catTotal = revenueByCategory.reduce((s, c) => s + c.value, 0);
    const cats = [...revenueByCategory].sort((a, b) => b.value - a.value);
    const topCats = cats.slice(0, 6);
    const other = cats.slice(6).reduce((s, c) => s + c.value, 0);
    if (other > 0) topCats.push({ name: "Other", value: other });
    const maxShopOrders = Math.max(1, ...topShops.map((s) => s.orders));
    return {
      statuses,
      totalStatuses,
      catTotal,
      topCats,
      maxShopOrders,
      spark: monthlyRevenue.map((m) => ({ v: m.revenue })),
    };
  }, [data]);

  if (isLoading || !data || !derived) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44 w-full" rounded="2xl" />
        <StatsRowSkeleton count={4} />
        <Skeleton className="h-80 w-full" rounded="2xl" />
      </div>
    );
  }

  const { kpis, statusBreakdown, monthlyRevenue, topShops, recentOrders, unreadNotifications } = data;
  const { statuses, totalStatuses, catTotal, topCats, maxShopOrders, spark } = derived;

  const chartData = monthlyRevenue.slice(-range);
  const periodTotal = chartData.reduce((s, m) => s + m.revenue, 0);
  const best = chartData.reduce((b, m) => (m.revenue > b.revenue ? m : b), chartData[0] ?? { month: "—", revenue: 0 });
  const hasRevenue = periodTotal > 0;

  const pending = statusBreakdown.PENDING ?? 0;
  const returns = statusBreakdown.RETURN_REQUESTED ?? 0;
  const inTransit = (statusBreakdown.CONFIRMED ?? 0) + (statusBreakdown.SHIPPED ?? 0);
  const attention = [
    {
      label: "Pending orders",
      value: pending,
      text: "waiting for the vendor to confirm",
      icon: <Clock size={16} />,
      tone: "bg-amber-50 text-amber-600 ring-amber-100",
      href: "/admin/manage-order",
    },
    {
      label: "Return requests",
      value: returns,
      text: "customers asked to send items back",
      icon: <RotateCcw size={16} />,
      tone: "bg-rose-50 text-rose-600 ring-rose-100",
      href: "/admin/manage-order",
    },
    {
      label: "In transit",
      value: inTransit,
      text: "confirmed or shipped, not delivered",
      icon: <ShoppingBag size={16} />,
      tone: "bg-blue-50 text-blue-600 ring-blue-100",
      href: "/admin/manage-order",
    },
    {
      label: "Notifications",
      value: unreadNotifications ?? 0,
      text: "unread alerts",
      icon: <Bell size={16} />,
      tone: "bg-violet-50 text-violet-600 ring-violet-100",
      href: "/admin/manage-order",
    },
  ];
  const needsAction = pending + returns;

  const shortcuts = [
    { label: "Orders", href: "/admin/manage-order", icon: <ShoppingBag size={15} /> },
    { label: "Shops", href: "/admin/manage-shop", icon: <Store size={15} /> },
    { label: "Users", href: "/admin/manage-user", icon: <Users size={15} /> },
    { label: "Categories", href: "/admin/manage-category", icon: <FolderTree size={15} /> },
    { label: "Coupons", href: "/admin/manage-coupon", icon: <Tag size={15} /> },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Hero */}
      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-gray-900 to-orange-900 p-6 text-white md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-orange-500/30 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(white 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-300">
              <ShieldCheck size={12} />
              Admin · {moment().format("dddd, D MMMM")}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              {greeting()}, {user?.name?.split(" ")[0] || "Admin"}
              <span className="text-orange-400">.</span>
            </h1>
            <p className="mt-2 max-w-lg text-sm text-white/70">
              {needsAction > 0 ? (
                <>
                  <span className="font-semibold text-white">{needsAction} orders</span> need attention today.
                  Here&apos;s everything happening across DokanXpress.
                </>
              ) : (
                <>All caught up. Here&apos;s everything happening across DokanXpress.</>
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {shortcuts.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white ring-1 ring-white/15 transition hover:bg-white/20"
                >
                  {s.icon}
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3 divide-x divide-white/10 rounded-2xl bg-white/[0.06] ring-1 ring-white/10 backdrop-blur-sm">
            {[
              { k: "Revenue", v: moneyCompact(kpis.totalRevenue) },
              { k: "Orders", v: compact(kpis.totalOrders) },
              { k: "Customers", v: compact(kpis.totalCustomers) },
            ].map((x) => (
              <div key={x.k} className="px-5 py-3 text-center">
                <p className="text-lg font-semibold tabular-nums">{x.v}</p>
                <p className="text-[11px] uppercase tracking-wider text-white/50">{x.k}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Total revenue"
          value={money(kpis.totalRevenue)}
          delta={kpis.revenueGrowthPct}
          hint="paid orders · vs last week"
          icon={<DollarSign size={18} />}
          tone="orange"
          spark={spark}
          href="/admin/manage-order"
        />
        <Kpi
          label="Orders"
          value={compact(kpis.totalOrders)}
          delta={kpis.ordersGrowthPct}
          hint="all time · vs last week"
          icon={<ShoppingBag size={18} />}
          tone="blue"
          href="/admin/manage-order"
        />
        <Kpi
          label="Customers"
          value={compact(kpis.totalCustomers)}
          delta={kpis.customersGrowthPct}
          hint="registered shoppers"
          icon={<Users size={18} />}
          tone="emerald"
          href="/admin/manage-user"
        />
        <Kpi
          label="Products"
          value={compact(kpis.totalProducts)}
          hint={`+${kpis.productsAddedThisWeek} this week`}
          icon={<Package size={18} />}
          tone="violet"
          href="/admin/manage-product"
        />
      </div>

      {/* Needs attention */}
      <section className={`${card} p-5 md:p-6`}>
        <SectionTitle
          title="Needs attention"
          sub="Things worth a look right now"
          link={{ href: "/admin/manage-order", label: "Open orders" }}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {attention.map((a) => (
            <Link
              key={a.label}
              href={a.href}
              className="group flex items-center gap-3 rounded-xl bg-gray-50/70 p-3.5 ring-1 ring-gray-100 transition hover:bg-white hover:ring-orange-200"
            >
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ${a.tone}`}>{a.icon}</span>
              <div className="min-w-0">
                <p className="flex items-baseline gap-1.5">
                  <span className="text-xl font-semibold tabular-nums text-gray-900">{a.value}</span>
                  <span className="truncate text-sm font-medium text-gray-700">{a.label}</span>
                </p>
                <p className="truncate text-xs text-gray-500">{a.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Revenue + status */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section className={`${card} p-5 md:p-6 xl:col-span-2`}>
          <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Revenue</h2>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-2xl font-semibold tabular-nums text-gray-900">{money(periodTotal)}</span>
                <span className="text-xs text-gray-500">
                  last {range} months
                  {hasRevenue && (
                    <>
                      {" "}
                      · best month <span className="font-medium text-gray-700">{best.month}</span> ({money(best.revenue)})
                    </>
                  )}
                </span>
              </p>
            </div>
            <div className="flex rounded-lg bg-gray-100 p-0.5 text-xs font-medium">
              {([6, 12] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  aria-pressed={range === r}
                  className={`rounded-md px-3 py-1.5 transition ${
                    range === r ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {r}M
                </button>
              ))}
            </div>
          </header>
          {hasRevenue ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ left: -8, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="adm-rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f97316" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="month" tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => moneyCompact(Number(v))}
                    width={64}
                  />
                  <RTooltip
                    formatter={(v: number) => [money(v, 2), "Revenue"]}
                    cursor={{ stroke: "#fdba74", strokeDasharray: "4 4" }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #f3f4f6",
                      boxShadow: "0 12px 30px -12px rgba(0,0,0,0.2)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#f97316"
                    strokeWidth={2.5}
                    fill="url(#adm-rev)"
                    activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl bg-gradient-to-b from-orange-50/60 to-white text-center ring-1 ring-orange-100/60">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-orange-500 shadow-sm ring-1 ring-orange-100">
                <LineChart size={20} />
              </span>
              <p className="mt-3 text-sm font-semibold text-gray-900">No paid orders in this period</p>
              <p className="mt-1 text-xs text-gray-500">The chart fills in as customers pay for orders.</p>
            </div>
          )}
        </section>

        <section className={`${card} p-5 md:p-6`}>
          <SectionTitle title="Order pipeline" sub={`${totalStatuses} orders by status`} />
          {statuses.length === 0 ? (
            <Empty icon={<ShoppingBag size={18} />} text="No orders yet." />
          ) : (
            <>
              <div className="flex h-3 overflow-hidden rounded-full bg-gray-100">
                {statuses.map(([s, v]) => (
                  <div
                    key={s}
                    title={`${prettyStatus(s)}: ${v}`}
                    style={{ width: `${(v / totalStatuses) * 100}%`, background: STATUS_HEX[s] }}
                  />
                ))}
              </div>
              <ul className="mt-5 space-y-2.5">
                {statuses.map(([s, v]) => (
                  <li key={s} className="flex items-center gap-2.5 text-sm">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: STATUS_HEX[s] }} />
                    <span className="flex-1 text-gray-600">{prettyStatus(s)}</span>
                    <span className="font-semibold tabular-nums text-gray-900">{v}</span>
                    <span className="w-10 text-right text-xs tabular-nums text-gray-400">
                      {((v / totalStatuses) * 100).toFixed(0)}%
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      {/* Categories + shops */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className={`${card} p-5 md:p-6`}>
          <SectionTitle
            title="Revenue by category"
            sub="Last 12 months"
            link={{ href: "/admin/manage-category", label: "Categories" }}
          />
          {topCats.length === 0 ? (
            <Empty icon={<FolderTree size={18} />} text="No category sales yet." />
          ) : (
            <ul className="space-y-3.5">
              {topCats.map((c, i) => {
                const pct = catTotal ? (c.value / catTotal) * 100 : 0;
                return (
                  <li key={c.name}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="w-4 text-xs tabular-nums text-gray-400">{i + 1}</span>
                        <span className="truncate font-medium text-gray-800">{c.name}</span>
                      </span>
                      <span className="shrink-0 tabular-nums text-gray-900">
                        {money(c.value)}
                        <span className="ml-2 text-xs text-gray-400">{pct.toFixed(0)}%</span>
                      </span>
                    </div>
                    <div className="ml-6 h-2 overflow-hidden rounded-full bg-gray-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: i * 0.05 }}
                        className={`h-full rounded-full ${c.name === "Other" ? "bg-gray-300" : "bg-gradient-to-r from-orange-400 to-orange-500"}`}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={`${card} p-5 md:p-6`}>
          <SectionTitle
            title="Top shops"
            sub="Ranked by order volume"
            link={{ href: "/admin/manage-shop", label: "All shops" }}
          />
          {topShops.length === 0 ? (
            <Empty icon={<Store size={18} />} text="No shop activity yet." />
          ) : (
            <ul className="space-y-1">
              {topShops.map((s, i) => (
                <li
                  key={s.id}
                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-gray-50"
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold ${
                      i === 0
                        ? "bg-amber-100 text-amber-700"
                        : i === 1
                          ? "bg-gray-200 text-gray-700"
                          : i === 2
                            ? "bg-orange-100 text-orange-700"
                            : "bg-gray-50 text-gray-400"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/shops/${s.id}`}
                      className="block truncate text-sm font-medium text-gray-900 hover:text-orange-600"
                    >
                      {s.shopName}
                    </Link>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-orange-400"
                        style={{ width: `${(s.orders / maxShopOrders) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="hidden w-36 shrink-0 grid-cols-3 text-right text-xs sm:grid">
                    <span>
                      <span className="block font-semibold tabular-nums text-gray-900">{s.orders}</span>
                      <span className="text-gray-400">orders</span>
                    </span>
                    <span>
                      <span className="block font-semibold tabular-nums text-gray-900">{s.products}</span>
                      <span className="text-gray-400">items</span>
                    </span>
                    <span>
                      <span className="block font-semibold tabular-nums text-gray-900">{compact(s.followers)}</span>
                      <span className="text-gray-400">fans</span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent orders */}
      <section className={`${card} overflow-hidden`}>
        <div className="p-5 pb-0 md:p-6 md:pb-0">
          <SectionTitle
            title="Recent orders"
            sub="Latest activity across all shops"
            link={{ href: "/admin/manage-order", label: "All orders" }}
          />
        </div>
        {recentOrders.length === 0 ? (
          <Empty icon={<CheckCircle2 size={18} />} text="No orders yet." />
        ) : (
          <>
            <div className="hidden grid-cols-[minmax(0,1fr)_180px_110px_140px_90px] gap-4 border-y border-gray-100 bg-gray-50/60 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 md:grid">
              <span>Product</span>
              <span>Customer</span>
              <span>Amount</span>
              <span>Status</span>
              <span className="text-right">When</span>
            </div>
            <ul className="divide-y divide-gray-100">
              {recentOrders.map((o: any) => (
                <li
                  key={o.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3 transition hover:bg-orange-50/30 md:grid-cols-[minmax(0,1fr)_180px_110px_140px_90px] md:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Thumb src={o.product?.images?.[0]} alt={o.product?.name ?? "Product"} size="h-10 w-10" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">{o.product?.name ?? "Product"}</p>
                      <p className="truncate text-xs text-gray-400">
                        {o.shop?.shopName ?? "Shop"} · qty {o.quantity ?? 1}
                      </p>
                    </div>
                  </div>
                  <p className="hidden truncate text-sm text-gray-700 md:block">
                    {o.user?.name ?? o.user?.email ?? o.shippingName ?? "Customer"}
                  </p>
                  <p className="text-right text-sm font-semibold tabular-nums text-gray-900 md:text-left">
                    {money((o.product?.price ?? 0) * (o.quantity ?? 1), 2)}
                  </p>
                  <div>
                    <StatusBadge status={o.status} />
                  </div>
                  <p className="text-right text-xs text-gray-400">{o.createdAt ? moment(o.createdAt).fromNow() : ""}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </motion.div>
  );
}
