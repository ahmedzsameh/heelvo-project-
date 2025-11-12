import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Newspaper, Calendar } from "lucide-react";

const News = () => {
  const news = [
    {
      title: "New Wellness Center Opens in Cairo Downtown",
      summary: "State-of-the-art facility offers comprehensive health services including fitness, spa, and nutritional counseling...",
      date: "Dec 18, 2024",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&auto=format&fit=crop",
      category: "Opening"
    },
    {
      title: "Study Shows Benefits of Regular Exercise on Mental Health",
      summary: "New research published this week highlights the positive impact of consistent physical activity on reducing anxiety and depression...",
      date: "Dec 16, 2024",
      image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&auto=format&fit=crop",
      category: "Research"
    },
    {
      title: "Heelvo Partners with Top Gyms for Premium Memberships",
      summary: "Premium subscribers now get exclusive access to 50+ fitness centers across Egypt at no additional cost...",
      date: "Dec 14, 2024",
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop",
      category: "Partnership"
    },
    {
      title: "Organic Food Market Growing Rapidly in Egypt",
      summary: "Consumer demand for organic products continues to rise as health consciousness increases nationwide...",
      date: "Dec 11, 2024",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop",
      category: "Trends"
    }
  ];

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
        
        <div className="container mx-auto px-4 py-12">
          <div className="space-y-6">
            {news.map((article, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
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
                    
                    <h3 className="text-2xl font-semibold mb-3">{article.title}</h3>
                    <p className="text-muted-foreground">{article.summary}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default News;
