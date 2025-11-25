import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@/components/ui/button';
import { Activity, Heart, Leaf, Sparkles } from 'lucide-react';

interface Vendor {
  name: string;
  slug: string;
  category: string;
  location: string;
  coordinates: [number, number]; // [lat, lng] - Note: Leaflet uses [lat, lng], not [lng, lat]
  isPremium: boolean;
}

const vendors: Vendor[] = [
  {
    name: "Zen Fitness Studio",
    slug: "zen-fitness-studio",
    category: "Fitness",
    location: "Cairo, Egypt",
    coordinates: [30.0444, 31.2357],
    isPremium: true
  },
  {
    name: "Serenity Spa",
    slug: "serenity-spa",
    category: "Spa and Recovery",
    location: "Alexandria, Egypt",
    coordinates: [30.0131, 31.2001],
    isPremium: true
  },
  {
    name: "Organic Harvest",
    slug: "organic-harvest",
    category: "Healthy Food",
    location: "Giza, Egypt",
    coordinates: [30.0131, 31.2089],
    isPremium: false
  },
  {
    name: "HealthCare Plus",
    slug: "healthcare-plus",
    category: "Healthcare",
    location: "Cairo, Egypt",
    coordinates: [30.0344, 31.2357],
    isPremium: false
  },
  {
    name: "Power Gym",
    slug: "power-gym",
    category: "Fitness",
    location: "Giza, Egypt",
    coordinates: [30.0231, 31.2189],
    isPremium: false
  },
  {
    name: "Natural Beauty",
    slug: "natural-beauty",
    category: "Spa and Recovery",
    location: "Cairo, Egypt",
    coordinates: [30.0544, 31.2457],
    isPremium: true
  }
];

interface StoresMapProps {
  onVendorClick: (slug: string) => void;
}

const StoresMap: React.FC<StoresMapProps> = ({ onVendorClick }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Fitness':
        return '🏋️';
      case 'Spa and Recovery':
        return '💆';
      case 'Healthy Food':
        return '🥗';
      case 'Healthcare':
        return '🏥';
      default:
        return '📍';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Fitness':
        return '#ef4444';
      case 'Spa and Recovery':
        return '#a855f7';
      case 'Healthy Food':
        return '#22c55e';
      case 'Healthcare':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  const createCustomIcon = (category: string) => {
    return L.divIcon({
      html: `<div style="font-size: 24px;">${getCategoryIcon(category)}</div>`,
      className: 'custom-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });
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
      
      <div className="relative w-full h-[500px] rounded-lg overflow-hidden border">
        <MapContainer
          center={[30.0444, 31.2357]} // Cairo, Egypt [lat, lng]
          zoom={11}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filteredVendors.map((vendor) => (
            <Marker
              key={vendor.slug}
              position={vendor.coordinates}
              icon={createCustomIcon(vendor.category)}
            >
              <Popup>
                <div style={{ padding: '8px', minWidth: '200px' }}>
                  <h3 style={{ fontWeight: 'bold', marginBottom: '4px', color: getCategoryColor(vendor.category) }}>
                    {vendor.name}
                  </h3>
                  <p style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                    {vendor.category}
                  </p>
                  <button
                    onClick={() => onVendorClick(vendor.slug)}
                    style={{
                      background: getCategoryColor(vendor.category),
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    View Store
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default StoresMap;
