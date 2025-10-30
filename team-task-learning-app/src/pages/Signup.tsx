import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { UserPlus, AlertCircle, CheckCircle } from 'lucide-react'

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<'admin' | 'member'>('member')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [verificationNeeded, setVerificationNeeded] = useState(false)
  const { signUp, user, profile } = useAuth()
  const navigate = useNavigate()

  // Redirect when authentication is complete
  useEffect(() => {
    if (user && profile && success) {
      console.log('User registered and authenticated, redirecting to dashboard...')
      const dashboardPath = profile.role === 'admin' ? '/admin/dashboard' : '/member/dashboard'
      navigate(dashboardPath, { replace: true })
    }
  }, [user, profile, success, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setSuccess(false)
    setVerificationNeeded(false)

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    try {
      console.log('Attempting signup...')
      await signUp(email, password, fullName, role)
      console.log('Signup successful')
      setSuccess(true)
      // Navigation will happen via useEffect when user/profile are set
    } catch (err: any) {
      console.error('Signup error:', err)
      
      // Handle specific Supabase errors
      let errorMessage = err.message || 'Failed to create account'
      
      if (err.message?.includes('already registered')) {
        errorMessage = 'This email is already registered. Please sign in instead.'
      } else if (err.message?.includes('email')) {
        errorMessage = 'Please use a valid email address.'
      } else if (err.message?.includes('row-level security') || err.message?.includes('violates policy')) {
        // This should not happen with our new setup, but just in case
        errorMessage = 'Unable to create account due to security restrictions. Please contact support.'
      } else if (err.message?.includes('verification') || err.message?.includes('confirm')) {
        setVerificationNeeded(true)
        errorMessage = 'Account created! Please check your email for verification, then sign in.'
        // Redirect to login after a delay
        setTimeout(() => {
          navigate('/login', { 
            state: { 
              message: 'Account created successfully! Please check your email for verification.',
              email: email 
            }
          })
        }, 3000)
        setLoading(false)
        return
      }
      
      setError(errorMessage)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background-page flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-background-card rounded-lg shadow-lg p-12">
          <div className="flex items-center justify-center mb-8">
            <div className="w-12 h-12 bg-primary-500 rounded-lg flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-white" />
            </div>
          </div>
          
          <h1 className="text-title-md text-neutral-900 text-center mb-2">Create Account</h1>
          <p className="text-body-sm text-neutral-700 text-center mb-8">
            Join your team and start learning
          </p>

          {/* Info Message for Signup */}
          <div className="bg-primary-50 border border-primary-200 text-primary-700 px-4 py-3 rounded-md mb-6 flex items-start">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
            <div className="text-body-sm">
              <strong>Note:</strong> For demo purposes, you can use the provided test accounts below, or create a new account which will be instantly available.
            </div>
          </div>

          {error && (
            <div className="bg-error-500 bg-opacity-10 border border-error-500 text-error-700 px-4 py-3 rounded-md mb-6">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-success-500 bg-opacity-10 border border-success-500 text-success-700 px-4 py-3 rounded-md mb-6 flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              Account created successfully! Redirecting to dashboard...
            </div>
          )}

          {verificationNeeded && (
            <div className="bg-warning-500 bg-opacity-10 border border-warning-500 text-warning-700 px-4 py-3 rounded-md mb-6">
              <strong>Next Steps:</strong> Please check your email for verification, then sign in with your credentials.
            </div>
          )}

          {loading && (
            <div className="bg-primary-50 border border-primary-200 text-primary-700 px-4 py-3 rounded-md mb-6 flex items-center">
              <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mr-3"></div>
              <span>Creating your account...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="fullName" className="block text-body-sm text-neutral-700 mb-3">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                disabled={loading}
                className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-fast disabled:bg-neutral-100 disabled:cursor-not-allowed"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-body-sm text-neutral-700 mb-3">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-fast disabled:bg-neutral-100 disabled:cursor-not-allowed"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-body-sm text-neutral-700 mb-3">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-fast disabled:bg-neutral-100 disabled:cursor-not-allowed"
                placeholder="At least 6 characters"
              />
            </div>

            <div>
              <label className="block text-body-sm text-neutral-700 mb-3">Role</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole('member')}
                  disabled={loading}
                  className={`h-20 px-4 border-2 rounded-md transition-fast ${
                    role === 'member'
                      ? 'border-primary-500 bg-primary-50 text-primary-600'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <div className="text-body-medium">Team Member</div>
                  <div className="text-caption text-neutral-500 mt-1">Complete tasks</div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  disabled={loading}
                  className={`h-20 px-4 border-2 rounded-md transition-fast ${
                    role === 'admin'
                      ? 'border-primary-500 bg-primary-50 text-primary-600'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <div className="text-body-medium">Admin</div>
                  <div className="text-caption text-neutral-500 mt-1">Manage team</div>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary-500 text-white text-body-medium rounded-md hover:bg-primary-600 active:transform active:translate-y-0 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed transition-fast hover:shadow-md hover:-translate-y-0.5"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-body-sm text-neutral-700">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-500 hover:text-primary-600 font-medium">
                Sign in
              </Link>
            </p>
          </div>

          {/* Demo Credentials */}
          <div className="mt-6 pt-6 border-t border-neutral-200">
            <p className="text-caption text-neutral-500 text-center mb-3">Or use demo accounts:</p>
            <div className="space-y-2 text-caption text-neutral-600">
              <div className="bg-neutral-50 rounded p-2">
                <strong>Admin:</strong> admin@demo.com / demo123
              </div>
              <div className="bg-neutral-50 rounded p-2">
                <strong>Member:</strong> member@demo.com / demo123
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}