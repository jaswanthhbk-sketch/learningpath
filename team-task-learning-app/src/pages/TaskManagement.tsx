import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { supabase, Task, Profile } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Search, Filter, Clock, BookOpen, X, Trash2, Sparkles } from 'lucide-react'
import ExportButton, { prepareTasksForExport } from '@/components/ExportButton'
import TaskComments from '@/components/TaskComments'
import { toast } from 'sonner'

export default function TaskManagement() {
  const { user, profile } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedTasks, setSelectedTasks] = useState<string[]>([])
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (user) {
      fetchTasks()
    }
  }, [user, profile])

  useEffect(() => {
    filterTasks()
  }, [tasks, searchQuery, statusFilter, priorityFilter])

  const fetchTasks = async () => {
    try {
      let query = supabase.from('tasks').select('*')
      
      // Members only see their assigned tasks
      if (profile?.role === 'member') {
        query = query.eq('assigned_to', user!.id)
      }
      
      const { data } = await query.order('created_at', { ascending: false })
      setTasks(data || [])
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterTasks = () => {
    let filtered = tasks

    if (searchQuery) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter)
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(task => task.priority === priorityFilter)
    }

    setFilteredTasks(filtered)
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
      fetchTasks()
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
      task.has_learning || task.title.includes('[AI]')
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
      fetchTasks()
      toast.success(`Successfully deleted ${aiTasks.length} AI-generated task(s)`)
    } catch (error: any) {
      toast.error('Failed to delete AI tasks: ' + error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const aiGeneratedTasks = tasks.filter(task => task.has_learning || task.title.includes('[AI]')).length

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
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-title-lg text-neutral-900">Task Management</h1>
            <p className="text-body text-neutral-700 mt-2">
              {profile?.role === 'admin' ? 'Manage all team tasks' : 'View and manage your tasks'}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            {profile?.role === 'admin' && selectedTasks.length > 0 && (
              <button
                onClick={deleteSelectedTasks}
                disabled={isDeleting}
                className="flex items-center px-4 py-2 bg-error-500 text-white text-body-medium rounded-md hover:bg-error-600 transition-fast disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Selected ({selectedTasks.length})
              </button>
            )}
            {profile?.role === 'admin' && (
              <button
                onClick={deleteAIGeneratedTasks}
                disabled={isDeleting}
                className="flex items-center px-4 py-2 bg-purple-500 text-white text-body-medium rounded-md hover:bg-purple-600 transition-fast disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Delete AI Tasks ({aiGeneratedTasks})
              </button>
            )}
            <ExportButton 
              data={prepareTasksForExport(filteredTasks)} 
              filename={`tasks-${new Date().toISOString().split('T')[0]}`}
              type="csv"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full h-12 pl-10 pr-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Statuses</option>
                <option value="backlog">Backlog</option>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Task List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {filteredTasks.length === 0 ? (
            <div className="p-12 text-center">
              <Filter className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <h2 className="text-title-sm text-neutral-900 mb-2">No tasks found</h2>
              <p className="text-body text-neutral-700">
                Try adjusting your filters or search query
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200">
              {filteredTasks.map((task) => (
                <div 
                  key={task.id} 
                  className="p-6 hover:bg-neutral-50 transition-fast cursor-pointer"
                  onClick={() => setSelectedTask(task)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center flex-1">
                      {profile?.role === 'admin' && (
                        <input
                          type="checkbox"
                          checked={selectedTasks.includes(task.id)}
                          onChange={(e) => {
                            e.stopPropagation()
                            handleTaskSelect(task.id)
                          }}
                          className="mr-3 h-4 w-4 text-primary-500 rounded border-neutral-300 focus:ring-primary-500"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-body-medium text-neutral-900">{task.title}</h3>
                          {task.has_learning && (
                            <span className="flex items-center text-caption bg-primary-100 text-primary-600 px-2 py-1 rounded-full">
                              <BookOpen className="w-3 h-3 mr-1" />
                              Has Learning
                            </span>
                          )}
                        </div>
                        
                        {task.description && (
                          <p className="text-body-sm text-neutral-700 mb-3 line-clamp-2">
                            {task.description}
                          </p>
                        )}

                        <div className="flex items-center space-x-4">
                          <span className={`text-caption px-2 py-1 rounded-full ${
                            task.priority === 'high' ? 'bg-error-500 text-white' :
                            task.priority === 'medium' ? 'bg-warning-500 text-white' :
                            'bg-neutral-200 text-neutral-700'
                          }`}>
                            {task.priority}
                          </span>
                          
                          <span className="text-caption text-neutral-500 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            Due: {new Date(task.due_date).toLocaleDateString()}
                          </span>

                          <span className="text-caption text-neutral-500">
                            Created: {new Date(task.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="ml-6">
                      <span className={`px-4 py-2 rounded-md text-caption font-medium ${
                        task.status === 'done' ? 'bg-success-600 text-white' :
                        task.status === 'in_progress' ? 'bg-primary-500 text-white' :
                        'bg-neutral-200 text-neutral-700'
                      }`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-neutral-200 p-6 flex items-start justify-between">
              <div className="flex-1">
                <h2 className="text-title-sm text-neutral-900 mb-2">{selectedTask.title}</h2>
                <div className="flex items-center space-x-3">
                  <span className={`text-caption px-2 py-1 rounded-full ${
                    selectedTask.priority === 'high' ? 'bg-error-500 text-white' :
                    selectedTask.priority === 'medium' ? 'bg-warning-500 text-white' :
                    'bg-neutral-200 text-neutral-700'
                  }`}>
                    {selectedTask.priority}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-caption font-medium ${
                    selectedTask.status === 'done' ? 'bg-success-600 text-white' :
                    selectedTask.status === 'in_progress' ? 'bg-primary-500 text-white' :
                    'bg-neutral-200 text-neutral-700'
                  }`}>
                    {selectedTask.status.replace('_', ' ')}
                  </span>
                  {selectedTask.has_learning && (
                    <span className="flex items-center text-caption bg-primary-100 text-primary-600 px-2 py-1 rounded-full">
                      <BookOpen className="w-3 h-3 mr-1" />
                      Has Learning
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-neutral-500 hover:text-neutral-900 ml-4"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Description */}
              {selectedTask.description && (
                <div>
                  <h3 className="text-body-medium text-neutral-900 mb-2">Description</h3>
                  <p className="text-body text-neutral-700">{selectedTask.description}</p>
                </div>
              )}

              {/* Task Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-caption text-neutral-500 mb-1">Due Date</h3>
                  <p className="text-body text-neutral-900 flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    {new Date(selectedTask.due_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <h3 className="text-caption text-neutral-500 mb-1">Created</h3>
                  <p className="text-body text-neutral-900">
                    {new Date(selectedTask.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Comments */}
              <div className="border-t border-neutral-200 pt-6">
                <TaskComments taskId={selectedTask.id} />
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}