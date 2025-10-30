const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://csbzgkupncyalhkwclvt.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzYnpna3VwbmN5YWxoa3djbHZ0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTc1NjMzMywiZXhwIjoyMDc3MzMyMzMzfQ.KoRNJVyO3ibNECfIpY5MGiL9rJxWOQ87RAwFJNzWW4U';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createMemberAccount() {
  try {
    // Create user using admin API
    const { data: user, error: createError } = await supabase.auth.admin.createUser({
      email: 'member@demo.com',
      password: 'demo123',
      email_confirm: true,
      user_metadata: {
        full_name: 'Member Demo'
      }
    });

    if (createError) {
      console.error('Error creating user:', createError);
      return;
    }

    console.log('User created:', user.user.id);

    // Update profile
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ role: 'member', full_name: 'Member Demo' })
      .eq('id', user.user.id);

    if (profileError) {
      console.error('Error updating profile:', profileError);
    } else {
      console.log('Profile updated successfully');
    }

    // Add achievements
    const { error: achievementError } = await supabase
      .from('user_achievements')
      .insert([
        { user_id: user.user.id, achievement_type: 'first_task' },
        { user_id: user.user.id, achievement_type: 'learning_1' }
      ]);

    if (achievementError) {
      console.error('Error adding achievements:', achievementError);
    } else {
      console.log('Achievements added successfully');
    }

    console.log('Member account created successfully!');
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

createMemberAccount();
