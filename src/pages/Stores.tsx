import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StoreCard from '@/components/StoreCard';
import { Input } from '@/components/ui/input';
import { Search, MapPin } from 'lucide-react';
import StoresMap from '@/components/StoresMap';
import { useVendorLocations } from '@/hooks/useVendorLocations';
import { Badge } from '@/components/ui/badge';

interface Store {
  id: string;
  name: string;
  slug: string;
  category: string;
  location: string;
  rating: number;
  image: string;
  isPremium: boolean;
  distance?: number;
}

const mockStoreImages: Record<string, string> = {
  Fitness: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800',
  'Spa and Recovery': 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800',
  'Healthy Food': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800',
  Healthcare: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=800',
};

const Stores = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [filteredStores, setFilteredStores] = useState<Store[]>([]);
  const { vendors, loading, userLocation, locationError } = useVendorLocations();

  useEffect(() => {
    if (loading || !vendors) return;

    const storesFromVendors: Store[] = vendors.map(vendor => ({
      id: vendor.id,
      name: vendor.name,
      slug: vendor.slug,
      category: vendor.category,
      location: vendor.location,
      rating: 4.5,
      image: mockStoreImages[vendor.category] || mockStoreImages.Fitness,
      isPremium: vendor.isPremium,
      distance: vendor.distance,
    }));

    const query = searchParams.get('search') || '';
    setSearchQuery(query);
    
    if (query) {
      const filtered = storesFromVendors.filter(store =>
        store.name.toLowerCase().includes(query.toLowerCase()) ||
        store.category.toLowerCase().includes(query.toLowerCase()) ||
        store.location.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredStores(filtered);
    } else {
      setFilteredStores(storesFromVendors);
    }
  }, [searchParams, vendors, loading]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const params = new URLSearchParams(searchParams);
      params.set('search', query);
      navigate(`/stores?${params.toString()}`);
    } else {
      navigate('/stores');
    }
  };

  const handleVendorClick = (slug: string) => {
    navigate(`/stores/${slug}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold mb-4 text-center">Wellness Stores</h1>
            <p className="text-center text-muted-foreground mb-8">
              Browse all verified wellness stores in your area
            </p>
            
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search stores..."
                  className="pl-10 h-12 bg-background"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-12">
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Find Stores Near You</h2>
            <StoresMap onVendorClick={handleVendorClick} />
          </div>

          {userLocation && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <MapPin className="h-4 w-4" />
              <span>Showing stores sorted by distance from your location</span>
            </div>
          )}

          {locationError && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-amber-800">
                {locationError}. Stores are shown without distance sorting.
              </p>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-6">All Stores</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStores.length > 0 ? (
                  filteredStores.map((store) => (
                    <div key={store.id} className="relative">
                      <StoreCard
                        {...store}
                        onClick={() => navigate(`/stores/${store.slug}`)}
                      />
                      {store.distance !== undefined && (
                        <Badge variant="secondary" className="absolute top-2 right-2">
                          {store.distance.toFixed(1)} km away
                        </Badge>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <p className="text-muted-foreground">No stores found matching your search.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Stores;
