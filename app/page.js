import Hero from "./components/home/Hero";
import CategorySection from "./components/home/CategorySection";
import NewArrivals from "./components/home/NewArrivals";
import PromotionalBanner from "./components/home/PromotionalBanner";
import BestSellers from "./components/home/BestSellers";
import BrandStory from "./components/home/BrandStory";
import Newsletter from "./components/layout/Newsletter";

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
