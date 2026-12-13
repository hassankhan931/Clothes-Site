"use client";

import Image from "next/image";
import Link from "../lib/next-link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ShieldCheck,
  Truck,
  PackageCheck,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { formatPrice } from "../../lib/utils";

export default function CartPage() {
  const {
    items,
    subtotal,
    removeFromCart,
    setQuantity,
    loading,
    loadError,
    error,
    authError,
    authStatus,
    authenticated,
    retry,
  } = useCart();

  const reduceMotion = useReducedMotion();

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : 20,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.55,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const updateQuantity = (product, quantity) => {
    const nextQuantity = Math.max(1, Number(quantity) || 1);
    setQuantity(product.id, nextQuantity);
  };

  return (
    <main className="min-h-screen bg-[#FCFAF6] text-[#49372D]">
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-10 lg:pt-20">
        {/* Page heading */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="mb-10 border-b border-[#B98E86]/25 pb-7 sm:mb-12 sm:pb-9"
        >
          <motion.div variants={itemVariants}>
            <Link
              href="/shop"
              className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B98E86] transition-colors hover:text-[#49372D]"
            >
              <ArrowLeft
                size={15}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
              Continue shopping
            </Link>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#B98E86]">
                K.Collection · Your selection
              </p>

              <h1 className="font-serif text-5xl leading-none tracking-tight sm:text-6xl lg:text-7xl">
                Your bag<span className="text-[#B98E86]">.</span>
              </h1>
            </div>

            <p className="text-xs tracking-wide text-[#49372D]/60">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </motion.div>
        </motion.div>

        {/* Empty cart */}
        {error && (
          <p role="alert" className="mb-5 text-sm text-red-800">
            {error}
          </p>
        )}

        {loadError && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm text-red-800"
          >
            <span>{loadError}</span>
            <button type="button" onClick={retry} className="underline">
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <p role="status" className="py-12 text-center text-[#49372D]/70">
            Loading your bag…
          </p>
        ) : authStatus === "error" ? (
          <p role="alert" className="py-12 text-center text-red-800">
            {authError || "Unable to verify your sign-in status."}
          </p>
        ) : !authenticated ? (
          <div className="py-12 text-center">
            <p>Sign in to view your account bag.</p>
            <Link
              href="/login?next=%2Fcart"
              className="mt-4 inline-block underline"
            >
              Sign in
            </Link>
          </div>
        ) : loadError ? null : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto flex max-w-xl flex-col items-center px-5 py-16 text-center sm:py-24"
          >
            <div className="grid h-20 w-20 place-items-center rounded-full bg-[#E8D5D0]/60">
              <ShoppingBag
                size={30}
                strokeWidth={1.2}
                className="text-[#49372D]"
              />
            </div>

            <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#B98E86]">
              Nothing here just yet
            </p>

            <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
              Your bag is waiting.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-7 text-[#49372D]/65">
              Discover pieces that feel like you and find something special for
              your wardrobe.
            </p>

            <Link
              href="/shop"
              className="group mt-8 inline-flex min-h-12 items-center gap-4 bg-[#49372D] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#FCFAF6] transition-all duration-300 hover:bg-[#B98E86]"
            >
              Explore collection
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </motion.div>
        ) : (
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
            {/* Cart items */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="min-w-0"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-serif text-2xl sm:text-3xl">
                  Shopping bag
                </h2>

                <span className="text-[10px] uppercase tracking-[0.16em] text-[#49372D]/50">
                  Your items
                </span>
              </div>

              <div className="border-t border-[#B98E86]/30">
                {items.map(({ product, quantity }) => {
                  const image =
                    product.image ||
                    product.imageUrl ||
                    product.images?.[0] ||
                    product.thumbnail;

                  const validImage =
                    typeof image === "string" && image.length > 0;

                  const color =
                    typeof product.selectedColor === "string"
                      ? product.selectedColor
                      : product.selectedColor?.name;

                  return (
                    <motion.article
                      key={`${product.id}-${product.selectedSize || ""}-${color || ""}`}
                      variants={itemVariants}
                      layout={!reduceMotion}
                      className="flex gap-4 border-b border-[#B98E86]/25 py-6 sm:gap-6 sm:py-8"
                    >
                      {/* Product image */}
                      <Link
                        href={`/product/${product.slug || product.id}`}
                        className="relative aspect-[3/4] w-[105px] shrink-0 overflow-hidden bg-[#E8D5D0]/50 sm:w-[145px]"
                      >
                        {validImage ? (
                          <Image
                            src={image}
                            alt={product.name || "K.Collection product"}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 105px, 145px"
                            className="object-cover transition-transform duration-700 hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <ShoppingBag
                              size={25}
                              strokeWidth={1}
                              className="text-[#B98E86]"
                            />
                          </div>
                        )}
                      </Link>

                      {/* Product details */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <Link
                                href={`/product/${product.slug || product.id}`}
                                className="font-serif text-lg leading-snug transition-colors hover:text-[#B98E86] sm:text-2xl"
                              >
                                {product.name}
                              </Link>

                              <p className="mt-2 text-sm font-medium">
                                {formatPrice(product.price)}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              aria-label={`Remove ${product.name} from bag`}
                              className="grid h-9 w-9 shrink-0 place-items-center text-[#49372D]/50 transition-all duration-300 hover:bg-[#E8D5D0]/50 hover:text-[#49372D]"
                            >
                              <Trash2 size={17} strokeWidth={1.5} />
                            </button>
                          </div>

                          {/* Variants */}
                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#49372D]/65">
                            {product.selectedSize && (
                              <span>
                                Size:{" "}
                                <strong className="font-semibold text-[#49372D]">
                                  {product.selectedSize}
                                </strong>
                              </span>
                            )}

                            {color && (
                              <span className="flex items-center gap-2">
                                Color:
                                <span className="font-medium text-[#49372D]">
                                  {color}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Quantity and line total */}
                        <div className="flex flex-wrap items-end justify-between gap-3">
                          <div>
                            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#49372D]/50">
                              Quantity
                            </p>

                            <div className="flex h-10 w-[116px] items-center justify-between border border-[#B98E86]/40 bg-[#FCFAF6]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(product, quantity - 1)
                                }
                                disabled={quantity <= 1}
                                aria-label={`Decrease quantity of ${product.name}`}
                                className="grid h-full w-9 place-items-center transition-colors hover:bg-[#E8D5D0]/50 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <Minus size={14} />
                              </button>

                              <span
                                className="min-w-5 text-center text-sm tabular-nums"
                                aria-live="polite"
                              >
                                {quantity}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(product, quantity + 1)
                                }
                                disabled={quantity >= 20}
                                aria-label={`Increase quantity of ${product.name}`}
                                className="grid h-full w-9 place-items-center transition-colors hover:bg-[#E8D5D0]/50 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#49372D]/50">
                              Total
                            </p>

                            <p className="font-medium tabular-nums">
                              {formatPrice(Number(product.price) * quantity)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>

              <Link
                href="/shop"
                className="group mt-7 inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B98E86] transition-colors hover:text-[#49372D]"
              >
                <ArrowLeft
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />
                Continue exploring
              </Link>
            </motion.div>

            {/* Order summary */}
            <motion.aside
              initial={{
                opacity: 0,
                y: reduceMotion ? 0 : 25,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.7,
                delay: 0.2,
              }}
              className="h-fit border border-[#B98E86]/30 bg-[#F5F0E8] p-5 sm:p-7 lg:sticky lg:top-24"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.23em] text-[#B98E86]">
                K.Collection
              </p>

              <h2 className="mt-3 font-serif text-3xl">Order summary</h2>

              <div className="mt-7 space-y-4 border-b border-[#B98E86]/30 pb-6 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#49372D]/65">
                    Subtotal (
                    {items.reduce((total, item) => total + item.quantity, 0)}{" "}
                    items)
                  </span>

                  <span className="font-medium tabular-nums">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#49372D]/65">Shipping</span>
                  <span className="text-xs text-[#49372D]/60">
                    Calculated at checkout
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-6">
                <span className="font-serif text-xl">Estimated total</span>

                <span className="text-lg font-semibold tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <p className="mb-5 text-[10px] leading-5 text-[#49372D]/55">
                Shipping and any applicable charges will be confirmed during
                checkout.
              </p>

              <Link
                href="/checkout"
                className="group flex min-h-[54px] w-full items-center justify-center gap-3 bg-[#49372D] px-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FCFAF6] transition-all duration-300 hover:bg-[#B98E86]"
              >
                Continue to checkout
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              {/* Store reassurance */}
              <div className="mt-7 space-y-4 border-t border-[#B98E86]/30 pt-6">
                <div className="flex items-center gap-3">
                  <ShieldCheck
                    size={18}
                    strokeWidth={1.5}
                    className="shrink-0 text-[#B98E86]"
                  />

                  <p className="text-[11px] text-[#49372D]/75">
                    Secure checkout experience
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Truck
                    size={18}
                    strokeWidth={1.5}
                    className="shrink-0 text-[#B98E86]"
                  />

                  <p className="text-[11px] text-[#49372D]/75">
                    Shipping details at checkout
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <PackageCheck
                    size={18}
                    strokeWidth={1.5}
                    className="shrink-0 text-[#B98E86]"
                  />

                  <p className="text-[11px] text-[#49372D]/75">
                    Carefully selected pieces
                  </p>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </section>
    </main>
  );
}
