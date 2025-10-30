-- Migration: create_gamification_functions
-- Created at: 1761802136


-- Function to update user stats when task is completed
CREATE OR REPLACE FUNCTION update_user_stats_on_task_complete()
RETURNS TRIGGER AS $$
DECLARE
  points_earned INTEGER := 0;
  user_stats_record RECORD;
BEGIN
  -- Only proceed if task is being marked as done
  IF NEW.status = 'done' AND (OLD.status IS NULL OR OLD.status != 'done') THEN
    -- Calculate points based on priority
    points_earned := CASE NEW.priority
      WHEN 'high' THEN 15
      WHEN 'medium' THEN 10
      WHEN 'low' THEN 5
      ELSE 10
    END;
    
    -- Bonus points if completed before due date
    IF NEW.due_date::date >= CURRENT_DATE THEN
      points_earned := points_earned + 5;
    END IF;
    
    -- Insert or update user stats
    INSERT INTO user_stats (user_id, total_points, tasks_completed, last_activity_date)
    VALUES (NEW.assigned_to, points_earned, 1, CURRENT_DATE)
    ON CONFLICT (user_id) DO UPDATE SET
      total_points = user_stats.total_points + points_earned,
      tasks_completed = user_stats.tasks_completed + 1,
      last_activity_date = CURRENT_DATE,
      updated_at = NOW();
    
    -- Update streak
    SELECT * INTO user_stats_record FROM user_stats WHERE user_id = NEW.assigned_to;
    
    IF user_stats_record.last_activity_date = CURRENT_DATE - INTERVAL '1 day' THEN
      -- Continue streak
      UPDATE user_stats SET
        current_streak = current_streak + 1,
        longest_streak = GREATEST(longest_streak, current_streak + 1)
      WHERE user_id = NEW.assigned_to;
    ELSIF user_stats_record.last_activity_date < CURRENT_DATE - INTERVAL '1 day' THEN
      -- Reset streak
      UPDATE user_stats SET current_streak = 1 WHERE user_id = NEW.assigned_to;
    END IF;
    
    -- Check and award achievements
    PERFORM check_and_award_achievements(NEW.assigned_to);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update stats on learning entry
CREATE OR REPLACE FUNCTION update_user_stats_on_learning()
RETURNS TRIGGER AS $$
DECLARE
  points_earned INTEGER := 20;
BEGIN
  -- Update user stats
  INSERT INTO user_stats (user_id, total_points, learning_entries_count, last_activity_date)
  VALUES (NEW.user_id, points_earned, 1, CURRENT_DATE)
  ON CONFLICT (user_id) DO UPDATE SET
    total_points = user_stats.total_points + points_earned,
    learning_entries_count = user_stats.learning_entries_count + 1,
    last_activity_date = CURRENT_DATE,
    updated_at = NOW();
  
  -- Check and award achievements
  PERFORM check_and_award_achievements(NEW.user_id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to check and award achievements
CREATE OR REPLACE FUNCTION check_and_award_achievements(p_user_id UUID)
RETURNS VOID AS $$
DECLARE
  user_stats_record RECORD;
BEGIN
  SELECT * INTO user_stats_record FROM user_stats WHERE user_id = p_user_id;
  
  -- Task completion achievements
  IF user_stats_record.tasks_completed >= 1 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'first_task') ON CONFLICT DO NOTHING;
  END IF;
  
  IF user_stats_record.tasks_completed >= 5 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'tasks_5') ON CONFLICT DO NOTHING;
  END IF;
  
  IF user_stats_record.tasks_completed >= 10 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'tasks_10') ON CONFLICT DO NOTHING;
  END IF;
  
  IF user_stats_record.tasks_completed >= 25 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'tasks_25') ON CONFLICT DO NOTHING;
  END IF;
  
  IF user_stats_record.tasks_completed >= 50 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'tasks_50') ON CONFLICT DO NOTHING;
  END IF;
  
  -- Learning achievements
  IF user_stats_record.learning_entries_count >= 1 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'learning_1') ON CONFLICT DO NOTHING;
  END IF;
  
  IF user_stats_record.learning_entries_count >= 5 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'learning_5') ON CONFLICT DO NOTHING;
  END IF;
  
  IF user_stats_record.learning_entries_count >= 10 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'learning_10') ON CONFLICT DO NOTHING;
  END IF;
  
  IF user_stats_record.learning_entries_count >= 25 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'learning_25') ON CONFLICT DO NOTHING;
  END IF;
  
  -- Streak achievements
  IF user_stats_record.current_streak >= 7 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'streak_7') ON CONFLICT DO NOTHING;
  END IF;
  
  IF user_stats_record.current_streak >= 30 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'streak_30') ON CONFLICT DO NOTHING;
  END IF;
  
  IF user_stats_record.current_streak >= 90 THEN
    INSERT INTO achievements (user_id, achievement_type) 
    VALUES (p_user_id, 'streak_90') ON CONFLICT DO NOTHING;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
DROP TRIGGER IF EXISTS trigger_update_stats_on_task_complete ON tasks;
CREATE TRIGGER trigger_update_stats_on_task_complete
AFTER UPDATE ON tasks
FOR EACH ROW EXECUTE FUNCTION update_user_stats_on_task_complete();

DROP TRIGGER IF EXISTS trigger_update_stats_on_learning ON learning_entries;
CREATE TRIGGER trigger_update_stats_on_learning
AFTER INSERT ON learning_entries
FOR EACH ROW EXECUTE FUNCTION update_user_stats_on_learning();

-- Initialize stats for existing users
INSERT INTO user_stats (user_id, total_points, tasks_completed, learning_entries_count)
SELECT 
  u.id,
  0,
  0,
  0
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM user_stats WHERE user_id = u.id)
ON CONFLICT DO NOTHING;
;