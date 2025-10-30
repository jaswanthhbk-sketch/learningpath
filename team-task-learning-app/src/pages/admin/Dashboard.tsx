import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { supabase, Task, TeamActivity, Profile } from '@/lib/supabase'
import { Users, CheckCircle, Target, BookOpen, Plus, TrendingUp, Calendar, Trash2, Sparkles } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import CreateTaskModal from '@/components/CreateTaskModal'
import Leaderboard from '@/components/Leaderboard'
import ExportButton, { prepareTasksForExport } from '@/components/ExportButton'
import { toast } from 'sonner'

export default function AdminDashboard() {
  const { profile } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [activities, setActivities] = useState<TeamActivity[]>([])
  const [teamMembers, setTeamMembers] = useState<Profile[]>([])
  const [showCreateTask, setShowCreateTask] = useState(false)
  const [loading, setLoading] = useState(true)
  const [selectedTasks, setSelectedTasks] = useState<string[]>([])
  const [isDeleting, setIsDeleting] = useState(false)
  const [dashboardStats, setDashboardStats] = useState({
    totalTasks: 0,
    completionRate: 0,
    teamMembersCount: 0,
    learningTasks: 0,
    aiGeneratedTasks: 0
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      console.time('⏱️ Dashboard data fetch')
      
      // Fetch all data in parallel
      console.time('⏱️ Tasks query')
      const tasksPromise = supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)
      
      console.time('⏱️ Activities query')
      const activitiesPromise = supabase
        .from('team_activity')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)
      
      console.time('⏱️ Members query')
      const membersPromise = supabase
        .from('profiles')
        .select('*')
        .eq('role', 'member')
        .limit(100)
      
      console.time('⏱️ Tasks count query')
      const tasksCountPromise = supabase
        .from('tasks')
        .select('*', { count: 'exact', head: true })
      
      console.time('⏱️ Learning tasks query')
      const learningTasksPromise = supabase
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('has_learning', true)
      
      const [tasksResult, activitiesResult, membersResult, tasksCountResult, learningTasksResult] = await Promise.all([
        tasksPromise,
        activitiesPromise,
        membersPromise,
        tasksCountPromise,
        learningTasksPromise
      ])
      
      console.timeEnd('⏱️ Tasks query')
      console.timeEnd('⏱️ Activities query')
      console.timeEnd('⏱️ Members query')
      console.timeEnd('⏱️ Tasks count query')
      console.timeEnd('⏱️ Learning tasks query')
      console.timeEnd('⏱️ Dashboard data fetch')
      
      // Handle errors for each query
      if (tasksResult.error) throw tasksResult.error
      if (activitiesResult.error) throw activitiesResult.error
      if (membersResult.error) throw membersResult.error
      if (tasksCountResult.error) throw tasksCountResult.error
      if (learningTasksResult.error) throw learningTasksResult.error
      
      // Calculate statistics
      const totalTasks = tasksCountResult.count || 0
      const completedTasks = tasksResult.data ? tasksResult.data.filter((task: Task) => task.status === 'done').length : 0
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      const learningTasks = learningTasksResult.count || 0
      const aiGeneratedTasks = tasksResult.data ? tasksResult.data.filter((task: Task) => task.has_learning || (task.title && task.title.includes('[AI]'))).length : 0
      
      setTasks(tasksResult.data || [])
      setActivities(activitiesResult.data || [])
      setTeamMembers(membersResult.data || [])
      
      setDashboardStats({
        totalTasks,
        completionRate,
        teamMembersCount: membersResult.data ? membersResult.data.length : 0,
        learningTasks,
        aiGeneratedTasks
      })
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error)
      toast.error('Failed to load dashboard data: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleTaskSelect = (taskId: string) => {
    setSelectedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId) 
        : [...prev, taskId]
    )
  }

  const deleteSelectedTasks = async () => {
    if (selectedTasks.length === 0) return
    
    const confirm = window.confirm(
      `Are you sure you want to delete ${selectedTasks.length} task(s)? This action cannot be undone.`
    )
    
    if (!confirm) return
    
    setIsDeleting(true)
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .in('id', selectedTasks)
      
      if (error) throw error
      
      // Refresh tasks
      await fetchDashboardData()
      setSelectedTasks([])
      toast.success(`Successfully deleted ${selectedTasks.length} task(s)`)
    } catch (error: any) {
      toast.error('Failed to delete tasks: ' + error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const deleteAIGeneratedTasks = async () => {
    // Find all AI-generated tasks (those with has_learning = true or title containing [AI])
    const aiTasks = tasks.filter(task => 
      task.has_learning || (task.title && task.title.includes('[AI]'))
    )
    
    if (aiTasks.length === 0) {
      toast.info('No AI-generated tasks found')
      return
    }
    
    const confirm = window.confirm(
      `Are you sure you want to delete ${aiTasks.length} AI-generated task(s)? This action cannot be undone.`
    )
    
    if (!confirm) return
    
    setIsDeleting(true)
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .in('id', aiTasks.map(task => task.id))
      
      if (error) throw error
      
      // Refresh tasks
      await fetchDashboardData()
      toast.success(`Successfully deleted ${aiTasks.length} AI-generated task(s)`)
    } catch (error: any) {
      toast.error('Failed to delete AI tasks: ' + error.message)
    } finally {
      setIsDeleting(false)
    }
  }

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-title-lg text-neutral-900">Team Dashboard</h1>
            <p className="text-body text-neutral-700 mt-2">Welcome back, {profile?.full_name}</p>
          </div>
          <div className="flex items-center space-x-3">
            {selectedTasks.length > 0 && (
              <button
                onClick={deleteSelectedTasks}
                disabled={isDeleting}
                className="flex items-center px-4 py-2 bg-error-500 text-white text-body-medium rounded-md hover:bg-error-600 transition-fast disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Selected ({selectedTasks.length})
              </button>
            )}
            <button
              onClick={deleteAIGeneratedTasks}
              disabled={isDeleting}
              className="flex items-center px-4 py-2 bg-purple-500 text-white text-body-medium rounded-md hover:bg-purple-600 transition-fast disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Delete AI Tasks ({dashboardStats.aiGeneratedTasks})
            </button>
            <button
              onClick={() => setShowCreateTask(true)}
              className="flex items-center px-6 py-3 bg-primary-500 text-white text-body-medium rounded-md hover:bg-primary-600 hover:-translate-y-0.5 hover:shadow-md transition-fast"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Task
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-8 hover:shadow-lg transition-base">
            <div className="flex items-center justify-between mb-4">
              <Target className="w-6 h-6 text-neutral-500" />
              <span className="text-caption text-neutral-500">Total</span>
            </div>
            <div className="text-title-lg text-neutral-900 font-bold">{dashboardStats.totalTasks}</div>
            <div className="text-body-sm text-neutral-700 mt-1">Team Tasks</div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-8 hover:shadow-lg transition-base">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="w-6 h-6 text-neutral-500" />
              <span className="text-caption text-neutral-500">Rate</span>
            </div>
            <div className="text-title-lg text-neutral-900 font-bold">{dashboardStats.completionRate}%</div>
            <div className="text-body-sm text-neutral-700 mt-1">Completion Rate</div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-8 hover:shadow-lg transition-base">
            <div className="flex items-center justify-between mb-4">
              <Users className="w-6 h-6 text-neutral-500" />
              <span className="text-caption text-neutral-500">Active</span>
            </div>
            <div className="text-title-lg text-neutral-900 font-bold">{dashboardStats.teamMembersCount}</div>
            <div className="text-body-sm text-neutral-700 mt-1">Team Members</div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-8 hover:shadow-lg transition-base">
            <div className="flex items-center justify-between mb-4">
              <BookOpen className="w-6 h-6 text-neutral-500" />
              <span className="text-caption text-neutral-500">Learning</span>
            </div>
            <div className="text-title-lg text-neutral-900 font-bold">{dashboardStats.learningTasks}</div>
            <div className="text-body-sm text-neutral-700 mt-1">Learning Insights</div>
          </div>
        </div>

        {/* Team Activity Feed */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-title-sm text-neutral-900 mb-6">Team Activity</h2>
          <div className="space-y-4">
            {activities.length === 0 ? (
              <p className="text-body-sm text-neutral-500 text-center py-8">No recent activity</p>
            ) : (
              activities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-4 pb-4 border-b border-neutral-200 last:border-0">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary-50 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-body text-neutral-900">{activity.description}</p>
                    <p className="text-caption text-neutral-500 mt-1">
                      {new Date(activity.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Leaderboard */}
        <Leaderboard />

        {/* Recent Tasks */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-title-sm text-neutral-900">Recent Tasks</h2>
            <ExportButton 
              data={prepareTasksForExport(tasks)} 
              filename={`team-tasks-${new Date().toISOString().split('T')[0]}`}
              type="csv"
              label="Export All Tasks"
            />
          </div>
          <div className="space-y-3">
            {tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="flex items-center justify-between p-4 bg-neutral-50 rounded-md hover:bg-neutral-100 transition-fast">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedTasks.includes(task.id)}
                    onChange={() => handleTaskSelect(task.id)}
                    className="mr-3 h-4 w-4 text-primary-500 rounded border-neutral-300 focus:ring-primary-500"
                  />
                  <div>
                    <h3 className="text-body-medium text-neutral-900">{task.title}</h3>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className={`text-caption px-2 py-1 rounded-full ${
                        task.priority === 'high' ? 'bg-error-500 text-white' :
                        task.priority === 'medium' ? 'bg-warning-500 text-white' :
                        'bg-neutral-200 text-neutral-700'
                      }`}>
                        {task.priority}
                      </span>
                      <span className="text-caption text-neutral-500">
                        Due: {new Date(task.due_date).toLocaleDateString()}
                      </span>
                      {task.has_learning && (
                        <span className="flex items-center text-caption bg-purple-100 text-purple-600 px-2 py-1 rounded-full">
                          <Sparkles className="w-3 h-3 mr-1" />
                          AI Generated
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-caption font-medium ${
                  task.status === 'done' ? 'bg-success-500 text-white' :
                  task.status === 'in_progress' ? 'bg-primary-500 text-white' :
                  'bg-neutral-200 text-neutral-700'
                }`}>
                  {task.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showCreateTask && (
        <CreateTaskModal
          onClose={() => setShowCreateTask(false)}
          onTaskCreated={() => {
            setShowCreateTask(false)
            fetchDashboardData()
          }}
          teamMembers={teamMembers}
        />
      )}
    </Layout>
  )
}