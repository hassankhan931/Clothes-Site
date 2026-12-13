"use client";

import Link from "../lib/next-link";
import ProductGrid from "../components/products/ProductGrid";
import { useWishlist } from "../../context/WishlistContext";

export default function WishlistPage() {
  const {
    items,
    loading,
    loadError,
    error,
    authError,
    authStatus,
    authenticated,
    retry,
  } = useWishlist();

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 lg:px-12">
      <h1 className="font-serif text-5xl">Your wishlist</h1>
      <p className="mt-2 text-sm text-espresso/60">
        Your saved pieces, ready whenever you are.
      </p>
      {error && (
        <p role="alert" className="mt-5 text-sm text-red-800">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="mt-8 py-8 text-center text-espresso/70">
          Loading your wishlist…
        </p>
      ) : authStatus === "error" ? (
        <p role="alert" className="mt-8 text-center text-red-800">
          {authError || "Unable to verify your sign-in status."}
        </p>
      ) : !authenticated ? (
        <div className="mt-8 border border-espresso/15 p-8 text-center">
          <p>Sign in to view your account wishlist.</p>
          <Link
            href="/login?next=%2Fwishlist"
            className="mt-5 inline-block underline"
          >
            Sign in
          </Link>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="mt-8 border border-espresso/15 p-8 text-center"
        >
          <p>{loadError}</p>
          <button type="button" onClick={retry} className="mt-5 underline">
            Try again
          </button>
        </div>
      ) : items.length ? (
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