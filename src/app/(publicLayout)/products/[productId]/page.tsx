import nexiosInstance from "@/src/lib/NexiosInstance";
import type { IProduct, IResponse } from "@/src/types";
import type { NexiosResponse } from "nexios-http/types/interfaces";
import SingleProductComponent from "@/src/components/UI/SingleProduct/SingleProduct";
import { notFound } from "next/navigation";

export const dynamicParams = true;
export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return [];
}

export default async function ProductPage({
  params,
}: {
  params: { productId: string };
}) {
  try {
    const response: NexiosResponse<IResponse<IProduct>> =
      await nexiosInstance.get(`/products/${params.productId}`);

    const product = response?.data?.data;
    if (!product) return <ErrorState message="Product not found." />;

    return (
      <div className="pt-2">
        <SingleProductComponent product={product} />
      </div>
    );
  } catch {
    return <ErrorState message="Error loading product details." />;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { productId: string };
}) {
  try {
    const response: NexiosResponse<IResponse<IProduct>> =
      await nexiosInstance.get(`/products/${params.productId}`);
    const product = response?.data?.data;

    return {
      title: product ? `${product.name} | DokanXpress` : "Product Not Found",
      description: product
        ? product.description
        : "This product does not exist.",
    };
  } catch {
    return {
      title: "Product Not Found",
      description: "Error loading product details.",
    };
  }
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="pt-12 text-center">
      <h2 className="text-xl font-bold">Error</h2>
      <p>{message}</p>
    </div>
  );
}

