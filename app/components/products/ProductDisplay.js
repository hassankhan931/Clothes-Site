"use client";

import { useState } from "react";
import ProductDetails from "./ProductDetails";
import ProductGallery from "./ProductGallery";

export default function ProductDisplay({ product }) {
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const [selectedColor, setSelectedColor] = useState(colors[0] || null);

  return (
    <section className="mx-auto grid max-w-[1200px] gap-8 px-5 py-12 md:grid-cols-2 md:gap-14 sm:px-8 lg:px-12">
      <ProductGallery
        key={
          selectedColor
            ? `${selectedColor.name}-${selectedColor.hex}`
            : "product-gallery"
        }
        product={product}
        selectedColor={selectedColor}
      />
      <ProductDetails
        product={product}
        selectedColor={selectedColor}
        onColorChange={setSelectedColor}
      />
    </section>
  );
}
