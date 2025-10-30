import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { supabase, Notification as NotificationType } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Bell, CheckCircle, BookOpen, AlertCircle, Users, X } from 'lucide-react'

export default function Notifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<NotificationType[]>([])
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchNotifications()
    }
  }, [user])

  const fetchNotifications = async () => {
    try {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })

      setNotifications(data || [])
    } catch (error) {
      console.error('Error fetching notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id: string) => {
    try {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id)
      
      fetchNotifications()
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', user!.id)
        .eq('read', false)
      
      fetchNotifications()
    } catch (error) {
      console.error('Error marking all as read:', error)
    }
  }

  const deleteNotification = async (id: string) => {
    try {
      await supabase
        .from('notifications')
        .delete()
        .eq('id', id)
      
      fetchNotifications()
    } catch (error) {
      console.error('Error deleting notification:', error)
    }
  }

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.read)
    : notifications

  const unreadCount = notifications.filter(n => !n.read).length

  const getIcon = (type: NotificationType['type']) => {
    switch (type) {
      case 'task_assigned':
        return <CheckCircle className="w-5 h-5 text-primary-500" />
      case 'task_completed':
        return <CheckCircle className="w-5 h-5 text-success-600" />
      case 'learning_milestone':
        return <BookOpen className="w-5 h-5 text-warning-500" />
      case 'due_soon':
        return <AlertCircle className="w-5 h-5 text-error-500" />
      case 'team_update':
        return <Users className="w-5 h-5 text-neutral-500" />
      default:
        return <Bell className="w-5 h-5 text-neutral-500" />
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-title-lg text-neutral-900">Notifications</h1>
            <p className="text-body text-neutral-700 mt-2">
              {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 text-body-medium text-primary-500 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-fast"
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow-sm p-2 inline-flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md text-body-medium transition-fast ${
              filter === 'all'
                ? 'bg-primary-500 text-white'
                : 'text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-4 py-2 rounded-md text-body-medium transition-fast ${
              filter === 'unread'
                ? 'bg-primary-500 text-white'
                : 'text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        {/* Notifications List */}
        <div className="bg-white rounded-lg shadow-sm divide-y divide-neutral-200">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <h2 className="text-title-sm text-neutral-900 mb-2">No notifications</h2>
              <p className="text-body text-neutral-700">
                {filter === 'unread' ? 'You have no unread notifications' : 'You have no notifications yet'}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-6 hover:bg-neutral-50 transition-fast ${
                  !notification.read ? 'bg-primary-50 bg-opacity-30' : ''
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 mt-1">
                    {getIcon(notification.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-body-medium text-neutral-900 mb-1">
                          {notification.title}
                        </h3>
                        <p className="text-body-sm text-neutral-700 mb-2">
                          {notification.message}
                        </p>
                        <p className="text-caption text-neutral-500">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-4">
                        {!notification.read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="p-2 text-primary-500 hover:bg-primary-50 rounded-md transition-fast"
                            title="Mark as read"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notification.id)}
                          className="p-2 text-neutral-500 hover:bg-neutral-100 rounded-md transition-fast"
                          title="Delete"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  )
}
