import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StoreCard from "@/components/StoreCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const Stores = () => {
  const stores = [
    {
      name: "Zen Fitness Studio",
      category: "Fitness",
      location: "Cairo, Egypt",
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop",
      isPremium: true
    },
    {
      name: "Serenity Spa",
      category: "Spa & Beauty",
      location: "Alexandria, Egypt",
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop",
      isPremium: true
    },
    {
      name: "Organic Harvest",
      category: "Organic Food",
      location: "Giza, Egypt",
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&auto=format&fit=crop",
      isPremium: false
    },
    {
      name: "HealthCare Plus",
      category: "Healthcare",
      location: "Cairo, Egypt",
      rating: 4.6,
      image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop",
      isPremium: false
    },
    {
      name: "Power Gym",
      category: "Fitness",
      location: "Giza, Egypt",
      rating: 4.5,
      image: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&auto=format&fit=crop",
      isPremium: false
    },
    {
      name: "Natural Beauty",
      category: "Spa & Beauty",
      location: "Cairo, Egypt",
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop",
      isPremium: true
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold mb-4 text-center">Wellness Stores</h1>
            <p className="text-center text-muted-foreground mb-8">
              Browse all verified wellness stores in your area
            </p>
            
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search stores..."
                  className="pl-10 h-12 bg-background"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stores.map((store) => (
              <StoreCard key={store.name} {...store} />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Stores;
