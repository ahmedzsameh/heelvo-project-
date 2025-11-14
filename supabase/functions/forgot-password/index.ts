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

interface ForgotPasswordRequest {
  email: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { email }: ForgotPasswordRequest = await req.json();

    if (!email) {
      throw new Error("Email is required");
    }

    // Check if user exists
    const { data: users, error: userError } = await supabase.auth.admin.listUsers();
    
    if (userError) {
      console.error("Error checking user:", userError);
      // Don't reveal if user exists or not for security
      return new Response(
        JSON.stringify({
          success: true,
          message: "If the email exists, a password reset link has been sent",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const userExists = users?.users?.find((u) => u.email === email);

    if (!userExists) {
      // Don't reveal if user exists or not for security
      console.log(`Password reset requested for non-existent email: ${email}`);
      return new Response(
        JSON.stringify({
          success: true,
          message: "If the email exists, a password reset link has been sent",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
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
          email_type: 'forgot_password',
          recipient_email: email,
          status: 'failed',
          error_message: emailError.message || 'Unknown error',
          function_name: 'forgot-password',
          metadata: { userId: userExists.id }
        });
        
        console.error("Error sending password reset email:", emailError);
        throw emailError;
      }

      // Log successful email
      await supabase.from('email_logs').insert({
        email_type: 'forgot_password',
        recipient_email: email,
        resend_email_id: data?.id,
        status: 'sent',
        function_name: 'forgot-password',
        metadata: { userId: userExists.id }
      });

      console.log(`Password reset email successfully sent to ${email}. Email ID: ${data?.id}`);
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
    console.error("Error in forgot-password function:", error);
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
