import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Trophy, TrendingUp, Flame } from 'lucide-react'
import { toast } from 'sonner'

interface UserStats {
  user_id: string
  total_points: number
  tasks_completed: number
  learning_entries_count: number
  current_streak: number
  longest_streak: number
}

interface LeaderboardUser extends UserStats {
  full_name: string
  rank: number
}

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([])
  const [loading, setLoading] = useState(true)
  const [timeFilter, setTimeFilter] = useState<'all' | 'month' | 'week'>('all')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchLeaderboard()
  }, [timeFilter])

  const fetchLeaderboard = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch user stats with profile information
      const { data: statsData, error: statsError } = await supabase
        .from('user_stats')
        .select(`
          user_id,
          total_points,
          tasks_completed,
          learning_entries_count,
          current_streak,
          longest_streak
        `)
        .order('total_points', { ascending: false })
        .limit(10)

      if (statsError) {
        console.error('Stats fetch error:', statsError)
        // If user_stats table doesn't exist or has issues, show empty leaderboard
        if (statsError.message.includes('relation "user_stats" does not exist')) {
          setError('Leaderboard data not available yet')
        } else {
          setError('Failed to load leaderboard data')
        }
        setLeaderboard([])
        return
      }

      // Fetch profile information for each user
      const userIds = statsData.map(s => s.user_id)
      if (userIds.length === 0) {
        setLeaderboard([])
        return
      }
      
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds)

      if (profilesError) {
        console.error('Profiles fetch error:', profilesError)
        setError('Failed to load user profiles')
        setLeaderboard([])
        return
      }

      // Combine data
      const leaderboardData = statsData.map((stats, index) => ({
        ...stats,
        full_name: profilesData?.find(p => p.id === stats.user_id)?.full_name || 'Unknown',
        rank: index + 1
      }))

      setLeaderboard(leaderboardData)
    } catch (error: any) {
      console.error('Error fetching leaderboard:', error)
      setError('Failed to load leaderboard')
      toast.error('Failed to load leaderboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-neutral-200 rounded w-1/3"></div>
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-neutral-100 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8">
        <h2 className="text-title-sm text-neutral-900 flex items-center mb-4">
          <Trophy className="w-6 h-6 text-warning-500 mr-2" />
          Team Leaderboard
        </h2>
        <div className="text-center py-8">
          <Trophy className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <p className="text-body-sm text-neutral-500">{error}</p>
          <button 
            onClick={fetchLeaderboard}
            className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 text-body-sm"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-title-sm text-neutral-900 flex items-center">
          <Trophy className="w-6 h-6 text-warning-500 mr-2" />
          Team Leaderboard
        </h2>
        <select
          value={timeFilter}
          onChange={(e) => setTimeFilter(e.target.value as any)}
          className="px-3 py-1 border border-neutral-200 rounded-md text-body-sm"
        >
          <option value="all">All Time</option>
          <option value="month">This Month</option>
          <option value="week">This Week</option>
        </select>
      </div>

      <div className="space-y-3">
        {leaderboard.map((user) => (
          <div
            key={user.user_id}
            className={`flex items-center justify-between p-4 rounded-lg transition-fast ${
              user.rank <= 3
                ? 'bg-gradient-to-r from-warning-50 to-primary-50 border border-warning-200'
                : 'bg-neutral-50 hover:bg-neutral-100'
            }`}
          >
            <div className="flex items-center space-x-4 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                user.rank === 1 ? 'bg-warning-500 text-white' :
                user.rank === 2 ? 'bg-neutral-400 text-white' :
                user.rank === 3 ? 'bg-warning-700 text-white' :
                'bg-neutral-200 text-neutral-700'
              }`}>
                {user.rank}
              </div>
              
              <div className="flex-1">
                <div className="text-body-medium text-neutral-900">{user.full_name}</div>
                <div className="flex items-center space-x-3 mt-1">
                  <span className="text-caption text-neutral-500">
                    {user.tasks_completed} tasks
                  </span>
                  <span className="text-caption text-neutral-500">
                    {user.learning_entries_count} reflections
                  </span>
                  {user.current_streak > 0 && (
                    <span className="flex items-center text-caption text-warning-600">
                      <Flame className="w-3 h-3 mr-1" />
                      {user.current_streak} day streak
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-title-sm font-bold text-primary-600">
                {user.total_points}
              </div>
              <div className="text-caption text-neutral-500">points</div>
            </div>
          </div>
        ))}
      </div>

      {leaderboard.length === 0 && !error && (
        <div className="text-center py-8">
          <Trophy className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <p className="text-body-sm text-neutral-500">No data yet</p>
          <p className="text-caption text-neutral-400 mt-1">Complete tasks to appear on the leaderboard!</p>
        </div>
      )}
    </div>
  )
}