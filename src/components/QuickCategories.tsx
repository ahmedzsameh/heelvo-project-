import { useNavigate } from "react-router-dom";
import { Activity, Sparkles, Leaf, Heart } from "lucide-react";
import CategoryCard from "./CategoryCard";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const QuickCategories = () => {
  const navigate = useNavigate();
  
  const categories = [
    { icon: Activity, title: "Fitness", color: "hsl(160, 70%, 45%)" },
    { icon: Sparkles, title: "Spa and Recovery", color: "hsl(270, 60%, 60%)" },
    { icon: Leaf, title: "Healthy Food", color: "hsl(160, 70%, 45%)" },
    { icon: Heart, title: "Healthcare", color: "hsl(200, 70%, 50%)" },
  ];

  const handleCategoryClick = (category: string) => {
    navigate(`/stores?category=${encodeURIComponent(category)}`);
  };

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-4">Quick Categories</h2>
        <p className="text-center text-muted-foreground mb-8">
          Browse wellness stores by category
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {categories.map((category) => (
            <CategoryCard 
              key={category.title} 
              {...category} 
              onClick={() => handleCategoryClick(category.title)}
            />
          ))}
        </div>
        
        <div className="flex justify-center gap-4">
          <Link to="/stores">
            <Button size="lg" className="gap-2">
              Explore Stores
            </Button>
          </Link>
          <Link to="/join">
            <Button size="lg" variant="secondary" className="gap-2">
              Join Us
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default QuickCategories;
