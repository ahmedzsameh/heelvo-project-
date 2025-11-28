import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import { VendorTermsDialog } from "./VendorTermsDialog";

interface VendorRegistrationFormProps {
  onSubmit: (data: VendorFormData) => Promise<void>;
  loading: boolean;
}

export interface VendorFormData {
  email: string;
  password: string;
  businessName: string;
  registrationNumber: string;
  businessCategory: string;
  businessDescription: string;
  contactPersonName: string;
  contactEmail: string;
  contactPhone: string;
  businessAddress: string;
  city: string;
  website: string;
}

const businessCategories = [
  "Fitness Center/Gym",
  "Spa & Wellness Center",
  "Yoga Studio",
  "Health Food Store",
  "Alternative Medicine",
  "Mental Health Services",
  "Beauty Salon",
  "Nutrition Services",
  "Other"
];

export const VendorRegistrationForm = ({ onSubmit, loading }: VendorRegistrationFormProps) => {
  const [formData, setFormData] = useState<VendorFormData>({
    email: "",
    password: "",
    businessName: "",
    registrationNumber: "",
    businessCategory: "",
    businessDescription: "",
    contactPersonName: "",
    contactEmail: "",
    contactPhone: "",
    businessAddress: "",
    city: "",
    website: ""
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsDialogOpen, setTermsDialogOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span className="text-primary">🏢</span> Business Information
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="businessName">Business Name *</Label>
            <Input
              id="businessName"
              placeholder="Enter your business name"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="registrationNumber">Registration Number *</Label>
            <Input
              id="registrationNumber"
              placeholder="Business license/registration number"
              value={formData.registrationNumber}
              onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="businessCategory">Business Category *</Label>
          <Select value={formData.businessCategory} onValueChange={(value) => setFormData({ ...formData, businessCategory: value })} required>
            <SelectTrigger>
              <SelectValue placeholder="Select your business category" />
            </SelectTrigger>
            <SelectContent>
              {businessCategories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="businessDescription">Business Description</Label>
          <Textarea
            id="businessDescription"
            placeholder="Brief description of your business and services"
            value={formData.businessDescription}
            onChange={(e) => setFormData({ ...formData, businessDescription: e.target.value })}
            rows={4}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span className="text-primary">👤</span> Contact Person Details
        </h3>
        
        <div>
          <Label htmlFor="contactPersonName">Full Name *</Label>
          <Input
            id="contactPersonName"
            placeholder="Contact person full name"
            value={formData.contactPersonName}
            onChange={(e) => setFormData({ ...formData, contactPersonName: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="contactEmail">Email Address *</Label>
            <Input
              id="contactEmail"
              type="email"
              placeholder="contact@yourbusiness.com"
              value={formData.contactEmail}
              onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="contactPhone">Phone Number *</Label>
            <Input
              id="contactPhone"
              type="tel"
              placeholder="+971 50 123 4567"
              value={formData.contactPhone}
              onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="password">Password *</Label>
          <Input
            id="password"
            type="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />
        </div>

        <div>
          <Label htmlFor="email">Login Email *</Label>
          <Input
            id="email"
            type="email"
            placeholder="your.email@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span className="text-primary">📍</span> Business Location
        </h3>
        
        <div>
          <Label htmlFor="businessAddress">Business Address *</Label>
          <Input
            id="businessAddress"
            placeholder="Street address"
            value={formData.businessAddress}
            onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              placeholder="City name"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="website">Website (Optional)</Label>
            <Input
              id="website"
              type="url"
              placeholder="https://yourbusiness.com"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="flex items-start space-x-2 space-x-reverse">
        <Checkbox 
          id="terms" 
          checked={acceptedTerms}
          onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
          required
        />
        <div className="grid gap-1.5 leading-none">
          <label
            htmlFor="terms"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            I agree to the{" "}
            <button
              type="button"
              onClick={() => setTermsDialogOpen(true)}
              className="text-primary hover:underline font-semibold"
            >
              Vendor Terms and Conditions
            </button>
          </label>
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={loading || !acceptedTerms}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Submit Application
      </Button>

      <VendorTermsDialog open={termsDialogOpen} onOpenChange={setTermsDialogOpen} />
    </form>
  );
};