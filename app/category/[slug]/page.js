import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { categories } from "../../../data/categories";
import { listProducts, serializeProduct } from "../../models/Product";
import ProductGrid from "../../components/products/ProductGrid";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = categories.find(
    (item) => item.id === slug || item.legacyIds?.includes(slug),
  );
  if (!category) return {};

  const canonicalPath =
    category.id === "stitched"
      ? "/category/stitched"
      : "/category/unstitched";
  const isStitched = category.id === "stitched";

  return {
    title: isStitched
      ? "Stitched Women's Suits"
      : "Unstitched Women's Suits",
    description: isStitched
      ? "Shop stitched women's suits and ready-to-wear fashion from K Collection in Pakistan."
      : "Explore unstitched women's suits and fabric collections from K Collection in Pakistan.",
    alternates: { canonical: canonicalPath },
    robots: { index: true, follow: true },
  };
}

async function CategoryContent({ params }) {
  await connection();
  const { slug } = await params;
  const category = categories.find(
    (item) => item.id === slug || item.legacyIds?.includes(slug),
  );

  if (!category) {
    notFound();
  }

  const categoryProducts = (
    await listProducts({
      category: category.productCategories || category.id,
    })
  ).map((product) => serializeProduct(product));

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 lg:px-12">
      <p className="text-sm uppercase tracking-[0.24em] text-espresso/60">
        {category.tagline}
      </p>
      <h1 className="mt-3 font-serif text-5xl">{category.name}</h1>
      <div className="mt-9">
        {categoryProducts.length ? (
          <ProductGrid products={categoryProducts} />
        ) : (
          <p className="py-12 text-center text-espresso/70">
            No {category.name} products are available yet.
          </p>
        )}
      </div>
    </section>
  );
}

export default function CategoryPage({ params }) {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 lg:px-12">
          Loading category…
        </section>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}