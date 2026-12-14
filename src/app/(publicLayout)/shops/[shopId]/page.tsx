// import ProductCart from "@/src/components/UI/ProductCart/ProductCart";
// import ShopCard from "@/src/components/UI/ShopCard/ShopCard";
// import nexiosInstance from "@/src/lib/NexiosInstance";
// import { IResponse, IShop } from "@/src/types";
// import { NexiosResponse } from "nexios-http/types/interfaces";

// const SingleShopPage = async ({ params }: { params: { shopId: string } }) => {
//   const { data }: NexiosResponse<IResponse<IShop>> = await nexiosInstance.get(
//     `/shops/single-shop/${params?.shopId}`
//   );

//   return (
//     <div className="container pt-12 pl-12 pr-12">
//       {data?.data && <ShopCard shop={data?.data} />}
//       {data?.data && (
//         <div className="pt-14 mb-20">
//           <div className="flex items-start justify-between mb-[30px]">
//             <h2 className="text-2xl font-bold text-secondary">
//               Products Of {data?.data?.shopName}
//             </h2>
//           </div>
//           {data?.data?.products && (
//             <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
//               {data?.data?.products?.map((product) => (
//                 <ProductCart key={product.id} product={product} />
//               ))}
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// };

// export default SingleShopPage;
import { Suspense } from "react";
import ProductCart from "@/src/components/UI/ProductCart/ProductCart";
import ShopCard from "@/src/components/UI/ShopCard/ShopCard";
import LinkPagination from "@/src/components/UI/Pagination/LinkPagination";
import nexiosInstance from "@/src/lib/NexiosInstance";
import { STUDIO_IMAGE_PREFIX } from "@/src/constants/collections";
import type { IResponse, IShop } from "@/src/types";
import type { NexiosResponse } from "nexios-http/types/interfaces";
import ShopLoading from "./loading";

export const dynamicParams = true;
export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return [];
}

const PAGE_SIZE = 12;

type PageProps = {
  params: { shopId: string };
  searchParams: { page?: string };
};

export default function ShopPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<ShopLoading />}>
      <SingleShopPage params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function SingleShopPage({ params, searchParams }: PageProps) {
  try {
    const { data }: NexiosResponse<IResponse<IShop>> = await nexiosInstance.get(
      `/shops/single-shop/${params.shopId}`,
    );
    const shop = data?.data;
    if (!shop) return <ErrorState message="Shop not found." />;

    // Same rule as the rest of the storefront: studio-photo products only.
    const products = (shop.products ?? []).filter((p) =>
      p.images?.[0]?.startsWith(STUDIO_IMAGE_PREFIX),
    );
    const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
    const requested = Number.parseInt(searchParams.page ?? "1", 10);
    const page = Math.min(
      Math.max(Number.isFinite(requested) ? requested : 1, 1),
      totalPages,
    );
    const pageItems = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const from = (page - 1) * PAGE_SIZE + 1;
    const to = from + pageItems.length - 1;

    return (
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-10">
        <ShopCard shop={shop} />

        {products.length > 0 ? (
          <section id="products" className="pt-12 mb-20 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-gray-900">
                Products of {shop.shopName}
              </h2>
              <p className="text-sm text-gray-500 tabular-nums">
                Showing {from}–{to} of {products.length}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
              {pageItems.map((product) => (
                <ProductCart key={product.id} product={product} />
              ))}
            </div>
            <div className="mt-10">
              <LinkPagination
                page={page}
                totalPages={totalPages}
                hrefFor={(p) =>
                  `/shops/${params.shopId}${p > 1 ? `?page=${p}` : ""}#products`
                }
              />
            </div>
          </section>
        ) : (
          <p className="py-16 text-center text-gray-500">
            No products available yet.
          </p>
        )}
      </div>
    );
  } catch (error) {
    console.error("Error fetching shop:", error);
    return <ErrorState message="Error loading shop details." />;
  }
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-16 text-center">
      <h2 className="text-xl font-bold">Error</h2>
      <p>{message}</p>
    </div>
  );
}
