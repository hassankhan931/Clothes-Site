"use client";

import { useCommerce } from "./CommerceContext";

export function useWishlist() {
  const { wishlist, ...commerce } = useCommerce();
  return { ...commerce, items: wishlist };
}