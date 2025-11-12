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

    // Extract the hashed token from the action link
    const actionUrl = new URL(linkData.properties.action_link);
    const magicToken = actionUrl.searchParams.get('token');
    const tokenHash = actionUrl.searchParams.get('token_hash');
    console.log('Magic link params present:', {
      has_token: !!magicToken,
      has_token_hash: !!tokenHash,
      type: actionUrl.searchParams.get('type')
    });

    if (!magicToken && !tokenHash) {
      console.error('No token found in action link');
      throw new Error('Failed to extract token from magic link');
    }

    // Verify the OTP token to get a valid session
    const { data: sessionData, error: verifyError } = await supabaseAdmin.auth.verifyOtp({
      type: 'magiclink',
      token_hash: tokenHash || magicToken!,
      email: targetUser.email!,
    });

    if (verifyError || !sessionData.session) {
      console.error('Failed to verify OTP:', verifyError);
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
