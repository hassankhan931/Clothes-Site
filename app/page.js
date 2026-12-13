import Hero from "./components/home/Hero";
import CategorySection from "./components/home/CategorySection";
import NewArrivals from "./components/home/NewArrivals";
import PromotionalBanner from "./components/home/PromotionalBanner";
import BestSellers from "./components/home/BestSellers";
import BrandStory from "./components/home/BrandStory";
import Newsletter from "./components/layout/Newsletter";

export const metadata = {
  title: "Women's Fashion & Clothing in Pakistan | K.Collection",
  description:
    "Shop K.Collection for stitched and unstitched women's suits, new arrivals and women's fashion online in Pakistan.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategorySection />
      <NewArrivals />
      <PromotionalBanner />
      <BestSellers />

      <BrandStory />
      <Newsletter />
    </>
  );
}
