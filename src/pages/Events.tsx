import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, MapPin, Users, Search } from "lucide-react";

const Events = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedTime, setSelectedTime] = useState("all");
  const [selectedPrice, setSelectedPrice] = useState("all");

  const events = [
    {
      id: "yoga-meditation-workshop",
      title: "Yoga & Meditation Workshop",
      date: "Dec 20, 2024",
      time: "10:00 AM - 12:00 PM",
      location: "Cairo",
      venue: "Zen Fitness Studio, Cairo",
      attendees: 24,
      maxAttendees: 30,
      price: 150,
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&auto=format&fit=crop",
      category: "Wellness"
    },
    {
      id: "organic-cooking-class",
      title: "Organic Cooking Class",
      date: "Dec 22, 2024",
      time: "2:00 PM - 5:00 PM",
      location: "Giza",
      venue: "Organic Harvest, Giza",
      attendees: 12,
      maxAttendees: 15,
      price: 200,
      image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&auto=format&fit=crop",
      category: "Nutrition"
    },
    {
      id: "mental-health-seminar",
      title: "Mental Health Awareness Seminar",
      date: "Dec 25, 2024",
      time: "6:00 PM - 8:00 PM",
      location: "Cairo",
      venue: "HealthCare Plus, Cairo",
      attendees: 45,
      maxAttendees: 50,
      price: 0,
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      category: "Healthcare"
    },
    {
      id: "fitness-bootcamp",
      title: "Outdoor Fitness Bootcamp",
      date: "Dec 28, 2024",
      time: "7:00 AM - 9:00 AM",
      location: "Alexandria",
      venue: "Serenity Spa Beach, Alexandria",
      attendees: 18,
      maxAttendees: 25,
      price: 100,
      image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&auto=format&fit=crop",
      category: "Fitness"
    }
  ];

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.venue.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || event.category === selectedCategory;
    const matchesLocation = selectedLocation === "all" || event.location === selectedLocation;
    const matchesPrice = selectedPrice === "all" || 
                        (selectedPrice === "free" && event.price === 0) ||
                        (selectedPrice === "paid" && event.price > 0);
    
    return matchesSearch && matchesCategory && matchesLocation && matchesPrice;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4 text-center">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Wellness Events & Workshops</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover enriching events, workshops, and classes in your wellness community
            </p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-8">
          {/* Filters */}
          <div className="bg-card rounded-lg shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search events, locations, or hosts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Wellness">Wellness</SelectItem>
                  <SelectItem value="Fitness">Fitness</SelectItem>
                  <SelectItem value="Nutrition">Nutrition</SelectItem>
                  <SelectItem value="Healthcare">Healthcare</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  <SelectItem value="all">All Locations</SelectItem>
                  <SelectItem value="Cairo">Cairo</SelectItem>
                  <SelectItem value="Giza">Giza</SelectItem>
                  <SelectItem value="Alexandria">Alexandria</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedTime} onValueChange={setSelectedTime}>
                <SelectTrigger>
                  <SelectValue placeholder="Upcoming" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  <SelectItem value="all">All Times</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="this-week">This Week</SelectItem>
                  <SelectItem value="this-month">This Month</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedPrice} onValueChange={setSelectedPrice}>
                <SelectTrigger>
                  <SelectValue placeholder="All Prices" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  <SelectItem value="all">All Prices</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-sm text-muted-foreground">
              {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'} found
            </p>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No events found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search criteria or check back later for new events
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredEvents.map((event) => (
                <Card 
                  key={event.id} 
                  className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/events/${event.id}`)}
                >
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={event.image} 
                      alt={event.title}
                      className="w-full h-full object-cover hover:scale-110 transition-transform"
                    />
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <Badge>{event.category}</Badge>
                      {event.price === 0 ? (
                        <Badge variant="secondary">Free</Badge>
                      ) : (
                        <span className="text-sm font-semibold text-primary">EGP {event.price}</span>
                      )}
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{event.title}</h3>
                    
                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex items-center text-muted-foreground">
                        <Calendar className="h-4 w-4 mr-2 shrink-0" />
                        {event.date} • {event.time}
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <MapPin className="h-4 w-4 mr-2 shrink-0" />
                        {event.venue}
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <Users className="h-4 w-4 mr-2 shrink-0" />
                        {event.attendees}/{event.maxAttendees} attendees
                      </div>
                    </div>
                    
                    <Button className="w-full" onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/events/${event.id}`);
                    }}>
                      Register Now
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Events;
