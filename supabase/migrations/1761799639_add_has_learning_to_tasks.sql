-- Migration: add_has_learning_to_tasks
-- Created at: 1761799639


-- Add has_learning column to tasks table
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS has_learning BOOLEAN DEFAULT FALSE;

-- Update status constraint to support Kanban board statuses
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_status_check;
ALTER TABLE tasks ADD CONSTRAINT tasks_status_check CHECK (status IN ('backlog', 'todo', 'in_progress', 'done', 'pending'));

-- Update priority constraint if needed
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_priority_check;
ALTER TABLE tasks ADD CONSTRAINT tasks_priority_check CHECK (priority IN ('low', 'medium', 'high'));

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_learning_entries_user ON learning_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_entries_task ON learning_entries(task_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read);
;