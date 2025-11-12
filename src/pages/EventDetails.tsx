import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, MapPin, Users, Clock, DollarSign, ArrowLeft, Share2, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFavoriteEvent } from "@/hooks/useFavorites";
import { useEventRegistration } from "@/hooks/useEventRegistration";

const EventDetails = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [registrationData, setRegistrationData] = useState({
    name: "",
    email: "",
    phone: "",
    guests: "1"
  });
  
  const { isFavorite, loading: favoriteLoading, toggleFavorite } = useFavoriteEvent(eventId || "");
  const { isRegistered, loading: registrationLoading, register } = useEventRegistration(eventId || "");

  // Mock event data
  const events: Record<string, any> = {
    "yoga-meditation-workshop": {
      title: "Yoga & Meditation Workshop",
      date: "Dec 20, 2024",
      time: "10:00 AM - 12:00 PM",
      location: "Cairo",
      venue: "Zen Fitness Studio",
      address: "123 Wellness Street, Zamalek, Cairo",
      attendees: 24,
      maxAttendees: 30,
      price: 150,
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1200&auto=format&fit=crop",
      category: "Wellness",
      host: "Zen Fitness Studio",
      description: "Join us for a transformative 2-hour workshop combining ancient yoga practices with modern meditation techniques. Perfect for beginners and experienced practitioners alike.",
      fullDescription: "This comprehensive workshop will guide you through:\n\n• Foundational yoga poses and proper alignment\n• Breathing techniques for stress reduction\n• Guided meditation practices\n• Mindfulness exercises for daily life\n\nOur experienced instructors will provide personalized attention to ensure you get the most from your practice. All equipment provided.",
      whatToBring: ["Comfortable clothing", "Water bottle", "Open mind"],
      instructor: "Sarah Ahmed - Certified Yoga Instructor with 10+ years experience"
    }
  };

  const event = events[eventId || ""];

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await register();
    if (success) {
      toast({
        title: "Registration Successful!",
        description: `You've registered for ${event.title}. Check your email for confirmation.`
      });
      setRegistrationData({ name: "", email: "", phone: "", guests: "1" });
    }
  };

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Event Not Found</h1>
            <Button onClick={() => navigate("/events")}>Back to Events</Button>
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
            src={event.image} 
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>

        <div className="container mx-auto px-4 -mt-20 relative z-10 pb-12">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => navigate("/events")}
            className="mb-4 bg-background/80 backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Events
          </Button>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <Card className="p-6 md:p-8 bg-background">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex gap-2">
                    <Badge>{event.category}</Badge>
                    {event.price === 0 ? (
                      <Badge variant="secondary">Free</Badge>
                    ) : (
                      <Badge variant="outline">EGP {event.price}</Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggleFavorite}
                      disabled={favoriteLoading}
                      className={isFavorite ? "text-destructive" : ""}
                    >
                      <Heart className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`} />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Share2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                <h1 className="text-3xl md:text-4xl font-bold mb-4">{event.title}</h1>
                <p className="text-lg text-muted-foreground mb-6">Hosted by {event.host}</p>

                {/* Event Details Grid */}
                <div className="grid md:grid-cols-2 gap-4 mb-8">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-primary mt-1 shrink-0" />
                    <div>
                      <p className="font-medium">Date & Time</p>
                      <p className="text-sm text-muted-foreground">{event.date}</p>
                      <p className="text-sm text-muted-foreground">{event.time}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-1 shrink-0" />
                    <div>
                      <p className="font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">{event.venue}</p>
                      <p className="text-sm text-muted-foreground">{event.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-primary mt-1 shrink-0" />
                    <div>
                      <p className="font-medium">Attendees</p>
                      <p className="text-sm text-muted-foreground">
                        {event.attendees} / {event.maxAttendees} registered
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <DollarSign className="w-5 h-5 text-primary mt-1 shrink-0" />
                    <div>
                      <p className="font-medium">Price</p>
                      <p className="text-sm text-muted-foreground">
                        {event.price === 0 ? "Free" : `EGP ${event.price} per person`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* About Section */}
                <div className="mb-8">
                  <h2 className="text-2xl font-bold mb-4">About This Event</h2>
                  <p className="text-muted-foreground whitespace-pre-line">{event.fullDescription}</p>
                </div>

                {/* What to Bring */}
                <div className="mb-8">
                  <h2 className="text-2xl font-bold mb-4">What to Bring</h2>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    {event.whatToBring.map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Instructor */}
                <div>
                  <h2 className="text-2xl font-bold mb-4">Your Instructor</h2>
                  <p className="text-muted-foreground">{event.instructor}</p>
                </div>
              </Card>
            </div>

            {/* Registration Sidebar */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-4">
                <h3 className="text-xl font-bold mb-4">Register for Event</h3>
                <form onSubmit={handleRegistration} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={registrationData.name}
                      onChange={(e) => setRegistrationData({ ...registrationData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={registrationData.email}
                      onChange={(e) => setRegistrationData({ ...registrationData, email: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={registrationData.phone}
                      onChange={(e) => setRegistrationData({ ...registrationData, phone: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="guests">Number of Guests</Label>
                    <Input
                      id="guests"
                      type="number"
                      min="1"
                      max={event.maxAttendees - event.attendees}
                      value={registrationData.guests}
                      onChange={(e) => setRegistrationData({ ...registrationData, guests: e.target.value })}
                      required
                    />
                  </div>

                  {event.price > 0 && (
                    <div className="pt-4 border-t">
                      <div className="flex justify-between mb-2">
                        <span>Price per person:</span>
                        <span className="font-semibold">EGP {event.price}</span>
                      </div>
                      <div className="flex justify-between mb-2">
                        <span>Guests:</span>
                        <span className="font-semibold">{registrationData.guests}</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total:</span>
                        <span>EGP {event.price * parseInt(registrationData.guests)}</span>
                      </div>
                    </div>
                  )}

                  <Button type="submit" className="w-full" disabled={registrationLoading || isRegistered}>
                    {isRegistered ? "Already Registered" : "Complete Registration"}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    {event.maxAttendees - event.attendees} spots remaining
                  </p>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EventDetails;
