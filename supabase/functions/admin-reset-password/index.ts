import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "npm:resend@4.0.0";
import React from "npm:react@18.3.1";
import { renderAsync } from "npm:@react-email/components@0.0.22";
import { PasswordResetEmail } from "./_templates/password-reset-email.tsx";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AdminResetPasswordRequest {
  userId: string;
  email: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify admin role
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user: adminUser }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !adminUser) {
      throw new Error("Unauthorized");
    }

    // Check if user is admin
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", adminUser.id)
      .single();

    if (roleError || roleData?.role !== "admin") {
      throw new Error("Unauthorized: Admin access required");
    }

    const { userId, email }: AdminResetPasswordRequest = await req.json();

    if (!userId || !email) {
      throw new Error("User ID and email are required");
    }

    // Generate password reset link
    const { data: resetData, error: resetError } = await supabase.auth.admin.generateLink({
      type: 'recovery',
      email: email,
    });

    if (resetError || !resetData) {
      console.error("Error generating reset link:", resetError);
      throw new Error("Failed to generate password reset link");
    }

    const appUrl = Deno.env.get("SUPABASE_URL")?.replace('.supabase.co', '.lovableproject.com') || '';
    
    // Get user role for email
    const { data: userRoleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .single();

    const role = userRoleData?.role || 'user';
    
    // Render email template
    const html = await renderAsync(
      React.createElement(PasswordResetEmail, {
        email,
        resetLink: resetData.properties.action_link,
        appUrl,
      })
    );

    // Send email
    try {
      const { data, error: emailError } = await resend.emails.send({
        from: "Wellness Platform <onboarding@resend.dev>",
        to: [email],
        subject: "Password Reset Request",
        html,
      });

      if (emailError) {
        // Log failed email
        await supabase.from('email_logs').insert({
          email_type: 'password_reset',
          recipient_email: email,
          status: 'failed',
          error_message: emailError.message || 'Unknown error',
          sent_by_user_id: adminUser.id,
          function_name: 'admin-reset-password',
          metadata: { userId, role }
        });
        
        console.error("Error sending password reset email:", emailError);
        throw emailError;
      }

      // Log successful email
      await supabase.from('email_logs').insert({
        email_type: 'password_reset',
        recipient_email: email,
        resend_email_id: data?.id,
        status: 'sent',
        sent_by_user_id: adminUser.id,
        function_name: 'admin-reset-password',
        metadata: { userId, role }
      });

      console.log(`Password reset email successfully sent to ${email} by admin ${adminUser.email}. Email ID: ${data?.id}`);
    } catch (emailError: any) {
      console.error("Failed to send password reset email:", emailError);
      throw new Error(`Failed to send password reset email: ${emailError.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Password reset email sent successfully",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in admin-reset-password function:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Failed to send password reset email",
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
