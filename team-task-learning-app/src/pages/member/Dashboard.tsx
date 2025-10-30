import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { supabase, Task, LearningEntry } from '@/lib/supabase'
import { CheckCircle, Clock, Target, Flame, BookOpen, Award } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { AchievementGrid } from '@/components/AchievementBadge'

export default function MemberDashboard() {
  const { user, profile } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [learningEntries, setLearningEntries] = useState<LearningEntry[]>([])
  const [achievements, setAchievements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user])

  const fetchDashboardData = async () => {
    try {
      // Fetch my tasks
      const { data: tasksData } = await supabase
        .from('tasks')
        .select('*')
        .eq('assigned_to', user!.id)
        .order('due_date', { ascending: true })
      
      // Fetch my learning entries
      const { data: learningData } = await supabase
        .from('learning_entries')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(5)
      
      // Fetch my achievements
      const { data: achievementsData } = await supabase
        .from('user_achievements')
        .select('*')
        .eq('user_id', user!.id)
        .order('earned_at', { ascending: false })

      setTasks(tasksData || [])
      setLearningEntries(learningData || [])
      setAchievements(achievementsData || [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateTaskStatus = async (taskId: string, newStatus: Task['status']) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId)
      
      if (error) throw error
      
      // Refresh tasks
      fetchDashboardData()
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const todoTasks = tasks.filter(t => t.status === 'todo' || t.status === 'backlog')
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress')
  const completedTasks = tasks.filter(t => t.status === 'done')
  const todayTasks = tasks.filter(t => {
    const dueDate = new Date(t.due_date)
    const today = new Date()
    return dueDate.toDateString() === today.toDateString()
  })

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-title-lg text-neutral-900">My Dashboard</h1>
          <p className="text-body text-neutral-700 mt-2">Welcome back, {profile?.full_name}</p>
        </div>

        {/* Today's Focus */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="flex items-center space-x-3 mb-6">
            <Target className="w-6 h-6 text-primary-500" />
            <h2 className="text-title-sm text-neutral-900">Today's Focus</h2>
          </div>
          {todayTasks.length === 0 ? (
            <p className="text-body-sm text-neutral-500 text-center py-8">No tasks due today</p>
          ) : (
            <div className="space-y-3">
              {todayTasks.map((task) => (
                <TaskCard key={task.id} task={task} onStatusChange={updateTaskStatus} />
              ))}
            </div>
          )}
        </div>

        {/* Task Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* To Do */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-title-sm text-neutral-900">To Do</h3>
              <span className="text-caption bg-neutral-200 text-neutral-700 px-2 py-1 rounded-full">
                {todoTasks.length}
              </span>
            </div>
            <div className="space-y-3">
              {todoTasks.slice(0, 3).map((task) => (
                <TaskCard key={task.id} task={task} onStatusChange={updateTaskStatus} compact />
              ))}
            </div>
          </div>

          {/* In Progress */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-title-sm text-neutral-900">In Progress</h3>
              <span className="text-caption bg-primary-100 text-primary-600 px-2 py-1 rounded-full">
                {inProgressTasks.length}
              </span>
            </div>
            <div className="space-y-3">
              {inProgressTasks.slice(0, 3).map((task) => (
                <TaskCard key={task.id} task={task} onStatusChange={updateTaskStatus} compact />
              ))}
            </div>
          </div>

          {/* Completed */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-title-sm text-neutral-900">Completed</h3>
              <span className="text-caption bg-success-600 text-white px-2 py-1 rounded-full">
                {completedTasks.length}
              </span>
            </div>
            <div className="space-y-3">
              {completedTasks.slice(0, 3).map((task) => (
                <TaskCard key={task.id} task={task} onStatusChange={updateTaskStatus} compact />
              ))}
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="flex items-center space-x-3 mb-6">
            <Award className="w-6 h-6 text-warning-500" />
            <h2 className="text-title-sm text-neutral-900">Achievements</h2>
          </div>
          <AchievementGrid achievements={achievements} />
        </div>

        {/* Learning Progress */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="flex items-center space-x-3 mb-6">
              <Flame className="w-6 h-6 text-warning-500" />
              <h2 className="text-title-sm text-neutral-900">Learning Streak</h2>
            </div>
            <div className="text-center py-4">
              <div className="text-title-lg text-neutral-900 font-bold">{learningEntries.length}</div>
              <p className="text-body-sm text-neutral-700 mt-2">Total Reflections</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="flex items-center space-x-3 mb-6">
              <BookOpen className="w-6 h-6 text-primary-500" />
              <h2 className="text-title-sm text-neutral-900">Recent Reflections</h2>
            </div>
            <div className="space-y-3">
              {learningEntries.slice(0, 3).map((entry) => (
                <div key={entry.id} className="p-3 bg-background-journal rounded-md">
                  <p className="text-body-sm text-neutral-900 line-clamp-2">{entry.reflection_text}</p>
                  <p className="text-caption text-neutral-500 mt-2">
                    {new Date(entry.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

function TaskCard({ task, onStatusChange, compact = false }: { 
  task: Task
  onStatusChange: (id: string, status: Task['status']) => void
  compact?: boolean
}) {
  const [showMenu, setShowMenu] = useState(false)

  const statusOptions: Task['status'][] = ['todo', 'in_progress', 'done']

  return (
    <div className="relative group">
      <div className={`bg-neutral-50 rounded-md hover:shadow-md transition-base ${compact ? 'p-3' : 'p-4'}`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h4 className="text-body-medium text-neutral-900">{task.title}</h4>
            {!compact && task.description && (
              <p className="text-body-sm text-neutral-700 mt-1 line-clamp-2">{task.description}</p>
            )}
            <div className="flex items-center space-x-3 mt-2">
              <span className={`text-caption px-2 py-0.5 rounded-full ${
                task.priority === 'high' ? 'bg-error-500 text-white' :
                task.priority === 'medium' ? 'bg-warning-500 text-white' :
                'bg-neutral-200 text-neutral-700'
              }`}>
                {task.priority}
              </span>
              <span className="text-caption text-neutral-500 flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                {new Date(task.due_date).toLocaleDateString()}
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-neutral-500 hover:text-neutral-900 ml-2"
          >
            <CheckCircle className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {showMenu && (
        <div className="absolute right-0 top-full mt-1 bg-white border border-neutral-200 rounded-md shadow-lg z-10 min-w-[150px]">
          {statusOptions.map((status) => (
            <button
              key={status}
              onClick={() => {
                onStatusChange(task.id, status)
                setShowMenu(false)
              }}
              className="block w-full text-left px-4 py-2 text-body-sm text-neutral-700 hover:bg-neutral-50"
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
