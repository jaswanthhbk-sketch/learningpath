import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://csbzgkupncyalhkwclvt.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzYnpna3VwbmN5YWxoa3djbHZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NTYzMzMsImV4cCI6MjA3NzMzMjMzM30.5P10qV9dj33a8A3kwSkFYhDWzVOT6vonkbuwhdhYkH4'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testDashboardQueries() {
  console.log('Testing dashboard queries...')
  
  try {
    // Test 1: Fetch tasks
    console.log('1. Testing tasks query...')
    const tasksResult = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
    console.log('   Tasks result:', tasksResult.data?.length || 0, 'records', tasksResult.error ? 'ERROR: ' + tasksResult.error.message : 'OK')
    
    // Test 2: Fetch team activities
    console.log('2. Testing team activities query...')
    const activitiesResult = await supabase
      .from('team_activity')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)
    console.log('   Activities result:', activitiesResult.data?.length || 0, 'records', activitiesResult.error ? 'ERROR: ' + activitiesResult.error.message : 'OK')
    
    // Test 3: Fetch team members
    console.log('3. Testing team members query...')
    const membersResult = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'member')
    console.log('   Members result:', membersResult.data?.length || 0, 'records', membersResult.error ? 'ERROR: ' + membersResult.error.message : 'OK')
    
    // Test 4: Fetch tasks count
    console.log('4. Testing tasks count query...')
    const tasksCountResult = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
    console.log('   Tasks count result:', tasksCountResult.count || 0, 'records', tasksCountResult.error ? 'ERROR: ' + tasksCountResult.error.message : 'OK')
    
    // Test 5: Fetch learning tasks count
    console.log('5. Testing learning tasks count query...')
    const learningTasksResult = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('has_learning', true)
    console.log('   Learning tasks count result:', learningTasksResult.count || 0, 'records', learningTasksResult.error ? 'ERROR: ' + learningTasksResult.error.message : 'OK')
    
    console.log('All tests completed!')
  } catch (error) {
    console.error('Test failed:', error)
  }
}

testDashboardQueries()