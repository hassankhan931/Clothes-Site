export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/account/",
        "/cart/",
        "/checkout/",
        "/login/",
        "/wishlist/",
        "/track-order/",
        "/api/",
      ],
    },
    sitemap: "https://clothes-site-red.vercel.app/sitemap.xml",
  };
}
