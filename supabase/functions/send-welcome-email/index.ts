import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "npm:resend@4.0.0";
import React from "npm:react@18.3.1";
import { renderAsync } from "npm:@react-email/components@0.0.22";
import { WelcomeEmail } from "./_templates/welcome-email.tsx";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WelcomeEmailRequest {
  email: string;
  role: string;
  userId: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, role, userId }: WelcomeEmailRequest = await req.json();

    if (!email || !role || !userId) {
      throw new Error("Email, role, and userId are required");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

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
      React.createElement(WelcomeEmail, {
        email,
        role,
        resetLink: resetData.properties.action_link,
        appUrl,
      })
    );

    // Send email
    let emailLogId = null;
    try {
      const { data, error: emailError } = await resend.emails.send({
        from: "Wellness Platform <onboarding@resend.dev>",
        to: [email],
        subject: "Welcome - Set Your Password",
        html,
      });

      if (emailError) {
        // Log failed email
        await supabase.from('email_logs').insert({
          email_type: 'welcome',
          recipient_email: email,
          status: 'failed',
          error_message: emailError.message || 'Unknown error',
          function_name: 'send-welcome-email',
          metadata: { role, userId }
        });
        
        console.error("Error sending welcome email:", emailError);
        throw emailError;
      }

      // Log successful email
      const { data: logData } = await supabase.from('email_logs').insert({
        email_type: 'welcome',
        recipient_email: email,
        resend_email_id: data?.id,
        status: 'sent',
        function_name: 'send-welcome-email',
        metadata: { role, userId }
      }).select().single();
      
      emailLogId = logData?.id;
      console.log(`Welcome email successfully sent to ${email}. Email ID: ${data?.id}, Log ID: ${emailLogId}`);
    } catch (emailError: any) {
      console.error("Failed to send welcome email:", emailError);
      throw new Error(`Failed to send welcome email: ${emailError.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Welcome email sent successfully",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in send-welcome-email function:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Failed to send welcome email",
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
