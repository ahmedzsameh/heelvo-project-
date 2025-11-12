import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Star, Phone, Mail, Heart, User } from "lucide-react";

const StoreDetails = () => {
  const { storeName } = useParams();
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  
  // Mock store data
  const stores: Record<string, any> = {
    "zen-fitness-studio": {
      name: "Zen Fitness Studio",
      category: "Fitness",
      location: "Cairo, Egypt",
      address: "123 Wellness Street, Zamalek, Cairo",
      rating: 4.8,
      reviews: 124,
      coverImage: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&auto=format&fit=crop",
      logo: "https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=200&auto=format&fit=crop",
      isPremium: true,
      phone: "+20 123 456 7890",
      email: "info@zenfitness.com",
      description: "State-of-the-art fitness studio offering personalized training, group classes, and wellness programs.",
      menu: [
        { name: "Personal Training", image: "https://images.unsplash.com/photo-1571902943202-507ec2618e8b?w=400&auto=format&fit=crop" },
        { name: "Group Classes", image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&auto=format&fit=crop" }
      ],
      offers: [
        { title: "50% Off First Month", description: "New members get 50% off their first month", validUntil: "Dec 31, 2024" }
      ],
      coupons: [
        { code: "WELLNESS50", description: "50% off first month membership" }
      ],
      locations: [
        { name: "Main Branch", address: "123 Wellness Street, Zamalek, Cairo", phone: "+20 123 456 7890", isMain: true }
      ]
    },
    "serenity-spa": {
      name: "Serenity Spa",
      category: "Spa & Beauty",
      location: "Alexandria, Egypt",
      address: "456 Relaxation Avenue, Alexandria",
      rating: 4.7,
      reviews: 189,
      coverImage: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop",
      logo: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=200&auto=format&fit=crop",
      isPremium: true,
      phone: "+971-4-555-0222",
      email: "guests@serenity.com",
      description: "Escape to tranquility at our luxurious spa, offering massages, facials, and body treatments.",
      menu: [
        { name: "Aromatherapy Massage", image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&auto=format&fit=crop" },
        { name: "Facial Treatment", image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&auto=format&fit=crop" }
      ],
      offers: [
        { title: "Spa Day Package", description: "Get 30% off full day spa package", validUntil: "Jan 15, 2025" }
      ],
      coupons: [
        { code: "SPALUXE", description: "EGP 500 off luxury spa packages" }
      ],
      locations: [
        { name: "Serenity Marina", address: "Dubai Marina Walk, Dubai", phone: "+971-4-555-0222", isMain: true },
        { name: "Serenity Downtown", address: "Downtown Dubai", phone: "+971-4-555-0223", isMain: false }
      ]
    },
    "organic-harvest": {
      name: "Organic Harvest",
      category: "Organic Food",
      location: "Giza, Egypt",
      address: "789 Green Street, Dokki, Giza",
      rating: 4.7,
      reviews: 156,
      coverImage: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&auto=format&fit=crop",
      logo: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop",
      isPremium: false,
      phone: "+20 345 678 9012",
      email: "hello@organicharvest.com",
      description: "Fresh organic produce, healthy meals, and natural products sourced locally and sustainably.",
      menu: [
        { name: "Organic Salads", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop" },
        { name: "Fresh Smoothies", image: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400&auto=format&fit=crop" }
      ],
      offers: [
        { title: "Buy 1 Get 1 Free", description: "Get a free smoothie with any salad purchase", validUntil: "Dec 25, 2024" }
      ],
      coupons: [
        { code: "ORGANIC20", description: "20% off orders over EGP 200" }
      ],
      locations: [
        { name: "Main Store", address: "789 Green Street, Dokki, Giza", phone: "+20 345 678 9012", isMain: true }
      ]
    },
    "healthcare-plus": {
      name: "HealthCare Plus",
      category: "Healthcare",
      location: "Cairo, Egypt",
      address: "321 Medical Center, Nasr City, Cairo",
      rating: 4.6,
      reviews: 87,
      coverImage: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&auto=format&fit=crop",
      logo: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=200&auto=format&fit=crop",
      isPremium: false,
      phone: "+20 456 789 0123",
      email: "info@healthcareplus.com",
      description: "Comprehensive healthcare services with experienced medical professionals and diagnostic facilities.",
      menu: [
        { name: "General Consultation", image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&auto=format&fit=crop" },
        { name: "Health Checkup", image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400&auto=format&fit=crop" }
      ],
      offers: [
        { title: "Free Health Checkup", description: "Complimentary health screening with consultation", validUntil: "Jan 15, 2025" }
      ],
      coupons: [
        { code: "HEALTH15", description: "15% off all consultations and treatments" }
      ],
      locations: [
        { name: "Main Clinic", address: "321 Medical Center, Nasr City, Cairo", phone: "+20 456 789 0123", isMain: true }
      ]
    }
  };

  const store = stores[storeName || ""];

  if (!store) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Store Not Found</h1>
            <Button onClick={() => navigate("/stores")}>Back to Stores</Button>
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
        {/* Cover Image */}
        <div className="relative h-80 overflow-hidden">
          <img 
            src={store.coverImage} 
            alt={store.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Store Info Card */}
        <div className="container mx-auto px-4">
          <Card className="relative -mt-20 mb-8 p-6 bg-background">
            <div className="flex items-start gap-6">
              {/* Logo */}
              <div className="relative -mt-16">
                <div className="h-32 w-32 rounded-full border-4 border-background overflow-hidden bg-white">
                  <img 
                    src={store.logo} 
                    alt={`${store.name} logo`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Store Details */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{store.name}</h1>
                    <div className="flex items-center gap-4 mb-3">
                      <a href={`tel:${store.phone}`} className="flex items-center gap-2 text-muted-foreground hover:text-primary">
                        <Phone className="h-4 w-4" />
                        <span className="text-sm">{store.phone}</span>
                      </a>
                      <a href={`mailto:${store.email}`} className="flex items-center gap-2 text-muted-foreground hover:text-primary">
                        <Mail className="h-4 w-4" />
                        <span className="text-sm">{store.email}</span>
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{store.rating}</span>
                      <span className="text-sm text-muted-foreground">({store.reviews} reviews)</span>
                    </div>
                  </div>
                  
                  <Button 
                    variant={isFavorite ? "default" : "outline"} 
                    size="icon"
                    onClick={() => setIsFavorite(!isFavorite)}
                  >
                    <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
                  </Button>
                </div>
                
                <p className="text-muted-foreground">{store.description}</p>
              </div>
            </div>
          </Card>

          {/* Tabs Section */}
          <Tabs defaultValue="menu" className="mb-12">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
              <TabsTrigger value="menu" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                Menu
              </TabsTrigger>
              <TabsTrigger value="offers" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                Offers
              </TabsTrigger>
              <TabsTrigger value="coupons" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                Coupons
                {store.coupons.length > 0 && (
                  <Badge className="ml-2" variant="secondary">{store.coupons.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="events" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                Events
              </TabsTrigger>
            </TabsList>

            <TabsContent value="menu" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {store.menu.map((item: any, index: number) => (
                  <Card key={index} className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow">
                    <div className="h-48 overflow-hidden">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-110 transition-transform"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold">{item.name}</h3>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="offers" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {store.offers.map((offer: any, index: number) => (
                  <Card key={index} className="p-6">
                    <h3 className="text-xl font-semibold mb-2">{offer.title}</h3>
                    <p className="text-muted-foreground mb-4">{offer.description}</p>
                    <p className="text-sm text-muted-foreground">Valid until: {offer.validUntil}</p>
                    <Button className="mt-4">Claim Offer</Button>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="coupons" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {store.coupons.map((coupon: any, index: number) => (
                  <Card key={index} className="p-6">
                    <Badge variant="outline" className="font-mono text-lg px-4 py-2 mb-4">
                      {coupon.code}
                    </Badge>
                    <p className="text-muted-foreground mb-4">{coupon.description}</p>
                    <Button className="w-full">Copy Code</Button>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="events" className="mt-6">
              <div className="text-center py-12">
                <p className="text-muted-foreground">No upcoming events at this time.</p>
              </div>
            </TabsContent>
          </Tabs>

          {/* Location Section */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Location Map</h2>
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center mb-4">
                <MapPin className="h-12 w-12 text-muted-foreground" />
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">{store.address}</p>
                  <p className="text-sm text-muted-foreground">{store.location}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Our Locations</h2>
              <div className="space-y-4">
                {store.locations.map((location: any, index: number) => (
                  <div key={index} className="border-b border-border pb-4 last:border-0 last:pb-0">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold">{location.name}</h3>
                      {location.isMain && (
                        <Badge variant="secondary">Main</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{location.address}</p>
                    <a href={`tel:${location.phone}`} className="text-sm text-primary hover:underline">
                      {location.phone}
                    </a>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Reviews Section */}
          <Card className="p-6 mb-12">
            <h2 className="text-2xl font-bold mb-4">Customer Reviews</h2>
            <div className="text-center py-12">
              <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Reviews Yet</h3>
              <p className="text-muted-foreground mb-4">Be the first one to share your experience!</p>
              <Button>Write a Review</Button>
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default StoreDetails;
