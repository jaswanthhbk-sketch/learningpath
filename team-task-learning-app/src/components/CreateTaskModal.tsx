import { useState } from 'react'
import { supabase, Profile } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { X } from 'lucide-react'
import { toast } from 'sonner'

interface CreateTaskModalProps {
  onClose: () => void
  onTaskCreated: () => void
  teamMembers: Profile[]
}

export default function CreateTaskModal({ onClose, onTaskCreated, teamMembers }: CreateTaskModalProps) {
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [assignedTo, setAssignedTo] = useState<string[]>([])
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [dueDate, setDueDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (assignedTo.length === 0) {
      setError('Please select at least one team member')
      return
    }
    
    setLoading(true)

    try {
      // Create a task for each selected user
      const tasksToCreate = assignedTo.map(userId => ({
        title,
        description,
        assigned_to: userId,
        assigned_by: user!.id,
        priority,
        status: 'todo',
        due_date: dueDate,
      }))

      const { error: createError } = await supabase
        .from('tasks')
        .insert(tasksToCreate)

      if (createError) throw createError
      
      toast.success(`Successfully created ${assignedTo.length} task(s)`)
      onTaskCreated()
    } catch (err: any) {
      setError(err.message || 'Failed to create task(s)')
      toast.error('Failed to create task(s): ' + (err.message || 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  const toggleUserSelection = (userId: string) => {
    setAssignedTo(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId) 
        : [...prev, userId]
    )
  }

  return (
    <div className="fixed inset-0 bg-neutral-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-neutral-200 px-8 py-6 flex items-center justify-between">
          <h2 className="text-title-md text-neutral-900">Create New Task</h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-900">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-error-500 bg-opacity-10 border border-error-500 text-error-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="title" className="block text-body-sm text-neutral-700 mb-2">
              Task Title *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter task title"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-body-sm text-neutral-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Describe the task..."
            />
          </div>

          <div>
            <label className="block text-body-sm text-neutral-700 mb-2">
              Assign To *
            </label>
            <div className="border border-neutral-200 rounded-md bg-white max-h-40 overflow-y-auto">
              {teamMembers.length === 0 ? (
                <div className="p-4 text-center text-neutral-500">
                  No team members available
                </div>
              ) : (
                teamMembers.map((member) => (
                  <div 
                    key={member.id} 
                    className="flex items-center p-3 hover:bg-neutral-50 cursor-pointer border-b border-neutral-100 last:border-b-0"
                    onClick={() => toggleUserSelection(member.id)}
                  >
                    <input
                      type="checkbox"
                      checked={assignedTo.includes(member.id)}
                      onChange={() => {}} // Handled by parent div click
                      className="h-4 w-4 text-primary-500 rounded border-neutral-300 focus:ring-primary-500"
                    />
                    <span className="ml-3 text-body text-neutral-900">
                      {member.full_name}
                    </span>
                  </div>
                ))
              )}
            </div>
            {assignedTo.length > 0 && (
              <p className="text-caption text-neutral-500 mt-2">
                Selected: {assignedTo.length} user(s)
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="priority" className="block text-body-sm text-neutral-700 mb-2">
                Priority *
              </label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label htmlFor="dueDate" className="block text-body-sm text-neutral-700 mb-2">
                Due Date *
              </label>
              <input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
                className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-neutral-200 text-neutral-700 rounded-md hover:bg-neutral-50 transition-fast"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-primary-500 text-white rounded-md hover:bg-primary-600 hover:-translate-y-0.5 hover:shadow-md disabled:bg-neutral-200 disabled:text-neutral-500 transition-fast"
            >
              {loading ? 'Creating...' : `Create Task (${assignedTo.length})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}