/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    authInterrupts: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      {
        protocol: "https",
        hostname: "www.shreekama.com",
        pathname: "/cdn/shop/articles/**",
      },
      {
        protocol: "https",
        hostname: "www.yourlibaas.com",
      },
      {
        protocol: "https",
        hostname: "media.soliver.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
