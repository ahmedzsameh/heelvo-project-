import Header from "@/components/Header";
import Hero from "@/components/Hero";
import QuickCategories from "@/components/QuickCategories";
import PremiumSection from "@/components/PremiumSection";
import FeaturedStores from "@/components/FeaturedStores";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <QuickCategories />
        <PremiumSection />
        <FeaturedStores />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
