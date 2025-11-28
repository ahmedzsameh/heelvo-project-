import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Star, Phone, Mail, Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { Rating } from 'react-simple-star-rating';
import useEmblaCarousel from 'embla-carousel-react';
import { CouponItem } from "@/components/CouponItem";
import { RedeemPinDialog } from "@/components/RedeemPinDialog";
import { useToast } from "@/hooks/use-toast";

const StoreDetails = () => {
  const { storeName } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isFavorite, setIsFavorite] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [redeemedCoupons, setRedeemedCoupons] = useState<string[]>([]);
  const [redeemDialogOpen, setRedeemDialogOpen] = useState(false);
  const [selectedCouponForRedeem, setSelectedCouponForRedeem] = useState<any>(null);
  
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
      gallery: [
        "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1571902943202-507ec2618e8b?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&auto=format&fit=crop"
      ],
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
        { 
          id: "zen-1", 
          code: "WELLNESS50", 
          title: "EGP 100 Off First Month",
          description: "50% off first month membership",
          discount: "EGP 100 OFF",
          expiresIn: "Expires in 16 days"
        },
        { 
          id: "zen-2", 
          code: "WELLNESS51", 
          title: "Free Personal Training Session",
          description: "Get a free personal training session with any membership",
          discount: "FREE SESSION",
          expiresIn: "Expires in 20 days"
        }
      ],
      locations: [
        { name: "Main Branch", address: "123 Wellness Street, Zamalek, Cairo", phone: "+20 123 456 7890", isMain: true, lat: 30.0444, lng: 31.2357 }
      ],
      articles: [
        { title: "Benefits of Personal Training", excerpt: "Discover how personal training can transform your fitness journey..." }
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
      gallery: [
        "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&auto=format&fit=crop"
      ],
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
        { 
          id: "spa-1", 
          code: "SPALUXE", 
          title: "EGP 100 Off Any 90-Min Massage",
          description: "EGP 500 off luxury spa packages",
          discount: "EGP 100 OFF",
          expiresIn: "Expires in 16 days"
        },
        { 
          id: "spa-2", 
          code: "SPALUXE100", 
          title: "Luxury Package Discount",
          description: "EGP 500 off luxury spa packages",
          discount: "EGP 500 OFF",
          expiresIn: "Expires in 12 days"
        }
      ],
      locations: [
        { name: "Serenity Marina", address: "Dubai Marina Walk, Dubai", phone: "+971-4-555-0222", isMain: true, lat: 25.0808, lng: 55.1395 },
        { name: "Serenity Downtown", address: "Downtown Dubai", phone: "+971-4-555-0223", isMain: false, lat: 25.1972, lng: 55.2744 },
        { name: "location 3", address: "as, sa", phone: "", isMain: false, lat: 25.0, lng: 55.0 }
      ],
      articles: [
        { title: "The Art of Relaxation", excerpt: "Learn ancient spa techniques for ultimate wellness..." }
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
      gallery: [
        "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop"
      ],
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
        { name: "Main Store", address: "789 Green Street, Dokki, Giza", phone: "+20 345 678 9012", isMain: true, lat: 30.0444, lng: 31.2089 }
      ],
      articles: [
        { title: "Organic Living Guide", excerpt: "Everything you need to know about switching to organic..." }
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
      gallery: [
        "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop"
      ],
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
        { name: "Main Clinic", address: "321 Medical Center, Nasr City, Cairo", phone: "+20 456 789 0123", isMain: true, lat: 30.0626, lng: 31.3462 }
      ],
      articles: [
        { title: "Preventive Healthcare Tips", excerpt: "Stay healthy with these evidence-based health practices..." }
      ]
    }
  };

  const store = stores[storeName || ""];

  const scrollPrev = () => emblaApi?.scrollPrev();
  const scrollNext = () => emblaApi?.scrollNext();

  const handleRedeem = (couponId: string) => {
    const coupon = store?.coupons.find((c: any) => c.id === couponId);
    if (coupon) {
      setSelectedCouponForRedeem(coupon);
      setRedeemDialogOpen(true);
    }
  };

  const confirmRedeem = () => {
    if (selectedCouponForRedeem) {
      setRedeemedCoupons(prev => [...prev, selectedCouponForRedeem.id]);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast({
        title: "Rating required",
        description: "Please select a star rating before submitting your review.",
        variant: "destructive"
      });
      return;
    }
    toast({
      title: "Review submitted",
      description: "Thank you for your feedback!"
    });
    setRating(0);
    setReview("");
  };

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

        {/* Photo Gallery Slider */}
        <div className="container mx-auto px-4 -mt-10 relative z-10 mb-8">
          <div className="overflow-hidden rounded-lg" ref={emblaRef}>
            <div className="flex">
              {store.gallery.map((image: string, index: number) => (
                <div key={index} className="flex-[0_0_100%] min-w-0 md:flex-[0_0_50%] lg:flex-[0_0_33.33%] px-2">
                  <div className="h-48 rounded-lg overflow-hidden bg-background">
                    <img 
                      src={image} 
                      alt={`${store.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-2 mt-4">
            <Button variant="outline" size="icon" onClick={scrollPrev}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={scrollNext}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Store Info Card */}
        <div className="container mx-auto px-4 max-w-7xl">
          <Card className="relative mb-8 p-4 md:p-6 bg-background">
            <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6">
              {/* Logo */}
              <div className="relative flex-shrink-0">
                <div className="h-20 w-20 md:h-24 md:w-24 rounded-full border-4 border-background overflow-hidden bg-white">
                  <img 
                    src={store.logo} 
                    alt={`${store.name} logo`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Store Details */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-4">
                  <div className="min-w-0 flex-1">
                    <h1 className="text-2xl md:text-3xl font-bold mb-2 break-words">{store.name}</h1>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-3">
                      <a href={`tel:${store.phone}`} className="flex items-center gap-2 text-muted-foreground hover:text-primary">
                        <Phone className="h-4 w-4 flex-shrink-0" />
                        <span className="text-sm truncate">{store.phone}</span>
                      </a>
                      <a href={`mailto:${store.email}`} className="flex items-center gap-2 text-muted-foreground hover:text-primary">
                        <Mail className="h-4 w-4 flex-shrink-0" />
                        <span className="text-sm truncate">{store.email}</span>
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                      <span className="font-semibold">{store.rating}</span>
                      <span className="text-sm text-muted-foreground">({store.reviews} reviews)</span>
                    </div>
                  </div>
                  
                  <Button 
                    variant={isFavorite ? "default" : "outline"} 
                    size="icon"
                    onClick={() => setIsFavorite(!isFavorite)}
                    className="flex-shrink-0"
                  >
                    <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
                  </Button>
                </div>
                
                <p className="text-muted-foreground break-words">{store.description}</p>
              </div>
            </div>
          </Card>

          {/* Tabs Section */}
          <Tabs defaultValue="menu" className="mb-12 max-w-7xl">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent overflow-x-auto">
              <TabsTrigger value="menu" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary whitespace-nowrap">
                Menu
              </TabsTrigger>
              <TabsTrigger value="offers" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary whitespace-nowrap">
                Offers
              </TabsTrigger>
              <TabsTrigger value="coupons" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary whitespace-nowrap">
                Coupons
                {store.coupons.length > 0 && (
                  <Badge className="ml-2" variant="secondary">{store.coupons.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="events" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary whitespace-nowrap">
                Events
              </TabsTrigger>
              <TabsTrigger value="articles" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary whitespace-nowrap">
                Articles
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
              <Card className="overflow-hidden">
                {store.coupons.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No coupons available at this time
                  </div>
                ) : (
                  <div>
                    {store.coupons.map((coupon: any) => (
                      <CouponItem
                        key={coupon.id}
                        {...coupon}
                        isRedeemed={redeemedCoupons.includes(coupon.id)}
                        onRedeem={handleRedeem}
                      />
                    ))}
                  </div>
                )}
              </Card>
            </TabsContent>

            <TabsContent value="events" className="mt-6">
              <div className="text-center py-12">
                <p className="text-muted-foreground">No upcoming events at this time.</p>
              </div>
            </TabsContent>

            <TabsContent value="articles" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {store.articles.map((article: any, index: number) => (
                  <Card key={index} className="p-6 cursor-pointer hover:shadow-lg transition-shadow">
                    <h3 className="text-xl font-semibold mb-2">{article.title}</h3>
                    <p className="text-muted-foreground">{article.excerpt}</p>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {/* Location Section */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12 max-w-7xl">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <MapPin className="h-6 w-6" />
                Location Map
              </h2>
              <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center mb-4 relative overflow-hidden">
                {/* Placeholder Map - Replace with actual map implementation */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100" />
                {store.locations.map((location: any, idx: number) => (
                  <div
                    key={idx}
                    className={`absolute ${idx === 0 ? 'top-1/2 left-1/2' : idx === 1 ? 'top-1/3 left-2/3' : 'top-2/3 left-1/3'} transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110`}
                    onClick={() => setSelectedLocation(idx)}
                  >
                    <div className={`h-8 w-8 rounded-full ${selectedLocation === idx ? 'bg-primary' : 'bg-red-500'} flex items-center justify-center shadow-lg`}>
                      <MapPin className="h-5 w-5 text-white" />
                    </div>
                    {selectedLocation === idx && (
                      <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-white p-2 rounded shadow-lg whitespace-nowrap text-xs">
                        {location.name}
                      </div>
                    )}
                  </div>
                ))}
                <div className="absolute bottom-2 right-2 text-xs text-muted-foreground bg-white/80 px-2 py-1 rounded">
                  Click pins for details
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">{store.locations[selectedLocation].name}</p>
                  <p className="text-sm text-muted-foreground">{store.locations[selectedLocation].address}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <MapPin className="h-6 w-6" />
                Our Locations
              </h2>
              <div className="space-y-4">
                {store.locations.map((location: any, index: number) => (
                  <div 
                    key={index} 
                    className={`border border-border rounded-lg p-4 cursor-pointer transition-colors ${selectedLocation === index ? 'bg-primary/5 border-primary' : 'hover:bg-muted/50'}`}
                    onClick={() => setSelectedLocation(index)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold">{location.name}</h3>
                      {location.isMain && (
                        <Badge variant="secondary">Main</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{location.address}</p>
                    {location.phone && (
                      <a href={`tel:${location.phone}`} className="text-sm text-primary hover:underline">
                        {location.phone}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Reviews Section */}
          <Card className="p-4 md:p-6 mb-12 max-w-7xl">
            <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
            
            {/* Write a Review Form */}
            <div className="mb-8 pb-8 border-b border-border">
              <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Your Rating</label>
                  <Rating
                    onClick={setRating}
                    initialValue={rating}
                    size={30}
                    transition
                    fillColor="#16a34a"
                    emptyColor="#e5e7eb"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Your Comment</label>
                  <Textarea
                    placeholder="Share your experience..."
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
                </div>
                
                <Button type="submit" disabled={!rating || !review.trim()}>
                  Submit Review
                </Button>
              </form>
            </div>

            {/* Reviews List */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Customer Reviews (0)</h3>
              <div className="text-center py-12">
                <div className="h-12 w-12 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <Star className="h-6 w-6 text-muted-foreground" />
                </div>
                <h4 className="text-xl font-semibold mb-2">No Reviews Yet</h4>
                <p className="text-muted-foreground">Be the first one to share your experience!</p>
              </div>
            </div>
          </Card>
        </div>
      </main>
      <Footer />

      <RedeemPinDialog
        open={redeemDialogOpen}
        onOpenChange={setRedeemDialogOpen}
        couponCode={selectedCouponForRedeem?.code || ""}
        onConfirm={confirmRedeem}
      />
    </div>
  );
};

export default StoreDetails;
