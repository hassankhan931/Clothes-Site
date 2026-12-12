"use client";

import Link from "../lib/next-link";
import ProductGrid from "../components/products/ProductGrid";
import { useWishlist } from "../../context/WishlistContext";

export default function WishlistPage() {
  const { items } = useWishlist();

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 lg:px-12">
      <h1 className="font-serif text-5xl">Your wishlist</h1>
      <p className="mt-2 text-sm text-espresso/60">
        Saved items only stay here until you refresh the page.
      </p>
      {items.length ? (
        <div className="mt-8">
          <ProductGrid products={items} />
        </div>
      ) : (
        <div className="mt-8 border border-espresso/15 p-8 text-center">
          <p>Your wishlist is empty.</p>
          <Link href="/shop" className="mt-5 inline-block underline">
            Find something you love
          </Link>
        </div>
      )}
    </section>
  );
}