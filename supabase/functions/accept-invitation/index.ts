import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AcceptInvitationRequest {
  token: string;
  password: string;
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

    const { token, password, profileData }: AcceptInvitationRequest = await req.json();

    if (!token || !password) {
      throw new Error("Token and password are required");
    }

    // Fetch invitation
    const { data: invitation, error: inviteError } = await supabase
      .from("invitations")
      .select("*")
      .eq("token", token)
      .eq("status", "pending")
      .single();

    if (inviteError || !invitation) {
      throw new Error("Invalid or expired invitation");
    }

    // Check if invitation has expired
    if (new Date(invitation.expires_at) < new Date()) {
      await supabase
        .from("invitations")
        .update({ status: "expired" })
        .eq("id", invitation.id);
      
      throw new Error("This invitation has expired");
    }

    // Create user account
    const { data: authData, error: signUpError } = await supabase.auth.admin.createUser({
      email: invitation.email,
      password,
      email_confirm: true,
    });

    if (signUpError || !authData.user) {
      console.error("Error creating user:", signUpError);
      throw new Error("Failed to create user account");
    }

    const userId = authData.user.id;

    // Create profile
    const { error: profileError } = await supabase
      .from("profiles")
      .insert({
        id: userId,
        display_name: invitation.email,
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
        role: invitation.role,
      });

    if (roleError) {
      console.error("Error assigning role:", roleError);
      throw new Error("Failed to assign user role");
    }

    // Create role-specific profile
    if (invitation.role === "client") {
      const { error: clientError } = await supabase
        .from("client_profiles")
        .insert({
          user_id: userId,
          full_name: profileData.full_name || invitation.email,
          phone_number: profileData.phone_number || null,
          city: profileData.city || null,
          date_of_birth: profileData.date_of_birth || null,
          wellness_interests: profileData.wellness_interests || null,
          how_heard_about: profileData.how_heard_about || "invitation",
          additional_info: profileData.additional_info || null,
        });

      if (clientError) {
        console.error("Error creating client profile:", clientError);
      }
    } else if (invitation.role === "vendor") {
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
          contact_email: invitation.email,
          contact_phone: profileData.contact_phone || "",
          registration_number: profileData.registration_number || "",
          website: profileData.website || null,
          approval_status: "approved", // Auto-approve invited vendors
        });

      if (vendorError) {
        console.error("Error creating vendor profile:", vendorError);
      }
    } else if (invitation.role === "writer") {
      const { error: writerError } = await supabase
        .from("writer_profiles")
        .insert({
          user_id: userId,
          full_name: profileData.full_name || invitation.email,
          full_name_arabic: profileData.full_name_arabic || null,
          bio: profileData.bio || null,
          bio_arabic: profileData.bio_arabic || null,
          specializations: profileData.specializations || null,
          instagram: profileData.instagram || null,
          twitter: profileData.twitter || null,
          linkedin: profileData.linkedin || null,
          blog_website: profileData.blog_website || null,
          approval_status: "approved", // Auto-approve invited writers
        });

      if (writerError) {
        console.error("Error creating writer profile:", writerError);
      }
    }

    // Mark invitation as accepted
    const { error: updateError } = await supabase
      .from("invitations")
      .update({
        status: "accepted",
        accepted_at: new Date().toISOString(),
      })
      .eq("id", invitation.id);

    if (updateError) {
      console.error("Error updating invitation:", updateError);
    }

    console.log(`Invitation accepted for ${invitation.email} as ${invitation.role}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Invitation accepted successfully",
        email: invitation.email,
        role: invitation.role,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in accept-invitation function:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Failed to accept invitation",
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);