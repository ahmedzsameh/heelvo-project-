import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gift, Crown, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const PremiumSection = () => {
  const benefits = [
    {
      icon: Gift,
      title: "Exclusive Vouchers",
      description: "Access premium deals not available to regular users"
    },
    {
      icon: Crown,
      title: "VIP Treatment",
      description: "Priority booking and customer support"
    },
    {
      icon: Zap,
      title: "Early Access",
      description: "Be the first to discover new stores and offers"
    }
  ];

  return (
    <section className="py-20 relative overflow-hidden">
      <div 
        className="absolute inset-0 opacity-95"
        style={{
          background: 'linear-gradient(135deg, hsl(var(--premium-gradient-start)), hsl(var(--premium-gradient-end)))'
        }}
      />
      
      <div className="container relative z-10 mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <Badge className="mb-4 bg-white/20 text-white border-white/30">
            PREMIUM EXCLUSIVE
          </Badge>
          
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Get Exclusive Vouchers<br />Up to 50% OFF
          </h2>
          
          <p className="text-xl text-white/90 mb-12 max-w-3xl">
            From your favourite health stores and gyms! Join HEELVO Premium and unlock incredible savings on wellness products and services.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {benefits.map((benefit) => (
              <Card key={benefit.title} className="p-6 bg-white/10 backdrop-blur border-white/20 text-white">
                <benefit.icon className="h-10 w-10 mb-4" />
                <h3 className="font-semibold text-lg mb-2">{benefit.title}</h3>
                <p className="text-white/80 text-sm">{benefit.description}</p>
              </Card>
            ))}
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <Link to="/premium">
              <Button size="lg" className="bg-white text-secondary hover:bg-white/90">
                Subscribe to Premium
              </Button>
            </Link>
            <span className="text-white/90">
              Starting from EGP 99/month • Cancel anytime • 7-day free trial
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PremiumSection;
