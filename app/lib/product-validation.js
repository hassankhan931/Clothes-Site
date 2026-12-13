const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SIZE_OPTIONS = new Set(["XS", "S", "M", "L", "XL"]);
const PRODUCT_FIELDS = new Set([
  "name",
  "slug",
  "description",
  "category",
  "images",
  "fabric",
  "price",
  "salePrice",
  "sizes",
  "colors",
  "stock",
  "featured",
  "status",
  "badge",
]);

function slugify(value) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isValidImageUrl(image) {
  if (typeof image !== "string" || image.length > 2048) return false;
  if (image.startsWith("/") && !image.startsWith("//")) return true;

  try {
    const url = new URL(image);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
}

export function getProductImageUrls(product) {
  if (Array.isArray(product?.images)) return product.images;
  return typeof product?.image === "string" && product.image
    ? [product.image]
    : [];
}

export function validateProductInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Product details must be an object." };
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !PRODUCT_FIELDS.has(field),
  );
  if (unknownFields.length) {
    return { error: "Product details contain unsupported fields." };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const category =
    typeof body.category === "string" ? body.category.trim() : "";
  const fabric =
    typeof body.fabric === "string" ? body.fabric.trim() : "";
  const slug =
    typeof body.slug === "string" && body.slug.trim()
      ? body.slug.trim().toLowerCase()
      : slugify(name);
  const price = body.price;
  const salePrice = body.salePrice == null ? null : body.salePrice;
  const images = body.images;
  const sizes = body.sizes;
  const colors = body.colors ?? [];
  const stock = body.stock;
  const featured = body.featured ?? false;
  const status = body.status ?? "active";
  const badge = typeof body.badge === "string" ? body.badge.trim() : "";

  if (!name || name.length > 160) {
    return {
      error: "Product name is required and must be 160 characters or fewer.",
    };
  }
  if (!description || description.length > 5000) {
    return { error: "A description of 5,000 characters or fewer is required." };
  }
  if (!SLUG_PATTERN.test(slug) || slug.length > 180) {
    return {
      error: "Enter a valid product slug using letters, numbers, and hyphens.",
    };
  }
  if (!SLUG_PATTERN.test(category) || category.length > 80) {
    return { error: "Enter a valid product category." };
  }
  if (!Number.isSafeInteger(price) || price <= 0 || price > 100000000) {
    return { error: "Price must be a positive whole number." };
  }
  if (
    salePrice !== null &&
    (!Number.isSafeInteger(salePrice) || salePrice <= 0 || salePrice >= price)
  ) {
    return {
      error: "Sale price must be a positive whole number below the regular price.",
    };
  }
  if (
    !Array.isArray(images) ||
    images.length > 10 ||
    images.some((image) => !isValidImageUrl(image))
  ) {
    return { error: "Use up to 10 valid HTTPS image URLs." };
  }
  if (fabric.length > 100) {
    return { error: "Fabric must be 100 characters or fewer." };
  }
  if (
    !Array.isArray(sizes) ||
    sizes.length < 1 ||
    sizes.length > SIZE_OPTIONS.size ||
    sizes.some((size) => !SIZE_OPTIONS.has(size)) ||
    new Set(sizes).size !== sizes.length
  ) {
    return { error: "Choose one or more valid sizes: XS, S, M, L, or XL." };
  }
  if (
    !Array.isArray(colors) ||
    colors.length > 20 ||
    colors.some(
      (color) =>
        !color ||
        typeof color !== "object" ||
        typeof color.name !== "string" ||
        !color.name.trim() ||
        color.name.length > 50 ||
        typeof color.hex !== "string" ||
        !/^#[0-9a-f]{6}$/i.test(color.hex) ||
        (color.images !== undefined &&
          (!Array.isArray(color.images) ||
            color.images.length > 10 ||
            color.images.some((image) => !isValidImageUrl(image)))),
    )
  ) {
    return {
      error: "Each color must include a name and a valid six-digit hex value.",
    };
  }
  if (!Number.isSafeInteger(stock) || stock < 0) {
    return { error: "Stock must be a non-negative whole number." };
  }
  if (typeof featured !== "boolean") {
    return { error: "Featured must be true or false." };
  }
  if (!["active", "inactive"].includes(status)) {
    return { error: "Product status must be active or inactive." };
  }
  if (badge.length > 40) {
    return { error: "Badge must be 40 characters or fewer." };
  }

  return {
    value: {
      name,
      slug,
      description,
      category,
      images: images.map((image) => image.trim()).filter(Boolean),
      fabric,
      price,
      salePrice,
      sizes,
      colors: colors.map(({ name: colorName, hex, images: colorImages }) => ({
        name: colorName.trim(),
        hex: hex.toUpperCase(),
        images: Array.isArray(colorImages)
          ? colorImages.map((image) => image.trim()).filter(Boolean)
          : [],
      })),
      stock,
      featured,
      status,
      badge,
    },
  };
}
