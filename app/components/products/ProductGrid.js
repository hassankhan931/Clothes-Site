"use client";

import { motion } from "framer-motion";
import { cn } from "../../lib/utils";
import ProductCard from "./ProductCard";

const EASE = [0.22, 1, 0.36, 1];

export default function ProductGrid({ products = [], className }) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 items-start gap-x-3 gap-y-10",
        "min-[480px]:gap-x-5 min-[480px]:gap-y-12",
        "md:grid-cols-3 md:gap-x-6 md:gap-y-14",
        "lg:grid-cols-4 lg:gap-x-7 lg:gap-y-16",
        className,
      )}
    >
      {products.map((product, index) => (
        <motion.li
          key={product.id}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{
            duration: 0.7,
            delay: (index % 4) * 0.09,
            ease: EASE,
          }}
          className="min-w-0"
        >
          <ProductCard product={product} index={index} />
        </motion.li>
      ))}
    </ul>
  );
}
