import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StoreCard from "@/components/StoreCard";
import StoresMap from "@/components/StoresMap";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const Stores = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  
  const { data: stores = [], isLoading } = useQuery({
    queryKey: ['stores', searchParams.get("category"), searchParams.get("search")],
    queryFn: async () => {
      let query = supabase.from('vendors').select('*');
      
      const categoryFilter = searchParams.get("category");
      if (categoryFilter) {
        query = query.eq('category', categoryFilter);
      }
      
      const searchFilter = searchParams.get("search");
      if (searchFilter) {
        query = query.or(`name.ilike.%${searchFilter}%,category.ilike.%${searchFilter}%,area.ilike.%${searchFilter}%,city.ilike.%${searchFilter}%`);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    }
  });
  
  useEffect(() => {
    const searchFilter = searchParams.get("search");
    if (searchFilter) {
      setSearchQuery(searchFilter);
    }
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
            <StoresMap onVendorClick={(slug) => navigate(`/stores/${slug}`)} />
          </div>

          {stores.length === 0 && !isLoading ? (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">No stores found matching your criteria.</p>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-6">All Stores</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-64 w-full" />
                  ))
                ) : (
                  stores.map((store) => (
                    <StoreCard 
                      key={store.id}
                      name={store.name}
                      category={store.category}
                      location={`${store.area}, ${store.city}`}
                      rating={4.5}
                      image={store.image_url}
                      isPremium={store.is_premium}
                      onClick={() => navigate(`/stores/${store.slug}`)}
                    />
                  ))
                )}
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
