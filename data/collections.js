const collections = {
  "seasonal-sale": {
    image: "/images/banners/sale-banner.jpg",
    imageAlt: "Seasonal collection banner",
    title: "The Seasonal Edit",
    subtitle: "Discover timeless pieces for the season.",
    href: "/collections",
    cta: "Shop the collection",
  },
};

export function getCollection(id) {
  return collections[id];
}