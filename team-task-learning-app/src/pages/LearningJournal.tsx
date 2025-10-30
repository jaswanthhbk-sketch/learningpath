import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { supabase, LearningEntry, Task } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { BookOpen, Plus, X, Tag } from 'lucide-react'

export default function LearningJournal() {
  const { user } = useAuth()
  const [entries, setEntries] = useState<LearningEntry[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  const fetchData = async () => {
    try {
      const [entriesRes, tasksRes] = await Promise.all([
        supabase
          .from('learning_entries')
          .select('*')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('tasks')
          .select('*')
          .eq('assigned_to', user!.id)
          .eq('status', 'done')
      ])

      setEntries(entriesRes.data || [])
      setTasks(tasksRes.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-title-lg text-neutral-900">Learning Journal</h1>
            <p className="text-body text-neutral-700 mt-2">Reflect on your growth and learning</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center px-6 py-3 bg-primary-500 text-white text-body-medium rounded-md hover:bg-primary-600 hover:-translate-y-0.5 hover:shadow-md transition-fast"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Entry
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <BookOpen className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h2 className="text-title-sm text-neutral-900 mb-2">No journal entries yet</h2>
            <p className="text-body text-neutral-700 mb-6">
              Start documenting your learning journey
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 bg-primary-500 text-white text-body-medium rounded-md hover:bg-primary-600 transition-fast"
            >
              Create First Entry
            </button>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {entries.map((entry) => (
              <div key={entry.id} className="bg-background-journal rounded-lg shadow-sm p-8 hover:shadow-md transition-base">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-caption text-neutral-500">
                    {new Date(entry.created_at).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                  {entry.task_id && (
                    <span className="text-caption text-primary-500">Linked to task</span>
                  )}
                </div>
                
                <p className="text-body text-neutral-900 leading-relaxed mb-4">
                  {entry.reflection_text}
                </p>

                {entry.tags && entry.tags.length > 0 && (
                  <div className="flex items-center flex-wrap gap-2">
                    {entry.tags.map((tag, idx) => (
                      <span key={idx} className="flex items-center text-caption bg-primary-100 text-primary-600 px-3 py-1 rounded-full">
                        <Tag className="w-3 h-3 mr-1" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {entry.skills_learned && entry.skills_learned.length > 0 && (
                  <div className="mt-4 p-4 bg-white rounded-md">
                    <h4 className="text-body-sm font-medium text-neutral-900 mb-2">Skills Learned:</h4>
                    <ul className="list-disc list-inside text-body-sm text-neutral-700 space-y-1">
                      {entry.skills_learned.map((skill, idx) => (
                        <li key={idx}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <NewEntryModal
          onClose={() => setShowModal(false)}
          onEntryCreated={() => {
            setShowModal(false)
            fetchData()
          }}
          tasks={tasks}
        />
      )}
    </Layout>
  )
}

function NewEntryModal({ onClose, onEntryCreated, tasks }: {
  onClose: () => void
  onEntryCreated: () => void
  tasks: Task[]
}) {
  const { user } = useAuth()
  const [reflectionText, setReflectionText] = useState('')
  const [taskId, setTaskId] = useState('')
  const [tags, setTags] = useState('')
  const [skills, setSkills] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { error: createError } = await supabase
        .from('learning_entries')
        .insert({
          user_id: user!.id,
          task_id: taskId || null,
          reflection_text: reflectionText,
          tags: tags.split(',').map(t => t.trim()).filter(t => t),
          skills_learned: skills.split(',').map(s => s.trim()).filter(s => s),
        })

      if (createError) throw createError
      onEntryCreated()
    } catch (err: any) {
      setError(err.message || 'Failed to create entry')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-neutral-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-neutral-200 px-8 py-6 flex items-center justify-between">
          <h2 className="text-title-md text-neutral-900">New Learning Entry</h2>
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
            <label htmlFor="taskId" className="block text-body-sm text-neutral-700 mb-2">
              Link to Task (optional)
            </label>
            <select
              id="taskId"
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">No task selected</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="reflection" className="block text-body-sm text-neutral-700 mb-2">
              Reflection *
            </label>
            <textarea
              id="reflection"
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              required
              rows={8}
              className="w-full px-4 py-3 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              style={{ lineHeight: '1.7' }}
              placeholder="What did you learn? What challenges did you face? What would you do differently?"
            />
          </div>

          <div>
            <label htmlFor="skills" className="block text-body-sm text-neutral-700 mb-2">
              Skills Learned (comma-separated)
            </label>
            <input
              id="skills"
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="React, Problem Solving, Communication"
            />
          </div>

          <div>
            <label htmlFor="tags" className="block text-body-sm text-neutral-700 mb-2">
              Tags (comma-separated)
            </label>
            <input
              id="tags"
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="frontend, debugging, teamwork"
            />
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
              {loading ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
