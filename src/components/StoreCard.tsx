import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star } from "lucide-react";

interface StoreCardProps {
  name: string;
  category: string;
  location: string;
  rating: number;
  image: string;
  isPremium?: boolean;
  onClick?: () => void;
}

const StoreCard = ({ name, category, location, rating, image, isPremium, onClick }: StoreCardProps) => {
  return (
    <Card className="group overflow-hidden cursor-pointer transition-all hover:shadow-xl" onClick={onClick}>
      <div className="relative h-48 overflow-hidden">
        <img 
          src={image} 
          alt={name}
          className="w-full h-full object-cover transition-transform group-hover:scale-110"
        />
        {isPremium && (
          <Badge className="absolute top-3 right-3 bg-secondary">
            Premium
          </Badge>
        )}
      </div>
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg">{name}</h3>
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{rating}</span>
          </div>
        </div>
        
        <Badge variant="outline" className="mb-2">
          {category}
        </Badge>
        
        <div className="flex items-center text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 mr-1" />
          {location}
        </div>
      </div>
    </Card>
  );
};

export default StoreCard;
