import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Upload } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface WriterRegistrationFormProps {
  onSubmit: (data: WriterFormData) => Promise<void>;
  loading: boolean;
}

export interface WriterFormData {
  email: string;
  password: string;
  fullName: string;
  fullNameArabic: string;
  bio: string;
  bioArabic: string;
  specializations: string[];
  instagram: string;
  twitter: string;
  linkedin: string;
  blogWebsite: string;
  avatarFile?: File;
}

const specializationOptions = [
  "Health & Wellness",
  "Fitness & Exercise",
  "Nutrition",
  "Mental Health",
  "Alternative Medicine",
  "Beauty & Skincare",
  "Lifestyle",
  "Yoga & Meditation"
];

export const WriterRegistrationForm = ({ onSubmit, loading }: WriterRegistrationFormProps) => {
  const [formData, setFormData] = useState<WriterFormData>({
    email: "",
    password: "",
    fullName: "",
    fullNameArabic: "",
    bio: "",
    bioArabic: "",
    specializations: [],
    instagram: "",
    twitter: "",
    linkedin: "",
    blogWebsite: ""
  });
  const [avatarPreview, setAvatarPreview] = useState<string>("");

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, avatarFile: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col items-center gap-4">
        <Avatar className="h-24 w-24">
          <AvatarImage src={avatarPreview} />
          <AvatarFallback>
            <Upload className="h-8 w-8 text-muted-foreground" />
          </AvatarFallback>
        </Avatar>
        <div>
          <Label htmlFor="avatar" className="cursor-pointer">
            <div className="flex items-center gap-2 text-sm text-primary hover:underline">
              <Upload className="h-4 w-4" />
              Upload Photo
            </div>
          </Label>
          <Input
            id="avatar"
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            placeholder="Your full name"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            required
          />
        </div>
        <div>
          <Label htmlFor="fullNameArabic">Full Name (Arabic)</Label>
          <Input
            id="fullNameArabic"
            placeholder="اسمك الكامل"
            value={formData.fullNameArabic}
            onChange={(e) => setFormData({ ...formData, fullNameArabic: e.target.value })}
            dir="rtl"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          placeholder="your.email@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            placeholder="Tell us about yourself and your writing experience..."
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={4}
          />
        </div>
        <div>
          <Label htmlFor="bioArabic">Bio (Arabic)</Label>
          <Textarea
            id="bioArabic"
            placeholder="أخبرنا عن نفسك وخبرتك في الكتابة..."
            value={formData.bioArabic}
            onChange={(e) => setFormData({ ...formData, bioArabic: e.target.value })}
            rows={4}
            dir="rtl"
          />
        </div>
      </div>

      <div>
        <Label>Specializations</Label>
        <Select 
          value={formData.specializations[0] || ""} 
          onValueChange={(value) => {
            if (!formData.specializations.includes(value)) {
              setFormData({ ...formData, specializations: [...formData.specializations, value] });
            }
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select specializations" />
          </SelectTrigger>
          <SelectContent>
            {specializationOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {formData.specializations.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.specializations.map((spec) => (
              <span
                key={spec}
                className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm flex items-center gap-2"
              >
                {spec}
                <button
                  type="button"
                  onClick={() => setFormData({
                    ...formData,
                    specializations: formData.specializations.filter(s => s !== spec)
                  })}
                  className="hover:text-destructive"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Social Media</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="instagram">Instagram</Label>
            <Input
              id="instagram"
              placeholder="https://instagram.com/..."
              value={formData.instagram}
              onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="twitter">Twitter</Label>
            <Input
              id="twitter"
              placeholder="https://twitter.com/..."
              value={formData.twitter}
              onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="linkedin">LinkedIn</Label>
            <Input
              id="linkedin"
              placeholder="https://linkedin.com/in/..."
              value={formData.linkedin}
              onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="blogWebsite">Blog/Website</Label>
            <Input
              id="blogWebsite"
              placeholder="https://..."
              value={formData.blogWebsite}
              onChange={(e) => setFormData({ ...formData, blogWebsite: e.target.value })}
            />
          </div>
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Submit Application
      </Button>
    </form>
  );
};