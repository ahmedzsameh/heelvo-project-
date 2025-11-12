import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Store, CheckCircle } from "lucide-react";

const Join = () => {
  const benefits = [
    "Reach thousands of health-conscious customers",
    "Manage your offers and coupons easily",
    "Get featured on our platform",
    "Access to analytics and insights",
    "Promotional support and marketing",
    "Join a trusted wellness community"
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4 text-center">
            <Store className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Partner With Heelvo</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join our platform and connect with customers passionate about wellness
            </p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-16">
          <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            <div>
              <h2 className="text-3xl font-bold mb-6">Why Join Heelvo?</h2>
              <ul className="space-y-4 mb-8">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
              
              <div className="bg-muted/50 rounded-lg p-6">
                <h3 className="font-semibold mb-2">Who can join?</h3>
                <p className="text-sm text-muted-foreground">
                  Gyms, spas, organic food stores, wellness clinics, yoga studios, health cafes, 
                  and any business focused on promoting health and wellbeing.
                </p>
              </div>
            </div>
            
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">Apply to Join</h2>
              <form className="space-y-4">
                <div>
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input id="businessName" placeholder="Enter your business name" />
                </div>
                
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" placeholder="e.g., Gym, Spa, Organic Store" />
                </div>
                
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" placeholder="City, Area" />
                </div>
                
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="your@email.com" />
                </div>
                
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" type="tel" placeholder="+20 XXX XXX XXXX" />
                </div>
                
                <div>
                  <Label htmlFor="description">Tell us about your business</Label>
                  <Textarea 
                    id="description" 
                    placeholder="What makes your business unique?"
                    rows={4}
                  />
                </div>
                
                <Button type="submit" className="w-full" size="lg">
                  Submit Application
                </Button>
                
                <p className="text-xs text-center text-muted-foreground">
                  We'll review your application and get back to you within 2-3 business days.
                </p>
              </form>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Join;
