import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Activity, Sparkles, Leaf, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import heroImage from "@/assets/hero-wellness.jpg";

const Hero = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);

  const vendors = [
    {
      name: "Zen Fitness Studio",
      slug: "zen-fitness-studio",
      category: "Fitness"
    },
    {
      name: "Serenity Spa",
      slug: "serenity-spa",
      category: "Spa and Recovery"
    },
    {
      name: "Organic Harvest",
      slug: "organic-harvest",
      category: "Healthy Food"
    },
    {
      name: "HealthCare Plus",
      slug: "healthcare-plus",
      category: "Healthcare"
    },
    {
      name: "Power Gym",
      slug: "power-gym",
      category: "Fitness"
    },
    {
      name: "Natural Beauty",
      slug: "natural-beauty",
      category: "Spa and Recovery"
    },
    {
      name: "Dynamic Fitness Center",
      slug: "dynamic-fitness-center",
      category: "Fitness"
    }
  ];

  const filteredVendors = searchQuery.trim()
    ? vendors.filter(vendor => 
        vendor.name.toLowerCase().startsWith(searchQuery.toLowerCase())
      )
    : [];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Fitness":
        return <Activity className="h-4 w-4 text-primary" />;
      case "Spa and Recovery":
        return <Sparkles className="h-4 w-4 text-primary" />;
      case "Healthy Food":
        return <Leaf className="h-4 w-4 text-primary" />;
      case "Healthcare":
        return <Heart className="h-4 w-4 text-primary" />;
      default:
        return null;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/stores?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleVendorClick = (slug: string) => {
    navigate(`/stores/${slug}`);
    setShowSuggestions(false);
    setSearchQuery("");
  };

  return (
    <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      <div className="container relative z-10 mx-auto px-4 py-20 text-center">
        <p className="mb-4 text-primary-foreground/90 text-lg font-medium">
          Your Wellness Journey Starts Here
        </p>
        
        <h1 className="mb-6 text-4xl md:text-6xl font-bold text-primary-foreground">
          Discover Amazing <br />
          <span className="text-primary">Wellness Stores</span>
        </h1>
        
        <p className="mb-8 text-lg text-primary-foreground/90 max-w-2xl mx-auto">
          Connect with verified wellness stores, discover quality products, and join a thriving community focused on your well-being.
        </p>
        
        <div className="max-w-2xl mx-auto mb-8" ref={searchRef}>
          <div className="relative flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search for vendors, products, or services..."
                className="pl-10 h-12 bg-background/95 backdrop-blur"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onKeyPress={handleKeyPress}
                onFocus={() => setShowSuggestions(true)}
              />
              
              {showSuggestions && filteredVendors.length > 0 && (
                <Card className="absolute top-full mt-2 w-full z-50 max-h-80 overflow-y-auto">
                  <div className="p-2">
                    {filteredVendors.map((vendor) => (
                      <div
                        key={vendor.slug}
                        className="flex items-center gap-3 p-3 rounded-md hover:bg-muted cursor-pointer transition-colors"
                        onClick={() => handleVendorClick(vendor.slug)}
                      >
                        {getCategoryIcon(vendor.category)}
                        <div>
                          <p className="font-medium">{vendor.name}</p>
                          <p className="text-sm text-muted-foreground">{vendor.category}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
            <Button size="lg" className="h-12 px-8" onClick={handleSearch}>
              Search
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
