-- Migration: create_missing_gamification_tables
-- Created at: 1761804003


-- Create user_achievements table
CREATE TABLE IF NOT EXISTS user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_type TEXT NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, achievement_type)
);

-- Create learning_streaks table if it doesn't exist
CREATE TABLE IF NOT EXISTS learning_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  streak_date DATE NOT NULL DEFAULT CURRENT_DATE,
  activity_count INTEGER DEFAULT 1,
  UNIQUE(user_id, streak_date)
);

-- Enable RLS
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_streaks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_achievements
CREATE POLICY "Users can view all achievements"
  ON user_achievements FOR SELECT
  USING (true);

CREATE POLICY "Users can earn achievements"
  ON user_achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for learning_streaks
CREATE POLICY "Users can view all streaks"
  ON learning_streaks FOR SELECT
  USING (true);

CREATE POLICY "Users can update own streaks"
  ON learning_streaks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_streaks_user_id ON learning_streaks(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_streaks_date ON learning_streaks(streak_date);

-- Add some sample achievements for the admin user
INSERT INTO user_achievements (user_id, achievement_type, earned_at)
VALUES 
  ('33d70860-668c-4a31-a859-1d1f9e170018', 'first_task', NOW() - INTERVAL '5 days'),
  ('33d70860-668c-4a31-a859-1d1f9e170018', 'tasks_5', NOW() - INTERVAL '3 days')
ON CONFLICT (user_id, achievement_type) DO NOTHING;

-- Add some sample achievements for the member user
INSERT INTO user_achievements (user_id, achievement_type, earned_at)
VALUES 
  ('21e4bde7-1cd9-45e0-a3d2-62aeb6b37ac5', 'first_task', NOW() - INTERVAL '2 days'),
  ('21e4bde7-1cd9-45e0-a3d2-62aeb6b37ac5', 'learning_1', NOW() - INTERVAL '1 day')
ON CONFLICT (user_id, achievement_type) DO NOTHING;
;