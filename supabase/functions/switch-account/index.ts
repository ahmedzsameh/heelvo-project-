import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SwitchAccountRequest {
  targetUserId: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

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

    // Extract JWT token from Authorization header
    const token = authHeader.replace('Bearer ', '');
    
    // Verify the requesting user using admin client
    const { data: { user: requestingUser }, error: userError } = await supabaseAdmin.auth.getUser(token);
    
    if (userError || !requestingUser) {
      console.error('Auth verification failed:', userError);
      throw new Error('Invalid authentication');
    }

    // Check if requesting user is admin
    const { data: roleData, error: roleError } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', requestingUser.id)
      .single();

    if (roleError || roleData?.role !== 'admin') {
      throw new Error('Unauthorized: Admin access required');
    }

    const { targetUserId }: SwitchAccountRequest = await req.json();

    console.log(`Admin ${requestingUser.id} switching to user ${targetUserId}`);

    // Verify target user exists
    const { data: { user: targetUser }, error: targetUserError } = await supabaseAdmin.auth.admin.getUserById(targetUserId);

    if (targetUserError || !targetUser) {
      throw new Error('Target user not found');
    }

    // Generate a magic link token for the target user
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: targetUser.email!,
    });

    if (linkError || !linkData) {
      console.error('Failed to generate magic link:', linkError);
      throw new Error('Failed to generate magic link');
    }

    // Prepare tokens from generateLink properties (server-side usage)
    const props = (linkData as any).properties || {};
    const hashedToken: string | null = props.hashed_token ?? null;
    const emailOtp: string | null = props.email_otp ?? null;
    const verificationType: string = props.verification_type ?? 'magiclink';

    console.log('Magic link properties:', {
      has_hashed_token: !!hashedToken,
      has_email_otp: !!emailOtp,
      verification_type: verificationType,
    });

    if (!hashedToken && !emailOtp) {
      throw new Error('Failed to extract token from magic link');
    }

    // Try multiple verification strategies to obtain a session
    let sessionData: any | null = null;

    // 1) token_hash + magiclink
    if (!sessionData && hashedToken) {
      const { data, error } = await supabaseAdmin.auth.verifyOtp({
        type: 'magiclink',
        token_hash: hashedToken,
        email: targetUser.email!,
      });
      if (!error && data?.session) sessionData = data; else console.log('verifyOtp token_hash magiclink failed', error);
    }

    // 2) token_hash + email
    if (!sessionData && hashedToken) {
      const { data, error } = await supabaseAdmin.auth.verifyOtp({
        type: 'email',
        token_hash: hashedToken,
        email: targetUser.email!,
      });
      if (!error && data?.session) sessionData = data; else console.log('verifyOtp token_hash email failed', error);
    }

    // 3) token (email_otp) + magiclink
    if (!sessionData && emailOtp) {
      const { data, error } = await supabaseAdmin.auth.verifyOtp({
        type: 'magiclink',
        token: emailOtp,
        email: targetUser.email!,
      } as any);
      if (!error && data?.session) sessionData = data; else console.log('verifyOtp token magiclink failed', error);
    }

    // 4) token (email_otp) + email
    if (!sessionData && emailOtp) {
      const { data, error } = await supabaseAdmin.auth.verifyOtp({
        type: 'email',
        token: emailOtp,
        email: targetUser.email!,
      } as any);
      if (!error && data?.session) sessionData = data; else console.log('verifyOtp token email failed', error);
    }

    if (!sessionData?.session) {
      throw new Error('Failed to create session from token');
    }

    console.log(`Successfully generated session for user ${targetUserId}`);


    const { access_token, refresh_token } = sessionData.session;

    return new Response(
      JSON.stringify({
        success: true,
        sessionToken: {
          access_token,
          refresh_token,
        },
        targetUser: {
          id: targetUser.id,
          email: targetUser.email,
        },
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
    console.error("Error in switch-account function:", error);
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
