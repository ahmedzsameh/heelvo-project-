import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Activity, Heart, Leaf, Sparkles } from 'lucide-react';

interface Vendor {
  name: string;
  slug: string;
  category: string;
  location: string;
  x: number; // position on map (0-100%)
  y: number; // position on map (0-100%)
  isPremium: boolean;
}

const vendors: Vendor[] = [
  {
    name: "Zen Fitness Studio",
    slug: "zen-fitness-studio",
    category: "Fitness",
    location: "Cairo, Egypt",
    x: 35,
    y: 40,
    isPremium: true
  },
  {
    name: "Serenity Spa",
    slug: "serenity-spa",
    category: "Spa and Recovery",
    location: "Alexandria, Egypt",
    x: 55,
    y: 25,
    isPremium: true
  },
  {
    name: "Organic Harvest",
    slug: "organic-harvest",
    category: "Healthy Food",
    location: "Giza, Egypt",
    x: 25,
    y: 60,
    isPremium: false
  },
  {
    name: "HealthCare Plus",
    slug: "healthcare-plus",
    category: "Healthcare",
    location: "Cairo, Egypt",
    x: 70,
    y: 55,
    isPremium: false
  },
  {
    name: "Power Gym",
    slug: "power-gym",
    category: "Fitness",
    location: "Giza, Egypt",
    x: 45,
    y: 70,
    isPremium: false
  },
  {
    name: "Natural Beauty",
    slug: "natural-beauty",
    category: "Spa and Recovery",
    location: "Cairo, Egypt",
    x: 60,
    y: 45,
    isPremium: true
  }
];

interface StoresMapProps {
  onVendorClick: (slug: string) => void;
}

const StoresMap: React.FC<StoresMapProps> = ({ onVendorClick }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const mapRef = useRef<HTMLDivElement>(null);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Fitness':
        return Activity;
      case 'Spa and Recovery':
        return Sparkles;
      case 'Healthy Food':
        return Leaf;
      case 'Healthcare':
        return Heart;
      default:
        return Activity;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Fitness':
        return 'text-red-500';
      case 'Spa and Recovery':
        return 'text-purple-500';
      case 'Healthy Food':
        return 'text-green-500';
      case 'Healthcare':
        return 'text-blue-500';
      default:
        return 'text-muted-foreground';
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      
      // Limit panning range
      const limitedX = Math.max(Math.min(newX, 200), -200);
      const limitedY = Math.max(Math.min(newY, 200), -200);
      
      setPosition({ x: limitedX, y: limitedY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({
      x: touch.clientX - position.x,
      y: touch.clientY - position.y
    });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      const newX = touch.clientX - dragStart.x;
      const newY = touch.clientY - dragStart.y;
      
      const limitedX = Math.max(Math.min(newX, 200), -200);
      const limitedY = Math.max(Math.min(newY, 200), -200);
      
      setPosition({ x: limitedX, y: limitedY });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const filteredVendors = selectedCategory === 'all' 
    ? vendors 
    : vendors.filter(v => v.category === selectedCategory);

  const categories = [
    { name: 'All', value: 'all', icon: Activity, color: 'text-foreground' },
    { name: 'Fitness', value: 'Fitness', icon: Activity, color: 'text-red-500' },
    { name: 'Spa & Recovery', value: 'Spa and Recovery', icon: Sparkles, color: 'text-purple-500' },
    { name: 'Healthy Food', value: 'Healthy Food', icon: Leaf, color: 'text-green-500' },
    { name: 'Healthcare', value: 'Healthcare', icon: Heart, color: 'text-blue-500' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Button
            key={category.value}
            variant={selectedCategory === category.value ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category.value)}
            className="gap-2"
          >
            <category.icon className={`h-4 w-4 ${selectedCategory === category.value ? '' : category.color}`} />
            {category.name}
          </Button>
        ))}
      </div>
      
      <div 
        ref={mapRef}
        className="relative w-full h-[500px] rounded-lg overflow-hidden border bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 cursor-move select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Grid pattern to simulate map */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'linear-gradient(hsl(var(--border)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
            transform: `translate(${position.x}px, ${position.y}px)`
          }}
        />
        
        {/* Cairo label */}
        <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-md border text-sm font-medium">
          Cairo, Egypt
        </div>

        {/* Vendor markers */}
        <div 
          className="absolute inset-0"
          style={{
            transform: `translate(${position.x}px, ${position.y}px)`
          }}
        >
          {filteredVendors.map((vendor) => {
            const Icon = getCategoryIcon(vendor.category);
            const colorClass = getCategoryColor(vendor.category);
            
            return (
              <div
                key={vendor.slug}
                className="absolute group cursor-pointer"
                style={{
                  left: `${vendor.x}%`,
                  top: `${vendor.y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onVendorClick(vendor.slug);
                }}
              >
                {/* Marker pin */}
                <div className={`relative flex items-center justify-center w-10 h-10 bg-background border-2 border-current ${colorClass} rounded-full shadow-lg transition-transform group-hover:scale-110`}>
                  <Icon className="h-5 w-5" />
                  {vendor.isPremium && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-secondary rounded-full border-2 border-background" />
                  )}
                </div>
                
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 whitespace-nowrap">
                  <div className="bg-popover text-popover-foreground px-3 py-2 rounded-md shadow-lg border text-sm">
                    <div className="font-semibold">{vendor.name}</div>
                    <div className="text-xs text-muted-foreground">{vendor.category}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Instructions */}
        <div className="absolute bottom-4 right-4 bg-background/90 backdrop-blur-sm px-3 py-2 rounded-md border text-xs text-muted-foreground">
          Click and drag to explore
        </div>
      </div>
    </div>
  );
};

export default StoresMap;
