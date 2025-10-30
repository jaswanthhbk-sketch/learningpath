import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Send, MessageSquare, Reply, AlertCircle } from 'lucide-react'

interface Comment {
  id: string
  task_id: string
  user_id: string
  comment_text: string
  parent_comment_id?: string
  created_at: string
  updated_at: string
  user_name?: string
}

interface TaskCommentsProps {
  taskId: string
}

export default function TaskComments({ taskId }: TaskCommentsProps) {
  const { user } = useAuth()
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchComments()
    
    // Set up real-time subscription
    const channel = supabase
      .channel(`task_comments:${taskId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'task_comments',
          filter: `task_id=eq.${taskId}`
        },
        () => {
          fetchComments()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [taskId])

  const fetchComments = async () => {
    try {
      const { data: commentsData, error: fetchError } = await supabase
        .from('task_comments')
        .select('*')
        .eq('task_id', taskId)
        .order('created_at', { ascending: true })

      if (fetchError) {
        console.error('Error fetching comments:', fetchError)
        return
      }

      if (!commentsData || commentsData.length === 0) {
        setComments([])
        return
      }

      // Fetch user names
      const userIds = [...new Set(commentsData.map(c => c.user_id))]
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds)

      const commentsWithNames = commentsData.map(comment => ({
        ...comment,
        user_name: profiles?.find(p => p.id === comment.user_id)?.full_name || 'Unknown'
      }))

      setComments(commentsWithNames)
    } catch (error) {
      console.error('Error fetching comments:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    setLoading(true)
    setError(null)
    
    try {
      console.log('Submitting comment:', {
        task_id: taskId,
        user_id: user.id,
        comment_text: newComment.trim(),
        parent_comment_id: replyingTo
      })

      const { data, error: insertError } = await supabase
        .from('task_comments')
        .insert({
          task_id: taskId,
          user_id: user.id,
          comment_text: newComment.trim(),
          parent_comment_id: replyingTo
        })
        .select()

      if (insertError) {
        console.error('Error inserting comment:', insertError)
        setError(insertError.message || 'Failed to post comment')
        return
      }

      console.log('Comment posted successfully:', data)

      // Clear form
      setNewComment('')
      setReplyingTo(null)
      
      // Refresh comments immediately
      await fetchComments()
    } catch (error: any) {
      console.error('Unexpected error posting comment:', error)
      setError(error.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const topLevelComments = comments.filter(c => !c.parent_comment_id)
  const getReplies = (commentId: string) => comments.filter(c => c.parent_comment_id === commentId)

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <MessageSquare className="w-5 h-5 text-neutral-500" />
        <h3 className="text-body-medium text-neutral-900">
          Comments ({comments.length})
        </h3>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center space-x-2 p-3 bg-error-50 border border-error-200 rounded-md text-error-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <p className="text-body-sm">{error}</p>
        </div>
      )}

      {/* Comment Form */}
      <form onSubmit={handleSubmit} className="mb-6">
        {replyingTo && (
          <div className="flex items-center justify-between mb-2 p-2 bg-primary-50 rounded-md">
            <span className="text-body-sm text-primary-600">
              Replying to comment...
            </span>
            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              className="text-caption text-primary-500 hover:text-primary-700"
            >
              Cancel
            </button>
          </div>
        )}
        <div className="flex space-x-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 h-10 px-4 border border-neutral-200 rounded-md bg-white text-body focus:outline-none focus:ring-2 focus:ring-primary-500"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !newComment.trim()}
            className="px-4 h-10 bg-primary-500 text-white rounded-md hover:bg-primary-600 disabled:bg-neutral-200 disabled:text-neutral-500 transition-fast flex items-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Sending...' : 'Send'}</span>
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4">
        {topLevelComments.length === 0 ? (
          <div className="text-center py-8 text-neutral-500 text-body-sm">
            No comments yet. Be the first to comment!
          </div>
        ) : (
          topLevelComments.map((comment) => (
            <div key={comment.id} className="space-y-3">
              <CommentItem
                comment={comment}
                onReply={() => setReplyingTo(comment.id)}
              />
              
              {/* Replies */}
              {getReplies(comment.id).map((reply) => (
                <div key={reply.id} className="ml-8 border-l-2 border-neutral-200 pl-4">
                  <CommentItem comment={reply} isReply />
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function CommentItem({ comment, onReply, isReply = false }: {
  comment: Comment
  onReply?: () => void
  isReply?: boolean
}) {
  return (
    <div className="bg-neutral-50 rounded-lg p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <span className="text-body-medium text-neutral-900">{comment.user_name}</span>
          <span className="text-caption text-neutral-500 ml-2">
            {new Date(comment.created_at).toLocaleString()}
          </span>
        </div>
        {!isReply && onReply && (
          <button
            onClick={onReply}
            className="text-caption text-primary-500 hover:text-primary-700 flex items-center space-x-1"
          >
            <Reply className="w-3 h-3" />
            <span>Reply</span>
          </button>
        )}
      </div>
      <p className="text-body text-neutral-900">{comment.comment_text}</p>
    </div>
  )
}
