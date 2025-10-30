import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://csbzgkupncyalhkwclvt.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzYnpna3VwbmN5YWxoa3djbHZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NTYzMzMsImV4cCI6MjA3NzMzMjMzM30.5P10qV9dj33a8A3kwSkFYhDWzVOT6vonkbuwhdhYkH4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Profile {
  id: string
  email: string
  full_name: string
  role: 'admin' | 'member'
  team_id?: string
  avatar_url?: string
  created_at: string
}

export interface Task {
  id: string
  title: string
  description?: string
  assigned_to: string
  assigned_by: string
  priority: 'low' | 'medium' | 'high'
  status: 'backlog' | 'todo' | 'in_progress' | 'done' | 'pending'
  due_date: string
  completed_at?: string
  has_learning?: boolean
  created_at: string
  updated_at: string
}

export interface LearningEntry {
  id: string
  user_id: string
  task_id?: string
  reflection_text: string
  tags?: string[]
  skills_learned?: string[]
  created_at: string
  updated_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: 'task_assigned' | 'task_completed' | 'learning_milestone' | 'due_soon' | 'team_update'
  title: string
  message: string
  read: boolean
  link?: string
  created_at: string
}

export interface TeamActivity {
  id: string
  user_id: string
  activity_type: 'task_created' | 'task_updated' | 'task_completed' | 'learning_added'
  task_id?: string
  description: string
  created_at: string
}
