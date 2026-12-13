export const products = [
  {
    id: "safa-suit",
    slug: "safa-embroidered-suit",
    name: "Safa Embroidered Suit",
    category: "eastern-wear",
    price: 12900,
    oldPrice: 14900,
    image: "/images/categories/eastern-wear.jpg",
    badge: "New",
    description:
      "A soft, occasion-ready three-piece suit with delicate embroidery and an easy, elegant drape.",
    sizes: ["S", "M", "L"],
  },
  {
    id: "noor-kurta",
    slug: "noor-everyday-kurta",
    name: "Noor Everyday Kurta",
    category: "eastern-wear",
    price: 6900,
    image: "/images/categories/eastern-wear.jpg",
    badge: "Bestseller",
    description:
      "A comfortable everyday kurta made for effortless styling from morning to evening.",
    sizes: ["S", "M", "L"],
  },
  {
    id: "luna-dress",
    slug: "luna-shirt-dress",
    name: "Luna Shirt Dress",
    category: "western-wear",
    price: 8900,
    image: "/images/categories/western-wear.jpg",
    badge: "New",
    description:
      "A relaxed shirt dress with a clean silhouette, easy to wear on its own or layered.",
    sizes: ["S", "M", "L"],
  },
  {
    id: "alma-coord",
    slug: "alma-soft-coord",
    name: "Alma Soft Co-ord",
    category: "western-wear",
    price: 11200,
    image: "/images/categories/western-wear.jpg",
    description:
      "A versatile two-piece set with a relaxed fit and timeless neutral styling.",
    sizes: ["S", "M", "L"],
  },
];

export const newArrivals = products.filter((product) => product.badge === "New");
export const bestSellers = products.filter(
  (product) => product.badge === "Bestseller",
);