const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://csbzgkupncyalhkwclvt.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzYnpna3VwbmN5YWxoa3djbHZ0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTc1NjMzMywiZXhwIjoyMDc3MzMyMzMzfQ.KoRNJVyO3ibNECfIpY5MGiL9rJxWOQ87RAwFJNzWW4U';

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createUsers() {
  // Create member user
  const { data: memberUser, error: memberError } = await supabase.auth.admin.createUser({
    email: 'member@demo.com',
    password: 'demo123',
    email_confirm: true
  });

  if (memberError) {
    console.error('Member error:', memberError.message);
  } else {
    console.log('Member created:', memberUser.user.id);
    
    // Create profile
    const { error: profError } = await supabase.from('profiles').insert({
      id: memberUser.user.id,
      email: 'member@demo.com',
      full_name: 'Member Demo',
      role: 'member'
    });
    
    if (profError) console.error('Profile error:', profError.message);
    else console.log('Profile created');
  }
}

createUsers().then(() => console.log('Done'));
