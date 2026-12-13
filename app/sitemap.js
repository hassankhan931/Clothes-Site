import { listProducts, serializeProduct } from "./models/Product";

export default async function sitemap() {
  const baseUrl = "https://clothes-site-red.vercel.app";
  const publicPages = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/shop`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/collections`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/category/stitched`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/category/unstitched`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/faq`, changeFrequency: "monthly", priority: 0.5 },
  ];

  let productUrls = [];
  try {
    const products = await listProducts({ limit: 1000 });
    productUrls = products
      .map((product) => serializeProduct(product))
      .filter((product) => product?.slug)
      .map((product) => ({
        url: `${baseUrl}/product/${encodeURIComponent(product.slug)}`,
        changeFrequency: "weekly",
        priority: 0.7,
      }));
  } catch {
    // Keep the sitemap valid and public if catalog storage is temporarily unavailable.
  }

  return [...publicPages, ...productUrls];
}
