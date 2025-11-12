import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.0";
import { Resend } from "https://esm.sh/resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ApprovalRequest {
  profileId: string;
  profileType: 'vendor' | 'writer';
  status: 'approved' | 'rejected';
  adminId: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { profileId, profileType, status, adminId }: ApprovalRequest = await req.json();

    console.log(`Processing ${status} for ${profileType} profile:`, profileId);

    // Create Supabase admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Get profile data and user info
    const tableName = profileType === 'vendor' ? 'vendor_profiles' : 'writer_profiles';
    
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from(tableName)
      .select('*')
      .eq('id', profileId)
      .single();

    if (profileError) {
      console.error('Error fetching profile:', profileError);
      throw new Error('Profile not found');
    }

    // Get user email from auth
    const { data: { user }, error: userError } = await supabaseAdmin.auth.admin.getUserById(
      profileData.user_id
    );

    if (userError || !user?.email) {
      console.error('Error fetching user:', userError);
      throw new Error('User email not found');
    }

    // Update approval status
    const { error: updateError } = await supabaseAdmin
      .from(tableName)
      .update({
        approval_status: status,
        approved_by: adminId,
        approved_at: new Date().toISOString(),
      })
      .eq('id', profileId);

    if (updateError) {
      console.error('Error updating approval status:', updateError);
      throw updateError;
    }

    // Send email notification
    const name = profileType === 'vendor' 
      ? profileData.contact_person_name 
      : profileData.full_name;

    const subject = status === 'approved' 
      ? `Welcome! Your ${profileType} account has been approved`
      : `Update on your ${profileType} registration`;

    const approvedEmailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
        <div style="background-color: white; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <h1 style="color: #10b981; margin: 0 0 16px 0; font-size: 24px;">🎉 Congratulations!</h1>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0;">
            Hi ${name},
          </p>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0;">
            Great news! Your ${profileType} registration has been approved by our admin team.
          </p>
          
          <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 16px; margin: 24px 0;">
            <p style="color: #065f46; margin: 0; font-size: 14px;">
              <strong>What's Next?</strong><br/>
              You can now access your ${profileType} ${profileType === 'vendor' ? 'panel' : 'dashboard'} and start using all the features available to ${profileType}s on our platform.
            </p>
          </div>
          
          <div style="margin: 32px 0;">
            <a href="${Deno.env.get('VITE_SUPABASE_URL')?.replace('uehhhlniyqundncsanqy.supabase.co/rest/v1', 'uehhhlniyqundncsanqy.lovableproject.com') || 'https://yourapp.com'}" 
               style="display: inline-block; background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
              Access Your ${profileType === 'vendor' ? 'Panel' : 'Dashboard'}
            </a>
          </div>
          
          <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 24px 0 0 0;">
            If you have any questions, feel free to reach out to our support team.
          </p>
          
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
          
          <p style="color: #9ca3af; font-size: 12px; margin: 0;">
            HEELVO Wellness Platform<br/>
            This is an automated message, please do not reply to this email.
          </p>
        </div>
      </div>
    `;

    const rejectedEmailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
        <div style="background-color: white; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <h1 style="color: #ef4444; margin: 0 0 16px 0; font-size: 24px;">Registration Update</h1>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0;">
            Hi ${name},
          </p>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0;">
            Thank you for your interest in becoming a ${profileType} on our platform.
          </p>
          
          <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 24px 0;">
            <p style="color: #991b1b; margin: 0; font-size: 14px;">
              Unfortunately, we are unable to approve your ${profileType} registration at this time. This may be due to incomplete information or not meeting our current requirements.
            </p>
          </div>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 16px 0;">
            If you believe this decision was made in error or would like more information, please contact our support team.
          </p>
          
          <div style="margin: 32px 0;">
            <a href="mailto:support@heelvo.com" 
               style="display: inline-block; background-color: #6b7280; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
              Contact Support
            </a>
          </div>
          
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
          
          <p style="color: #9ca3af; font-size: 12px; margin: 0;">
            HEELVO Wellness Platform<br/>
            This is an automated message, please do not reply to this email.
          </p>
        </div>
      </div>
    `;

    const emailHtml = status === 'approved' ? approvedEmailHtml : rejectedEmailHtml;

    const emailResponse = await resend.emails.send({
      from: "HEELVO <onboarding@resend.dev>",
      to: [user.email],
      subject: subject,
      html: emailHtml,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `${profileType} ${status} successfully and email notification sent` 
      }), 
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in approve-registration function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
