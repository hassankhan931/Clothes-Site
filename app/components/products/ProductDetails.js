"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useCart } from "../../../context/CartContext";
import { formatPrice } from "../../lib/utils";
import { getColorLabel } from "../../lib/color-label.mjs";

const SIZES = ["XS", "S", "M", "L", "XL"];
const EASE = [0.22, 1, 0.36, 1];

export default function ProductDetails({
  product,
  selectedColor,
  onColorChange,
}) {
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const availableSizes =
    Array.isArray(product.sizes) && product.sizes.length
      ? product.sizes
      : SIZES;
  const outOfStock = product.inStock === false;

  const [size, setSize] = useState(availableSizes[0] ?? "M");

  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  const { addToCart } = useCart();

  async function handleAdd() {
    setAdding(true);
    setAddError("");
    try {
      await addToCart({
        ...product,
        selectedSize: size,
        selectedColor: selectedColor
          ? {
              name: selectedColor.name,
              hex: selectedColor.hex,
            }
          : null,
      });
      setAdded(true);
    } catch (error) {
      setAddError(error.message || "Unable to add this item to your bag.");
    } finally {
      setAdding(false);
    }
  }

  function handleSizeChange(option) {
    setSize(option);
    setAdded(false);
  }

  function handleColorChange(color) {
    onColorChange(color);
    setAdded(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, ease: EASE }}
      className="w-full text-[#49372D]"
    >
      {/* Category */}
      <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#B98E86]">
        {product.category?.replace(/-/g, " ") || "K.COLLECTION"}
      </p>

      {/* Product name */}
      <h1 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">
        {product.name}
      </h1>

      {/* Price */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="text-xl font-medium">
          {formatPrice(product.price)}
        </span>

        {product.oldPrice && (
          <>
            <span className="text-base text-[#49372D]/40 line-through">
              {formatPrice(product.oldPrice)}
            </span>

            <span className="bg-[#E8D5D0] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#49372D]">
              Special Price
            </span>
          </>
        )}
      </div>

      <div className="my-7 h-px w-full bg-[#49372D]/15" />

      {/* Description */}
      <p className="max-w-xl text-sm leading-7 text-[#49372D]/70">
        {product.description}
      </p>

      {product.fabric && (
        <p className="mt-4 text-xs text-[#49372D]/65">
          Fabric: <span className="font-medium text-[#49372D]">{product.fabric}</span>
        </p>
      )}

      {/* Color Selector */}
      {colors.length > 0 && (
        <div className="mt-9">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em]">
              Select Color
            </p>

            <p className="text-xs text-[#49372D]/60">
              {getColorLabel(selectedColor?.hex)}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {colors.map((color, index) => {
              const selected = selectedColor?.name === color.name;
              const label = getColorLabel(color.hex);

              return (
                <button
                  key={`${color.name}-${index}`}
                  type="button"
                  onClick={() => handleColorChange(color)}
                  aria-label={`Select ${label} color`}
                  aria-pressed={selected}
                  title={label}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 ${
                    selected
                      ? "border-[#49372D] ring-2 ring-[#49372D]/20 ring-offset-2"
                      : "border-[#49372D]/15 hover:scale-110 hover:border-[#B98E86]"
                  }`}
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full"
                    style={{ backgroundColor: color.hex }}
                  >
                    {selected && (
                      <Check
                        size={15}
                        className={
                          ["#FFFFFF", "#F5F0E8", "#FCFAF6"].includes(
                            color.hex?.toUpperCase(),
                          )
                            ? "text-[#49372D]"
                            : "text-white"
                        }
                        strokeWidth={2.5}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Size Selector */}
      <div className="mt-9">
        <p className="text-xs font-semibold uppercase tracking-[0.18em]">
          Select Size
        </p>

        <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3">
          {availableSizes.map((option) => {
            const selected = size === option;

            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSizeChange(option)}
                aria-pressed={selected}
                className={`flex h-12 items-center justify-center border text-sm transition-all duration-300 ${
                  selected
                    ? "border-[#49372D] bg-[#49372D] text-[#FCFAF6]"
                    : "border-[#49372D]/20 bg-transparent text-[#49372D] hover:border-[#B98E86] hover:bg-[#E8D5D0]/40"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-[#49372D]/50">
          Selected size: <span className="font-semibold">{size}</span>
        </p>
      </div>

      {/* Add to Bag */}
      <motion.button
        type="button"
        onClick={handleAdd}
        disabled={outOfStock || adding}
        whileTap={{ scale: 0.98 }}
        className="mt-8 flex h-14 w-full items-center justify-center gap-3 bg-[#49372D] px-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCFAF6] transition-colors duration-300 hover:bg-[#705448] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {outOfStock ? (
          "Out of stock"
        ) : adding ? (
          "Adding to Bag..."
        ) : added ? (
          <>
            <Check size={17} />
            Added to Bag
          </>
        ) : (
          "Add to Bag"
        )}
      </motion.button>
      {addError && (
        <p role="alert" className="mt-3 text-sm text-red-800">
          {addError}
        </p>
      )}
    </motion.div>
  );
}
