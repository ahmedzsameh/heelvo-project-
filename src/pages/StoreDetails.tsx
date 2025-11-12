import { useParams, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, Phone, Mail, Clock, ArrowLeft } from "lucide-react";

const StoreDetails = () => {
  const { storeName } = useParams();
  const navigate = useNavigate();
  
  // Mock store data - in production this would come from a database
  const stores: Record<string, any> = {
    "zen-fitness-studio": {
      name: "Zen Fitness Studio",
      category: "Fitness",
      location: "Cairo, Egypt",
      address: "123 Wellness Street, Zamalek, Cairo",
      rating: 4.8,
      reviews: 124,
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop",
      isPremium: true,
      phone: "+20 123 456 7890",
      email: "info@zenfitness.com",
      hours: "6:00 AM - 10:00 PM",
      description: "State-of-the-art fitness studio offering personalized training, group classes, and wellness programs. Our experienced trainers are dedicated to helping you achieve your health and fitness goals.",
      amenities: ["Personal Training", "Group Classes", "Sauna", "Locker Rooms", "Juice Bar"],
      images: [
        "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1571902943202-507ec2618e8b?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&auto=format&fit=crop"
      ]
    },
    "serenity-spa": {
      name: "Serenity Spa",
      category: "Spa & Beauty",
      location: "Alexandria, Egypt",
      address: "456 Relaxation Avenue, Alexandria",
      rating: 4.9,
      reviews: 98,
      image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop",
      isPremium: true,
      phone: "+20 234 567 8901",
      email: "contact@serenityspa.com",
      hours: "9:00 AM - 9:00 PM",
      description: "Luxury spa offering rejuvenating treatments, massages, and beauty services in a tranquil environment. Experience ultimate relaxation and pampering.",
      amenities: ["Massage Therapy", "Facial Treatments", "Body Wraps", "Manicure & Pedicure", "Steam Room"],
      images: [
        "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop"
      ]
    },
    "organic-harvest": {
      name: "Organic Harvest",
      category: "Organic Food",
      location: "Giza, Egypt",
      address: "789 Green Street, Dokki, Giza",
      rating: 4.7,
      reviews: 156,
      image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&auto=format&fit=crop",
      isPremium: false,
      phone: "+20 345 678 9012",
      email: "hello@organicharvest.com",
      hours: "8:00 AM - 8:00 PM",
      description: "Fresh organic produce, healthy meals, and natural products. We source locally and sustainably to bring you the best quality organic food.",
      amenities: ["Fresh Produce", "Organic Groceries", "Healthy Meals", "Smoothie Bar", "Vegan Options"],
      images: [
        "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop"
      ]
    },
    "healthcare-plus": {
      name: "HealthCare Plus",
      category: "Healthcare",
      location: "Cairo, Egypt",
      address: "321 Medical Center, Nasr City, Cairo",
      rating: 4.6,
      reviews: 87,
      image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop",
      isPremium: false,
      phone: "+20 456 789 0123",
      email: "info@healthcareplus.com",
      hours: "24/7",
      description: "Comprehensive healthcare services with experienced medical professionals. We offer consultations, diagnostic services, and preventive care programs.",
      amenities: ["General Consultations", "Diagnostic Lab", "Pharmacy", "Health Checkups", "Emergency Services"],
      images: [
        "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop"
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
        <div className="container mx-auto px-4 py-8">
          <Button 
            variant="ghost" 
            className="mb-6"
            onClick={() => navigate("/stores")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Stores
          </Button>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="relative h-96 rounded-lg overflow-hidden">
                <img 
                  src={store.image} 
                  alt={store.name}
                  className="w-full h-full object-cover"
                />
                {store.isPremium && (
                  <Badge className="absolute top-4 right-4 bg-secondary">
                    Premium Partner
                  </Badge>
                )}
              </div>

              {store.images.length > 1 && (
                <div className="grid grid-cols-3 gap-4">
                  {store.images.slice(1).map((img: string, idx: number) => (
                    <div key={idx} className="h-32 rounded-lg overflow-hidden">
                      <img 
                        src={img} 
                        alt={`${store.name} ${idx + 2}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">About</h2>
                <p className="text-muted-foreground mb-6">{store.description}</p>
                
                <h3 className="text-xl font-semibold mb-3">Amenities & Services</h3>
                <div className="flex flex-wrap gap-2">
                  {store.amenities.map((amenity: string) => (
                    <Badge key={amenity} variant="outline">{amenity}</Badge>
                  ))}
                </div>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{store.name}</h1>
                    <Badge variant="outline" className="mb-2">{store.category}</Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-lg font-semibold">{store.rating}</span>
                    <span className="text-sm text-muted-foreground">({store.reviews})</span>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">{store.address}</p>
                      <p className="text-sm text-muted-foreground">{store.location}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <a href={`tel:${store.phone}`} className="hover:text-primary">
                      {store.phone}
                    </a>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <a href={`mailto:${store.email}`} className="hover:text-primary">
                      {store.email}
                    </a>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <span>{store.hours}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button className="w-full" size="lg">Book Now</Button>
                  <Button className="w-full" variant="outline" size="lg">Contact Store</Button>
                </div>
              </Card>

              <Card className="p-6 bg-primary/5 border-primary/20">
                <h3 className="font-semibold mb-2">Special Offers</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Check out exclusive offers and coupons for this store
                </p>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => navigate("/offers")}
                >
                  View Offers
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default StoreDetails;
