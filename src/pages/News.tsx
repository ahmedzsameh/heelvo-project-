import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Newspaper, Calendar, Search } from "lucide-react";

const News = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const news = [
    {
      id: "wellness-center-cairo",
      title: "New Wellness Center Opens in Cairo Downtown",
      summary: "State-of-the-art facility offers comprehensive health services including fitness, spa, and nutritional counseling...",
      date: "Dec 18, 2024",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&auto=format&fit=crop",
      category: "Opening"
    },
    {
      id: "exercise-mental-health-study",
      title: "Study Shows Benefits of Regular Exercise on Mental Health",
      summary: "New research published this week highlights the positive impact of consistent physical activity on reducing anxiety and depression...",
      date: "Dec 16, 2024",
      image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&auto=format&fit=crop",
      category: "Research"
    },
    {
      id: "heelvo-gym-partnership",
      title: "Heelvo Partners with Top Gyms for Premium Memberships",
      summary: "Premium subscribers now get exclusive access to 50+ fitness centers across Egypt at no additional cost...",
      date: "Dec 14, 2024",
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop",
      category: "Partnership"
    },
    {
      id: "organic-food-market-growth",
      title: "Organic Food Market Growing Rapidly in Egypt",
      summary: "Consumer demand for organic products continues to rise as health consciousness increases nationwide...",
      date: "Dec 11, 2024",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop",
      category: "Trends"
    }
  ];

  const filteredNews = news.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4 text-center">
            <Newspaper className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Wellness News</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Stay updated with the latest news and trends in health and wellness
            </p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-8">
          {/* Filters */}
          <div className="bg-card rounded-lg shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search news..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Opening">Openings</SelectItem>
                  <SelectItem value="Research">Research</SelectItem>
                  <SelectItem value="Partnership">Partnerships</SelectItem>
                  <SelectItem value="Trends">Trends</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {filteredNews.length === 0 ? (
            <div className="text-center py-12">
              <Newspaper className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No news articles found</p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredNews.map((article) => (
                <Card 
                  key={article.id} 
                  className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/news/${article.id}`)}
                >
                  <div className="md:flex">
                    <div className="md:w-1/3 h-64 md:h-auto overflow-hidden">
                      <img 
                        src={article.image} 
                        alt={article.title}
                        className="w-full h-full object-cover hover:scale-110 transition-transform"
                      />
                    </div>
                    
                    <div className="p-6 md:w-2/3">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge>{article.category}</Badge>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-1" />
                          {article.date}
                        </div>
                      </div>
                      
                      <h3 className="text-2xl font-semibold mb-3 hover:text-primary transition-colors">{article.title}</h3>
                      <p className="text-muted-foreground">{article.summary}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default News;
