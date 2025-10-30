import { Award, Flame, Trophy, Star, Target, BookOpen, Zap } from 'lucide-react'

interface Achievement {
  id: string
  user_id: string
  achievement_type: string
  earned_at: string
}

interface AchievementBadgeProps {
  achievement: Achievement
  size?: 'sm' | 'md' | 'lg'
}

const ACHIEVEMENT_CONFIG: Record<string, { icon: any, label: string, description: string, color: string }> = {
  first_task: {
    icon: Star,
    label: 'First Steps',
    description: 'Completed your first task',
    color: 'bg-primary-100 text-primary-600'
  },
  tasks_5: {
    icon: Target,
    label: 'Getting Started',
    description: 'Completed 5 tasks',
    color: 'bg-primary-100 text-primary-600'
  },
  tasks_10: {
    icon: Target,
    label: 'Task Master',
    description: 'Completed 10 tasks',
    color: 'bg-primary-500 text-white'
  },
  tasks_25: {
    icon: Trophy,
    label: 'Achiever',
    description: 'Completed 25 tasks',
    color: 'bg-warning-500 text-white'
  },
  tasks_50: {
    icon: Trophy,
    label: 'Elite Performer',
    description: 'Completed 50 tasks',
    color: 'bg-warning-700 text-white'
  },
  learning_1: {
    icon: BookOpen,
    label: 'Knowledge Seeker',
    description: 'Created your first learning entry',
    color: 'bg-success-500 text-white'
  },
  learning_5: {
    icon: BookOpen,
    label: 'Reflective Learner',
    description: 'Created 5 learning entries',
    color: 'bg-success-600 text-white'
  },
  learning_10: {
    icon: BookOpen,
    label: 'Learning Champion',
    description: 'Created 10 learning entries',
    color: 'bg-success-600 text-white'
  },
  learning_25: {
    icon: Award,
    label: 'Master Learner',
    description: 'Created 25 learning entries',
    color: 'bg-success-600 text-white'
  },
  streak_7: {
    icon: Flame,
    label: 'Week Warrior',
    description: '7-day activity streak',
    color: 'bg-warning-500 text-white'
  },
  streak_30: {
    icon: Flame,
    label: 'Monthly Master',
    description: '30-day activity streak',
    color: 'bg-error-500 text-white'
  },
  streak_90: {
    icon: Zap,
    label: 'Unstoppable',
    description: '90-day activity streak',
    color: 'bg-error-700 text-white'
  },
}

export function AchievementBadge({ achievement, size = 'md' }: AchievementBadgeProps) {
  const config = ACHIEVEMENT_CONFIG[achievement.achievement_type]
  if (!config) return null

  const Icon = config.icon

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  }

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  }

  return (
    <div 
      className="group relative inline-block"
      title={`${config.label}: ${config.description}`}
    >
      <div className={`${sizeClasses[size]} ${config.color} rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-fast cursor-pointer transform hover:scale-110`}>
        <Icon className={iconSizes[size]} />
      </div>
      
      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-neutral-900 text-white text-caption rounded-md opacity-0 group-hover:opacity-100 transition-fast pointer-events-none whitespace-nowrap z-10">
        <div className="font-semibold">{config.label}</div>
        <div className="text-neutral-300">{config.description}</div>
        <div className="text-neutral-400 text-xs mt-1">
          Earned {new Date(achievement.earned_at).toLocaleDateString()}
        </div>
      </div>
    </div>
  )
}

interface AchievementGridProps {
  achievements: Achievement[]
}

export function AchievementGrid({ achievements }: AchievementGridProps) {
  if (achievements.length === 0) {
    return (
      <div className="text-center py-8">
        <Award className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
        <p className="text-body-sm text-neutral-500">No achievements yet</p>
        <p className="text-caption text-neutral-400 mt-1">Complete tasks and create learning entries to earn badges!</p>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-3">
      {achievements.map((achievement) => (
        <AchievementBadge key={achievement.id} achievement={achievement} size="md" />
      ))}
    </div>
  )
}

export { ACHIEVEMENT_CONFIG }
