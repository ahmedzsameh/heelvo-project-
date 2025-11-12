import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Gift, Clock } from "lucide-react";

const Offers = () => {
  const offers = [
    {
      title: "50% Off Spa Treatment",
      store: "Serenity Spa",
      description: "Enjoy half-price on any spa treatment this month",
      validUntil: "Dec 31, 2024",
      discount: "50% OFF",
      isPremium: true
    },
    {
      title: "Buy 1 Get 1 Free",
      store: "Organic Harvest",
      description: "Get a free smoothie with any salad purchase",
      validUntil: "Dec 25, 2024",
      discount: "BOGO",
      isPremium: false
    },
    {
      title: "3 Months for Price of 2",
      store: "Zen Fitness Studio",
      description: "Sign up for 3 months and get 1 month free",
      validUntil: "Dec 20, 2024",
      discount: "33% OFF",
      isPremium: true
    },
    {
      title: "Free Health Checkup",
      store: "HealthCare Plus",
      description: "Complimentary health screening with consultation",
      validUntil: "Jan 15, 2025",
      discount: "FREE",
      isPremium: false
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4 text-center">
            <Gift className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Special Offers</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover exclusive deals and promotions from your favorite wellness stores
            </p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {offers.map((offer, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{offer.title}</h3>
                    <p className="text-sm text-muted-foreground">{offer.store}</p>
                  </div>
                  <Badge className="bg-primary">{offer.discount}</Badge>
                </div>
                
                {offer.isPremium && (
                  <Badge className="mb-3 bg-secondary">Premium Exclusive</Badge>
                )}
                
                <p className="text-sm mb-4">{offer.description}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 mr-1" />
                    Valid until {offer.validUntil}
                  </div>
                  <Button>Claim Offer</Button>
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

export default Offers;
