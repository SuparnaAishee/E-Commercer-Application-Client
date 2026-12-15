"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import moment from "moment";
import {
  Check,
  Copy,
  DollarSign,
  ExternalLink,
  Heart,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Store,
} from "lucide-react";
import CreateShop from "@/src/components/modal/vendor/CreateShop";
import UpdateShop from "@/src/components/modal/vendor/UpdateShop";
import { useGetMyShop } from "@/src/hooks/shop";
import { useVendorStats } from "@/src/hooks/stats";
import {
  Card,
  EmptyState,
  PageHeader,
  money,
  primaryBtn,
  secondaryBtn,
} from "@/src/components/shared/dashboard/DashboardUI";

const Stat = ({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) => {
  const body = (
    <>
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-orange-500 ring-1 ring-orange-100">
        {icon}
      </span>
      <div>
        <p className="text-xl font-semibold tabular-nums text-gray-900">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </>
  );
  return href ? (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-gray-100 transition hover:ring-orange-200"
    >
      {body}
    </Link>
  ) : (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-gray-100">{body}</div>
  );
};

const ManageShop = () => {
  const { data, isLoading } = useGetMyShop();
  const { data: stats } = useVendorStats();
  const shop = data?.data;
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setOrigin(window.location.origin), []);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-56 animate-pulse rounded-2xl bg-gray-100" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div>
        <PageHeader eyebrow="Storefront" title="My shop" />
        <Card>
          <EmptyState
            icon={<Store className="h-6 w-6" />}
            title="You don't have a shop yet"
            text="Create your shop to start listing products. It only takes a name, a logo and a short description."
            action={
              <CreateShop
                trigger={(open) => (
                  <button type="button" onClick={open} className={primaryBtn}>
                    <Plus className="h-4 w-4" />
                    Create my shop
                  </button>
                )}
              />
            }
          />
        </Card>
      </div>
    );
  }

  const shopUrl = `${origin}/shops/${shop.id}`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shopUrl);
      setCopied(true);
      toast.success("Shop link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the link and copy it manually.");
    }
  };
  const active = shop.status !== "BLOCKED";

  return (
    <div>
      <PageHeader
        eyebrow="Storefront"
        title="My shop"
        description="How customers see your shop, and the numbers behind it."
        actions={
          <>
            <Link href={`/shops/${shop.id}`} target="_blank" className={secondaryBtn}>
              <ExternalLink className="h-4 w-4" />
              View in store
            </Link>
            <UpdateShop
              shop={shop}
              trigger={(open) => (
                <button type="button" onClick={open} className={primaryBtn}>
                  <Pencil className="h-4 w-4" />
                  Edit shop
                </button>
              )}
            />
          </>
        }
      />

      {/* Shop profile */}
      <Card className="overflow-hidden">
        <div className="relative h-28 bg-gradient-to-br from-orange-100 via-amber-50 to-white md:h-32">
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage: "radial-gradient(rgba(251,146,60,0.45) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
            <span className="relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white shadow-lg ring-4 ring-white">
              {shop.shopLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shop.shopLogo} alt={shop.shopName} className="h-full w-full object-cover" />
              ) : (
                <Store className="h-8 w-8 text-orange-400" />
              )}
            </span>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold tracking-tight text-gray-900">{shop.shopName}</h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ${
                    active
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                      : "bg-rose-50 text-rose-700 ring-rose-200"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {active ? "Open" : "Blocked"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-gray-400">
                Selling since {moment(shop.createdAt).format("MMMM YYYY")}
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-600">
            {shop.shopDetails || (
              <span className="text-gray-400">
                No description yet. Use “Edit shop” to tell customers what you sell.
              </span>
            )}
          </p>
        </div>
      </Card>

      {/* Numbers */}
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          icon={<Package className="h-4 w-4" />}
          label="Products"
          value={String(stats?.kpis.productCount ?? "—")}
          href="/vendor/manage-product"
        />
        <Stat
          icon={<Heart className="h-4 w-4" />}
          label="Followers"
          value={String(stats?.kpis.followers ?? "—")}
        />
        <Stat
          icon={<ShoppingBag className="h-4 w-4" />}
          label="Orders"
          value={String(stats?.kpis.totalOrders ?? "—")}
          href="/vendor/order-history"
        />
        <Stat
          icon={<DollarSign className="h-4 w-4" />}
          label="Revenue"
          value={stats ? money(stats.kpis.totalRevenue, 0) : "—"}
          href="/vendor/dashboard"
        />
      </div>

      {/* Share link */}
      <Card className="mt-4 p-5">
        <p className="text-sm font-semibold text-gray-900">Share your shop</p>
        <p className="mt-0.5 text-xs text-gray-500">
          Send this link to customers so they land straight on your shop.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            readOnly
            value={shopUrl}
            onFocus={(e) => e.target.select()}
            aria-label="Shop link"
            className="min-w-0 flex-1 rounded-full bg-gray-50 px-4 py-2 text-sm text-gray-600 ring-1 ring-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <button type="button" onClick={copyLink} className={secondaryBtn}>
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      </Card>
    </div>
  );
};

export default ManageShop;
