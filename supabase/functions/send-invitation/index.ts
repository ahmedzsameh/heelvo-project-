import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "npm:resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InvitationRequest {
  email: string;
  role: 'client' | 'vendor' | 'writer';
  profileData?: Record<string, any>;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Verify admin authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("Unauthorized");
    }

    // Verify user is admin
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (roleData?.role !== "admin") {
      throw new Error("Only admins can send invitations");
    }

    const { email, role, profileData }: InvitationRequest = await req.json();

    // Validate email
    if (!email || !email.includes("@")) {
      throw new Error("Invalid email address");
    }

    // If a pending invitation exists, refresh it instead of failing
    const { data: existingInvitation } = await supabase
      .from("invitations")
      .select("*")
      .eq("email", email)
      .eq("status", "pending")
      .single();

    let invitation = existingInvitation;
    let token_str = crypto.randomUUID();

    // Create or refresh invitation (expires in 7 days)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    if (existingInvitation) {
      const { data: updated, error: updateError } = await supabase
        .from("invitations")
        .update({
          token: token_str,
          profile_data: profileData || existingInvitation.profile_data || {},
          expires_at: expiresAt.toISOString(),
          status: 'pending',
        })
        .eq("id", existingInvitation.id)
        .select()
        .single();

      if (updateError) {
        console.error("Error refreshing invitation:", updateError);
        throw new Error("Failed to refresh invitation");
      }
      invitation = updated;
    } else {
      const { data: inserted, error: inviteError } = await supabase
        .from("invitations")
        .insert({
          email,
          role,
          token: token_str,
          invited_by: user.id,
          profile_data: profileData || {},
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      if (inviteError) {
        console.error("Error creating invitation:", inviteError);
        throw new Error("Failed to create invitation");
      }
      invitation = inserted;
    }

    // Get the app URL from environment or construct it
    const appUrl = Deno.env.get("APP_URL") || "https://your-app-url.com";
    const invitationUrl = `${appUrl}/invitation/accept?token=${invitation.token}`;

    // Send invitation email
    const roleLabels = {
      client: "Client",
      vendor: "Vendor",
      writer: "Writer"
    };

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .header h1 {
              color: white;
              margin: 0;
              font-size: 28px;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .button {
              display: inline-block;
              padding: 14px 28px;
              background: #667eea;
              color: white;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
              margin: 20px 0;
            }
            .button:hover {
              background: #5568d3;
            }
            .info-box {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #667eea;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #666;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🎉 You're Invited!</h1>
          </div>
          <div class="content">
            <p>Hello!</p>
            <p>You've been invited to join our platform as a <strong>${roleLabels[role]}</strong>.</p>
            
            <div class="info-box">
              <p><strong>What's next?</strong></p>
              <ol>
                <li>Click the button below to accept your invitation</li>
                <li>Create your password</li>
                <li>Complete your profile</li>
                <li>Start using the platform!</li>
              </ol>
            </div>

            <center>
              <a href="${invitationUrl}" class="button">Accept Invitation</a>
            </center>

            <p style="font-size: 14px; color: #666; margin-top: 20px;">
              Or copy and paste this link into your browser:<br>
              <code style="background: #e5e7eb; padding: 8px; display: inline-block; margin-top: 8px; border-radius: 4px; word-break: break-all;">${invitationUrl}</code>
            </p>

            <p style="font-size: 14px; color: #666; margin-top: 30px;">
              <strong>Note:</strong> This invitation will expire in 7 days.
            </p>
          </div>
          <div class="footer">
            <p>If you didn't expect this invitation, you can safely ignore this email.</p>
          </div>
        </body>
      </html>
    `;

    // Send invitation email using Resend
    try {
      const { data, error: emailError } = await resend.emails.send({
        from: 'Wellness Platform <onboarding@resend.dev>',
        to: [email],
        subject: `You're invited to join as a ${roleLabels[role]}`,
        html: emailHtml,
      });

      if (emailError) {
        // Log failed email
        await supabase.from('email_logs').insert({
          email_type: 'invitation',
          recipient_email: email,
          status: 'failed',
          error_message: emailError.message || 'Unknown error',
          sent_by_user_id: user.id,
          function_name: 'send-invitation',
          metadata: { role, invitationId: invitation.id }
        });
        
        console.error("Error sending email:", emailError);
        throw emailError;
      }

      // Log successful email
      await supabase.from('email_logs').insert({
        email_type: 'invitation',
        recipient_email: email,
        resend_email_id: data?.id,
        status: 'sent',
        sent_by_user_id: user.id,
        function_name: 'send-invitation',
        metadata: { role, invitationId: invitation.id }
      });

      console.log(`Invitation email successfully sent to ${email} for role ${role}. Email ID: ${data?.id}`);
    } catch (emailError: any) {
      console.error("Failed to send invitation email:", emailError);
      throw new Error(`Failed to send invitation email: ${emailError.message}`);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        invitation,
        message: "Invitation sent successfully" 
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in send-invitation function:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message || "Failed to send invitation" 
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);