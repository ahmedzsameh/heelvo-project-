import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { z } from "zod";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { LogOut, Loader2, Upload, Lock, User as UserIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";

// Validation schemas
const passwordSchema = z.object({
  currentPassword: z.string().min(6, "Password must be at least 6 characters"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const clientProfileSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required").max(100),
  phone_number: z.string().trim().max(20).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  date_of_birth: z.string().optional().nullable(),
  wellness_interests: z.array(z.string()).optional().nullable(),
  how_heard_about: z.string().trim().max(200).optional().nullable(),
  additional_info: z.string().trim().max(500).optional().nullable(),
});

const vendorProfileSchema = z.object({
  business_name: z.string().trim().min(1, "Business name is required").max(200),
  business_category: z.string().trim().min(1, "Category is required").max(100),
  business_description: z.string().trim().max(1000).optional().nullable(),
  business_address: z.string().trim().min(1, "Address is required").max(300),
  city: z.string().trim().min(1, "City is required").max(100),
  contact_person_name: z.string().trim().min(1, "Contact person is required").max(100),
  contact_email: z.string().trim().email("Invalid email").max(255),
  contact_phone: z.string().trim().min(1, "Phone is required").max(20),
  registration_number: z.string().trim().min(1, "Registration number is required").max(50),
  website: z.string().trim().url("Invalid URL").max(255).optional().nullable().or(z.literal("")),
});

const writerProfileSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required").max(100),
  full_name_arabic: z.string().trim().max(100).optional().nullable(),
  bio: z.string().trim().max(1000).optional().nullable(),
  bio_arabic: z.string().trim().max(1000).optional().nullable(),
  specializations: z.array(z.string()).optional().nullable(),
  instagram: z.string().trim().url("Invalid URL").max(255).optional().nullable().or(z.literal("")),
  twitter: z.string().trim().url("Invalid URL").max(255).optional().nullable().or(z.literal("")),
  linkedin: z.string().trim().url("Invalid URL").max(255).optional().nullable().or(z.literal("")),
  blog_website: z.string().trim().url("Invalid URL").max(255).optional().nullable().or(z.literal("")),
});

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  
  // Role-specific profile data
  const [clientProfile, setClientProfile] = useState<any>(null);
  const [vendorProfile, setVendorProfile] = useState<any>(null);
  const [writerProfile, setWriterProfile] = useState<any>(null);

  // Password change fields
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      setUser(session.user);
      await loadUserData(session.user.id);
    } catch (error) {
      console.error("Error checking user:", error);
      navigate("/auth");
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async (userId: string) => {
    try {
      // Load basic profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      setDisplayName(profile?.display_name || "");
      setAvatarUrl(profile?.avatar_url || null);

      // Load role
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .single();

      if (roleData) {
        setUserRole(roleData.role);

        // Load role-specific profile
        if (roleData.role === "client") {
          const { data: clientData } = await supabase
            .from("client_profiles")
            .select("*")
            .eq("user_id", userId)
            .single();
          setClientProfile(clientData);
        } else if (roleData.role === "vendor") {
          const { data: vendorData } = await supabase
            .from("vendor_profiles")
            .select("*")
            .eq("user_id", userId)
            .single();
          setVendorProfile(vendorData);
        } else if (roleData.role === "writer") {
          const { data: writerData } = await supabase
            .from("writer_profiles")
            .select("*")
            .eq("user_id", userId)
            .single();
          setWriterProfile(writerData);
        }
      }
    } catch (error: any) {
      toast.error("Failed to load your data");
      console.error("Error loading user data:", error);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Failed to log out");
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);

      if (!event.target.files || event.target.files.length === 0) {
        return;
      }

      const file = event.target.files[0];
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }

      const fileExt = file.name.split('.').pop();
      const filePath = `${user!.id}/${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", user!.id);

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      toast.success("Avatar uploaded successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to upload avatar");
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateBasicProfile = async () => {
    try {
      setSaving(true);

      const { error } = await supabase
        .from("profiles")
        .update({ display_name: displayName.trim() })
        .eq("id", user!.id);

      if (error) throw error;

      toast.success("Profile updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateClientProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);

      const validatedData = clientProfileSchema.parse({
        ...clientProfile,
        wellness_interests: typeof clientProfile.wellness_interests === 'string' 
          ? clientProfile.wellness_interests.split(',').map((s: string) => s.trim()).filter(Boolean)
          : clientProfile.wellness_interests,
      });

      const { error } = await supabase
        .from("client_profiles")
        .update(validatedData)
        .eq("user_id", user!.id);

      if (error) throw error;

      toast.success("Profile updated successfully");
      await loadUserData(user!.id);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.issues[0].message);
      } else {
        toast.error(error.message || "Failed to update profile");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateVendorProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);

      const validatedData = vendorProfileSchema.parse(vendorProfile);

      const { error } = await supabase
        .from("vendor_profiles")
        .update(validatedData)
        .eq("user_id", user!.id);

      if (error) throw error;

      toast.success("Profile updated successfully");
      await loadUserData(user!.id);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.issues[0].message);
      } else {
        toast.error(error.message || "Failed to update profile");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateWriterProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);

      const validatedData = writerProfileSchema.parse({
        ...writerProfile,
        specializations: typeof writerProfile.specializations === 'string'
          ? writerProfile.specializations.split(',').map((s: string) => s.trim()).filter(Boolean)
          : writerProfile.specializations,
      });

      const { error } = await supabase
        .from("writer_profiles")
        .update(validatedData)
        .eq("user_id", user!.id);

      if (error) throw error;

      toast.success("Profile updated successfully");
      await loadUserData(user!.id);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.issues[0].message);
      } else {
        toast.error(error.message || "Failed to update profile");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);

      const validatedData = passwordSchema.parse(passwordData);

      // First verify current password
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user!.email!,
        password: validatedData.currentPassword,
      });

      if (signInError) {
        toast.error("Current password is incorrect");
        return;
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: validatedData.newPassword,
      });

      if (updateError) throw updateError;

      toast.success("Password changed successfully");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.issues[0].message);
      } else {
        toast.error(error.message || "Failed to change password");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const initials = displayName 
    ? displayName.substring(0, 2).toUpperCase() 
    : user.email?.substring(0, 2).toUpperCase() || "U";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName || user.email || "User"} />}
                    <AvatarFallback className="text-lg">{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{displayName || user.email}</CardTitle>
                    <CardDescription>
                      {userRole && <span className="capitalize">{userRole}</span>} Account
                    </CardDescription>
                  </div>
                </div>
                <Button variant="outline" onClick={handleSignOut}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </CardHeader>
          </Card>

          {/* Profile Management */}
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="profile">
                <UserIcon className="w-4 h-4 mr-2" />
                Profile Details
              </TabsTrigger>
              <TabsTrigger value="security">
                <Lock className="w-4 h-4 mr-2" />
                Security
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="space-y-6">
              {/* Basic Profile */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>Update your display name and avatar</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-20 h-20">
                      {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName || "User"} />}
                      <AvatarFallback className="text-xl">{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <Label htmlFor="avatar" className="cursor-pointer">
                        <div className="flex items-center gap-2 text-sm text-primary hover:underline">
                          <Upload className="w-4 h-4" />
                          {uploading ? "Uploading..." : "Upload Avatar"}
                        </div>
                      </Label>
                      <Input
                        id="avatar"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                        disabled={uploading}
                      />
                      <p className="text-xs text-muted-foreground mt-1">Max 5MB</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Display Name</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Enter your display name"
                      maxLength={100}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      value={user.email}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                  </div>
                  <Button onClick={handleUpdateBasicProfile} disabled={saving}>
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Save Basic Info
                  </Button>
                </CardContent>
              </Card>

              {/* Client Profile */}
              {userRole === "client" && clientProfile && (
                <Card>
                  <CardHeader>
                    <CardTitle>Client Profile</CardTitle>
                    <CardDescription>Manage your wellness preferences</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleUpdateClientProfile} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="full_name">Full Name *</Label>
                          <Input
                            id="full_name"
                            value={clientProfile.full_name || ""}
                            onChange={(e) => setClientProfile({ ...clientProfile, full_name: e.target.value })}
                            required
                            maxLength={100}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone_number">Phone Number</Label>
                          <Input
                            id="phone_number"
                            value={clientProfile.phone_number || ""}
                            onChange={(e) => setClientProfile({ ...clientProfile, phone_number: e.target.value })}
                            maxLength={20}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="city">City</Label>
                          <Input
                            id="city"
                            value={clientProfile.city || ""}
                            onChange={(e) => setClientProfile({ ...clientProfile, city: e.target.value })}
                            maxLength={100}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="date_of_birth">Date of Birth</Label>
                          <Input
                            id="date_of_birth"
                            type="date"
                            value={clientProfile.date_of_birth || ""}
                            onChange={(e) => setClientProfile({ ...clientProfile, date_of_birth: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="wellness_interests">Wellness Interests (comma-separated)</Label>
                        <Input
                          id="wellness_interests"
                          value={Array.isArray(clientProfile.wellness_interests) 
                            ? clientProfile.wellness_interests.join(', ') 
                            : clientProfile.wellness_interests || ""}
                          onChange={(e) => setClientProfile({ ...clientProfile, wellness_interests: e.target.value })}
                          placeholder="yoga, meditation, fitness"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="how_heard_about">How Did You Hear About Us?</Label>
                        <Input
                          id="how_heard_about"
                          value={clientProfile.how_heard_about || ""}
                          onChange={(e) => setClientProfile({ ...clientProfile, how_heard_about: e.target.value })}
                          maxLength={200}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="additional_info">Additional Information</Label>
                        <Textarea
                          id="additional_info"
                          value={clientProfile.additional_info || ""}
                          onChange={(e) => setClientProfile({ ...clientProfile, additional_info: e.target.value })}
                          rows={3}
                          maxLength={500}
                        />
                      </div>
                      <Button type="submit" disabled={saving}>
                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Save Client Profile
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}

              {/* Vendor Profile */}
              {userRole === "vendor" && vendorProfile && (
                <Card>
                  <CardHeader>
                    <CardTitle>Vendor Profile</CardTitle>
                    <CardDescription>Manage your business information</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleUpdateVendorProfile} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="business_name">Business Name *</Label>
                          <Input
                            id="business_name"
                            value={vendorProfile.business_name || ""}
                            onChange={(e) => setVendorProfile({ ...vendorProfile, business_name: e.target.value })}
                            required
                            maxLength={200}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="business_category">Category *</Label>
                          <Input
                            id="business_category"
                            value={vendorProfile.business_category || ""}
                            onChange={(e) => setVendorProfile({ ...vendorProfile, business_category: e.target.value })}
                            required
                            maxLength={100}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact_person_name">Contact Person *</Label>
                          <Input
                            id="contact_person_name"
                            value={vendorProfile.contact_person_name || ""}
                            onChange={(e) => setVendorProfile({ ...vendorProfile, contact_person_name: e.target.value })}
                            required
                            maxLength={100}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact_email">Contact Email *</Label>
                          <Input
                            id="contact_email"
                            type="email"
                            value={vendorProfile.contact_email || ""}
                            onChange={(e) => setVendorProfile({ ...vendorProfile, contact_email: e.target.value })}
                            required
                            maxLength={255}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact_phone">Contact Phone *</Label>
                          <Input
                            id="contact_phone"
                            value={vendorProfile.contact_phone || ""}
                            onChange={(e) => setVendorProfile({ ...vendorProfile, contact_phone: e.target.value })}
                            required
                            maxLength={20}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="registration_number">Registration Number *</Label>
                          <Input
                            id="registration_number"
                            value={vendorProfile.registration_number || ""}
                            onChange={(e) => setVendorProfile({ ...vendorProfile, registration_number: e.target.value })}
                            required
                            maxLength={50}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="city">City *</Label>
                          <Input
                            id="city"
                            value={vendorProfile.city || ""}
                            onChange={(e) => setVendorProfile({ ...vendorProfile, city: e.target.value })}
                            required
                            maxLength={100}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="website">Website</Label>
                          <Input
                            id="website"
                            type="url"
                            value={vendorProfile.website || ""}
                            onChange={(e) => setVendorProfile({ ...vendorProfile, website: e.target.value })}
                            placeholder="https://..."
                            maxLength={255}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="business_address">Business Address *</Label>
                        <Input
                          id="business_address"
                          value={vendorProfile.business_address || ""}
                          onChange={(e) => setVendorProfile({ ...vendorProfile, business_address: e.target.value })}
                          required
                          maxLength={300}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="business_description">Business Description</Label>
                        <Textarea
                          id="business_description"
                          value={vendorProfile.business_description || ""}
                          onChange={(e) => setVendorProfile({ ...vendorProfile, business_description: e.target.value })}
                          rows={3}
                          maxLength={1000}
                        />
                      </div>
                      <Button type="submit" disabled={saving}>
                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Save Vendor Profile
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}

              {/* Writer Profile */}
              {userRole === "writer" && writerProfile && (
                <Card>
                  <CardHeader>
                    <CardTitle>Writer Profile</CardTitle>
                    <CardDescription>Manage your author information</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleUpdateWriterProfile} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="full_name">Full Name *</Label>
                          <Input
                            id="full_name"
                            value={writerProfile.full_name || ""}
                            onChange={(e) => setWriterProfile({ ...writerProfile, full_name: e.target.value })}
                            required
                            maxLength={100}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="full_name_arabic">Full Name (Arabic)</Label>
                          <Input
                            id="full_name_arabic"
                            value={writerProfile.full_name_arabic || ""}
                            onChange={(e) => setWriterProfile({ ...writerProfile, full_name_arabic: e.target.value })}
                            maxLength={100}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea
                          id="bio"
                          value={writerProfile.bio || ""}
                          onChange={(e) => setWriterProfile({ ...writerProfile, bio: e.target.value })}
                          rows={3}
                          maxLength={1000}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bio_arabic">Bio (Arabic)</Label>
                        <Textarea
                          id="bio_arabic"
                          value={writerProfile.bio_arabic || ""}
                          onChange={(e) => setWriterProfile({ ...writerProfile, bio_arabic: e.target.value })}
                          rows={3}
                          maxLength={1000}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="specializations">Specializations (comma-separated)</Label>
                        <Input
                          id="specializations"
                          value={Array.isArray(writerProfile.specializations)
                            ? writerProfile.specializations.join(', ')
                            : writerProfile.specializations || ""}
                          onChange={(e) => setWriterProfile({ ...writerProfile, specializations: e.target.value })}
                          placeholder="wellness, yoga, nutrition"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="instagram">Instagram</Label>
                          <Input
                            id="instagram"
                            type="url"
                            value={writerProfile.instagram || ""}
                            onChange={(e) => setWriterProfile({ ...writerProfile, instagram: e.target.value })}
                            placeholder="https://instagram.com/..."
                            maxLength={255}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="twitter">Twitter</Label>
                          <Input
                            id="twitter"
                            type="url"
                            value={writerProfile.twitter || ""}
                            onChange={(e) => setWriterProfile({ ...writerProfile, twitter: e.target.value })}
                            placeholder="https://twitter.com/..."
                            maxLength={255}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="linkedin">LinkedIn</Label>
                          <Input
                            id="linkedin"
                            type="url"
                            value={writerProfile.linkedin || ""}
                            onChange={(e) => setWriterProfile({ ...writerProfile, linkedin: e.target.value })}
                            placeholder="https://linkedin.com/..."
                            maxLength={255}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="blog_website">Blog Website</Label>
                          <Input
                            id="blog_website"
                            type="url"
                            value={writerProfile.blog_website || ""}
                            onChange={(e) => setWriterProfile({ ...writerProfile, blog_website: e.target.value })}
                            placeholder="https://..."
                            maxLength={255}
                          />
                        </div>
                      </div>
                      <Button type="submit" disabled={saving}>
                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Save Writer Profile
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>Update your password to keep your account secure</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input
                        id="currentPassword"
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        required
                        minLength={6}
                      />
                      <p className="text-xs text-muted-foreground">Minimum 6 characters</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        required
                        minLength={6}
                      />
                    </div>
                    <Button type="submit" disabled={saving}>
                      {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      Change Password
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Profile;
