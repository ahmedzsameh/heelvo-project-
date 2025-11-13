import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CreateUserRequest {
  email: string;
  password: string;
  role: 'client' | 'vendor' | 'writer';
  profileData: Record<string, any>;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const { email, password, role, profileData }: CreateUserRequest = await req.json();

    if (!email || !password || !role) {
      throw new Error("Email, password, and role are required");
    }

    // Create user account
    const { data: authData, error: signUpError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (signUpError || !authData.user) {
      console.error("Error creating user:", signUpError);
      throw new Error(signUpError?.message || "Failed to create user account");
    }

    const userId = authData.user.id;

    // Create profile
    const { error: profileError } = await supabase
      .from("profiles")
      .insert({
        id: userId,
        display_name: email,
      });

    if (profileError) {
      console.error("Error creating profile:", profileError);
      throw new Error("Failed to create user profile");
    }

    // Assign role
    const { error: roleError } = await supabase
      .from("user_roles")
      .insert({
        user_id: userId,
        role: role,
      });

    if (roleError) {
      console.error("Error assigning role:", roleError);
      throw new Error("Failed to assign user role");
    }

    // Create role-specific profile
    if (role === "client") {
      const { error: clientError } = await supabase
        .from("client_profiles")
        .insert({
          user_id: userId,
          full_name: profileData.full_name || email,
          phone_number: profileData.phone_number || null,
          city: profileData.city || null,
          date_of_birth: profileData.date_of_birth || null,
          wellness_interests: profileData.wellness_interests || null,
          how_heard_about: profileData.how_heard_about || "admin_created",
          additional_info: profileData.additional_info || null,
        });

      if (clientError) {
        console.error("Error creating client profile:", clientError);
        throw new Error("Failed to create client profile");
      }
    } else if (role === "vendor") {
      const { error: vendorError } = await supabase
        .from("vendor_profiles")
        .insert({
          user_id: userId,
          business_name: profileData.business_name || "",
          business_category: profileData.business_category || "",
          business_description: profileData.business_description || null,
          business_address: profileData.business_address || "",
          city: profileData.city || "",
          contact_person_name: profileData.contact_person_name || "",
          contact_email: email,
          contact_phone: profileData.contact_phone || "",
          registration_number: profileData.registration_number || "",
          website: profileData.website || null,
          approval_status: "approved",
        });

      if (vendorError) {
        console.error("Error creating vendor profile:", vendorError);
        throw new Error("Failed to create vendor profile");
      }
    } else if (role === "writer") {
      const { error: writerError } = await supabase
        .from("writer_profiles")
        .insert({
          user_id: userId,
          full_name: profileData.full_name || email,
          full_name_arabic: profileData.full_name_arabic || null,
          bio: profileData.bio || null,
          bio_arabic: profileData.bio_arabic || null,
          specializations: profileData.specializations || null,
          instagram: profileData.instagram || null,
          twitter: profileData.twitter || null,
          linkedin: profileData.linkedin || null,
          blog_website: profileData.blog_website || null,
          approval_status: "approved",
        });

      if (writerError) {
        console.error("Error creating writer profile:", writerError);
        throw new Error("Failed to create writer profile");
      }
    }

    console.log(`User created: ${email} as ${role}`);

    // Send welcome email with password reset link
    try {
      const { error: emailError } = await supabase.functions.invoke('send-welcome-email', {
        body: {
          email,
          role,
          userId,
        },
      });

      if (emailError) {
        console.error("Failed to send welcome email:", emailError);
        // Don't fail the whole operation if email fails
      }
    } catch (emailError) {
      console.error("Error invoking send-welcome-email:", emailError);
      // Don't fail the whole operation if email fails
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "User created successfully. Welcome email sent.",
        email: email,
        role: role,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in create-user function:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Failed to create user",
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
