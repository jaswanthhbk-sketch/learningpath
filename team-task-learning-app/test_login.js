import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://csbzgkupncyalhkwclvt.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzYnpna3VwbmN5YWxoa3djbHZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NTYzMzMsImV4cCI6MjA3NzMzMjMzM30.5P10qV9dj33a8A3kwSkFYhDWzVOT6vonkbuwhdhYkH4'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testLogin() {
  console.log('Testing login...')
  
  try {
    // Try to log in with demo credentials
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'admin@demo.com',
      password: 'demo123'
    })
    
    console.log('Login result:', data, error)
    
    if (error) {
      console.error('Login failed:', error.message)
      return
    }
    
    if (data.user) {
      console.log('Login successful!')
      console.log('User:', data.user.email)
      
      // Try to fetch profile
      console.log('Fetching profile...')
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle()
      console.log('Profile:', profile, profileError)
    }
  } catch (error) {
    console.error('Login test failed:', error)
  }
}

testLogin()