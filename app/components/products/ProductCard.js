"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "../../lib/next-image";
import Link from "../../lib/next-link";
import { formatPrice } from "../../lib/utils";
import { HeartIcon } from "../common/Icons";
import { useWishlist } from "../../../context/WishlistContext";

const EASE = [0.22, 1, 0.36, 1];

export default function ProductCard({ product, index = 0 }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [wishlistError, setWishlistError] = useState("");
  const [updatingWishlist, setUpdatingWishlist] = useState(false);

  const liked = isInWishlist(product.id);
  const href = `/product/${product.slug}`;

  async function handleWishlistToggle() {
    setWishlistError("");
    setUpdatingWishlist(true);
    try {
      await toggleWishlist(product);
    } catch (error) {
      setWishlistError(error.message || "Unable to update your wishlist.");
    } finally {
      setUpdatingWishlist(false);
    }
  }

  return (
    <motion.article
      className="group min-w-0"
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.75,
        delay: (index % 4) * 0.08,
        ease: EASE,
      }}
    >
      {/* Product Image */}
      <div className="relative isolate aspect-[3/4] overflow-hidden bg-[#E8D5D0]">
        <Link
          href={href}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 z-0 block"
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              unoptimized
              sizes="(min-width: 1280px) 280px, (min-width: 768px) 30vw, 48vw"
              className={`object-cover object-top transition-transform duration-[1400ms] ease-out group-hover:scale-[1.055] ${
                product.warm ? "sepia-[0.18] saturate-[0.92]" : ""
              }`}
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-xs text-[#49372D]/55">
              Image unavailable
            </span>
          )}

          {/* Luxury image overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#241711]/30 via-transparent to-transparent opacity-60 transition-opacity duration-700 group-hover:opacity-100" />

          {/* Discover label */}
          <div className="absolute inset-x-0 bottom-0 flex translate-y-3 items-center justify-center pb-5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="border border-white/75 bg-[#FCFAF6]/95 px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#49372D] backdrop-blur-sm">
              Discover this piece
            </span>
          </div>
        </Link>

        {/* Product Badge */}
        {product.badge && (
          <div className="pointer-events-none absolute left-3 top-3 z-10 sm:left-4 sm:top-4">
            <span className="inline-block bg-[#FCFAF6]/95 px-3 py-2 text-[8px] font-semibold uppercase tracking-[0.19em] text-[#49372D] shadow-sm backdrop-blur-md sm:text-[9px]">
              {product.badge}
            </span>
          </div>
        )}

        {/* Wishlist */}
        <motion.button
          type="button"
          onClick={handleWishlistToggle}
          disabled={updatingWishlist}
          aria-pressed={liked}
          aria-label={
            liked
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          whileTap={{ scale: 0.82 }}
          className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full border border-white/60 bg-[#FCFAF6]/90 text-[#49372D] shadow-sm backdrop-blur-md transition-all duration-300 hover:border-[#B98E86] hover:bg-white sm:right-4 sm:top-4 sm:h-11 sm:w-11"
        >
          <motion.span
            key={liked ? "liked" : "unliked"}
            initial={{ scale: 0.65 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 450,
              damping: 14,
            }}
            className="grid place-items-center"
          >
            <HeartIcon
              filled={liked}
              className={`h-[18px] w-[18px] transition-colors ${
                liked ? "text-[#B98E86]" : "text-[#49372D]"
              }`}
            />
          </motion.span>
        </motion.button>

        {/* Bottom corner detail */}
        <span className="pointer-events-none absolute bottom-3 left-3 z-10 font-serif text-[10px] italic tracking-wide text-white/90 sm:bottom-4 sm:left-4">
          K.Collection
        </span>
      </div>

      {/* Product Information */}
      <div className="px-0.5 pt-4 sm:pt-5">
        {wishlistError && (
          <p role="alert" className="mb-2 text-xs text-red-800">
            {wishlistError}
          </p>
        )}
        <div className="flex items-start justify-between gap-2">
          <Link href={href} className="min-w-0">
            <h3 className="line-clamp-2 font-serif text-[15px] font-medium leading-snug text-[#49372D] transition-colors duration-300 group-hover:text-[#B98E86] sm:text-lg">
              {product.name}
            </h3>
          </Link>

          <span
            aria-hidden="true"
            className="mt-1 hidden h-px w-5 shrink-0 bg-[#B98E86]/60 transition-all duration-500 group-hover:w-9 sm:block"
          />
        </div>

        {/* Price */}
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="text-[13px] font-semibold tracking-wide text-[#49372D] sm:text-sm">
            {formatPrice(product.price)}
          </span>

          {product.oldPrice && (
            <span className="text-[11px] text-[#49372D]/45 line-through sm:text-xs">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>

        {/* Decorative separator */}
        <div className="mt-4 h-px w-full bg-[#49372D]/10 transition-colors duration-500 group-hover:bg-[#B98E86]/50" />
      </div>
    </motion.article>
  );
}
