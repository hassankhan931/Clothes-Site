import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  findProductByIdOrSlug,
  serializeProduct,
} from "../../models/Product";
import ProductDisplay from "../../components/products/ProductDisplay";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const productRecord = await findProductByIdOrSlug(slug);
  const product =
    productRecord?.status === "active" ? serializeProduct(productRecord) : null;
  if (!product) return {};

  const title = product.name;
  const description =
    product.description ||
    `${product.name} from K.Collection - women's clothing available in Pakistan.`;
  const canonicalPath = `/product/${product.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      url: `https://clothes-site-red.vercel.app${canonicalPath}`,
      title,
      description,
      ...(product.image
        ? {
            images: [
              {
                url: product.image,
                alt: product.name,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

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

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const productRecord = await findProductByIdOrSlug(slug);
  const product =
    productRecord?.status === "active" ? serializeProduct(productRecord) : null;

  const jsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        ...(product.description ? { description: product.description } : {}),
        ...(product.image ? { image: product.images } : {}),
        url: `https://clothes-site-red.vercel.app/product/${product.slug}`,
        offers: {
          "@type": "Offer",
          priceCurrency: "PKR",
          price: Number(product.price),
          availability: product.inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          url: `https://clothes-site-red.vercel.app/product/${product.slug}`,
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <Suspense
        fallback={
          <section className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:px-12">
            Loading product…
          </section>
        }
      >
        <ProductContent params={params} />
      </Suspense>
    </>
  );
}