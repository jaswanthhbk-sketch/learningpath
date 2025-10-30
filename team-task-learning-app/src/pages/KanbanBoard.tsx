import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { supabase, Task } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Clock, AlertCircle, BookOpen } from 'lucide-react'

const COLUMNS = [
  { id: 'backlog', label: 'Backlog', color: 'neutral' },
  { id: 'todo', label: 'To Do', color: 'neutral' },
  { id: 'in_progress', label: 'In Progress', color: 'primary' },
  { id: 'done', label: 'Done', color: 'success' },
]

export default function KanbanBoard() {
  const { user, profile } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [draggingTask, setDraggingTask] = useState<string | null>(null)

  useEffect(() => {
    fetchTasks()
  }, [user, profile])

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

  const updateTaskStatus = async (taskId: string, newStatus: Task['status']) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId)
      
      if (error) throw error
      fetchTasks()
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const handleDragStart = (taskId: string) => {
    setDraggingTask(taskId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, columnId: string) => {
    e.preventDefault()
    if (draggingTask) {
      updateTaskStatus(draggingTask, columnId as Task['status'])
      setDraggingTask(null)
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
      <div className="space-y-6">
        <div>
          <h1 className="text-title-lg text-neutral-900">Kanban Board</h1>
          <p className="text-body text-neutral-700 mt-2">
            {profile?.role === 'admin' ? 'Manage all team tasks' : 'Track your tasks'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {COLUMNS.map((column) => {
            const columnTasks = tasks.filter(t => t.status === column.id)
            
            return (
              <div
                key={column.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
                className="bg-neutral-50 rounded-lg p-4 min-h-[500px]"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-title-sm text-neutral-900">{column.label}</h2>
                  <span className={`text-caption px-2 py-1 rounded-full ${
                    column.color === 'primary' ? 'bg-primary-100 text-primary-600' :
                    column.color === 'success' ? 'bg-success-600 text-white' :
                    'bg-neutral-200 text-neutral-700'
                  }`}>
                    {columnTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {columnTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => handleDragStart(task.id)}
                      className={`bg-white rounded-lg p-4 shadow-sm hover:shadow-lg transition-base cursor-move ${
                        draggingTask === task.id ? 'opacity-50' : ''
                      }`}
                    >
                      <h3 className="text-body-medium text-neutral-900 mb-2">{task.title}</h3>
                      {task.description && (
                        <p className="text-body-sm text-neutral-700 mb-3 line-clamp-2">
                          {task.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <span className={`text-caption px-2 py-0.5 rounded-full ${
                          task.priority === 'high' ? 'bg-error-500 text-white' :
                          task.priority === 'medium' ? 'bg-warning-500 text-white' :
                          'bg-neutral-200 text-neutral-700'
                        }`}>
                          {task.priority}
                        </span>
                        
                        <div className="flex items-center space-x-2">
                          {task.has_learning && (
                            <BookOpen className="w-4 h-4 text-primary-500" />
                          )}
                          <span className="text-caption text-neutral-500 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {new Date(task.due_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* Mobile: Tap to change status */}
        <div className="md:hidden text-caption text-neutral-500 text-center">
          Tap and hold to drag tasks between columns
        </div>
      </div>
    </Layout>
  )
}
