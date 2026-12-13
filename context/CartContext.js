"use client";

import { useCommerce } from "./CommerceContext";

export function useCart() {
  const { bag, ...commerce } = useCommerce();
  return { ...commerce, items: bag };
}