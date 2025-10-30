import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://csbzgkupncyalhkwclvt.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzYnpna3VwbmN5YWxoa3djbHZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NTYzMzMsImV4cCI6MjA3NzMzMjMzM30.5P10qV9dj33a8A3kwSkFYhDWzVOT6vonkbuwhdhYkH4'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testTriggers() {
  console.log('Testing trigger performance...')
  
  try {
    // Test a simple task fetch
    console.log('Testing simple task fetch...')
    const start = Date.now()
    const { data, error } = await supabase
      .from('tasks')
      .select('id, title, status')
      .limit(5)
      
    const end = Date.now()
    
    if (error) {
      console.log('❌ Task fetch failed:', error.message)
      return
    }
    
    console.log(`✅ Task fetch completed in ${end - start}ms`)
    console.log(`Found ${data.length} tasks`)
    
    // Test fetching with more data
    console.log('Testing detailed task fetch...')
    const start2 = Date.now()
    const { data: detailedData, error: detailedError } = await supabase
      .from('tasks')
      .select('*')
      .limit(5)
      
    const end2 = Date.now()
    
    if (detailedError) {
      console.log('❌ Detailed task fetch failed:', detailedError.message)
      return
    }
    
    console.log(`✅ Detailed task fetch completed in ${end2 - start2}ms`)
    console.log(`Found ${detailedData.length} tasks`)
    
    // Test fetching user stats
    console.log('Testing user stats fetch...')
    const start3 = Date.now()
    const { data: statsData, error: statsError } = await supabase
      .from('user_stats')
      .select('*')
      .limit(5)
      
    const end3 = Date.now()
    
    if (statsError) {
      console.log('❌ User stats fetch failed:', statsError.message)
      return
    }
    
    console.log(`✅ User stats fetch completed in ${end3 - start3}ms`)
    console.log(`Found ${statsData.length} stats records`)
    
  } catch (error) {
    console.error('Test failed:', error)
  }
}

testTriggers()