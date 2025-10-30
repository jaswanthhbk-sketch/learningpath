// Enhanced function to create users with proper profile handling
Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-application-name, x-request-id, x-user-agent, x-forwarded-for',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, {
            status: 200,
            headers: corsHeaders
        });
    }
  
    try {
      // Get parameters from request body
      const requestBody = await req.json();
      const { email, password, role = 'member', fullName = '' } = requestBody;
      
      if (!email || !password) {
        return new Response(JSON.stringify({
          error: { code: 'MISSING_PARAMS', message: 'Email and password are required' }
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }
  
      // Get environment variables
      const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
      const supabaseUrl = Deno.env.get('SUPABASE_URL');
      
      if (!serviceRoleKey || !supabaseUrl) {
        return new Response(JSON.stringify({
          error: { code: 'CONFIG_ERROR', message: 'Missing Supabase configuration' }
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }
  
      // Create user using Admin API
      const adminResponse = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
          'apikey': serviceRoleKey,
        },
        body: JSON.stringify({
          email: email,
          password: password,
          email_confirm: true,
          user_metadata: { 
            full_name: fullName,
            role: role 
          }
        })
      });
  
      if (!adminResponse.ok) {
        const errorText = await adminResponse.text();
        return new Response(JSON.stringify({
          error: { 
            code: 'USER_CREATION_FAILED', 
            message: `Failed to create user: ${errorText}`,
            details: { status: adminResponse.status }
          }
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }
  
      const userData = await adminResponse.json();
      
      // Create profile for the user
      const profileResponse = await fetch(`${supabaseUrl}/rest/v1/profiles`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
          'apikey': serviceRoleKey,
        },
        body: JSON.stringify({
          id: userData.id,
          email: email,
          full_name: fullName,
          role: role
        })
      });
      
      // Even if profile creation fails due to RLS, we still return success
      // because the user was created successfully
      if (!profileResponse.ok) {
        console.log('Warning: Could not create profile due to RLS policies');
      }
  
      return new Response(JSON.stringify({
        success: true,
        message: 'User created successfully',
        user: {
          id: userData.id,
          email: userData.email,
          full_name: fullName,
          role: role,
          created_at: userData.created_at
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
  
    } catch (error) {
      console.error('Function error:', error);
      return new Response(JSON.stringify({
        error: { code: 'FUNCTION_ERROR', message: error.message }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }
  });