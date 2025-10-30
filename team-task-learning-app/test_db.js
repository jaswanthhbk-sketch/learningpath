import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://csbzgkupncyalhkwclvt.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzYnpna3VwbmN5YWxoa3djbHZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NTYzMzMsImV4cCI6MjA3NzMzMjMzM30.5P10qV9dj33a8A3kwSkFYhDWzVOT6vonkbuwhdhYkH4'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testConnection() {
  console.log('Testing database connection...')
  
  try {
    // Test connection by fetching a simple record
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .limit(1)
      
    if (error) {
      console.log('❌ Connection failed:', error.message)
      return
    }
    
    console.log('✅ Connection successful')
    
    // Check if user_stats table exists
    console.log('Checking user_stats table...')
    const { data: statsData, error: statsError } = await supabase
      .from('user_stats')
      .select('count')
      .limit(1)
      
    if (statsError) {
      if (statsError.message.includes('relation "user_stats" does not exist')) {
        console.log('⚠️  user_stats table does not exist')
      } else {
        console.log('❌ user_stats table error:', statsError.message)
      }
    } else {
      console.log('✅ user_stats table exists')
    }
    
    // Check tasks table
    console.log('Checking tasks table...')
    const { data: tasksData, error: tasksError } = await supabase
      .from('tasks')
      .select('count')
      .limit(1)
      
    if (tasksError) {
      console.log('❌ tasks table error:', tasksError.message)
    } else {
      console.log('✅ tasks table exists')
    }
    
  } catch (error) {
    console.error('Test failed:', error)
  }
}

testConnection()