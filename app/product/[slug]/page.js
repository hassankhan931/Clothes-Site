import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  findProductByIdOrSlug,
  serializeProduct,
} from "../../models/Product";
import ProductDisplay from "../../components/products/ProductDisplay";

async function ProductContent({ params }) {
  await connection();
  const { slug } = await params;
  const productRecord = await findProductByIdOrSlug(slug);
  const product =
    productRecord?.status === "active" ? serializeProduct(productRecord) : null;

  if (!product) {
    notFound();
  }

  return <ProductDisplay product={product} />;
}

export default function ProductPage({ params }) {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:px-12">
          Loading product…
        </section>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}