"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Chip } from "@nextui-org/react";
import {
  BadgeCheck,
  CheckCircle2,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import type { IProduct } from "@/src/types";
import { useUser } from "@/src/context/user.provider";
import { useAddToCart, useGetMyCartProducts } from "@/src/hooks/cart";
import { calculateDiscount } from "@/src/utils/calculateDiscount";
import { useState } from "react";

type ProductInfoProps = {
  product: IProduct;
  onShowReviews?: () => void;
};

const ProductInfo = ({ product, onShowReviews }: ProductInfoProps) => {
  const { user, setCartOpen } = useUser();
  const router = useRouter();
  const { refetch: refetchCart } = useGetMyCartProducts();
  const { mutate: addToCart, isPending: isAddingToCart } = useAddToCart();

  const [quantity, setQuantity] = useState(1);
  const [isAddedToCart, setIsAddedToCart] = useState(false);

  const stock = product?.inventory ?? 0;
  const outOfStock = stock <= 0;
  const maxQty = Math.max(1, stock);

  const isOnSale = product?.isFlashSale && product?.discount_percentage > 0;
  const discountPercentage = isOnSale ? Math.round(product.discount_percentage) : 0;
  const discountedPrice = isOnSale
    ? calculateDiscount(product.price, product.discount_percentage)
    : product.price;

  const promptLogin = (text: string) =>
    Swal.fire({
      title: "Please login",
      text,
      icon: "warning",
      confirmButtonText: "Login",
      showCancelButton: true,
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) router.push("/login");
    });

  const handleAddToCart = (onAdded?: () => void) => {
    if (!user?.email) {
      promptLogin("Login to add product to cart!");
      return;
    }
    addToCart(
      { productId: product.id, quantity },
      {
        onSuccess(data) {
          if (data?.success) {
            refetchCart();
            setIsAddedToCart(true);
            setTimeout(() => setIsAddedToCart(false), 2000);
            if (onAdded) onAdded();
            else setCartOpen(true);
          } else {
            toast.error(data?.message);
          }
        },
        onError() {
          toast.error("Failed to add product to cart");
        },
      },
    );
  };

  const handleBuyNow = () => {
    if (!user?.email) {
      promptLogin("Login to proceed with purchase!");
      return;
    }
    handleAddToCart(() => router.push("/checkout"));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{product?.name}</h1>

        <div className="flex items-center gap-2 mb-4">
          {(() => {
            const reviews = product?.reviews ?? [];
            const count = reviews.length;
            const avg =
              count === 0
                ? 0
                : reviews.reduce((s, r) => s + r.rating, 0) / count;
            return (
              <button
                type="button"
                onClick={onShowReviews}
                className="group inline-flex items-center gap-2"
                aria-label={count ? `Rated ${avg.toFixed(1)} out of 5, read ${count} reviews` : "No reviews yet"}
              >
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= Math.round(avg)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                {count === 0 ? (
                  <span className="text-sm text-gray-500">No reviews yet</span>
                ) : (
                  <span className="text-sm text-gray-500">
                    <span className="font-semibold text-gray-900">{avg.toFixed(1)}</span>
                    <span className="ml-1 underline decoration-gray-300 underline-offset-2 group-hover:text-orange-600 group-hover:decoration-orange-300">
                      {count} review{count === 1 ? "" : "s"}
                    </span>
                  </span>
                )}
              </button>
            );
          })()}

          {product?.shop?.shopName && (
            <>
              <span className="text-gray-300">|</span>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  if (product?.shop?.id) router.push(`/shops/${product.shop.id}`);
                }}
                className="text-sm text-primary hover:underline"
              >
                by {product.shop.shopName}
              </button>
            </>
          )}
        </div>

        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-bold text-gray-900">
            ${discountedPrice.toFixed(2)}
          </span>
          {isOnSale && (
            <span className="text-xl text-gray-500 line-through">
              ${product?.price.toFixed(2)}
            </span>
          )}
          {isOnSale && (
            <Chip color="danger" size="sm" variant="flat">
              Save {discountPercentage}%
            </Chip>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-md w-fit">
        <Tag className="h-4 w-4 text-primary" />
        <span className="text-gray-800 font-medium">
          {product?.category?.name || "Uncategorized"}
        </span>
      </div>

      <p className="text-gray-700 leading-relaxed line-clamp-4">
        {product?.description || "No description available."}
      </p>

      <p
        className={`inline-flex items-center gap-2 text-sm font-medium ${
          outOfStock ? "text-rose-600" : stock <= 10 ? "text-amber-600" : "text-emerald-600"
        }`}
      >
        <span className="relative flex h-2.5 w-2.5">
          {!outOfStock && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-40" />
          )}
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-current" />
        </span>
        {outOfStock ? "Out of stock" : stock <= 10 ? `Only ${stock} left. Order soon` : "In stock, ready to ship"}
      </p>

      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <div className="flex items-center h-12 border border-gray-300 rounded-md">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="w-12 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 h-full flex items-center justify-center font-medium">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity(Math.min(maxQty, quantity + 1))}
            disabled={quantity >= maxQty || outOfStock}
            aria-label="Increase quantity"
            className="w-12 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 grid grid-cols-2 gap-3">
          <Button
            color="primary"
            className="h-12"
            startContent={
              isAddedToCart ? <CheckCircle2 size={18} /> : <ShoppingCart size={18} />
            }
            onClick={() => handleAddToCart()}
            isLoading={isAddingToCart}
            isDisabled={isAddingToCart || outOfStock}
          >
            {outOfStock ? "Sold out" : isAddedToCart ? "Added to Cart" : "Add to Cart"}
          </Button>

          <Button
            color="default"
            className="h-12"
            variant="flat"
            onClick={handleBuyNow}
            isDisabled={isAddingToCart || outOfStock}
          >
            Buy Now
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
        {[
          { icon: Truck, title: "Free Shipping", subtitle: "On orders over $50" },
          { icon: ShieldCheck, title: "Secure Payment", subtitle: "100% secure checkout" },
          { icon: RefreshCw, title: "Easy Returns", subtitle: "30 day return policy" },
        ].map((benefit) => (
          <div key={benefit.title} className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <benefit.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">{benefit.title}</p>
              <p className="text-xs text-gray-500">{benefit.subtitle}</p>
            </div>
          </div>
        ))}
      </div>

      {product?.shop && (
        <div className="mt-6 flex items-center gap-4 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-100">
          <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-gray-200">
            {product.shop.shopLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.shop.shopLogo}
                alt={product.shop.shopName || "Shop"}
                className="h-full w-full object-cover"
              />
            ) : (
              <Store className="h-6 w-6 text-orange-400" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500">Sold by</p>
            <h3 className="truncate font-semibold text-gray-900">{product.shop.shopName}</h3>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified seller
            </p>
          </div>
          <Link href={`/shops/${product.shopId}`}>
            <Button color="primary" variant="flat" size="sm" startContent={<Store size={16} />}>
              Visit store
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default ProductInfo;
