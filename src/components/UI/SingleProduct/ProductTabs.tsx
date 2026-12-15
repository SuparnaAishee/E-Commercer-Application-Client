"use client";

import type { IProduct } from "@/src/types";
import DescriptionTab from "./tabs/DescriptionTab";
import DetailsTab from "./tabs/DetailsTab";
import ReviewsTab from "./tabs/ReviewsTab";

const TABS = [
  { id: "description", label: "Description" },
  { id: "details", label: "Details" },
  { id: "reviews", label: "Reviews" },
] as const;

export type TabId = (typeof TABS)[number]["id"];

type ProductTabsProps = {
  product: IProduct;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
};

const ProductTabs = ({ product, activeTab, onTabChange }: ProductTabsProps) => {
  const reviewCount = product?.reviews?.length ?? 0;

  return (
    <div id="product-tabs" className="mt-14 scroll-mt-[calc(var(--site-header-h,120px)+16px)]">
      <div className="border-b" role="tablist" aria-label="Product information">
        <div className="flex overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-6 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
                {tab.id === "reviews" && reviewCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                      active ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {reviewCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="py-8" role="tabpanel">
        {activeTab === "description" && <DescriptionTab description={product?.description} />}
        {activeTab === "details" && <DetailsTab product={product} />}
        {activeTab === "reviews" && <ReviewsTab product={product} />}
      </div>
    </div>
  );
};

export default ProductTabs;
