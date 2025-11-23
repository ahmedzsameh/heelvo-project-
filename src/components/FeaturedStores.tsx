import { useNavigate } from "react-router-dom";
import StoreCard from "./StoreCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const FeaturedStores = () => {
  const navigate = useNavigate();
  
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
    }
  ];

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
          {stores.map((store) => (
            <StoreCard 
              key={store.name} 
              {...store} 
              onClick={() => navigate(`/stores/${store.slug}`)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedStores;
