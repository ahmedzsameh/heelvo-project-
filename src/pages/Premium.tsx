import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Crown } from "lucide-react";

const Premium = () => {
  const features = [
    "Up to 50% off at premium wellness stores",
    "Exclusive access to premium-only offers and coupons",
    "Priority customer support",
    "Early access to new store partnerships",
    "Special event invitations and workshops",
    "VIP booking privileges",
    "Monthly wellness newsletter with expert tips",
    "Access to premium content and guides"
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div 
          className="py-20 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, hsl(var(--premium-gradient-start)), hsl(var(--premium-gradient-end)))'
          }}
        >
          <div className="container mx-auto px-4 text-center relative z-10">
            <Crown className="h-20 w-20 mx-auto mb-6 text-white" />
            <h1 className="text-5xl font-bold mb-4 text-white">Heelvo Premium</h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
              Unlock exclusive benefits and save up to 50% on wellness services
            </p>
            
            <div className="inline-block bg-white/10 backdrop-blur rounded-lg px-6 py-3 mb-8">
              <p className="text-white text-sm">7-day free trial • Cancel anytime</p>
            </div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-16">
          <Card className="max-w-4xl mx-auto p-8">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-6">Premium Benefits</h2>
                <ul className="space-y-4">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-muted/50 rounded-lg p-6 flex flex-col justify-center">
                <div className="text-center mb-6">
                  <div className="text-5xl font-bold mb-2">EGP 99</div>
                  <div className="text-muted-foreground">per month</div>
                </div>
                
                <Button size="lg" className="w-full mb-4">
                  Start Free Trial
                </Button>
                
                <p className="text-sm text-center text-muted-foreground">
                  First 7 days free, then EGP 99/month. Cancel anytime.
                </p>
              </div>
            </div>
            
            <div className="border-t border-border pt-8">
              <h3 className="text-xl font-semibold mb-4">Frequently Asked Questions</h3>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-medium mb-1">Can I cancel anytime?</p>
                  <p className="text-muted-foreground">Yes, you can cancel your subscription at any time with no penalties.</p>
                </div>
                <div>
                  <p className="font-medium mb-1">How does the free trial work?</p>
                  <p className="text-muted-foreground">You get full access to Premium features for 7 days. Cancel before the trial ends to avoid charges.</p>
                </div>
                <div>
                  <p className="font-medium mb-1">What payment methods do you accept?</p>
                  <p className="text-muted-foreground">We accept all major credit cards, debit cards, and mobile wallet payments.</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Premium;
