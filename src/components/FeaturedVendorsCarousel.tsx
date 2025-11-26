import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Activity, Sparkles, Leaf, Heart } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselApi,
} from "@/components/ui/carousel";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const FeaturedVendorsCarousel = () => {
  const navigate = useNavigate();
  const [api, setApi] = useState<CarouselApi>();

  const vendors = [
    {
      name: "Zen Fitness Studio",
      slug: "zen-fitness-studio",
      category: "Fitness",
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop",
      isPremium: true
    },
    {
      name: "Serenity Spa",
      slug: "serenity-spa",
      category: "Spa and Recovery",
      image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop",
      isPremium: true
    },
    {
      name: "Organic Harvest",
      slug: "organic-harvest",
      category: "Healthy Food",
      image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&auto=format&fit=crop",
      isPremium: false
    },
    {
      name: "HealthCare Plus",
      slug: "healthcare-plus",
      category: "Healthcare",
      image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop",
      isPremium: false
    }
  ];

  // Auto-play functionality
  useEffect(() => {
    if (!api) return;

    const interval = setInterval(() => {
      api.scrollNext();
    }, 4000);

    return () => clearInterval(interval);
  }, [api]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Fitness":
        return <Activity className="h-5 w-5" />;
      case "Spa and Recovery":
        return <Sparkles className="h-5 w-5" />;
      case "Healthy Food":
        return <Leaf className="h-5 w-5" />;
      case "Healthcare":
        return <Heart className="h-5 w-5" />;
      default:
        return null;
    }
  };

  return (
    <section className="py-12 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2">Featured Vendors</h2>
          <p className="text-muted-foreground">Discover our premium wellness partners</p>
        </div>
        
        <Carousel
          setApi={setApi}
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full max-w-5xl mx-auto"
        >
          <CarouselContent>
            {vendors.map((vendor) => (
              <CarouselItem key={vendor.slug} className="md:basis-1/2 lg:basis-1/3">
                <Card 
                  className="group cursor-pointer overflow-hidden transition-all hover:shadow-xl"
                  onClick={() => navigate(`/stores/${vendor.slug}`)}
                >
                  <div className="relative h-64 overflow-hidden">
                    <img 
                      src={vendor.image} 
                      alt={vendor.name}
                      className="w-full h-full object-cover transition-transform group-hover:scale-110"
                    />
                    {vendor.isPremium && (
                      <Badge className="absolute top-3 right-3 bg-secondary">
                        Premium
                      </Badge>
                    )}
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-xl">{vendor.name}</h3>
                      <div className="text-primary">
                        {getCategoryIcon(vendor.category)}
                      </div>
                    </div>
                    <p className="text-muted-foreground mt-2">{vendor.category}</p>
                  </div>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex" />
          <CarouselNext className="hidden md:flex" />
        </Carousel>
      </div>
    </section>
  );
};

export default FeaturedVendorsCarousel;
