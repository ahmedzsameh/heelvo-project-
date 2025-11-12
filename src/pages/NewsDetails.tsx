import { useParams, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, Share2, Heart } from "lucide-react";
import { useFavoriteArticle } from "@/hooks/useFavorites";

const NewsDetails = () => {
  const { newsId } = useParams();
  const navigate = useNavigate();
  const { isFavorite, loading, toggleFavorite } = useFavoriteArticle(newsId || "", "news");

  // Mock news data
  const newsArticles: Record<string, any> = {
    "wellness-center-cairo": {
      title: "New Wellness Center Opens in Cairo Downtown",
      date: "Dec 18, 2024",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&auto=format&fit=crop",
      category: "Opening",
      content: `Cairo welcomed its newest wellness destination today as the state-of-the-art Harmony Wellness Center opened its doors in the heart of downtown.

## Comprehensive Health Services

The 5,000 square meter facility offers an extensive range of services designed to support holistic health and wellness. From cutting-edge fitness equipment and personal training services to luxurious spa treatments and expert nutritional counseling, the center aims to be a one-stop destination for all wellness needs.

"We wanted to create a space where people could focus on every aspect of their health," said Amira Hassan, the center's founder and CEO. "Too often, fitness, nutrition, and mental wellness are treated as separate concerns. Our integrated approach allows members to work on all aspects of their wellbeing under one roof."

## Modern Facilities

The center features:
- A fully equipped gym with the latest cardio and strength training equipment
- Dedicated yoga and pilates studios
- A heated indoor pool
- Spa facilities including massage rooms and treatment areas
- Consultation rooms for nutritionists and wellness coaches
- A healthy café serving organic, locally-sourced meals

## Community Focus

Beyond individual services, the Harmony Wellness Center will host regular community events, workshops, and classes. Topics will range from stress management and meditation to healthy cooking demonstrations and fitness challenges.

"We're not just building a gym or a spa," Hassan emphasized. "We're creating a community of people who support each other's wellness journeys."

## Opening Promotions

To celebrate the opening, the center is offering special founding member rates for the first 100 signups, along with complimentary wellness assessments and personalized health plans.

The Harmony Wellness Center is located at 45 Tahrir Street, Downtown Cairo, and is open seven days a week from 6 AM to 10 PM.`
    }
  };

  const article = newsArticles[newsId || ""];

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
            <Button onClick={() => navigate("/news")}>Back to News</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero Image */}
        <div className="relative h-96 overflow-hidden">
          <img 
            src={article.image} 
            alt={article.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>

        <div className="container mx-auto px-4 -mt-20 relative z-10 pb-12">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => navigate("/news")}
            className="mb-4 bg-background/80 backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to News
          </Button>

          <div className="max-w-4xl mx-auto">
            <Card className="p-6 md:p-12 bg-background">
              {/* Header */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <Badge>{article.category}</Badge>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggleFavorite}
                      disabled={loading}
                      className={isFavorite ? "text-destructive" : ""}
                    >
                      <Heart className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`} />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Share2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
                
                <h1 className="text-3xl md:text-4xl font-bold mb-4">{article.title}</h1>
                
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{article.date}</span>
                </div>
              </div>

              {/* Content */}
              <div className="prose prose-lg max-w-none">
                {article.content.split('\n\n').map((paragraph: string, index: number) => {
                  if (paragraph.startsWith('##')) {
                    return <h2 key={index} className="text-2xl font-bold mt-8 mb-4">{paragraph.replace('## ', '')}</h2>;
                  } else if (paragraph.startsWith('-')) {
                    const items = paragraph.split('\n');
                    return (
                      <ul key={index} className="list-disc list-inside space-y-2 mb-4">
                        {items.map((item, i) => (
                          <li key={i} className="text-muted-foreground">{item.replace('- ', '')}</li>
                        ))}
                      </ul>
                    );
                  } else {
                    return <p key={index} className="text-muted-foreground mb-4 leading-relaxed">{paragraph}</p>;
                  }
                })}
              </div>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NewsDetails;
