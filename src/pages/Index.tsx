import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserRole } from '@/hooks/useUserRole';
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import FeaturedVendorsCarousel from "@/components/FeaturedVendorsCarousel";
import QuickCategories from "@/components/QuickCategories";
import StepCounter from "@/components/StepCounter";
import PremiumSection from "@/components/PremiumSection";
import FeaturedStores from "@/components/FeaturedStores";
import Footer from "@/components/Footer";

const Index = () => {
  const navigate = useNavigate();
  const { role, loading } = useUserRole();

  useEffect(() => {
    if (!loading && role) {
      if (role === 'admin') {
        navigate('/admin');
      } else if (role === 'vendor') {
        navigate('/vendor');
      } else if (role === 'writer') {
        navigate('/writer');
      }
    }
  }, [role, loading, navigate]);

  if (loading) {
    return null; // Or a loading spinner
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <FeaturedVendorsCarousel />
        <QuickCategories />
        <div className="container mx-auto px-4 py-8">
          <StepCounter />
        </div>
        <PremiumSection />
        <FeaturedStores />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
