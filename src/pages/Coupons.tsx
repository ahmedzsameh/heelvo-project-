import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Ticket } from "lucide-react";

const Coupons = () => {
  const coupons = [
    {
      code: "WELLNESS50",
      title: "50% Off First Visit",
      store: "Zen Fitness Studio",
      description: "Get 50% off your first month membership",
      isPremium: true
    },
    {
      code: "ORGANIC20",
      title: "20% Off Orders",
      store: "Organic Harvest",
      description: "Use this code for 20% off orders over EGP 200",
      isPremium: false
    },
    {
      code: "SPALUXE",
      title: "Luxury Package Discount",
      store: "Serenity Spa",
      description: "EGP 500 off luxury spa packages",
      isPremium: true
    },
    {
      code: "HEALTH15",
      title: "Healthcare Discount",
      store: "HealthCare Plus",
      description: "15% off all consultations and treatments",
      isPremium: false
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4 text-center">
            <Ticket className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Discount Coupons</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Save money with exclusive coupon codes from wellness partners
            </p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {coupons.map((coupon, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="font-mono text-lg px-4 py-1">
                        {coupon.code}
                      </Badge>
                      {coupon.isPremium && (
                        <Badge className="bg-secondary">Premium</Badge>
                      )}
                    </div>
                    <h3 className="text-xl font-semibold mb-1">{coupon.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{coupon.store}</p>
                  </div>
                  <Ticket className="h-8 w-8 text-primary" />
                </div>
                
                <p className="text-sm mb-4">{coupon.description}</p>
                
                <Button className="w-full">Copy Code</Button>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Coupons;
