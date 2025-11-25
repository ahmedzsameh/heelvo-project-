import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Button } from '@/components/ui/button';
import { Activity, Heart, Leaf, Sparkles } from 'lucide-react';

interface Vendor {
  name: string;
  slug: string;
  category: string;
  location: string;
  coordinates: [number, number]; // [lng, lat]
  isPremium: boolean;
}

const vendors: Vendor[] = [
  {
    name: "Zen Fitness Studio",
    slug: "zen-fitness-studio",
    category: "Fitness",
    location: "Cairo, Egypt",
    coordinates: [31.2357, 30.0444],
    isPremium: true
  },
  {
    name: "Serenity Spa",
    slug: "serenity-spa",
    category: "Spa and Recovery",
    location: "Alexandria, Egypt",
    coordinates: [31.2001, 30.0131],
    isPremium: true
  },
  {
    name: "Organic Harvest",
    slug: "organic-harvest",
    category: "Healthy Food",
    location: "Giza, Egypt",
    coordinates: [31.2089, 30.0131],
    isPremium: false
  },
  {
    name: "HealthCare Plus",
    slug: "healthcare-plus",
    category: "Healthcare",
    location: "Cairo, Egypt",
    coordinates: [31.2357, 30.0344],
    isPremium: false
  },
  {
    name: "Power Gym",
    slug: "power-gym",
    category: "Fitness",
    location: "Giza, Egypt",
    coordinates: [31.2189, 30.0231],
    isPremium: false
  },
  {
    name: "Natural Beauty",
    slug: "natural-beauty",
    category: "Spa and Recovery",
    location: "Cairo, Egypt",
    coordinates: [31.2457, 30.0544],
    isPremium: true
  }
];

interface StoresMapProps {
  onVendorClick: (slug: string) => void;
}

const StoresMap: React.FC<StoresMapProps> = ({ onVendorClick }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<mapboxgl.Marker[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [mapboxToken, setMapboxToken] = useState<string>('');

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

  useEffect(() => {
    if (!mapContainer.current || !mapboxToken) return;

    mapboxgl.accessToken = mapboxToken;
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [31.2357, 30.0444], // Cairo, Egypt
      zoom: 11,
    });

    map.current.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: true,
      }),
      'top-right'
    );

    return () => {
      markers.current.forEach(marker => marker.remove());
      map.current?.remove();
    };
  }, [mapboxToken]);

  useEffect(() => {
    if (!map.current) return;

    // Remove existing markers
    markers.current.forEach(marker => marker.remove());
    markers.current = [];

    // Filter vendors based on selected category
    const filteredVendors = selectedCategory === 'all' 
      ? vendors 
      : vendors.filter(v => v.category === selectedCategory);

    // Add markers for filtered vendors
    filteredVendors.forEach(vendor => {
      const el = document.createElement('div');
      el.className = 'marker';
      el.style.fontSize = '24px';
      el.style.cursor = 'pointer';
      el.innerHTML = getCategoryIcon(vendor.category);
      el.title = vendor.name;

      const marker = new mapboxgl.Marker(el)
        .setLngLat(vendor.coordinates)
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div style="padding: 8px;">
                <h3 style="font-weight: bold; margin-bottom: 4px; color: ${getCategoryColor(vendor.category)};">${vendor.name}</h3>
                <p style="font-size: 12px; color: #666; margin-bottom: 8px;">${vendor.category}</p>
                <button 
                  onclick="window.dispatchEvent(new CustomEvent('vendor-click', { detail: '${vendor.slug}' }))"
                  style="background: ${getCategoryColor(vendor.category)}; color: white; padding: 4px 12px; border-radius: 4px; border: none; cursor: pointer; font-size: 12px;"
                >
                  View Store
                </button>
              </div>
            `)
        )
        .addTo(map.current!);

      markers.current.push(marker);
    });
  }, [selectedCategory, mapboxToken]);

  useEffect(() => {
    const handleVendorClick = (e: Event) => {
      const customEvent = e as CustomEvent;
      onVendorClick(customEvent.detail);
    };
    window.addEventListener('vendor-click', handleVendorClick);
    return () => window.removeEventListener('vendor-click', handleVendorClick);
  }, [onVendorClick]);

  const categories = [
    { name: 'All', value: 'all', icon: Activity, color: 'text-foreground' },
    { name: 'Fitness', value: 'Fitness', icon: Activity, color: 'text-red-500' },
    { name: 'Spa & Recovery', value: 'Spa and Recovery', icon: Sparkles, color: 'text-purple-500' },
    { name: 'Healthy Food', value: 'Healthy Food', icon: Leaf, color: 'text-green-500' },
    { name: 'Healthcare', value: 'Healthcare', icon: Heart, color: 'text-blue-500' },
  ];

  if (!mapboxToken) {
    return (
      <div className="bg-card rounded-lg p-6 border">
        <h3 className="text-lg font-semibold mb-4">Mapbox API Key Required</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Please enter your Mapbox public token to view the stores map. Get yours at{' '}
          <a href="https://mapbox.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
            mapbox.com
          </a>
        </p>
        <input
          type="text"
          placeholder="Enter your Mapbox token..."
          className="w-full px-3 py-2 border rounded-md mb-3"
          onChange={(e) => setMapboxToken(e.target.value)}
        />
      </div>
    );
  }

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
        <div ref={mapContainer} className="absolute inset-0" />
      </div>
    </div>
  );
};

export default StoresMap;
