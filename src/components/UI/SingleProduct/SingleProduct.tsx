"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { useQueryClient } from "@tanstack/react-query";
import type { IProduct } from "@/src/types";
import { useUser } from "@/src/context/user.provider";
import { useAddToWishlist } from "@/src/hooks/wishlist";
import ProductGallery from "./ProductGallery";
import ProductInfo from "./ProductInfo";
import ProductTabs, { type TabId } from "./ProductTabs";
import RelatedProducts from "./RelatedProducts";

type SingleProductProps = {
  product: IProduct;
};

const SingleProduct = ({ product }: SingleProductProps) => {
  const { user } = useUser();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: addToWishlist } = useAddToWishlist();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("description");

  const isOnSale = product?.isFlashSale && product?.discount_percentage > 0;
  const discountPercentage = isOnSale ? Math.round(product.discount_percentage) : 0;

  const showReviews = () => {
    setActiveTab("reviews");
    requestAnimationFrame(() =>
      document.getElementById("product-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };

  const handleToggleWishlist = () => {
    if (!user?.email) {
      Swal.fire({
        title: "Please login",
        text: "Login to add products to your wishlist!",
        icon: "warning",
        confirmButtonText: "Login",
        showCancelButton: true,
        cancelButtonText: "Cancel",
      }).then((result) => {
        if (result.isConfirmed) router.push(`/login?redirect=/products/${product.id}`);
      });
      return;
    }
    if (isWishlisted) {
      router.push("/account/wishlist");
      return;
    }
    addToWishlist(
      { productId: product.id },
      {
        onSuccess(data) {
          if (data?.success) {
            setIsWishlisted(true);
            queryClient.invalidateQueries({ queryKey: ["get-my-wishlist-product"] });
            toast.success(data?.message ?? "Added to wishlist");
          } else {
            toast.error(data?.message ?? "Could not add to wishlist");
          }
        },
        onError() {
          toast.error("Could not add to wishlist");
        },
      },
    );
  };

  return (
    <div className="container mx-auto px-4 py-6 md:px-8 md:py-10">
      <nav aria-label="Breadcrumb" className="mb-6 flex min-w-0 items-center text-sm text-gray-500 md:mb-8">
        <Link href="/" className="shrink-0 transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight className="mx-1.5 h-4 w-4 shrink-0" />
        <Link href="/products" className="shrink-0 transition-colors hover:text-primary">
          Products
        </Link>
        {product?.category?.name && (
          <>
            <ChevronRight className="mx-1.5 h-4 w-4 shrink-0" />
            <Link
              href={`/products?category=${encodeURIComponent(product.category.name)}`}
              className="shrink-0 transition-colors hover:text-primary"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="mx-1.5 hidden h-4 w-4 shrink-0 sm:block" />
        <span className="hidden truncate font-medium text-gray-700 sm:block">{product?.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery
          images={product?.images || []}
          productName={product?.name}
          isOnSale={isOnSale}
          discountPercentage={discountPercentage}
          isWishlisted={isWishlisted}
          onToggleWishlist={handleToggleWishlist}
        />
        <ProductInfo product={product} onShowReviews={showReviews} />
      </div>

      <ProductTabs product={product} activeTab={activeTab} onTabChange={setActiveTab} />
      <RelatedProducts product={product} />
    </div>
  );
};

export default SingleProduct;
