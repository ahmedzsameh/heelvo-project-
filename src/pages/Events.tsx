import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users } from "lucide-react";

const Events = () => {
  const events = [
    {
      title: "Yoga & Meditation Workshop",
      date: "Dec 20, 2024",
      time: "10:00 AM - 12:00 PM",
      location: "Zen Fitness Studio, Cairo",
      attendees: 24,
      maxAttendees: 30,
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&auto=format&fit=crop",
      category: "Wellness"
    },
    {
      title: "Organic Cooking Class",
      date: "Dec 22, 2024",
      time: "2:00 PM - 5:00 PM",
      location: "Organic Harvest, Giza",
      attendees: 12,
      maxAttendees: 15,
      image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&auto=format&fit=crop",
      category: "Nutrition"
    },
    {
      title: "Mental Health Awareness Seminar",
      date: "Dec 25, 2024",
      time: "6:00 PM - 8:00 PM",
      location: "HealthCare Plus, Cairo",
      attendees: 45,
      maxAttendees: 50,
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      category: "Healthcare"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4 text-center">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Wellness Events</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join workshops, seminars, and community events focused on your wellbeing
            </p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {events.map((event, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-48 overflow-hidden">
                  <img 
                    src={event.image} 
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="p-6">
                  <Badge className="mb-3">{event.category}</Badge>
                  <h3 className="text-xl font-semibold mb-3">{event.title}</h3>
                  
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-2" />
                      {event.date} • {event.time}
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-2" />
                      {event.location}
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <Users className="h-4 w-4 mr-2" />
                      {event.attendees}/{event.maxAttendees} attendees
                    </div>
                  </div>
                  
                  <Button className="w-full">Register Now</Button>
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

export default Events;
