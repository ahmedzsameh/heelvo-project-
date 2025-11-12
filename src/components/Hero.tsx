import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-wellness.jpg";

const Hero = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/stores?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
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
        
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search for vendors, products, or services..."
                className="pl-10 h-12 bg-background/95 backdrop-blur"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
              />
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
