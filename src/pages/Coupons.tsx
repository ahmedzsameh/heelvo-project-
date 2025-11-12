import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CouponItem } from "@/components/CouponItem";
import { RedeemPinDialog } from "@/components/RedeemPinDialog";
import { Ticket, Search, ChevronDown, Store, MapPin } from "lucide-react";

interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discount: string;
  expiresIn: string;
  store: string;
  storeLocation: string;
  category: string;
  type: string;
}

const Coupons = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [redeemedCoupons, setRedeemedCoupons] = useState<string[]>([]);
  const [redeemDialogOpen, setRedeemDialogOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);

  const allCoupons: Coupon[] = [
    {
      id: "1",
      code: "WELLNESS50",
      title: "EGP 100 Off Any 90-Min Massage",
      description: "Get 50% off your first month membership",
      discount: "EGP 100 OFF",
      expiresIn: "Expires in 16 days",
      store: "Zenith Fitness Hub",
      storeLocation: "Dubai",
      category: "Fitness",
      type: "discount"
    },
    {
      id: "2",
      code: "WELLNESS51",
      title: "EGP 100 Off Any 90-Min Massage",
      description: "Get 50% off your first month membership",
      discount: "EGP 100 OFF",
      expiresIn: "Expires in 16 days",
      store: "Zenith Fitness Hub",
      storeLocation: "Dubai",
      category: "Fitness",
      type: "discount"
    },
    {
      id: "3",
      code: "HARMONY20",
      title: "20% Off Yoga Classes",
      description: "Use this code for 20% off orders over EGP 200",
      discount: "20% OFF",
      expiresIn: "Expires in 12 days",
      store: "Harmony Wellness Center",
      storeLocation: "Dubai",
      category: "Wellness",
      type: "percentage"
    },
    {
      id: "4",
      code: "SPALUXE100",
      title: "EGP 100 Off Any 90-Min Massage",
      description: "EGP 500 off luxury spa packages",
      discount: "EGP 100 OFF",
      expiresIn: "Expires in 16 days",
      store: "Serenity Spa",
      storeLocation: "N/A",
      category: "Spa",
      type: "discount"
    },
    {
      id: "5",
      code: "HEALTH15",
      title: "Healthcare Discount",
      description: "15% off all consultations and treatments",
      discount: "15% OFF",
      expiresIn: "Expires in 20 days",
      store: "Serenity Spa",
      storeLocation: "N/A",
      category: "Healthcare",
      type: "percentage"
    }
  ];

  const categories = ["Fitness", "Wellness", "Spa", "Healthcare", "Nutrition"];
  
  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleRedeem = (couponId: string) => {
    const coupon = allCoupons.find(c => c.id === couponId);
    if (coupon) {
      setSelectedCoupon(coupon);
      setRedeemDialogOpen(true);
    }
  };

  const confirmRedeem = () => {
    if (selectedCoupon) {
      setRedeemedCoupons(prev => [...prev, selectedCoupon.id]);
    }
  };

  // Filter and sort coupons
  const filteredCoupons = allCoupons.filter(coupon => {
    const matchesSearch = coupon.store.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         coupon.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(coupon.category);
    const matchesType = selectedType === "all" || coupon.type === selectedType;
    
    return matchesSearch && matchesCategory && matchesType;
  });

  // Group coupons by store
  const couponsByStore = filteredCoupons.reduce((acc, coupon) => {
    if (!acc[coupon.store]) {
      acc[coupon.store] = {
        location: coupon.storeLocation,
        coupons: []
      };
    }
    acc[coupon.store].coupons.push(coupon);
    return acc;
  }, {} as Record<string, { location: string; coupons: Coupon[] }>);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-b from-hero-from to-hero-to py-12">
          <div className="container mx-auto px-4 text-center">
            <Ticket className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Active Coupons & Offers</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover exclusive deals and discounts from wellness vendors
            </p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-8">
          {/* Filters Section */}
          <div className="bg-card rounded-lg shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search coupons or stores..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Categories Filter */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="justify-between">
                    <span>
                      {selectedCategories.length === 0
                        ? "All Categories"
                        : `${selectedCategories.length} Selected`}
                    </span>
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-56 bg-popover z-50">
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm">Categories</h4>
                    {categories.map((category) => (
                      <div key={category} className="flex items-center space-x-2">
                        <Checkbox
                          id={category}
                          checked={selectedCategories.includes(category)}
                          onCheckedChange={() => handleCategoryToggle(category)}
                        />
                        <Label htmlFor={category} className="text-sm cursor-pointer">
                          {category}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              {/* Type Filter */}
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="discount">Fixed Discount</SelectItem>
                  <SelectItem value="percentage">Percentage Off</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Newest First" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="expiring">Expiring Soon</SelectItem>
                  <SelectItem value="discount">Highest Discount</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Coupons by Store */}
          <div className="space-y-4">
            {Object.entries(couponsByStore).length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No coupons found matching your criteria</p>
              </div>
            ) : (
              Object.entries(couponsByStore).map(([storeName, { location, coupons }]) => (
                <Collapsible key={storeName} defaultOpen>
                  <div className="bg-card rounded-lg shadow-sm overflow-hidden">
                    <CollapsibleTrigger className="w-full">
                      <div className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                            <Store className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <div className="text-left">
                            <h3 className="font-semibold text-lg">{storeName}</h3>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              <span>{location}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium">{coupons.length} Coupon{coupons.length > 1 ? 's' : ''}</span>
                          <ChevronDown className="w-5 h-5 text-muted-foreground" />
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="border-t">
                        {coupons.map((coupon) => (
                          <CouponItem
                            key={coupon.id}
                            {...coupon}
                            isRedeemed={redeemedCoupons.includes(coupon.id)}
                            onRedeem={handleRedeem}
                          />
                        ))}
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              ))
            )}
          </div>
        </div>
      </main>
      <Footer />

      <RedeemPinDialog
        open={redeemDialogOpen}
        onOpenChange={setRedeemDialogOpen}
        couponCode={selectedCoupon?.code || ""}
        onConfirm={confirmRedeem}
      />
    </div>
  );
};

export default Coupons;
