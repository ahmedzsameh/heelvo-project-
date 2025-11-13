import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { RoleSelector } from "@/components/auth/RoleSelector";
import { ClientRegistrationForm, type ClientFormData } from "@/components/auth/ClientRegistrationForm";
import { VendorRegistrationForm, type VendorFormData } from "@/components/auth/VendorRegistrationForm";
import { WriterRegistrationForm, type WriterFormData } from "@/components/auth/WriterRegistrationForm";

const Auth = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        navigate("/profile");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/profile");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!email || !password) {
      toast.error("Please fill in all fields");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Signed in successfully!");
    }

    setLoading(false);
  };

  const handleClientRegistration = async (data: ClientFormData) => {
    setLoading(true);
    const { error: signUpError, data: authData } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/`
      }
    });

    if (signUpError) {
      toast.error(signUpError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: roleError } = await supabase.from("user_roles").insert({
        user_id: authData.user.id,
        role: "client"
      });

      if (roleError) {
        toast.error("Failed to assign role");
        setLoading(false);
        return;
      }

      const { error: profileError } = await supabase.from("client_profiles").insert({
        user_id: authData.user.id,
        full_name: data.fullName,
        phone_number: data.phoneNumber,
        date_of_birth: data.dateOfBirth || null,
        city: data.city,
        wellness_interests: data.wellnessInterests,
        how_heard_about: data.howHeardAbout,
        additional_info: data.additionalInfo
      });

      if (profileError) {
        toast.error("Failed to create profile");
        setLoading(false);
        return;
      }

      toast.success("Account created successfully!");
      navigate("/profile");
    }

    setLoading(false);
  };

  const handleVendorRegistration = async (data: VendorFormData) => {
    setLoading(true);
    const { error: signUpError, data: authData } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/`
      }
    });

    if (signUpError) {
      toast.error(signUpError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: roleError } = await supabase.from("user_roles").insert({
        user_id: authData.user.id,
        role: "vendor"
      });

      if (roleError) {
        toast.error("Failed to assign role");
        setLoading(false);
        return;
      }

      const { error: profileError } = await supabase.from("vendor_profiles").insert({
        user_id: authData.user.id,
        business_name: data.businessName,
        registration_number: data.registrationNumber,
        business_category: data.businessCategory,
        business_description: data.businessDescription,
        contact_person_name: data.contactPersonName,
        contact_email: data.contactEmail,
        contact_phone: data.contactPhone,
        business_address: data.businessAddress,
        city: data.city,
        website: data.website
      });

      if (profileError) {
        toast.error("Failed to create profile");
        setLoading(false);
        return;
      }

      toast.success("Vendor application submitted successfully!");
      navigate("/profile");
    }

    setLoading(false);
  };

  const handleWriterRegistration = async (data: WriterFormData) => {
    setLoading(true);
    const { error: signUpError, data: authData } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/`
      }
    });

    if (signUpError) {
      toast.error(signUpError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      let avatarUrl = "";
      if (data.avatarFile) {
        const fileExt = data.avatarFile.name.split('.').pop();
        const fileName = `${authData.user.id}-${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, data.avatarFile);

        if (!uploadError) {
          const { data: { publicUrl } } = supabase.storage
            .from('avatars')
            .getPublicUrl(fileName);
          avatarUrl = publicUrl;
        }
      }

      const { error: roleError } = await supabase.from("user_roles").insert({
        user_id: authData.user.id,
        role: "writer"
      });

      if (roleError) {
        toast.error("Failed to assign role");
        setLoading(false);
        return;
      }

      const { error: profileError } = await supabase.from("writer_profiles").insert({
        user_id: authData.user.id,
        full_name: data.fullName,
        full_name_arabic: data.fullNameArabic,
        bio: data.bio,
        bio_arabic: data.bioArabic,
        specializations: data.specializations,
        instagram: data.instagram,
        twitter: data.twitter,
        linkedin: data.linkedin,
        blog_website: data.blogWebsite
      });

      if (profileError) {
        toast.error("Failed to create profile");
        setLoading(false);
        return;
      }

      if (avatarUrl) {
        await supabase.from("profiles").update({ avatar_url: avatarUrl }).eq("id", authData.user.id);
      }

      toast.success("Writer application submitted successfully!");
      navigate("/profile");
    }

    setLoading(false);
  };

  const handleAdminRegistration = async (adminEmail: string, adminPassword: string) => {
    setLoading(true);
    const { error: signUpError, data: authData } = await supabase.auth.signUp({
      email: adminEmail,
      password: adminPassword,
      options: {
        emailRedirectTo: `${window.location.origin}/`
      }
    });

    if (signUpError) {
      toast.error(signUpError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: roleError } = await supabase.from("user_roles").insert({
        user_id: authData.user.id,
        role: "admin"
      });

      if (roleError) {
        toast.error("Failed to assign role");
        setLoading(false);
        return;
      }

      toast.success("Admin account created successfully!");
      navigate("/profile");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4 bg-gradient-to-b from-background to-secondary/20">
        <Card className="w-full max-w-4xl">
          <CardHeader>
            <CardTitle>Welcome to HEELVO</CardTitle>
            <CardDescription>
              {showRoleSelector || selectedRole 
                ? "Complete your registration" 
                : "Sign in to your account or create a new one"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!showRoleSelector && !selectedRole ? (
              <Tabs defaultValue="signin" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signin">Sign In</TabsTrigger>
                  <TabsTrigger value="signup">Sign Up</TabsTrigger>
                </TabsList>
                
                <TabsContent value="signin">
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signin-email">Email</Label>
                      <Input
                        id="signin-email"
                        type="email"
                        placeholder="your.email@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signin-password">Password</Label>
                      <Input
                        id="signin-password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                    <Button
                      type="button"
                      variant="link"
                      className="px-0 text-sm"
                      onClick={() => navigate("/reset-password")}
                    >
                      Forgot password?
                    </Button>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Signing in...
                        </>
                      ) : (
                        "Sign In"
                      )}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <div className="text-center py-8">
                    <Button onClick={() => setShowRoleSelector(true)} size="lg">
                      Get Started - Choose Your Role
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            ) : showRoleSelector && !selectedRole ? (
              <div>
                <RoleSelector onSelectRole={(role) => {
                  setSelectedRole(role);
                  setShowRoleSelector(false);
                }} />
              </div>
            ) : selectedRole === "client" ? (
              <div>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSelectedRole(null);
                    setShowRoleSelector(true);
                  }}
                  className="mb-4"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to role selection
                </Button>
                <ClientRegistrationForm onSubmit={handleClientRegistration} loading={loading} />
              </div>
            ) : selectedRole === "vendor" ? (
              <div>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSelectedRole(null);
                    setShowRoleSelector(true);
                  }}
                  className="mb-4"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to role selection
                </Button>
                <VendorRegistrationForm onSubmit={handleVendorRegistration} loading={loading} />
              </div>
            ) : selectedRole === "writer" ? (
              <div>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSelectedRole(null);
                    setShowRoleSelector(true);
                  }}
                  className="mb-4"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to role selection
                </Button>
                <WriterRegistrationForm onSubmit={handleWriterRegistration} loading={loading} />
              </div>
            ) : selectedRole === "admin" ? (
              <div>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSelectedRole(null);
                    setShowRoleSelector(true);
                  }}
                  className="mb-4"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to role selection
                </Button>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  handleAdminRegistration(
                    formData.get("email") as string,
                    formData.get("password") as string
                  );
                }} className="space-y-4">
                  <div>
                    <Label htmlFor="admin-email">Email *</Label>
                    <Input
                      id="admin-email"
                      name="email"
                      type="email"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="admin-password">Password *</Label>
                    <Input
                      id="admin-password"
                      name="password"
                      type="password"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Create Admin Account
                  </Button>
                </form>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default Auth;