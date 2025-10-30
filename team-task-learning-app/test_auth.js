import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://csbzgkupncyalhkwclvt.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzYnpna3VwbmN5YWxoa3djbHZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NTYzMzMsImV4cCI6MjA3NzMzMjMzM30.5P10qV9dj33a8A3kwSkFYhDWzVOT6vonkbuwhdhYkH4'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testAuth() {
  console.log('Testing authentication...')
  
  try {
    // Check current session
    console.log('Checking current session...')
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    console.log('Session:', session, sessionError)
    
    if (session) {
      console.log('User is logged in:', session.user.email)
      
      // Try to fetch profile
      console.log('Fetching profile...')
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle()
      console.log('Profile:', profile, profileError)
    } else {
      console.log('User is not logged in')
    }
  } catch (error) {
    console.error('Auth test failed:', error)
  }
}

testAuth()