import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StoreCard from "@/components/StoreCard";
import StoresMap from "@/components/StoresMap";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const Stores = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [filteredStores, setFilteredStores] = useState<any[]>([]);
  
  const stores = [
    {
      name: "Zen Fitness Studio",
      slug: "zen-fitness-studio",
      category: "Fitness",
      location: "Cairo, Egypt",
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop",
      isPremium: true
    },
    {
      name: "Serenity Spa",
      slug: "serenity-spa",
      category: "Spa and Recovery",
      location: "Alexandria, Egypt",
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop",
      isPremium: true
    },
    {
      name: "Organic Harvest",
      slug: "organic-harvest",
      category: "Healthy Food",
      location: "Giza, Egypt",
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&auto=format&fit=crop",
      isPremium: false
    },
    {
      name: "HealthCare Plus",
      slug: "healthcare-plus",
      category: "Healthcare",
      location: "Cairo, Egypt",
      rating: 4.6,
      image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop",
      isPremium: false
    },
    {
      name: "Power Gym",
      slug: "power-gym",
      category: "Fitness",
      location: "Giza, Egypt",
      rating: 4.5,
      image: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&auto=format&fit=crop",
      isPremium: false
    },
    {
      name: "Natural Beauty",
      slug: "natural-beauty",
      category: "Spa and Recovery",
      location: "Cairo, Egypt",
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop",
      isPremium: true
    }
  ];

  useEffect(() => {
    const categoryFilter = searchParams.get("category");
    const searchFilter = searchParams.get("search");
    
    let filtered = stores;
    
    if (categoryFilter) {
      filtered = filtered.filter(store => 
        store.category.toLowerCase() === categoryFilter.toLowerCase()
      );
    }
    
    if (searchFilter) {
      const query = searchFilter.toLowerCase();
      filtered = filtered.filter(store => 
        store.name.toLowerCase().includes(query) ||
        store.category.toLowerCase().includes(query) ||
        store.location.toLowerCase().includes(query)
      );
      setSearchQuery(searchFilter);
    }
    
    setFilteredStores(filtered);
  }, [searchParams]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const params = new URLSearchParams(searchParams);
      params.set("search", query);
      navigate(`/stores?${params.toString()}`);
    } else {
      navigate("/stores");
    }
  };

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
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-12">
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Find Stores Near You</h2>
            <StoresMap 
              onVendorClick={(slug) => navigate(`/stores/${slug}`)} 
              initialCategory={searchParams.get("category") || undefined}
            />
          </div>

          {filteredStores.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">No stores found matching your criteria.</p>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-6">All Stores</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStores.map((store) => (
                  <StoreCard 
                    key={store.name} 
                    {...store} 
                    onClick={() => navigate(`/stores/${store.slug}`)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Stores;
