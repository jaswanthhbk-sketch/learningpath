-- Corrected Comprehensive RLS Fix for All Tables
-- This migration properly handles existing policies and fixes RLS issues

-- Enable RLS on all tables if not already enabled
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_activity ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can delete own profile" ON profiles;

DROP POLICY IF EXISTS "Users can view all tasks" ON tasks;
DROP POLICY IF EXISTS "Admins can create tasks" ON tasks;
DROP POLICY IF EXISTS "Admins can update tasks" ON tasks;
DROP POLICY IF EXISTS "Members can update assigned tasks" ON tasks;
DROP POLICY IF EXISTS "Admins can delete tasks" ON tasks;
DROP POLICY IF EXISTS "Authenticated users can create tasks" ON tasks;
DROP POLICY IF EXISTS "Users can update tasks" ON tasks;
DROP POLICY IF EXISTS "Users can delete their tasks" ON tasks;

DROP POLICY IF EXISTS "Users can view all learning entries" ON learning_entries;
DROP POLICY IF EXISTS "Users can create own learning entries" ON learning_entries;
DROP POLICY IF EXISTS "Users can update own learning entries" ON learning_entries;
DROP POLICY IF EXISTS "Users can delete own learning entries" ON learning_entries;

DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
DROP POLICY IF EXISTS "System can create notifications" ON notifications;

DROP POLICY IF EXISTS "Users can view all activity" ON team_activity;
DROP POLICY IF EXISTS "System can create activity" ON team_activity;

-- Create new comprehensive policies for profiles
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (
    auth.uid() = id
  );

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (
    auth.uid() = id
  )
  WITH CHECK (
    auth.uid() = id
  );

CREATE POLICY "Users can delete their own profile"
  ON profiles FOR DELETE
  USING (
    auth.uid() = id
  );

-- Create new comprehensive policies for tasks
CREATE POLICY "Tasks are viewable by authenticated users"
  ON tasks FOR SELECT
  USING (
    auth.uid() IS NOT NULL
  );

CREATE POLICY "Admins can create tasks"
  ON tasks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

CREATE POLICY "Users can update tasks"
  ON tasks FOR UPDATE
  USING (
    -- Admins can update any task
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
    OR
    -- Members can update tasks assigned to them
    assigned_to = auth.uid()
  )
  WITH CHECK (
    -- Admins can update any task
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
    OR
    -- Members can update tasks assigned to them
    assigned_to = auth.uid()
  );

CREATE POLICY "Admins can delete tasks"
  ON tasks FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

-- Create policies for learning entries
CREATE POLICY "Learning entries are viewable by authenticated users"
  ON learning_entries FOR SELECT
  USING (
    auth.uid() IS NOT NULL
  );

CREATE POLICY "Users can create their own learning entries"
  ON learning_entries FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
  );

CREATE POLICY "Users can update their own learning entries"
  ON learning_entries FOR UPDATE
  USING (
    auth.uid() = user_id
  )
  WITH CHECK (
    auth.uid() = user_id
  );

CREATE POLICY "Users can delete their own learning entries"
  ON learning_entries FOR DELETE
  USING (
    auth.uid() = user_id
  );

-- Create policies for notifications
CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (
    auth.uid() = user_id
  );

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (
    auth.uid() = user_id
  )
  WITH CHECK (
    auth.uid() = user_id
  );

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  WITH CHECK (
    true
  );

-- Create policies for team activity
CREATE POLICY "Team activity is viewable by authenticated users"
  ON team_activity FOR SELECT
  USING (
    auth.uid() IS NOT NULL
  );

CREATE POLICY "System can create team activity"
  ON team_activity FOR INSERT
  WITH CHECK (
    true
  );

-- Grant necessary permissions
GRANT ALL ON TABLE profiles TO authenticated;
GRANT ALL ON TABLE tasks TO authenticated;
GRANT ALL ON TABLE learning_entries TO authenticated;
GRANT ALL ON TABLE notifications TO authenticated;
GRANT ALL ON TABLE team_activity TO authenticated;