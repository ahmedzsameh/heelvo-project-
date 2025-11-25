import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface VendorLocation {
  id: string;
  name: string;
  slug: string;
  category: string;
  location: string;
  coordinates: [number, number];
  isPremium: boolean;
  distance?: number;
}

interface UserLocation {
  latitude: number;
  longitude: number;
}

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const useVendorLocations = (category?: string) => {
  const [vendors, setVendors] = useState<VendorLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Get user's current location
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          setLocationError('Could not get your location');
        }
      );
    } else {
      setLocationError('Geolocation not supported');
    }
  }, []);

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        setLoading(true);
        let query = supabase
          .from('vendor_profiles')
          .select('*')
          .eq('approval_status', 'approved')
          .eq('is_active', true)
          .not('latitude', 'is', null)
          .not('longitude', 'is', null);

        if (category && category !== 'all') {
          query = query.eq('business_category', category);
        }

        const { data, error } = await query;

        if (error) throw error;

        const vendorLocations: VendorLocation[] = (data || []).map((vendor) => {
          const lat = Number(vendor.latitude);
          const lng = Number(vendor.longitude);
          
          let distance: number | undefined;
          if (userLocation) {
            distance = calculateDistance(
              userLocation.latitude,
              userLocation.longitude,
              lat,
              lng
            );
          }

          return {
            id: vendor.id,
            name: vendor.business_name,
            slug: vendor.slug || vendor.id,
            category: vendor.business_category,
            location: `${vendor.city}, Egypt`,
            coordinates: [lng, lat] as [number, number],
            isPremium: vendor.is_premium || false,
            distance,
          };
        });

        // Sort by distance if user location is available
        if (userLocation) {
          vendorLocations.sort((a, b) => (a.distance || 0) - (b.distance || 0));
        }

        setVendors(vendorLocations);
      } catch (error) {
        console.error('Error fetching vendors:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, [category, userLocation]);

  return { vendors, loading, userLocation, locationError };
};
