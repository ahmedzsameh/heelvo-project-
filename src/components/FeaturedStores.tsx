import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import StoreCard from "./StoreCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

const FeaturedStores = () => {
  const navigate = useNavigate();
  
  const { data: stores = [], isLoading } = useQuery({
    queryKey: ['featured-vendors'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .limit(4);
      
      if (error) throw error;
      return data || [];
    }
  });

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Featured Wellness Stores</h2>
            <p className="text-muted-foreground">Discover trusted wellness stores in your community</p>
          </div>
          <Link to="/stores">
            <Button variant="outline">View All</Button>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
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
      </div>
    </section>
  );
};

export default FeaturedStores;
