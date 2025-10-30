// Supabase Edge Function to create user profiles
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Initialize Supabase client with service role key for full access
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
)

interface WebhookPayload {
  type: 'INSERT'
  table: string
  record: any
}

serve(async (req) => {
  try {
    const payload: WebhookPayload = await req.json()
    
    // Only handle auth.users INSERT events
    if (payload.type === 'INSERT' && payload.table === 'users') {
      const user = payload.record
      
      // Check if profile already exists
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle()
      
      // If profile doesn't exist, create it
      if (!existingProfile) {
        const { error } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            email: user.email,
            full_name: user.raw_user_meta_data?.full_name || '',
            role: user.raw_user_meta_data?.role || 'member'
          })
        
        if (error) {
          console.error('Error creating profile:', error)
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
          })
        }
      }
    }
    
    return new Response(JSON.stringify({ message: 'Profile processed successfully' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Error processing webhook:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
})