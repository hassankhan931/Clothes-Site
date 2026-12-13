"use client";

import { useState } from "react";
import Image from "../../lib/next-image";

export default function ProductGallery({ product, selectedColor }) {
  const productImages =
    Array.isArray(product.images) && product.images.length
      ? product.images
      : product.image
        ? [product.image]
        : [];
  const variantImages =
    Array.isArray(selectedColor?.images) && selectedColor.images.length
      ? selectedColor.images
      : productImages;
  const images = [...new Set(variantImages)];
  const [selectedImage, setSelectedImage] = useState(images[0] || "");
  const currentImage = images.includes(selectedImage)
    ? selectedImage
    : images[0] || "";

  return (
    <div className="min-w-0 space-y-3">
      <div className="relative aspect-[4/5] overflow-hidden bg-blush">
        {currentImage ? (
          <Image
            src={currentImage}
            alt={`${product.name}${selectedColor ? ` - ${selectedColor.name}` : ""}`}
            fill
            unoptimized
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-top"
          />
        ) : (
          <div className="grid h-full place-items-center text-xs text-[#49372D]/50">
            Image unavailable
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div
          aria-label={`${selectedColor?.name || "Product"} images`}
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setSelectedImage(image)}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={currentImage === image}
              className={`relative h-20 w-16 shrink-0 overflow-hidden border-2 bg-blush sm:h-24 sm:w-20 ${
                currentImage === image
                  ? "border-[#49372D]"
                  : "border-transparent"
              }`}
            >
              <Image
                src={image}
                alt=""
                fill
                unoptimized
                sizes="80px"
                className="object-cover object-top"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
