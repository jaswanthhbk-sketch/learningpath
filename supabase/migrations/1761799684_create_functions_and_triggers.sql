-- Migration: create_functions_and_triggers
-- Created at: 1761799684


-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_learning_entries_updated_at ON learning_entries;
CREATE TRIGGER update_learning_entries_updated_at BEFORE UPDATE ON learning_entries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create notification on task assignment
CREATE OR REPLACE FUNCTION notify_task_assignment()
RETURNS TRIGGER AS $$
BEGIN
    -- Only create notification if assigned_to changed and is not null
    IF (TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.assigned_to IS DISTINCT FROM NEW.assigned_to)) 
       AND NEW.assigned_to IS NOT NULL THEN
        INSERT INTO notifications (user_id, type, title, message, link)
        VALUES (
            NEW.assigned_to,
            'task_assigned',
            'New Task Assigned',
            'You have been assigned: ' || NEW.title,
            '/tasks/' || NEW.id
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS notify_on_task_assignment ON tasks;
CREATE TRIGGER notify_on_task_assignment AFTER INSERT OR UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION notify_task_assignment();

-- Function to log team activity
CREATE OR REPLACE FUNCTION log_team_activity()
RETURNS TRIGGER AS $$
DECLARE
    activity_desc TEXT;
    activity_type_val TEXT;
    user_name TEXT;
BEGIN
    -- Get user name
    SELECT full_name INTO user_name FROM profiles WHERE id = COALESCE(NEW.assigned_by, NEW.assigned_to);
    
    IF TG_OP = 'INSERT' THEN
        activity_type_val := 'task_created';
        activity_desc := COALESCE(user_name, 'Someone') || ' created task: ' || NEW.title;
        INSERT INTO team_activity (user_id, activity_type, task_id, description)
        VALUES (NEW.assigned_by, activity_type_val, NEW.id, activity_desc);
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status != NEW.status THEN
            IF NEW.status = 'done' THEN
                activity_type_val := 'task_completed';
                activity_desc := COALESCE(user_name, 'Someone') || ' completed task: ' || NEW.title;
            ELSE
                activity_type_val := 'task_updated';
                activity_desc := COALESCE(user_name, 'Someone') || ' updated task status to ' || NEW.status;
            END IF;
            INSERT INTO team_activity (user_id, activity_type, task_id, description)
            VALUES (COALESCE(NEW.assigned_to, NEW.assigned_by), activity_type_val, NEW.id, activity_desc);
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS log_task_activity ON tasks;
CREATE TRIGGER log_task_activity AFTER INSERT OR UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION log_team_activity();

-- Function to update has_learning flag and log activity
CREATE OR REPLACE FUNCTION update_task_has_learning()
RETURNS TRIGGER AS $$
DECLARE
    user_name TEXT;
BEGIN
    -- Update task has_learning flag
    UPDATE tasks SET has_learning = TRUE WHERE id = NEW.task_id;
    
    -- Get user name
    SELECT full_name INTO user_name FROM profiles WHERE id = NEW.user_id;
    
    -- Log activity
    INSERT INTO team_activity (user_id, activity_type, task_id, description)
    VALUES (
        NEW.user_id,
        'learning_added',
        NEW.task_id,
        COALESCE(user_name, 'Someone') || ' added a learning reflection'
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_learning_flag ON learning_entries;
CREATE TRIGGER update_learning_flag AFTER INSERT ON learning_entries
    FOR EACH ROW EXECUTE FUNCTION update_task_has_learning();
;