"use client";

import { useMemo, useState } from "react";
import ProductFilters from "../components/products/ProductFilters";
import ProductGrid from "../components/products/ProductGrid";

export default function ShopCatalog({ products: initialProducts, initialHasMore }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [products, setProducts] = useState(initialProducts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))].sort(),
    [products],
  );
  const visibleProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesQuery = product.name
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        const matchesCategory =
          category === "all" || product.category === category;
        return matchesQuery && matchesCategory;
      }),
    [products, query, category],
  );

  async function loadMore() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        limit: "100",
        skip: String(products.length),
      });
      const response = await fetch(`/api/products?${params}`, {
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to load more products.");
      }
      setProducts((current) => [...current, ...(data.products || [])]);
      setHasMore(Boolean(data.page?.hasMore));
    } catch (loadError) {
      setError(loadError.message || "Unable to load more products.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 lg:px-12">
      <p className="text-sm uppercase tracking-[0.24em] text-espresso/60">
        The collection
      </p>
      <h1 className="mt-3 font-serif text-5xl">Shop all</h1>
      <p className="mt-3 max-w-xl text-espresso/70">
        Browse the K.Collection range.
      </p>
      <div className="mt-9">
        <ProductFilters
          query={query}
          onQueryChange={setQuery}
          category={category}
          onCategoryChange={setCategory}
          categories={categories}
        />
        {visibleProducts.length ? (
          <ProductGrid products={visibleProducts} />
        ) : !hasMore ? (
          <p className="py-12 text-center text-espresso/70">
            No products match those filters.
          </p>
        ) : null}
        {error && (
          <p role="alert" className="mt-4 text-center text-sm text-red-800">
            {error}
          </p>
        )}
        {hasMore && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={loading}
              className="rounded-full border border-espresso/25 px-6 py-3 text-xs font-medium disabled:opacity-50"
            >
              {loading ? "Loading…" : "Load more"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
