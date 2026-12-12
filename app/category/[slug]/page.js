import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { categories } from "../../../data/categories";
import { listProducts, serializeProduct } from "../../models/Product";
import ProductGrid from "../../components/products/ProductGrid";

async function CategoryContent({ params }) {
  await connection();
  const { slug } = await params;
  const category = categories.find((item) => item.id === slug);

  if (!category) {
    notFound();
  }

  const categoryProducts = (await listProducts({ category: category.id })).map(
    (product) => serializeProduct(product),
  );

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 lg:px-12">
      <p className="text-sm uppercase tracking-[0.24em] text-espresso/60">
        {category.tagline}
      </p>
      <h1 className="mt-3 font-serif text-5xl">{category.name}</h1>
      <div className="mt-9">
        <ProductGrid products={categoryProducts} />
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